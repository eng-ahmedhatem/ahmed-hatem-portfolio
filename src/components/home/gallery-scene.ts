import {
  Color,
  Group,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Raycaster,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";

/**
 * The hero's project wall: screens bent onto the inside of a cylinder around the
 * camera. Loaded with a dynamic import after first paint, so none of this code
 * is on the critical path. Everything is driven by one rAF loop that stops when
 * the hero is off-screen or the tab is hidden.
 */

export interface GalleryItem {
  src: string;
  focus?: { x: number; y: number };
}

export interface GalleryElements {
  wrap: HTMLElement;
  stage: HTMLElement;
  canvas: HTMLCanvasElement;
  copy: HTMLElement;
  portrait: HTMLElement | null;
  hint: HTMLElement | null;
  caption: HTMLElement;
}

export interface GalleryOptions {
  elements: GalleryElements;
  items: readonly GalleryItem[];
  rtl: boolean;
  onFront: (index: number) => void;
  onSelect: (index: number) => void;
  /** Called once if this device cannot keep the wall smooth; the caller should dispose it. */
  onSlow: () => void;
}

export interface GalleryScene {
  dispose: () => void;
}

const SCREEN_COUNT = 10;
const STEP = (Math.PI * 2) / SCREEN_COUNT;
const SCREEN_ASPECT = 1.6;
const HERO_PHASE = 0.16;

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  varying vec2 vUv;
  uniform sampler2D map;
  uniform vec2 scale;
  uniform vec2 offset;
  uniform float glow;
  uniform float mirror;
  uniform float ready;
  uniform float dim;
  uniform vec3 bg;

  float roundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    vec2 uv = vUv;
    if (mirror > 0.5) uv.y = 1.0 - uv.y;
    vec2 p = (vUv - 0.5) * vec2(1.6, 1.0);
    float d = roundedBox(p, vec2(0.8, 0.5), 0.045);
    float alpha = 1.0 - smoothstep(0.0, 0.004, d);
    vec3 color = mix(bg, texture2D(map, uv * scale + offset).rgb, ready);
    color *= (1.0 - dim) + dim * glow;
    color += (1.0 - smoothstep(0.0, 0.006, abs(d + 0.004))) * 0.32 * glow * ready;
    if (mirror > 0.5) {
      alpha *= smoothstep(0.45, 1.0, vUv.y) * 0.26;
      color = mix(bg, color, 0.6);
    }
    if (alpha < 0.002) discard;
    gl_FragColor = vec4(color, alpha);
    #include <colorspace_fragment>
  }
`;

interface ScreenUniforms {
  [uniform: string]: { value: unknown };
  map: { value: Texture | null };
  scale: { value: Vector2 };
  offset: { value: Vector2 };
  glow: { value: number };
  mirror: { value: number };
  ready: { value: number };
  dim: { value: number };
  bg: { value: Color };
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const smoothstep = (value: number) => value * value * (3 - 2 * value);
const easeOutExpo = (value: number) => (value >= 1 ? 1 : 1 - 2 ** (-10 * value));

export function supportsWebGL(): boolean {
  try {
    const probe = document.createElement("canvas");
    return Boolean(probe.getContext("webgl2") ?? probe.getContext("webgl"));
  } catch {
    return false;
  }
}

/** Fit the image like object-fit: cover, keeping its CMS focal point in frame. */
function coverFit(uniforms: ScreenUniforms, image: { width: number; height: number }, focus?: { x: number; y: number }) {
  const imageAspect = image.width / image.height;
  const fx = (focus?.x ?? 50) / 100;
  // Texture v runs bottom-up while the focal point is measured top-down.
  const fy = 1 - (focus?.y ?? 50) / 100;
  if (imageAspect > SCREEN_ASPECT) {
    const sx = SCREEN_ASPECT / imageAspect;
    uniforms.scale.value.set(sx, 1);
    uniforms.offset.value.set(Math.min(1 - sx, Math.max(0, fx - sx / 2)), 0);
  } else {
    const sy = imageAspect / SCREEN_ASPECT;
    uniforms.scale.value.set(1, sy);
    uniforms.offset.value.set(0, Math.min(1 - sy, Math.max(0, fy - sy / 2)));
  }
}

/** Serve textures through the Next image optimizer (resized, AVIF/WebP); fall back to the original. */
function optimizedUrl(src: string, width: number) {
  return `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=75`;
}

export function createGalleryScene({ elements, items, rtl, onFront, onSelect, onSlow }: GalleryOptions): GalleryScene | null {
  const { wrap, stage, canvas, copy, portrait, hint, caption } = elements;
  const mobile = window.matchMedia("(max-width: 767px)").matches;
  // Same breakpoint as the stacked hero layout: portrait centred, wall centred behind it.
  const stacked = window.matchMedia("(max-width: 767px), (max-width: 1023px) and (orientation: portrait)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  let renderer: WebGLRenderer;
  try {
    // MSAA only where pixels are large enough for jaggies to show.
    renderer = new WebGLRenderer({ canvas, antialias: !mobile && (window.devicePixelRatio || 1) <= 1, alpha: false, powerPreference: "high-performance" });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.5));

  const scene = new Scene();
  const camera = new PerspectiveCamera(mobile ? 64 : 42, 1, 0.1, 100);
  const ring = new Group();
  scene.add(ring);

  const radius = mobile ? 7 : 9;
  const width = mobile ? 3.5 : 4.4;
  const height = width / SCREEN_ASPECT;
  const geometry = new PlaneGeometry(width, height, mobile ? 24 : 40, 1);
  const positions = geometry.attributes.position;
  for (let index = 0; index < positions.count; index += 1) {
    const x = positions.getX(index);
    positions.setX(index, radius * Math.sin(x / radius));
    positions.setZ(index, radius - radius * Math.cos(x / radius));
  }
  positions.needsUpdate = true;
  geometry.computeBoundingSphere();

  const background = new Color();
  const materials: ShaderMaterial[] = [];
  const textures = new Map<number, Texture>();
  const uniformsByItem = new Map<number, ScreenUniforms[]>();
  const screens: Mesh[] = [];
  const loader = new TextureLoader();
  loader.setCrossOrigin("anonymous");
  let disposed = false;
  // Loop state; rendering runs only while the hero is on screen and the tab is visible.
  let inView = true;
  let frame = 0;
  let last = performance.now();
  let continuous = false;

  const itemCount = items.length;
  for (let index = 0; index < SCREEN_COUNT; index += 1) {
    const itemIndex = index % itemCount;
    const uniforms: ScreenUniforms = {
      map: { value: null },
      scale: { value: new Vector2(1, 1) },
      offset: { value: new Vector2() },
      glow: { value: 0 },
      mirror: { value: 0 },
      ready: { value: 0 },
      dim: { value: 0.3 },
      bg: { value: background },
    };
    const material = new ShaderMaterial({ uniforms, vertexShader, fragmentShader, transparent: true });
    const reflectionMaterial = new ShaderMaterial({
      uniforms: { ...uniforms, mirror: { value: 1 } },
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
    });
    materials.push(material, reflectionMaterial);

    const holder = new Group();
    const screen = new Mesh(geometry, material);
    screen.userData = { itemIndex, hover: 0 };
    const reflection = new Mesh(geometry, reflectionMaterial);
    reflection.position.y = -height - 0.12;
    holder.add(screen, reflection);
    const angle = index * STEP;
    holder.position.set(radius * Math.sin(angle), 0, -radius * Math.cos(angle));
    holder.rotation.y = -angle;
    ring.add(holder);
    screens.push(screen);

    const list = uniformsByItem.get(itemIndex) ?? [];
    list.push(uniforms);
    uniformsByItem.set(itemIndex, list);
  }

  const revealStart = new Map<ScreenUniforms, number>();
  const textureWidth = mobile ? 828 : 1200;
  items.forEach((item, itemIndex) => {
    const apply = (texture: Texture) => {
      if (disposed) {
        texture.dispose();
        return;
      }
      texture.colorSpace = SRGBColorSpace;
      texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      textures.set(itemIndex, texture);
      const image = texture.image as { width: number; height: number };
      (uniformsByItem.get(itemIndex) ?? []).forEach((uniforms, order) => {
        uniforms.map.value = texture;
        coverFit(uniforms, image, item.focus);
        revealStart.set(uniforms, performance.now() + (itemIndex + order * itemCount) * 60);
      });
      wake();
    };
    loader.load(optimizedUrl(item.src, textureWidth), apply, undefined, () => {
      // The optimizer refuses hosts it does not know; try the original file instead.
      if (!disposed) loader.load(item.src, apply);
    });
  });

  function readTheme() {
    const value = getComputedStyle(document.documentElement).getPropertyValue("--background").trim() || "#07101c";
    background.set(value);
    renderer.setClearColor(background);
    const light = document.documentElement.dataset.theme === "light";
    materials.forEach((material) => {
      (material.uniforms as ScreenUniforms).dim.value = light ? 0.18 : 0.3;
    });
    wake();
  }
  readTheme();
  const themeObserver = new MutationObserver(readTheme);
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  function resize() {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight) return;
    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();
    wake();
  }
  resize();
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);

  // Pointer parallax and hover (desktop only).
  const pointer = new Vector2();
  const pointerTarget = new Vector2();
  const raycaster = new Raycaster();
  let hovered: Mesh | null = null;
  function handlePointerMove(event: PointerEvent) {
    if (event.pointerType !== "mouse") return;
    pointerTarget.set((event.clientX / window.innerWidth) * 2 - 1, -(event.clientY / window.innerHeight) * 2 + 1);
    wake();
  }
  function handleClick() {
    if (hovered) onSelect(hovered.userData.itemIndex as number);
  }
  if (finePointer) {
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    canvas.addEventListener("click", handleClick);
  }
  window.addEventListener("scroll", wake, { passive: true });

  const startedAt = performance.now();
  let smoothed = -1;
  let lastFront = -1;
  // Frame budget: sample the gap between consecutive frames while animating.
  // A device that cannot hold ~30fps gets the static hero instead of lag.
  const frameGaps: number[] = [];
  let judged = false;
  const world = new Vector3();

  function progress() {
    const rect = wrap.getBoundingClientRect();
    const travel = rect.height - window.innerHeight;
    return travel > 0 ? clamp01(-rect.top / travel) : 0;
  }

  function render(now: number) {
    frame = 0;
    const gap = now - last;
    const dt = Math.min(0.05, gap / 1000);
    last = now;
    if (!judged && continuous) {
      frameGaps.push(gap);
      const median = (values: number[]) => [...values].sort((x, y) => x - y)[Math.floor(values.length / 2)] ?? 0;
      // Clearly struggling (under ~10fps) after a handful of frames: bail out early.
      const spent = frameGaps.reduce((total, value) => total + value, 0);
      const early = frameGaps.length >= 3 && (spent > 1200 || frameGaps.length >= 8) && median(frameGaps) > 60;
      const settled = frameGaps.length >= 40;
      if (early || settled) {
        judged = true;
        if (early || median(frameGaps.slice(5)) > 34) {
          onSlow();
          return;
        }
      }
    }

    const target = progress();
    smoothed = smoothed < 0 ? target : smoothed + (target - smoothed) * (1 - Math.exp(-dt / 0.11));
    const p = smoothed;
    const intro = easeOutExpo(Math.min(1, (now - startedAt) / 2200));
    pointer.lerp(pointerTarget, 1 - Math.exp(-dt / 0.35));

    // Hero phase: the copy and portrait step aside.
    const leave = clamp01(p / HERO_PHASE);
    stage.style.setProperty("--leave", leave.toFixed(4));
    copy.style.opacity = String(1 - leave);
    copy.style.transform = `translate3d(0, ${(-leave * 60).toFixed(2)}px, 0)`;
    if (portrait) portrait.style.transform = `translate3d(0, ${(leave * 105).toFixed(2)}%, 0)`;
    if (hint) hint.style.opacity = String(clamp01(1 - leave * 3));

    // Gallery phase: the wall turns one project at a time and settles, centred.
    const turns = Math.max(1, itemCount - 1);
    const position = clamp01((p - HERO_PHASE * 0.7) / (1 - HERO_PHASE * 0.7)) * turns;
    const whole = Math.min(turns - 1, Math.floor(position));
    const fraction = position - whole;
    const turn = (whole + (position >= turns ? 1 : smoothstep(clamp01((fraction - 0.3) / 0.4)))) * STEP;
    const restOffset = stacked ? 0 : (rtl ? 0.55 : -0.55) * (1 - leave);
    ring.rotation.y = (rtl ? 1 : -1) * turn + restOffset + pointer.x * 0.05 + (1 - intro) * (rtl ? -1.2 : 1.2);
    camera.position.set(0, 0.35 + pointer.y * 0.12, (1 - leave) * 1.4);
    camera.lookAt(0, 0.1 - leave * 0.25, -radius);

    let front = 0;
    let best = -Infinity;
    for (const screen of screens) {
      screen.getWorldPosition(world);
      const facing = -world.z / radius - Math.abs(world.x) / radius;
      if (facing > best) {
        best = facing;
        front = screen.userData.itemIndex as number;
      }
    }
    caption.style.opacity = String(clamp01((p - HERO_PHASE * 0.85) * 8));
    caption.toggleAttribute("inert", p < HERO_PHASE * 0.85);
    if (front !== lastFront) {
      lastFront = front;
      onFront(front);
    }

    if (finePointer) {
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(screens, false)[0];
      hovered = hit ? (hit.object as Mesh) : null;
      canvas.style.cursor = hovered ? "pointer" : "";
    }

    let busy = Math.abs(target - smoothed) > 0.0002 || intro < 1 || pointer.distanceToSquared(pointerTarget) > 1e-6;
    for (const screen of screens) {
      const data = screen.userData as { itemIndex: number; hover: number };
      const hoverGoal = hovered === screen ? 1 : 0;
      data.hover += (hoverGoal - data.hover) * (1 - Math.exp(-dt / 0.12));
      if (Math.abs(hoverGoal - data.hover) > 0.002) busy = true;
      screen.getWorldPosition(world);
      const facing = clamp01(-world.z / radius);
      const uniforms = (screen.material as ShaderMaterial).uniforms as ScreenUniforms;
      uniforms.glow.value = facing * facing * 0.8 + data.hover * 0.4 + (data.itemIndex === front && p > HERO_PHASE ? 0.25 : 0);
      const reveal = revealStart.get(uniforms);
      if (reveal !== undefined && uniforms.ready.value < 1) {
        uniforms.ready.value = easeOutExpo(clamp01((now - reveal) / 1100));
        busy = true;
      }
      screen.parent?.scale.setScalar(1 + data.hover * 0.04);
    }

    renderer.render(scene, camera);
    // Render on demand: once everything has settled the GPU does no work at all.
    continuous = busy;
    if (busy) schedule();
  }

  function schedule() {
    if (disposed || frame || !inView || document.hidden) return;
    frame = requestAnimationFrame(render);
  }
  function wake() {
    if (frame) return;
    continuous = false;
    last = performance.now();
    schedule();
  }
  function stop() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  }

  const viewObserver = new IntersectionObserver(([entry]) => {
    inView = Boolean(entry?.isIntersecting);
    if (inView) {
      last = performance.now();
      schedule();
    } else stop();
  });
  viewObserver.observe(stage);
  function handleVisibility() {
    if (document.hidden) stop();
    else {
      last = performance.now();
      schedule();
    }
  }
  document.addEventListener("visibilitychange", handleVisibility);
  schedule();

  return {
    dispose() {
      disposed = true;
      stop();
      viewObserver.disconnect();
      resizeObserver.disconnect();
      themeObserver.disconnect();
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("scroll", wake);
      canvas.removeEventListener("click", handleClick);
      geometry.dispose();
      materials.forEach((material) => material.dispose());
      textures.forEach((texture) => texture.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      [copy, portrait, hint, caption].forEach((element) => element?.removeAttribute("style"));
      stage.style.removeProperty("--leave");
    },
  };
}
