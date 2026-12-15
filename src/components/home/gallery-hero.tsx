"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";

import { ActionLink } from "@/components/ui/action-link";
import type { HeroViewModel, ProjectCardViewModel } from "@/features/site/view-models";

import styles from "./gallery-hero.module.css";

const MAX_SCREENS = 6;
const SLOW_KEY = "ah-gallery-slow";

/**
 * Hero with a wall of project screens around the visitor. The copy, portrait and
 * caption are server-rendered and complete on their own; the Three.js wall is a
 * progressive layer that loads after first paint, only when WebGL is available
 * and the visitor has not asked for reduced motion.
 */
export function GalleryHero({ hero, projects }: { hero: HeroViewModel; projects: readonly ProjectCardViewModel[] }) {
  const items = projects.slice(0, MAX_SCREENS);
  const router = useRouter();
  const wrapRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLParagraphElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [front, setFront] = useState(0);
  const itemsKey = items.map((item) => `${item.id}:${item.cover.src}`).join("|");

  useEffect(() => {
    const wrap = wrapRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const copy = copyRef.current;
    const caption = captionRef.current;
    if (!wrap || !stage || !canvas || !copy || !caption || items.length < 2) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    let tooSlow = false;
    try {
      tooSlow = window.sessionStorage.getItem(SLOW_KEY) === "1";
    } catch {}
    if (motion.matches || connection?.saveData || tooSlow) return;

    let cancelled = false;
    let dispose: (() => void) | undefined;
    const start = async () => {
      const { createGalleryScene, supportsWebGL } = await import("./gallery-scene");
      if (cancelled || !supportsWebGL()) return;
      const scene = createGalleryScene({
        elements: { wrap, stage, canvas, copy, caption, portrait: portraitRef.current, hint: hintRef.current },
        items: items.map((item) => ({ src: item.cover.src, focus: item.cover.focus })),
        rtl: hero.locale === "ar",
        onFront: setFront,
        onSelect: (index) => {
          const target = items[index];
          if (target) router.push(target.href);
        },
        onSlow: () => {
          // This device cannot keep the wall smooth: keep the static hero for this visit.
          try {
            window.sessionStorage.setItem(SLOW_KEY, "1");
          } catch {}
          dispose?.();
          dispose = undefined;
          setActive(false);
        },
      });
      if (!scene) return;
      dispose = scene.dispose;
      setActive(true);
    };

    // Wait until the page is idle so the hero copy and portrait paint first.
    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(() => void start(), { timeout: 1500 })
      : window.setTimeout(() => void start(), 300);
    const handleMotionChange = () => {
      if (!motion.matches) return;
      dispose?.();
      dispose = undefined;
      setActive(false);
    };
    motion.addEventListener("change", handleMotionChange);

    return () => {
      cancelled = true;
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
      motion.removeEventListener("change", handleMotionChange);
      dispose?.();
      setActive(false);
    };
    // itemsKey captures the item list; the router is stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemsKey, hero.locale]);

  const [firstLine, ...restLines] = hero.title.split("\n");
  const current = items[front] ?? items[0];
  const count = new Intl.NumberFormat(hero.locale, { minimumIntegerDigits: 2 });

  return (
    <div
      ref={wrapRef}
      className={styles.wrap}
      data-active={active || undefined}
      style={{ "--screens": items.length } as CSSProperties}
    >
      <section ref={stageRef} className={styles.stage} aria-labelledby="hero-title">
        <canvas ref={canvasRef} className={styles.scene} aria-hidden="true" />

        {hero.profile ? (
          <div ref={portraitRef} className={styles.portrait}>
            <Image
              src={hero.profile.src}
              width={hero.profile.width}
              height={hero.profile.height}
              alt={hero.profile.alt}
              sizes="(max-width: 767px) 70vw, 34vw"
              loading="eager"
              preload
            />
          </div>
        ) : null}

        <div ref={copyRef} className={styles.copy}>
          <p className={styles.eyebrow}>
            <i aria-hidden="true" />
            {hero.eyebrow}
          </p>
          <h1 id="hero-title" className={styles.title}>
            <span>{firstLine}</span>
            {restLines.length ? " " : null}
            {restLines.length ? <span className={styles.titleMuted}>{restLines.join(" ")}</span> : null}
          </h1>
          <p className={styles.summary}>{hero.summary}</p>
          <div className={styles.actions}>
            <ActionLink href={hero.primaryAction.href}>{hero.primaryAction.label}</ActionLink>
            <ActionLink href={hero.secondaryAction.href} variant="secondary">
              {hero.secondaryAction.label}
            </ActionLink>
          </div>
        </div>

        {hero.galleryHint ? (
          <p ref={hintRef} className={styles.hint} aria-hidden="true">
            <i />
            {hero.galleryHint}
          </p>
        ) : null}

        <div ref={captionRef} className={styles.caption} inert>
          {active && current ? (
            <>
              <span className={styles.captionIndex} dir="ltr">
                {count.format(front + 1)} / {count.format(items.length)}
              </span>
              <Link href={current.href} className={styles.captionTitle}>
                {current.title}
              </Link>
              <span className={styles.captionType}>{current.projectType}</span>
            </>
          ) : null}
        </div>
      </section>
    </div>
  );
}
