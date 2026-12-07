import { useEffect, useState } from "react";

type NavigatorWithHints = Navigator & {
  connection?: { saveData?: boolean };
  deviceMemory?: number;
};

let cached: boolean | undefined;

/**
 * Whether the visitor gets the WebGL layer. False when: prefers-reduced-motion, Save-Data,
 * WebGL unavailable, or a mobile device with ≤ 4 logical cores.
 */
export function detect3DCapability(): boolean {
  if (cached !== undefined) return cached;
  if (typeof window === "undefined") return false;
  const nav = navigator as NavigatorWithHints;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const saveData = nav.connection?.saveData === true;
  const mobile = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;
  const lowEndMobile = mobile && (nav.hardwareConcurrency ?? 2) <= 4;
  let webgl = false;
  if (!reducedMotion && !saveData && !lowEndMobile) {
    try {
      const canvas = document.createElement("canvas");
      webgl = Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
    } catch {
      webgl = false;
    }
  }
  cached = !reducedMotion && !saveData && !lowEndMobile && webgl;
  return cached;
}

export function isMobileViewport() {
  return (
    typeof window !== "undefined" &&
    (window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768)
  );
}

/**
 * null during SSR and the first client render, then true/false. When `afterLoad` is set the
 * answer is delayed until the page has loaded and the main thread is idle, so the 3D chunk
 * never competes with the LCP image.
 */
export function use3DCapable(afterLoad = true): boolean | null {
  const [capable, setCapable] = useState<boolean | null>(null);
  useEffect(() => {
    let cancelled = false;
    const decide = () => {
      if (!cancelled) setCapable(detect3DCapability());
    };
    if (!afterLoad) {
      decide();
      return () => {
        cancelled = true;
      };
    }
    const idle = () => {
      const ric = (
        window as Window & { requestIdleCallback?: (cb: () => void, o?: object) => number }
      ).requestIdleCallback;
      if (ric) ric(decide, { timeout: 2500 });
      else window.setTimeout(decide, 600);
    };
    if (document.readyState === "complete") idle();
    else window.addEventListener("load", idle, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener("load", idle);
    };
  }, [afterLoad]);
  return capable;
}

/** True while the element is (nearly) on screen. Drives frameloop="demand". */
export function useInViewport<T extends Element>(
  ref: React.RefObject<T | null>,
  rootMargin = "120px",
) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(Boolean(entry?.isIntersecting)),
      {
        rootMargin,
      },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, rootMargin]);
  return visible;
}
