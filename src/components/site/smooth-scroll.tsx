import { useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";

/**
 * Lenis smooth scrolling, loaded after hydration and skipped entirely when the visitor prefers
 * reduced motion. TanStack Router keeps ownership of scroll position and restoration.
 */
export function SmoothScroll() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches) return;
    let lenis: import("lenis").default | undefined;
    let frame = 0;
    let cancelled = false;
    void import("lenis").then(({ default: Lenis }) => {
      if (cancelled) return;
      lenis = new Lenis({
        lerp: 0.12,
        smoothWheel: true,
        anchors: { offset: -90 },
        // Let dialogs (drawer, mobile menu, lightbox) and horizontal scrollers scroll natively.
        prevent: (node: HTMLElement) =>
          Boolean(node.closest?.('[role="dialog"], [data-lenis-prevent]')),
      });
      (window as unknown as { __lenis?: typeof lenis }).__lenis = lenis;
      const raf = (time: number) => {
        lenis?.raf(time);
        frame = window.requestAnimationFrame(raf);
      };
      frame = window.requestAnimationFrame(raf);
    });
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frame);
      lenis?.destroy();
    };
  }, []);

  // New page = new document height; let Lenis re-measure (the router owns scroll position).
  useEffect(() => {
    const lenis = (window as unknown as { __lenis?: { resize: () => void } }).__lenis;
    lenis?.resize();
  }, [pathname]);

  return null;
}
