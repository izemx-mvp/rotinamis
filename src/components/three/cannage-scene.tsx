import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

import { FrameDriver } from "./woven-lamp";

/* -------------------------------------------------------------------------------------------
 * Interactive cannage: a full-screen quad whose fragment shader draws the octagonal cane weave
 * (horizontal + vertical strand pairs and two diagonals) in honey on indigo night, with a soft
 * light spot following the cursor and a slight ripple where the pointer passes.
 * ----------------------------------------------------------------------------------------- */

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform vec2 uRes;
  uniform vec2 uMouse;
  uniform float uTime;
  uniform float uEnergy;
  uniform float uCell;
  uniform vec3 uNight;
  uniform vec3 uHoney;
  uniform vec3 uGold;

  // Cylindrical strand profile: 0 outside, 1 at the centre line.
  float strand(float d, float w) {
    float x = clamp(d / w, 0.0, 1.0);
    return sqrt(max(0.0, 1.0 - x * x));
  }

  void main() {
    vec2 px = vUv * uRes;
    vec2 mousePx = uMouse * uRes;
    vec2 toMouse = px - mousePx;
    float dist = length(toMouse);

    // Ripple displacement around the pointer.
    float ripple = sin(dist * 0.045 - uTime * 3.2) * exp(-dist * 0.006) * 7.0 * uEnergy;
    px += normalize(toMouse + 0.0001) * ripple;

    vec2 p = px / uCell;
    vec2 f = fract(p) - 0.5;

    // Strand pairs on cell edges (H, V) and diagonals cutting the corners -> octagonal holes.
    float w = 0.085;
    // |f| = 0.44 in two neighbouring cells -> a pair of strands straddling each cell edge.
    float hA = strand(abs(abs(f.y) - 0.44), w);
    float vA = strand(abs(abs(f.x) - 0.44), w);
    float d1 = abs(f.x + f.y);
    float d2 = abs(f.x - f.y);
    float dg1 = strand(abs(d1 - 1.0) * 0.7071, 0.1);
    float dg2 = strand(abs(d2 - 1.0) * 0.7071, 0.1);

    // Over/under: each direction is brighter on alternating cells.
    vec2 cellId = floor(p);
    float checker = mod(cellId.x + cellId.y, 2.0);
    float h = hA * (0.82 + 0.18 * checker);
    float v = vA * (1.0 - 0.18 * checker);
    float diag = max(dg1, dg2) * 0.78;
    float weave = max(max(h, v), diag);

    // Light spot following the cursor + slow ambient drift.
    float spot = exp(-pow(dist / (uRes.y * 0.32), 2.0));
    float ambient = 0.22 + 0.06 * sin(uTime * 0.4 + vUv.x * 3.0);

    vec3 fibre = mix(uHoney * 0.55, uGold, spot * 0.55);
    float alpha = weave * (ambient + spot * 0.5);
    vec3 color = mix(uNight, fibre, clamp(alpha, 0.0, 1.0));
    color += uGold * spot * 0.05; // faint warm haze in the holes

    // Vignette towards the edges keeps text areas calm.
    float vig = smoothstep(1.15, 0.35, length((vUv - 0.5) * vec2(1.4, 1.0)));
    color = mix(uNight, color, 0.55 + 0.45 * vig);

    gl_FragColor = vec4(color, 1.0);
  }
`;

function CannagePlane({ hostRef }: { hostRef: React.RefObject<HTMLElement | null> }) {
  const { size } = useThree();
  const target = useRef(new THREE.Vector2(0.7, 0.55));
  const energy = useRef(0);
  const lastMove = useRef(0);

  const uniforms = useMemo(
    () => ({
      uRes: { value: new THREE.Vector2(1, 1) },
      uMouse: { value: new THREE.Vector2(0.7, 0.55) },
      uTime: { value: 0 },
      uEnergy: { value: 0 },
      uCell: { value: 46 },
      uNight: { value: new THREE.Color("#1F1B4D") },
      uHoney: { value: new THREE.Color("#B07D2E") },
      uGold: { value: new THREE.Color("#F8D48C") },
    }),
    [],
  );

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const onMove = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      target.current.set(
        (event.clientX - rect.left) / rect.width,
        1 - (event.clientY - rect.top) / rect.height,
      );
      lastMove.current = performance.now();
    };
    host.addEventListener("pointermove", onMove, { passive: true });
    return () => host.removeEventListener("pointermove", onMove);
  }, [hostRef]);

  useFrame(({ clock, gl }, delta) => {
    const t = clock.elapsedTime;
    const dpr = gl.getPixelRatio();
    uniforms.uRes.value.set(size.width * dpr, size.height * dpr);
    uniforms.uCell.value = 46 * dpr;
    uniforms.uTime.value = t;
    const idle = performance.now() - lastMove.current > 2500;
    if (idle) {
      // Gentle Lissajous drift when the pointer is away.
      target.current.set(0.5 + 0.3 * Math.sin(t * 0.21), 0.5 + 0.25 * Math.sin(t * 0.33 + 1.2));
    }
    const k = 1 - Math.exp(-delta * 3);
    const mouse = uniforms.uMouse.value;
    const before = mouse.clone();
    mouse.lerp(target.current, k);
    const speed = before.distanceTo(mouse) / Math.max(delta, 0.001);
    energy.current += (Math.min(1, speed * 0.8) - energy.current) * (1 - Math.exp(-delta * 4));
    uniforms.uEnergy.value = idle ? energy.current * 0.4 : energy.current;
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        depthWrite={false}
      />
    </mesh>
  );
}

export default function CannageScene({
  hostRef,
  active,
  onReady,
}: {
  hostRef: React.RefObject<HTMLElement | null>;
  active: boolean;
  onReady: () => void;
}) {
  return (
    <Canvas
      aria-hidden="true"
      dpr={[1, 1.75]}
      frameloop="demand"
      gl={{ antialias: false, alpha: false, powerPreference: "high-performance" }}
      onCreated={() => onReady()}
    >
      <CannagePlane hostRef={hostRef} />
      <FrameDriver active={active} />
    </Canvas>
  );
}
