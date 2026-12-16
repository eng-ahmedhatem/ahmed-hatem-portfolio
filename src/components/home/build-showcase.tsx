"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import type { BuildShowcaseViewModel } from "@/features/site/view-models";
import { focusPosition } from "@/lib/media-focus";

import styles from "./build-showcase.module.css";

const toolIcons = [
  <path key="pay" d="M3 7.5A1.5 1.5 0 0 1 4.5 6h15A1.5 1.5 0 0 1 21 7.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 16.5Zm0 3h18M7 15h3" />,
  <path key="crm" d="M9 12.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4ZM3.5 19a5.5 5.5 0 0 1 11 0M16 6.2a3 3 0 0 1 0 5.6M17.5 19a5.5 5.5 0 0 0-2-4.2" />,
  <path key="chat" d="M4 19.5l1.3-3.6A7.5 7.5 0 1 1 8.2 18.6Z" />,
  <path key="sheet" d="M5.5 4h13A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-13A1.5 1.5 0 0 1 5.5 4ZM4 10h16M4 15h16M10 4v16" />,
];

// From each tool chip (corners of the rig) to the edge of the browser.
const wireRoutes = [
  "M14 20 C 22 20, 20 34, 25 34",
  "M14 76 C 22 76, 20 62, 25 62",
  "M136 22 C 128 22, 130 36, 125 36",
  "M136 78 C 128 78, 130 64, 125 64",
];

/**
 * "Build → connect → automate" as one scroll-driven scene. The server-rendered
 * markup is the finished state (every step and the completed rig are visible);
 * GSAP only takes over when motion is allowed, so nothing depends on hydration.
 */
export function BuildShowcase({ view }: { view: BuildShowcaseViewModel }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [enhanced, setEnhanced] = useState(false);
  const steps = view.steps.slice(0, 3);
  const tools = view.tools.slice(0, 4);
  const events = view.events.slice(0, 4);
  const rtl = view.locale === "ar";

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;
    let cancelled = false;
    let revert: (() => void) | undefined;
    let stopPulses: (() => void) | undefined;

    void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([{ gsap }, { ScrollTrigger }]) => {
      const wrap = wrapRef.current;
      if (cancelled || !wrap) return;
      gsap.registerPlugin(ScrollTrigger);
      setEnhanced(true);
      // Let React commit the pinned layout before measuring it.
      requestAnimationFrame(() => {
        if (cancelled) return;
        const context = gsap.context(() => {
          const q = gsap.utils.selector(wrap);
          const panels = q("[data-panel]");
          const bars = q("[data-bar]");
          const wirePaths = Array.from(wrap.querySelectorAll<SVGPathElement>("[data-wire] path"));
          const sketch = Array.from(wrap.querySelectorAll<SVGGeometryElement>("[data-sketch] rect, [data-sketch] line"));
          [...wirePaths, ...sketch].forEach((shape) => {
            const length = shape.getTotalLength();
            gsap.set(shape, { strokeDasharray: length, strokeDashoffset: length });
          });
          gsap.set(panels.slice(1), { autoAlpha: 0, y: 40 });
          gsap.set(q("[data-tool]"), { autoAlpha: 0, scale: 0.9 });
          gsap.set(q("[data-event]"), { autoAlpha: 0, y: 16 });
          gsap.set(q("[data-shot]"), { clipPath: "inset(0% 0% 100% 0%)" });
          gsap.set(bars, { scaleX: 0 });

          // The browser leans back while the section arrives, then faces the visitor.
          gsap.fromTo(
            q("[data-browser]"),
            { rotateY: rtl ? 16 : -16, rotateX: 6, scale: 0.88, autoAlpha: 0.5 },
            { rotateY: 0, rotateX: 0, scale: 1, autoAlpha: 1, ease: "none", scrollTrigger: { trigger: wrap, start: "top 85%", end: "top top", scrub: 0.6 } },
          );

          const timeline = gsap.timeline({
            defaults: { ease: "power2.inOut" },
            scrollTrigger: { trigger: wrap, start: "top top", end: "bottom bottom", scrub: 0.8 },
          });
          const swap = (from: number, to: number, at: number) => {
            timeline
              .to(panels[from]!, { autoAlpha: 0, y: -40, duration: 0.4 }, at)
              .to(panels[to]!, { autoAlpha: 1, y: 0, duration: 0.5 }, at + 0.25);
          };

          // Build: the wireframe draws itself, then the real site wipes in over it.
          timeline
            .to(sketch, { strokeDashoffset: 0, duration: 1.1, stagger: 0.05, ease: "none" }, 0.1)
            .to(q("[data-shot]"), { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1 }, 1.2)
            .to(q("[data-sketch]"), { autoAlpha: 0, duration: 0.4 }, 2.1)
            .to(bars[0]!, { scaleX: 1, duration: 2.8, ease: "none" }, 0);
          // Connect: the tools arrive and wire themselves to the site.
          swap(0, 1, 2.8);
          timeline
            .to(q("[data-tool]"), { autoAlpha: 1, scale: 1, duration: 0.45, stagger: 0.18 }, 3.1)
            .to(wirePaths, { strokeDashoffset: 0, duration: 0.8, stagger: 0.18, ease: "none" }, 3.35)
            .to(bars[1]!, { scaleX: 1, duration: 2.4, ease: "none" }, 2.8);
          // Automate: one order sets the chain off, step by step.
          swap(1, 2, 5.2);
          timeline
            .to(q("[data-event]"), { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.45, ease: "back.out(1.6)" }, 5.5)
            .to(bars[2]!, { scaleX: 1, duration: 2.2, ease: "none" }, 5.2)
            .to({}, { duration: 0.5 });

          // Pulses travel along the wires once they are connected; only while the section is on screen.
          const pulses = Array.from(wrap.querySelectorAll<SVGCircleElement>("[data-pulse]"));
          const lengths = wirePaths.map((path) => path.getTotalLength());
          const tick = (time: number) => {
            // GSAP can call this while the section is being torn down on navigation;
            // a non-finite length here throws and would take the next page down with it.
            if (cancelled || !Number.isFinite(time) || !wrap.isConnected) return;
            const live = timeline.progress() > 0.5;
            wirePaths.forEach((path, index) => {
              const pulse = pulses[index];
              const length = lengths[index];
              if (!pulse || !path.isConnected || length === undefined || !Number.isFinite(length) || length <= 0) return;
              const t = (time * 0.45 + index * 0.27) % 1;
              const point = path.getPointAtLength(length * (index % 2 ? t : 1 - t));
              pulse.setAttribute("cx", point.x.toFixed(2));
              pulse.setAttribute("cy", point.y.toFixed(2));
              pulse.style.opacity = live ? "0.95" : "0";
            });
          };
          ScrollTrigger.create({
            trigger: wrap,
            start: "top bottom",
            end: "bottom top",
            onToggle: ({ isActive }) => (isActive ? gsap.ticker.add(tick) : gsap.ticker.remove(tick)),
          });
          stopPulses = () => gsap.ticker.remove(tick);
          ScrollTrigger.refresh();
        }, wrap);
        // Sections above (the 3D hero gains scroll room once it starts, images load)
        // change the page height after measuring; re-measure when that happens.
        let pending = 0;
        let lastHeight = document.documentElement.scrollHeight;
        const resizeObserver = new ResizeObserver(() => {
          const height = document.documentElement.scrollHeight;
          if (height === lastHeight || pending) return;
          lastHeight = height;
          pending = window.setTimeout(() => {
            pending = 0;
            ScrollTrigger.refresh();
          }, 120);
        });
        resizeObserver.observe(document.body);
        revert = () => {
          stopPulses?.();
          resizeObserver.disconnect();
          window.clearTimeout(pending);
          context.revert();
        };
      });
    });

    const handleMotionChange = () => {
      if (!motion.matches) return;
      revert?.();
      revert = undefined;
      setEnhanced(false);
    };
    motion.addEventListener("change", handleMotionChange);
    return () => {
      cancelled = true;
      motion.removeEventListener("change", handleMotionChange);
      revert?.();
    };
  }, [rtl]);

  return (
    <div ref={wrapRef} className={styles.wrap} data-enhanced={enhanced || undefined} id="services">
      <section className={styles.stage} aria-labelledby="build-showcase-title">
        <div className={styles.copy}>
          <h2 id="build-showcase-title" className={styles.eyebrow}>
            <i aria-hidden="true" />
            {view.eyebrow}
          </h2>
          <ol className={styles.panels}>
            {steps.map((step) => (
              <li key={step.label} className={styles.panel} data-panel>
                <span className={styles.stepLabel}>{step.label}</span>
                <h3 className={styles.stepTitle}>{step.title}</h3>
                <p className={styles.stepDetail}>{step.detail}</p>
              </li>
            ))}
          </ol>
          <div className={styles.progress} aria-hidden="true">
            {steps.map((step) => (
              <span key={step.label}>
                {step.title.replace(/[.。]$/u, "")}
                <i><b data-bar /></i>
              </span>
            ))}
          </div>
        </div>

        <div className={styles.rig} aria-hidden="true">
          <svg className={styles.wires} viewBox="0 0 150 100" preserveAspectRatio="none" data-wire>
            {tools.map((tool, index) => <path key={tool} d={wireRoutes[index]} />)}
            {tools.map((tool) => <circle key={tool} r="0.9" data-pulse />)}
          </svg>

          <div className={styles.browser} data-browser>
            <div className={styles.bar}>
              <i /><i /><i />
              <span>{view.project?.title}</span>
            </div>
            <div className={styles.view}>
              <svg className={styles.sketch} viewBox="0 0 160 92" preserveAspectRatio="none" data-sketch>
                <line x1="8" y1="9" x2="40" y2="9" /><line x1="92" y1="9" x2="152" y2="9" />
                <rect x="8" y="20" width="76" height="8" rx="1" /><rect x="8" y="32" width="58" height="8" rx="1" />
                <rect x="8" y="46" width="60" height="3" rx="1" /><rect x="8" y="53" width="24" height="8" rx="4" />
                <rect x="94" y="20" width="58" height="42" rx="2" />
                <rect x="8" y="70" width="44" height="16" rx="2" /><rect x="58" y="70" width="44" height="16" rx="2" /><rect x="108" y="70" width="44" height="16" rx="2" />
              </svg>
              {view.project ? (
                <div className={styles.shot} data-shot>
                  <Image
                    src={view.project.cover.src}
                    width={view.project.cover.width}
                    height={view.project.cover.height}
                    alt=""
                    sizes="(max-width: 900px) 90vw, 50vw"
                    style={{ objectPosition: focusPosition(view.project.cover), transformOrigin: focusPosition(view.project.cover) }}
                  />
                </div>
              ) : null}
              <ul className={styles.events}>
                {events.map((event) => (
                  <li key={event} data-event>
                    <span className={styles.ok}>
                      <svg viewBox="0 0 16 16" width="12" height="12"><path d="M3.5 8.5l3 3 6-7" /></svg>
                    </span>
                    <span className={styles.eventText}>{event}</span>
                    <small>{view.eventTimeLabel}</small>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {tools.map((tool, index) => (
            <div key={tool} className={styles.tool} data-tool data-slot={index}>
              <span className={styles.toolIcon}>
                <svg viewBox="0 0 24 24" width="18" height="18">{toolIcons[index]}</svg>
              </span>
              {tool}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
