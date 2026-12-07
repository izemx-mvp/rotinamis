/**
 * Client-only, lazily loaded entry points for the three 3D moments. Nothing from three.js is
 * imported by this file: the scenes live in their own chunks and only load after hydration,
 * once the page is idle, and only when detect3DCapability() allows it. The static image stays
 * in place underneath as the fallback.
 */
import { Component, lazy, Suspense, useRef, useState, type ReactNode } from "react";
import { ClientOnly } from "@tanstack/react-router";

import { use3DCapable, useInViewport } from "./capability";
import type { LampPreset } from "./lamp-presets";

const HeroLampScene = lazy(() => import("./hero-lamp-scene"));
const CannageScene = lazy(() => import("./cannage-scene"));
const ProductLampScene = lazy(() => import("./product-lamp-scene"));

/** Any WebGL / chunk error silently falls back to the static image. */
class SilentBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override componentDidCatch(error: unknown) {
    console.warn("[3D] désactivé :", error);
  }
  override render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function HeroLamp3D({
  heroRef,
  onReady,
}: {
  heroRef: React.RefObject<HTMLElement | null>;
  onReady: () => void;
}) {
  const capable = use3DCapable();
  const [ready, setReady] = useState(false);
  const visible = useInViewport(heroRef, "0px");
  return (
    <ClientOnly>
      {capable ? (
        <div className="home-hero-canvas" data-ready={ready} aria-hidden="true">
          <SilentBoundary>
            <Suspense fallback={null}>
              <HeroLampScene
                heroRef={heroRef}
                active={visible}
                onReady={() => {
                  setReady(true);
                  onReady();
                }}
              />
            </Suspense>
          </SilentBoundary>
        </div>
      ) : null}
    </ClientOnly>
  );
}

export function Cannage3D({ hostRef }: { hostRef: React.RefObject<HTMLElement | null> }) {
  const capable = use3DCapable();
  const [ready, setReady] = useState(false);
  const visible = useInViewport(hostRef);
  return (
    <ClientOnly>
      {capable ? (
        <div className="matieres-canvas" data-ready={ready} aria-hidden="true">
          <SilentBoundary>
            <Suspense fallback={null}>
              <CannageScene hostRef={hostRef} active={visible} onReady={() => setReady(true)} />
            </Suspense>
          </SilentBoundary>
        </div>
      ) : null}
    </ClientOnly>
  );
}

/** Whether the "Voir en 3D" toggle should be offered (null until known, client only). */
export function useCan3D() {
  return use3DCapable(false);
}

export function ProductLamp3D({ preset, color }: { preset: LampPreset; color: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInViewport(ref);
  const [ready, setReady] = useState(false);
  return (
    <div ref={ref} className="absolute inset-0" aria-hidden="true">
      {!ready && (
        <div className="absolute inset-0 grid place-items-center text-sm text-mist">
          Préparation du modèle 3D…
        </div>
      )}
      <ClientOnly>
        <SilentBoundary>
          <Suspense fallback={null}>
            <ProductLampScene
              preset={preset}
              color={color}
              active={visible}
              onReady={() => setReady(true)}
            />
          </Suspense>
        </SilentBoundary>
      </ClientOnly>
    </div>
  );
}
