import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

import type { LampPreset } from "./lamp-presets";

/* -------------------------------------------------------------------------------------------
 * Procedural woven rattan pendant — built the way a basket-maker builds it.
 *
 *  1. Stakes: round rattan canes running from the bottom rim to the top rim.
 *  2. Weavers: flat rattan peel strips crossing diagonally in both directions. Each strip goes
 *     over then under the strips of the other direction (a true over/under lattice, computed
 *     on the surface coordinates so every crossing alternates).
 *  3. Bands: tight horizontal wraps of flat strips, like the dense belts on the real lanterns.
 *  4. Rims: thick wrapped canes at the top and bottom openings.
 *
 * Strips are swept with an elliptical cross-section that lies flat on the lamp surface, so they
 * catch light like real peel. Everything is merged into one geometry (one draw call). Vertex
 * colours carry fibre streaks, cane nodes and per-strand tone; a "glow" attribute drives the warm
 * light that passes through the thin fibres near the bulb.
 * ----------------------------------------------------------------------------------------- */

function makeRadiusFn(profile: LampPreset["profile"]) {
  const pts = [...profile].sort((a, b) => a[1] - b[1]);
  return (t: number) => {
    const clamped = Math.min(1, Math.max(0, t));
    let i = pts.findIndex(
      (_p, index) => index < pts.length - 1 && clamped <= (pts[index + 1]?.[1] ?? 1),
    );
    if (i < 0) i = pts.length - 2;
    const p0 = pts[Math.max(0, i - 1)]!;
    const p1 = pts[i]!;
    const p2 = pts[Math.min(pts.length - 1, i + 1)]!;
    const p3 = pts[Math.min(pts.length - 1, i + 2)]!;
    const span = p2[1] - p1[1] || 1;
    const u = (clamped - p1[1]) / span;
    const u2 = u * u;
    const u3 = u2 * u;
    return (
      0.5 *
      (2 * p1[0] +
        (-p0[0] + p2[0]) * u +
        (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * u2 +
        (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * u3)
    );
  };
}

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

type StrandKind = "stake" | "weaver" | "band" | "rim";

type Builder = {
  positions: number[];
  normals: number[];
  colors: number[];
  glow: number[];
  indices: number[];
};

const TRANSLUCENCY: Record<StrandKind, number> = {
  weaver: 1,
  band: 0.8,
  stake: 0.55,
  rim: 0.35,
};

/**
 * Sweeps an elliptical cross-section along a path lying on the lamp surface.
 * `thickness` is measured along the surface normal, `width` across the strip, on the surface.
 */
function sweep(
  b: Builder,
  path: THREE.Vector3[],
  surfaceNormals: THREE.Vector3[],
  opts: {
    width: number;
    thickness: number;
    closed: boolean;
    radial: number;
    kind: StrandKind;
    tone: number;
    random: () => number;
    light: THREE.Vector3;
    lightReach: number;
  },
) {
  const { width, thickness, closed, radial, kind, tone, random, light, lightReach } = opts;
  const n = path.length;
  const base = b.positions.length / 3;
  const T = new THREE.Vector3();
  const N = new THREE.Vector3();
  const B = new THREE.Vector3();
  const P = new THREE.Vector3();
  const nrm = new THREE.Vector3();

  // Fibre streak + node pattern along the strand (arc length based).
  const phaseA = random() * 100;
  const phaseB = random() * 100;
  const nodeSpacing = 0.55 + random() * 0.45;
  const nodeOffset = random() * nodeSpacing;
  let arc = 0;

  for (let i = 0; i < n; i += 1) {
    const prev = path[closed ? (i - 1 + n) % n : Math.max(0, i - 1)]!;
    const next = path[closed ? (i + 1) % n : Math.min(n - 1, i + 1)]!;
    const p = path[i]!;
    if (i > 0) arc += p.distanceTo(path[i - 1]!);
    T.subVectors(next, prev).normalize();
    N.copy(surfaceNormals[i]!);
    N.addScaledVector(T, -N.dot(T)).normalize();
    B.crossVectors(T, N).normalize();

    // Colour along the strand
    const streak =
      0.94 + 0.05 * Math.sin(arc * 41 + phaseA) + 0.03 * Math.sin(arc * 173 + phaseB);
    let node = 1;
    if (kind === "stake" || kind === "rim") {
      const d = ((arc + nodeOffset) % nodeSpacing) / nodeSpacing;
      const dn = Math.min(d, 1 - d) * nodeSpacing;
      node = 1 - 0.22 * Math.exp(-(dn * dn) / 0.00012);
    }
    const c = tone * streak * node;
    const dist = p.distanceTo(light) / lightReach;
    const g = TRANSLUCENCY[kind] * (0.04 + 0.96 * Math.exp(-dist * dist * 2.6));

    for (let k = 0; k < radial; k += 1) {
      const a = (k / radial) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      P.copy(p)
        .addScaledVector(N, (thickness / 2) * ca)
        .addScaledVector(B, (width / 2) * sa);
      nrm
        .copy(N)
        .multiplyScalar(ca / (thickness / 2))
        .addScaledVector(B, sa / (width / 2))
        .normalize();
      b.positions.push(P.x, P.y, P.z);
      b.normals.push(nrm.x, nrm.y, nrm.z);
      // Slightly darker edges and underside: peel is lighter on its glossy face.
      const face = 0.9 + 0.1 * Math.max(0, ca);
      b.colors.push(c * face, c * face * 0.97, c * face * 0.9);
      // Inner face (towards the bulb) receives more transmitted light.
      b.glow.push(g * (0.75 + 0.25 * Math.max(0, -ca)));
    }
  }

  const segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i += 1) {
    const i2 = (i + 1) % n;
    for (let k = 0; k < radial; k += 1) {
      const k2 = (k + 1) % radial;
      const a = base + i * radial + k;
      const bb = base + i2 * radial + k;
      const c2 = base + i2 * radial + k2;
      const d = base + i * radial + k2;
      b.indices.push(a, bb, d, bb, c2, d);
    }
  }
  if (!closed) {
    // Cap both ends with a fan so cut strips do not look hollow.
    for (const end of [0, n - 1]) {
      const centerIndex = b.positions.length / 3;
      const p = path[end]!;
      b.positions.push(p.x, p.y, p.z);
      const tangent = (end === 0 ? path[1]!.clone().sub(p) : p.clone().sub(path[n - 2]!))
        .normalize()
        .multiplyScalar(end === 0 ? -1 : 1);
      b.normals.push(tangent.x, tangent.y, tangent.z);
      b.colors.push(tone * 0.8, tone * 0.78, tone * 0.72);
      b.glow.push(0.1);
      for (let k = 0; k < radial; k += 1) {
        const k2 = (k + 1) % radial;
        const ring = base + end * radial;
        if (end === 0) b.indices.push(centerIndex, ring + k2, ring + k);
        else b.indices.push(centerIndex, ring + k, ring + k2);
      }
    }
  }
}

export function buildLampGeometry(preset: LampPreset, density = 1) {
  const radiusAt = makeRadiusFn(preset.profile);
  const h = preset.height;
  const yAt = (t: number) => (t - 0.5) * h;
  const random = seeded(11);
  const lightY = yAt(0.5);
  const light = new THREE.Vector3(0, lightY, 0);
  const maxR = Math.max(...preset.profile.map((p) => p[0]));
  const lightReach = Math.max(maxR, h * 0.5) * 1.05;

  const b: Builder = { positions: [], normals: [], colors: [], glow: [], indices: [] };

  const surfacePoint = (theta: number, t: number, offset = 0) => {
    const r = radiusAt(t);
    const e = 0.002;
    const slope = (radiusAt(t + e) - radiusAt(t - e)) / (2 * e * h); // dr/dy
    const normal = new THREE.Vector3(Math.cos(theta), -slope, Math.sin(theta)).normalize();
    const point = new THREE.Vector3(Math.cos(theta) * r, yAt(t), Math.sin(theta) * r);
    point.addScaledVector(normal, offset);
    return { point, normal };
  };

  const s = preset.strand; // base strand scale
  const stakeCount = Math.max(10, Math.round(preset.ribs * density));
  const weaverCount = Math.max(8, Math.round(preset.helix * density));
  const tone = () => 0.76 + random() * 0.26;
  const common = { random, light, lightReach };

  // 1. Stakes (round canes)
  const stakeSamples = Math.round(70 * Math.max(0.6, density));
  for (let i = 0; i < stakeCount; i += 1) {
    const theta = (i / stakeCount) * Math.PI * 2 + 0.01 * (random() - 0.5);
    const path: THREE.Vector3[] = [];
    const normals: THREE.Vector3[] = [];
    for (let k = 0; k <= stakeSamples; k += 1) {
      const t = 0.015 + (k / stakeSamples) * 0.97;
      const sp = surfacePoint(theta, t, 0);
      path.push(sp.point);
      normals.push(sp.normal);
    }
    sweep(b, path, normals, {
      width: s * 1.9,
      thickness: s * 1.7,
      closed: false,
      radial: 7,
      kind: "stake",
      tone: tone() * 0.95,
      ...common,
    });
  }

  // 2. Diagonal weavers (flat peel), true over/under lattice.
  // u = θ − 2π·turns·t is constant along "+" strands, v = θ + 2π·turns·t along "−" strands.
  // Crossings sit at u = 2πj/n, v = 2πk/n; the sign of cos(n·v/2)·(−1)^j alternates at every
  // crossing and is always opposite to the strand it crosses.
  const n = weaverCount;
  const twist = 2 * Math.PI * preset.turns;
  const crossingsPerStrand = 2 * preset.turns * n;
  const weaverSamples = Math.max(90, Math.round(crossingsPerStrand * 7 * Math.max(0.7, density)));
  const lift = s * 0.95; // over/under amplitude
  const bandHalf = preset.bandWidth ? preset.bandWidth / 2 : 0;
  const inBand = (t: number) =>
    (preset.bands ?? []).some((c) => Math.abs(t - c) < bandHalf + 0.004);

  for (const dir of [1, -1] as const) {
    for (let j = 0; j < n; j += 1) {
      const start = (j / n) * Math.PI * 2;
      let path: THREE.Vector3[] = [];
      let normals: THREE.Vector3[] = [];
      const flush = () => {
        if (path.length > 3) {
          sweep(b, path, normals, {
            width: s * 2.7,
            thickness: s * 0.55,
            closed: false,
            radial: 6,
            kind: "weaver",
            tone: tone(),
            ...common,
          });
        }
        path = [];
        normals = [];
      };
      for (let k = 0; k <= weaverSamples; k += 1) {
        const t = 0.03 + (k / weaverSamples) * 0.94;
        const theta = start + dir * twist * t;
        const other = dir > 0 ? theta + twist * t : theta - twist * t; // v for "+", u for "−"
        const parity = j % 2 === 0 ? 1 : -1;
        const sign = dir > 0 ? parity : -parity;
        const weave = sign * Math.cos((n * other) / 2);
        // Weavers sit outside the stakes; they dive under the bands (hidden there).
        const offset = s * 1.35 + lift * weave;
        if (inBand(t)) {
          flush();
          continue;
        }
        const sp = surfacePoint(theta, t, offset);
        path.push(sp.point);
        normals.push(sp.normal);
      }
      flush();
    }
  }

  // 3. Horizontal bands: tight wraps of flat strips.
  const bandRows = preset.bandRows ?? 5;
  for (const center of preset.bands ?? []) {
    for (let row = 0; row < bandRows; row += 1) {
      const t = center - bandHalf + (row + 0.5) * ((bandHalf * 2) / bandRows);
      const samples = 140;
      const path: THREE.Vector3[] = [];
      const normals: THREE.Vector3[] = [];
      for (let k = 0; k < samples; k += 1) {
        const theta = (k / samples) * Math.PI * 2;
        // Bands are woven over/under the stakes.
        const weave = Math.cos(theta * stakeCount * 0.5 + row * Math.PI);
        const sp = surfacePoint(theta, t, s * 1.45 + s * 0.45 * weave);
        path.push(sp.point);
        normals.push(sp.normal);
      }
      sweep(b, path, normals, {
        width: ((bandHalf * 2) / bandRows) * h * 0.92,
        thickness: s * 0.6,
        closed: true,
        radial: 6,
        kind: "band",
        tone: tone() * 0.97,
        ...common,
      });
    }
  }

  // 4. Rims: thick wrapped canes at both openings.
  for (const t of preset.rings.length ? [preset.rings[0]!, preset.rings[preset.rings.length - 1]!] : [0.02, 0.98]) {
    const samples = 120;
    const path: THREE.Vector3[] = [];
    const normals: THREE.Vector3[] = [];
    for (let k = 0; k < samples; k += 1) {
      const theta = (k / samples) * Math.PI * 2;
      const wrap = 0.25 * s * Math.sin(theta * 90); // binding wrap bumps
      const sp = surfacePoint(theta, t, s * 1.6 + wrap);
      path.push(sp.point);
      normals.push(sp.normal);
    }
    sweep(b, path, normals, {
      width: s * 3.4,
      thickness: s * 3,
      closed: true,
      radial: 10,
      kind: "rim",
      tone: tone() * 0.9,
      ...common,
    });
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(b.positions, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(b.normals, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(b.colors, 3));
  geometry.setAttribute("glow", new THREE.Float32BufferAttribute(b.glow, 1));
  geometry.setIndex(b.indices);
  geometry.computeBoundingSphere();

  return {
    geometry,
    topY: yAt(1),
    topRadius: radiusAt(0.985),
    bottomRadius: radiusAt(0.015),
    lightY,
  };
}

/**
 * Rattan material: satin peel (physical sheen), per-vertex fibre colour, and a warm emissive
 * term standing for light transmitted through the thin strips near the bulb.
 */
export function createRattanMaterial(color: string) {
  const material = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(color),
    roughness: 0.58,
    metalness: 0,
    sheen: 0.3,
    sheenRoughness: 0.5,
    sheenColor: new THREE.Color("#C98E4A"),
    clearcoat: 0.12,
    clearcoatRoughness: 0.6,
    vertexColors: true,
    emissive: new THREE.Color("#D9691F"),
    emissiveIntensity: 0.45,
  });
  const uGlow = { value: 1 };
  material.userData["uGlow"] = uGlow;
  material.onBeforeCompile = (shader) => {
    shader.uniforms["uGlow"] = uGlow;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float glow;\nvarying float vGlow;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvGlow = glow;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vGlow;\nuniform float uGlow;")
      .replace(
        "#include <emissivemap_fragment>",
        // Transmitted light is tinted by the fibre colour itself (vColor).
        "#include <emissivemap_fragment>\ntotalEmissiveRadiance *= vGlow * vGlow * uGlow * (0.55 + 0.45 * vColor.r);",
      );
  };
  return material;
}

/**
 * Additive glow that composites correctly over the page on every GPU.
 *
 * The canvas is transparent and premultiplied: a pixel is shown as rgb + page × (1 − alpha).
 * Light drawn with alpha 0 is dropped by some compositors (e.g. Chrome/Edge on Windows), so glow
 * layers write premultiplied colour and set alpha to their brightest channel. One/One blending
 * then accumulates colour and coverage together.
 */
export function makeAdditiveGlow<T extends THREE.Material>(material: T): T {
  material.transparent = true;
  material.depthWrite = false;
  material.blending = THREE.CustomBlending;
  material.blendEquation = THREE.AddEquation;
  material.blendSrc = THREE.OneFactor;
  material.blendDst = THREE.OneFactor;
  material.blendEquationAlpha = THREE.AddEquation;
  material.blendSrcAlpha = THREE.OneFactor;
  material.blendDstAlpha = THREE.OneFactor;
  const previous = material.onBeforeCompile.bind(material);
  material.onBeforeCompile = (shader, renderer) => {
    previous(shader, renderer);
    const fix = [
      "gl_FragColor.rgb *= gl_FragColor.a;",
      "gl_FragColor.a = clamp(max(max(gl_FragColor.r, gl_FragColor.g), gl_FragColor.b), 0.0, 1.0);",
    ].join("\n");
    // Most materials end with premultiplied_alpha_fragment; sprites end with fog_fragment.
    shader.fragmentShader = shader.fragmentShader.includes("#include <premultiplied_alpha_fragment>")
      ? shader.fragmentShader.replace("#include <premultiplied_alpha_fragment>", fix)
      : shader.fragmentShader.replace("#include <fog_fragment>", `#include <fog_fragment>\n${fix}`);
  };
  material.needsUpdate = true;
  return material;
}

let haloTexture: THREE.Texture | undefined;
/** Soft radial sprite, shared by the bulb halo and the dust. */
export function getSoftDotTexture() {
  if (haloTexture) return haloTexture;
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(0.18, "rgba(255,255,255,0.6)");
    gradient.addColorStop(0.5, "rgba(255,255,255,0.14)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }
  haloTexture = new THREE.CanvasTexture(canvas);
  return haloTexture;
}

export type LampDimmer = { current: number };

/** Edison-style bulb hanging from its socket on an inner cord down from the top fitting. */
function Bulb({
  y,
  topY,
  coreRef,
}: {
  y: number;
  topY: number;
  coreRef: React.RefObject<THREE.Mesh | null>;
}) {
  const socketY = y + 0.13;
  const cordLength = Math.max(0.01, topY - socketY - 0.03);
  return (
    <group>
      <mesh position={[0, socketY + 0.03 + cordLength / 2, 0]}>
        <cylinderGeometry args={[0.0055, 0.0055, cordLength, 6]} />
        <meshStandardMaterial color="#1B1714" roughness={0.85} />
      </mesh>
      <mesh position={[0, socketY, 0]}>
        <cylinderGeometry args={[0.03, 0.034, 0.07, 18]} />
        <meshStandardMaterial color="#2E261F" roughness={0.4} metalness={0.7} />
      </mesh>
      {/* Glass envelope */}
      <mesh position={[0, y, 0]} scale={[1, 1.18, 1]}>
        <sphereGeometry args={[0.078, 32, 32]} />
        <meshBasicMaterial color="#FFE9C2" toneMapped={false} />
      </mesh>
      {/* Filament core, slightly brighter */}
      <mesh ref={coreRef} position={[0, y, 0]}>
        <torusKnotGeometry args={[0.024, 0.005, 64, 6, 2, 5]} />
        <meshBasicMaterial color="#FFFFFF" toneMapped={false} />
      </mesh>
    </group>
  );
}

export function WovenLamp({
  preset,
  color = "#C9A26A",
  density = 1,
  dimmer,
  lightIntensity = 7,
  cableLength = 14,
  castShadow = false,
}: {
  preset: LampPreset;
  color?: string;
  density?: number;
  /** 0..1 multiplier applied to the bulb light and glow (scroll dimming). */
  dimmer?: LampDimmer;
  lightIntensity?: number;
  cableLength?: number;
  /** Cast the weave's shadow pattern from the bulb (hero only: costs 6 shadow passes). */
  castShadow?: boolean;
}) {
  const { geometry, topY, topRadius, lightY } = useMemo(
    () => buildLampGeometry(preset, density),
    [preset, density],
  );
  const material = useMemo(() => createRattanMaterial(color), [color]);
  const lightRef = useRef<THREE.PointLight>(null);
  const haloRef = useRef<THREE.Sprite>(null);
  const bloomRef = useRef<THREE.Sprite>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const halo = useMemo(() => getSoftDotTexture(), []);
  const haloMaterial = useMemo(
    () =>
      makeAdditiveGlow(
        new THREE.SpriteMaterial({ map: halo, color: "#FFD08A", opacity: 0.9 }),
      ),
    [halo],
  );
  const bloomMaterial = useMemo(
    () =>
      makeAdditiveGlow(
        new THREE.SpriteMaterial({ map: halo, color: "#FF9F45", opacity: 0.22, depthTest: false }),
      ),
    [halo],
  );

  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(
    () => () => {
      haloMaterial.dispose();
      bloomMaterial.dispose();
    },
    [haloMaterial, bloomMaterial],
  );
  useEffect(() => () => material.dispose(), [material]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    // Mains-powered filament: almost steady, with a very slight organic breathing.
    const flicker =
      1 +
      0.018 * Math.sin(t * 6.1) +
      0.012 * Math.sin(t * 11.7 + 1.3) +
      0.008 * Math.sin(t * 23.3 + 0.4);
    const dim = dimmer?.current ?? 1;
    if (lightRef.current) lightRef.current.intensity = lightIntensity * flicker * dim;
    const uGlow = material.userData["uGlow"] as { value: number } | undefined;
    if (uGlow) uGlow.value = flicker * (0.2 + 0.8 * dim);
    if (haloRef.current) {
      (haloRef.current.material as THREE.SpriteMaterial).opacity = 0.9 * flicker * dim;
    }
    if (bloomRef.current) {
      (bloomRef.current.material as THREE.SpriteMaterial).opacity = 0.22 * flicker * dim;
    }
    if (coreRef.current) coreRef.current.rotation.y = t * 0.1;
  });

  const shadowSize = 1024;

  return (
    <group>
      <mesh geometry={geometry} material={material} castShadow={castShadow} />
      <Bulb y={lightY} topY={topY} coreRef={coreRef} />
      {/* Tight halo around the bulb, seen through the weave */}
      <sprite
        ref={haloRef}
        position={[0, lightY, 0]}
        scale={[1.5, 1.5, 1.5]}
        material={haloMaterial}
      />
      {/* Wide atmospheric bloom */}
      <sprite
        ref={bloomRef}
        position={[0, lightY, -0.2]}
        scale={[5.2, 5.2, 5.2]}
        material={bloomMaterial}
      />
      <pointLight
        ref={lightRef}
        position={[0, lightY, 0]}
        color="#FFB866"
        intensity={lightIntensity}
        distance={14}
        decay={2}
        castShadow={castShadow}
        shadow-mapSize-width={shadowSize}
        shadow-mapSize-height={shadowSize}
        shadow-bias={-0.0015}
        shadow-normalBias={0.01}
        shadow-radius={5}
        shadow-camera-near={0.05}
        shadow-camera-far={12}
      />
      {/* Top fitting: spun-metal cup, collar and fabric cord going up out of frame */}
      <mesh position={[0, topY + 0.02, 0]}>
        <cylinderGeometry
          args={[Math.max(0.05, topRadius * 0.34), Math.max(0.08, topRadius * 0.5), 0.05, 32]}
        />
        <meshStandardMaterial color="#2C241E" roughness={0.38} metalness={0.7} />
      </mesh>
      <mesh position={[0, topY + 0.085, 0]}>
        <cylinderGeometry args={[0.028, 0.034, 0.08, 18]} />
        <meshStandardMaterial color="#3B3029" roughness={0.35} metalness={0.75} />
      </mesh>
      <mesh position={[0, topY + 0.12 + cableLength / 2, 0]}>
        <cylinderGeometry args={[0.011, 0.011, cableLength, 8]} />
        <meshStandardMaterial color="#1B1714" roughness={0.85} />
      </mesh>
    </group>
  );
}

/** Calls invalidate() every animation frame while `active` (frameloop="demand"). */
export function FrameDriver({ active }: { active: boolean }) {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    if (!active) return;
    let frame = 0;
    const loop = () => {
      invalidate();
      frame = window.requestAnimationFrame(loop);
    };
    frame = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(frame);
  }, [active, invalidate]);
  return null;
}
