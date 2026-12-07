import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

import { heroLantern } from "./lamp-presets";
import {
  FrameDriver,
  WovenLamp,
  getSoftDotTexture,
  makeAdditiveGlow,
  type LampDimmer,
} from "./woven-lamp";
import { isMobileViewport } from "./capability";

const DEG = Math.PI / 180;
const LAMP_LIGHT_Y = 0; // bulb sits at the lamp's local origin height (see buildLampGeometry)

/**
 * The wall behind the lamp. It only adds the light coming from the bulb — the warm pool and the
 * woven shadow pattern — on top of the page's own indigo background: ambient light is removed in
 * the shader and the output is blended additively without touching the canvas alpha.
 */
function LightWall({
  z,
  lightWorld,
  dimmer,
}: {
  z: number;
  lightWorld: THREE.Vector3;
  dimmer: LampDimmer;
}) {
  const material = useMemo(() => {
    const m = new THREE.MeshLambertMaterial({ color: new THREE.Color("#F7B16A") });
    const uLight = { value: lightWorld };
    const uDim = { value: 1 };
    m.userData["uDim"] = uDim;
    m.onBeforeCompile = (shader) => {
      shader.uniforms["uLightPos"] = uLight;
      shader.uniforms["uDim"] = uDim;
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vWorldPos;")
        .replace(
          "#include <worldpos_vertex>",
          "#include <worldpos_vertex>\nvWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;",
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          "#include <common>\nvarying vec3 vWorldPos;\nuniform vec3 uLightPos;\nuniform float uDim;",
        )
        .replace(
          "#include <aomap_fragment>",
          [
            "#include <aomap_fragment>",
            "reflectedLight.indirectDiffuse = vec3(0.0);",
            // A compact pool of light centred on the lamp (slightly taller than wide).
            "vec2 wv = vWorldPos.xy - uLightPos.xy;",
            "float wd = length(vec2(wv.x, wv.y * 1.25));",
            "float pool = exp(-wd * wd / 3.1) * 0.9 + exp(-wd * wd / 0.6) * 0.3;",
            // Soften the weave shadow: some light always reaches the wall (bounce, bulb size),
            // and more of it the further we are from the lamp, so the pattern fades out softly.
            "float fillAmt = mix(0.2, 0.7, smoothstep(0.5, 2.8, wd));",
            "vec3 fill = vec3(1.0, 0.6, 0.33) * 0.55 * uDim;",
            "reflectedLight.directDiffuse = (reflectedLight.directDiffuse * (1.0 - fillAmt) + fill * fillAmt) * pool;",
          ].join("\n"),
        );
    };
    // Glow-only layer with correct alpha (see makeAdditiveGlow). The wall keeps depth writes off
    // but is drawn first (renderOrder) so the lamp still covers it.
    return makeAdditiveGlow(m);
  }, [lightWorld]);
  useEffect(() => () => material.dispose(), [material]);
  useFrame(() => {
    const uDim = material.userData["uDim"] as { value: number } | undefined;
    if (uDim) uDim.value = dimmer.current;
  });
  return (
    <mesh position={[0, 0, z]} receiveShadow material={material} renderOrder={-1}>
      <planeGeometry args={[40, 24]} />
    </mesh>
  );
}

/** Dust motes: they only show where the lamp light reaches them. */
function LitDust({
  count,
  spread,
  dimmer,
}: {
  count: number;
  spread: [number, number, number];
  dimmer: LampDimmer;
}) {
  const ref = useRef<THREE.Points>(null);
  const texture = useMemo(() => getSoftDotTexture(), []);
  const material = useMemo(
    () =>
      makeAdditiveGlow(
        new THREE.PointsMaterial({
          map: texture,
          vertexColors: true,
          size: 0.045,
          sizeAttenuation: true,
        }),
      ),
    [texture],
  );
  useEffect(() => () => material.dispose(), [material]);
  const { positions, colors, speeds, phases } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    const phases = new Float32Array(count);
    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * spread[0];
      positions[i * 3 + 1] = (Math.random() - 0.5) * spread[1];
      positions[i * 3 + 2] = (Math.random() - 0.5) * spread[2];
      speeds[i] = 0.015 + Math.random() * 0.05;
      phases[i] = Math.random() * Math.PI * 2;
    }
    return { positions, colors, speeds, phases };
  }, [count, spread]);

  useFrame(({ clock }, delta) => {
    const points = ref.current;
    if (!points) return;
    const pos = points.geometry.attributes["position"] as THREE.BufferAttribute;
    const col = points.geometry.attributes["color"] as THREE.BufferAttribute;
    const p = pos.array as Float32Array;
    const c = col.array as Float32Array;
    const t = clock.elapsedTime;
    const step = Math.min(delta, 0.05);
    const dim = dimmer.current;
    for (let i = 0; i < count; i += 1) {
      const ix = i * 3;
      const ph = phases[i] ?? 0;
      // Slow Brownian drift with a gentle updraft from the bulb's heat.
      p[ix] = (p[ix] ?? 0) + Math.sin(t * 0.21 + ph) * 0.0016;
      p[ix + 1] = (p[ix + 1] ?? 0) + (speeds[i] ?? 0.03) * step;
      p[ix + 2] = (p[ix + 2] ?? 0) + Math.cos(t * 0.17 + ph) * 0.0012;
      if ((p[ix + 1] ?? 0) > spread[1] / 2) p[ix + 1] = -spread[1] / 2;
      const dx = p[ix] ?? 0;
      const dy = (p[ix + 1] ?? 0) - LAMP_LIGHT_Y;
      const dz = p[ix + 2] ?? 0;
      const d2 = dx * dx + dy * dy + dz * dz;
      // Lit by proximity to the bulb, twinkling as the motes turn.
      const lit = Math.exp(-d2 / 2.2) * (0.55 + 0.45 * Math.sin(t * 1.3 + ph * 3));
      const v = lit * dim;
      c[ix] = v;
      c[ix + 1] = v * 0.78;
      c[ix + 2] = v * 0.48;
    }
    pos.needsUpdate = true;
    col.needsUpdate = true;
  });

  return (
    <points ref={ref} material={material}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
    </points>
  );
}

function LampRig({
  heroRef,
  dimmer,
  mobile,
  lightWorld,
}: {
  heroRef: React.RefObject<HTMLElement | null>;
  dimmer: LampDimmer;
  mobile: boolean;
  lightWorld: THREE.Vector3;
}) {
  const pivot = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0, vx: 0, vy: 0, lastX: 0, lastY: 0, seen: false });
  // Damped pendulum state (angles in radians, velocities in rad/s).
  const swing = useRef({ z: 2 * DEG, vz: 0, x: 0, vx: 0, twist: 0, vtwist: 0 });
  const { viewport } = useThree();

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      const x = (event.clientX / window.innerWidth) * 2 - 1;
      const y = (event.clientY / window.innerHeight) * 2 - 1;
      const p = pointer.current;
      if (p.seen) {
        p.vx += x - p.lastX;
        p.vy += y - p.lastY;
      }
      p.x = x;
      p.y = y;
      p.lastX = x;
      p.lastY = y;
      p.seen = true;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  const narrow = viewport.width < 6;
  const baseX = narrow ? 0.35 : Math.min(viewport.width * 0.24, 3.1);
  const baseY = narrow ? 0.95 : 0.3;
  const scale = narrow ? 0.62 : 1;
  const cable = 3.4; // pivot distance above the lamp centre
  const pivotY = baseY + cable;

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 1 / 30);
    const t = clock.elapsedTime;
    const hero = heroRef.current;
    const height = hero?.offsetHeight ?? window.innerHeight;
    const progress = Math.min(1, Math.max(0, window.scrollY / Math.max(1, height)));
    dimmer.current = 1 - 0.7 * progress;

    const s = swing.current;
    const p = pointer.current;
    // Pendulum: ω² = g / L. A faint room draught keeps it alive; pointer movement nudges it.
    const omega2 = 9.81 / (cable * 2.2);
    const damping = 0.55;
    const draughtZ = 0.006 * Math.sin(t * 0.37) + 0.004 * Math.sin(t * 0.91 + 1.7);
    const draughtX = 0.004 * Math.sin(t * 0.29 + 0.6);
    const pushZ = -p.vx * 0.9;
    const pushX = p.vy * 0.5;
    p.vx *= 0.82;
    p.vy *= 0.82;
    s.vz += (-omega2 * s.z - damping * s.vz + draughtZ + pushZ) * dt;
    s.vx += (-omega2 * s.x - damping * s.vx + draughtX + pushX) * dt;
    s.z += s.vz * dt;
    s.x += s.vx * dt;
    s.z = Math.max(-7 * DEG, Math.min(7 * DEG, s.z));
    s.x = Math.max(-5 * DEG, Math.min(5 * DEG, s.x));
    // Cord torsion: a slow, springy twist rather than a constant spin.
    s.vtwist += (-0.35 * s.twist - 0.25 * s.vtwist + 0.02 * Math.sin(t * 0.23) + pushZ * 0.4) * dt;
    s.twist += s.vtwist * dt;

    if (pivot.current) {
      pivot.current.position.y = pivotY + progress * 2.4;
      pivot.current.rotation.z = s.z;
      pivot.current.rotation.x = s.x;
    }
    if (body.current) {
      body.current.rotation.y = 0.35 + s.twist;
      body.current.updateWorldMatrix(true, false);
      lightWorld.set(0, 0, 0);
      body.current.localToWorld(lightWorld);
    }
  });

  return (
    <group ref={pivot} position={[baseX, pivotY, 0]}>
      <group position={[0, -cable, 0]} scale={scale}>
        <group ref={body}>
          <WovenLamp
            preset={heroLantern}
            color="#A8743C"
            density={mobile ? 0.65 : 1}
            dimmer={dimmer}
            lightIntensity={mobile ? 9 : 11}
            castShadow={!mobile}
          />
        </group>
        <LitDust count={mobile ? 120 : 320} spread={[5, 5.5, 3]} dimmer={dimmer} />
      </group>
    </group>
  );
}

function Ready({ onReady }: { onReady: () => void }) {
  const fired = useRef(false);
  useFrame(() => {
    if (fired.current) return;
    fired.current = true;
    onReady();
  });
  return null;
}

export default function HeroLampScene({
  heroRef,
  active,
  onReady,
}: {
  heroRef: React.RefObject<HTMLElement | null>;
  active: boolean;
  onReady: () => void;
}) {
  const dimmer = useRef(1);
  const mobile = useMemo(() => isMobileViewport(), []);
  return (
    <Canvas
      aria-hidden="true"
      dpr={[1, 1.75]}
      frameloop="demand"
      shadows={mobile ? false : { type: THREE.PCFShadowMap }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ position: [0, 0, 7.5], fov: 35 }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        gl.outputColorSpace = THREE.SRGBColorSpace;
      }}
    >
      {/* Cool night ambience for the outside of the lamp (removed on the wall). */}
      <ambientLight intensity={0.32} color="#6E66C8" />
      {/* Soft top light: grazes the weave from above, adds nothing to the vertical wall. */}
      <directionalLight position={[-0.6, 6, -0.05]} intensity={0.7} color="#C9C2FF" />
      <LampRigWithWall heroRef={heroRef} dimmer={dimmer} mobile={mobile} />
      <FrameDriver active={active} />
      <Ready onReady={onReady} />
    </Canvas>
  );
}

function LampRigWithWall(props: {
  heroRef: React.RefObject<HTMLElement | null>;
  dimmer: LampDimmer;
  mobile: boolean;
}) {
  const lightWorld = useMemo(() => new THREE.Vector3(2.5, 0.3, 0), []);
  return (
    <>
      <LightWall z={-1.9} lightWorld={lightWorld} dimmer={props.dimmer} />
      <LampRig {...props} lightWorld={lightWorld} />
    </>
  );
}
