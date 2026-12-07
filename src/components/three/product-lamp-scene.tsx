import { useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";

import type { LampPreset } from "./lamp-presets";
import { FrameDriver, WovenLamp } from "./woven-lamp";
import { isMobileViewport } from "./capability";

export default function ProductLampScene({
  preset,
  color,
  active,
  onReady,
}: {
  preset: LampPreset;
  color: string;
  active: boolean;
  onReady: () => void;
}) {
  const mobile = useMemo(() => isMobileViewport(), []);
  const scale = preset.scale ?? 1;
  return (
    <Canvas
      aria-hidden="true"
      dpr={[1, 1.75]}
      frameloop="demand"
      gl={{ antialias: true, alpha: true }}
      camera={{ position: [0, 0.2, 5.2], fov: 35 }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        onReady();
      }}
    >
      <ambientLight intensity={0.5} color="#B9B2F0" />
      <directionalLight position={[-3, 4, 5]} intensity={1.1} color="#FFE2B8" />
      <directionalLight position={[4, -1, -3]} intensity={0.35} color="#8C84D8" />
      <group scale={scale} position={[0, -0.1, 0]}>
        <WovenLamp
          preset={preset}
          color={color}
          density={mobile ? 0.7 : 1}
          lightIntensity={6}
          cableLength={6}
        />
      </group>
      <OrbitControls
        enableDamping
        dampingFactor={0.08}
        enablePan={false}
        minDistance={3.2}
        maxDistance={7}
        minPolarAngle={Math.PI * 0.2}
        maxPolarAngle={Math.PI * 0.78}
        autoRotate
        autoRotateSpeed={0.8}
      />
      <FrameDriver active={active} />
    </Canvas>
  );
}
