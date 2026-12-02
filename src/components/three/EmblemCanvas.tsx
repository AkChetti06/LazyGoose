"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor, RoundedBox } from "@react-three/drei";
import { useMemo, useRef, useState, useEffect } from "react";
import * as THREE from "three";
import { outline, wing } from "./emblemGeometry";
import type { SceneVariant, Tier } from "./SceneSlot";

type Props = { variant: SceneVariant; tier: Tier; reduced: boolean; active: boolean; onReady: () => void };
const x = (v: number) => (v - 53) * 0.035;
const y = (v: number) => (49 - v) * 0.035;
function shapeOf(commands: typeof outline) {
  const shape = new THREE.Shape();
  for (const c of commands) {
    if (c[0] === "C") shape.bezierCurveTo(x(c[1]), y(c[2]), x(c[3]), y(c[4]), x(c[5]), y(c[6]));
    else if (c[0] === "M") shape.moveTo(x(c[1]), y(c[2]));
    else shape.lineTo(x(c[1]), y(c[2]));
  }
  shape.closePath();
  return shape;
}

function Sculpture({ reduced, tier }: { reduced: boolean; tier: Tier }) {
  const group = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  useEffect(() => {
    if (reduced) return;
    const move = (e: PointerEvent) => { pointer.current = { x: e.clientX / window.innerWidth * 2 - 1, y: e.clientY / window.innerHeight * 2 - 1 }; };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [reduced]);
  const geometry = useMemo(() => {
    const bevelSegments = tier === "high" ? 6 : 3;
    const body = new THREE.ExtrudeGeometry(shapeOf(outline), { depth: 0.22, bevelEnabled: true, bevelThickness: 0.055, bevelSize: 0.045, bevelSegments, curveSegments: 32 });
    const inset = new THREE.ExtrudeGeometry(shapeOf(wing), { depth: 0.025, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.015, bevelSegments, curveSegments: 24 });
    return { body, inset };
  }, [tier]);
  useEffect(() => () => { geometry.body.dispose(); geometry.inset.dispose(); }, [geometry]);
  useFrame((_, dt) => {
    if (!group.current || reduced) return;
    const k = 1 - Math.exp(-dt * 4);
    group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, -0.27 + pointer.current.x * 0.13, k);
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, 0.08 + pointer.current.y * 0.09, k);
  });
  return (
    <group ref={group} rotation={[0.08, -0.27, 0]}>
      <RoundedBox args={[4.1, 3.55, 0.23]} radius={0.075} smoothness={4} position={[0, 0, -0.31]}>
        <meshStandardMaterial color="#242424" metalness={0.72} roughness={0.48} />
      </RoundedBox>
      <RoundedBox args={[3.94, 3.39, 0.055]} radius={0.05} smoothness={4} position={[0, 0, -0.16]}>
        <meshStandardMaterial color="#101010" metalness={0.48} roughness={0.55} />
      </RoundedBox>
      {[-1, 1].flatMap(i => [-1, 1].map(j => (
        <mesh key={i + ":" + j} position={[i * 1.83, j * 1.55, -0.11]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.042, 0.042, 0.035, 16]} />
          <meshStandardMaterial color="#8c8c8c" metalness={0.9} roughness={0.4} />
        </mesh>
      )))}
      <mesh geometry={geometry.body}>
        <meshPhysicalMaterial color="#c9c9c9" metalness={0.88} roughness={0.29} clearcoat={0.3} clearcoatRoughness={0.3} envMapIntensity={1.4} />
      </mesh>
      <mesh geometry={geometry.inset} position={[0, 0, 0.255]}>
        <meshStandardMaterial color="#777777" metalness={0.86} roughness={0.35} />
      </mesh>
      <mesh position={[x(79), y(20), 0.278]}>
        <sphereGeometry args={[0.042, 16, 12]} />
        <meshStandardMaterial color="#111111" metalness={0.35} roughness={0.5} />
      </mesh>
      <mesh position={[0, -1.48, -0.095]}>
        <boxGeometry args={[0.82, 0.018, 0.016]} />
        <meshBasicMaterial color="#a0a0a0" />
      </mesh>
    </group>
  );
}
function Ready({ onReady }: { onReady: () => void }) {
  const sent = useRef(false);
  useFrame(() => { if (!sent.current) { sent.current = true; requestAnimationFrame(onReady); } });
  return null;
}
export default function EmblemCanvas({ variant, tier, reduced, active, onReady }: Props) {
  const [dpr, setDpr] = useState(() => Math.min(window.devicePixelRatio || 1, tier === "high" ? 1.75 : 1.25));
  return (
    <Canvas dpr={dpr} frameloop={active && !reduced ? "always" : "demand"} camera={{ position: [0, 0, variant === "hero" ? 7.6 : 8.3], fov: 40 }} gl={{ antialias: true, alpha: true }} style={{ background: "transparent" }}>
      <PerformanceMonitor onDecline={() => setDpr(1)} />
      <Ready onReady={onReady} />
      <ambientLight intensity={0.65} />
      <directionalLight position={[-3, 4, 5]} intensity={2.2} />
      <directionalLight position={[4, -2, 2]} intensity={0.6} />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={3} position={[-3, 4, 5]} scale={[5, 2, 1]} />
        <Lightformer form="rect" intensity={1.8} position={[4, 1, 2]} rotation-y={-Math.PI / 3} scale={[1, 5, 1]} />
        <Lightformer form="rect" intensity={0.7} position={[0, -4, 3]} scale={[5, 1, 1]} />
      </Environment>
      <Sculpture tier={tier} reduced={reduced} />
    </Canvas>
  );
}
