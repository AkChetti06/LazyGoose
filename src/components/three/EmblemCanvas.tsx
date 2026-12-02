"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { GOOSE_EYE, GOOSE_PARTS, smoothPart, type GoosePart } from "@/lib/goose";
import type { SceneVariant, Tier } from "./SceneSlot";

type Props = {
  variant: SceneVariant;
  tier: Tier;
  reduced: boolean;
  active: boolean;
  onReady: () => void;
};

/* ------------------------------------------------------------------ */
/* Shared input: pointer position, read every frame without re-render */
/* ------------------------------------------------------------------ */

const pointer = { x: 0, y: 0 };
function usePointerTracking(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    const onMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [enabled]);
}

/* ------------------------------------------------------------------ */
/* Goose geometry                                                      */
/* ------------------------------------------------------------------ */

type PlateSpec = {
  part: GoosePart;
  depth: number;
  bevel: number;
  bevelSize: number;
  /** z of the plate's mid-plane, in logo units (front is +z) */
  z: number;
  finish: "chrome" | "satin" | "ember" | "steel";
};

// Plate stack mirrors the logo's layering: wing and foot sit behind the body,
// the beak sits in front, and the "zzz" floats above.
const PLATES: PlateSpec[] = [
  { part: "wing", depth: 5, bevel: 1.4, bevelSize: 0.7, z: -4.5, finish: "satin" },
  { part: "foot", depth: 4, bevel: 1.2, bevelSize: 0.6, z: -4, finish: "ember" },
  { part: "body", depth: 8, bevel: 2, bevelSize: 0.9, z: 0, finish: "chrome" },
  { part: "beak", depth: 7, bevel: 1.6, bevelSize: 0.7, z: 1.8, finish: "ember" },
  { part: "z1", depth: 2.5, bevel: 0.6, bevelSize: 0.35, z: 2, finish: "steel" },
  { part: "z2", depth: 2.5, bevel: 0.6, bevelSize: 0.35, z: 2, finish: "steel" },
  { part: "z3", depth: 2.5, bevel: 0.6, bevelSize: 0.35, z: 2, finish: "steel" },
];

function partShape(part: GoosePart): THREE.Shape {
  const s = new THREE.Shape();
  const { start, segs } = smoothPart(GOOSE_PARTS[part]);
  s.moveTo(start[0], -start[1]);
  for (const seg of segs) s.quadraticCurveTo(seg.ctrl[0], -seg.ctrl[1], seg.to[0], -seg.to[1]);
  s.closePath();
  if (part === "body") {
    const eye = new THREE.Path();
    eye.absarc(GOOSE_EYE.cx, -GOOSE_EYE.cy, GOOSE_EYE.r, 0, Math.PI * 2, true);
    s.holes.push(eye);
  }
  return s;
}

/** Centre of the goose itself (zzz excluded), in shape space. */
function gooseCentre(): [number, number] {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const k of ["body", "wing", "beak", "foot"] as const)
    for (const [x, y] of GOOSE_PARTS[k]) {
      x0 = Math.min(x0, x); x1 = Math.max(x1, x);
      y0 = Math.min(y0, -y); y1 = Math.max(y1, -y);
    }
  return [(x0 + x1) / 2, (y0 + y1) / 2];
}

function useGoosePlates(segments: number) {
  return useMemo(() => {
    const [cx, cy] = gooseCentre();
    const plates = PLATES.map((p) => {
      const geo = new THREE.ExtrudeGeometry(partShape(p.part), {
        depth: p.depth,
        bevelEnabled: true,
        bevelThickness: p.bevel,
        bevelSize: p.bevelSize,
        bevelSegments: segments,
        curveSegments: segments * 3,
      });
      geo.translate(-cx, -cy, p.z - p.depth / 2);
      geo.computeVertexNormals();
      return { ...p, geo };
    });
    const body = plates.find((p) => p.part === "body")!.geo;
    const wing = plates.find((p) => p.part === "wing")!.geo;
    return {
      plates,
      bodyEdges: new THREE.EdgesGeometry(body, 32),
      wingEdges: new THREE.EdgesGeometry(wing, 32),
      eye: [GOOSE_EYE.cx - cx, -GOOSE_EYE.cy - cy, 0] as [number, number, number],
    };
  }, [segments]);
}

function Finish({ kind }: { kind: PlateSpec["finish"] }) {
  if (kind === "ember")
    // Anodised metal in the logo's orange.
    return (
      <meshPhysicalMaterial color="#e8822a" metalness={0.75} roughness={0.3} clearcoat={1} clearcoatRoughness={0.12} envMapIntensity={1.1} />
    );
  if (kind === "satin")
    return (
      <meshPhysicalMaterial color="#dedbd6" metalness={0.3} roughness={0.32} clearcoat={0.8} clearcoatRoughness={0.15} envMapIntensity={1.1} />
    );
  if (kind === "steel")
    return <meshStandardMaterial color="#d4d4d4" metalness={1} roughness={0.24} envMapIntensity={1.3} />;
  // Glossy white "ceramic-metal": keeps the logo's white goose while still
  // catching the studio's chrome highlights through the clearcoat.
  return (
    <meshPhysicalMaterial color="#f1efea" metalness={0.35} roughness={0.22} clearcoat={1} clearcoatRoughness={0.05} envMapIntensity={1.25} />
  );
}

/* ------------------------------------------------------------------ */
/* Emblem                                                              */
/* ------------------------------------------------------------------ */

function Emblem({ variant, tier, reduced }: { variant: SceneVariant; tier: Tier; reduced: boolean }) {
  const group = useRef<THREE.Group>(null);
  const scaffold = useRef<THREE.LineSegments>(null);
  const zzz = useRef<(THREE.Mesh | null)[]>([]);
  const { plates, bodyEdges, wingEdges, eye } = useGoosePlates(tier === "high" ? 6 : 3);
  const hero = variant === "hero";

  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    // Scale the composition down on narrow viewports so it never crowds the copy.
    const fit = hero ? THREE.MathUtils.clamp(state.size.width / 1100, 0.52, 1) : THREE.MathUtils.clamp(state.size.width / 700, 0.6, 1);
    g.scale.setScalar(fit);
    const t = state.clock.elapsedTime;
    const scroll = hero ? Math.min(window.scrollY / window.innerHeight, 1.2) : 0;
    const baseY = reduced ? -0.32 : -0.32 + Math.sin(t * 0.18) * 0.3;
    const targetY = baseY + pointer.x * 0.28 + scroll * 1.1;
    const targetX = (reduced ? 0.12 : 0.12 + Math.sin(t * 0.31) * 0.04) - pointer.y * 0.14 + scroll * 0.25;
    const k = 1 - Math.exp(-dt * 3);
    g.rotation.y += (targetY - g.rotation.y) * k;
    g.rotation.x += (targetX - g.rotation.x) * k;
    g.position.y = (hero ? 0.15 : 0) + (reduced ? 0 : Math.sin(t * 0.6) * 0.06) - scroll * 0.6;
    g.position.z = -scroll * 1.6;
    if (!reduced)
      // The sleeping "zzz" drifts gently, each letter out of phase.
      zzz.current.forEach((m, i) => {
        if (!m) return;
        m.position.y = Math.sin(t * 1.1 - i * 0.9) * 1.4;
        m.rotation.z = Math.sin(t * 0.8 - i) * 0.06;
      });
    if (scaffold.current) {
      const m = scaffold.current.material as THREE.LineBasicMaterial;
      m.opacity = 0.16 + (reduced ? 0 : Math.sin(t * 1.2) * 0.05);
    }
  });

  const s = hero ? 0.0275 : 0.048;
  let zi = 0;

  return (
    <group ref={group}>
      <group scale={s}>
        {plates.map((p) => {
          const isZ = p.part.startsWith("z");
          const idx = isZ ? zi++ : -1;
          return (
            <mesh
              key={p.part}
              geometry={p.geo}
              ref={
                isZ
                  ? (el) => {
                      zzz.current[idx] = el;
                    }
                  : undefined
              }
            >
              <Finish kind={p.finish} />
            </mesh>
          );
        })}
        {/* glossy eye set into the body */}
        <mesh position={eye}>
          <sphereGeometry args={[2.0, 24, 24]} />
          <meshPhysicalMaterial color="#0a0a0a" metalness={0.2} roughness={0.15} clearcoat={1} />
        </mesh>
        <lineSegments geometry={bodyEdges} scale={1.003}>
          <lineBasicMaterial color="#ffffff" transparent opacity={0.2} />
        </lineSegments>
        <lineSegments geometry={wingEdges} scale={1.003}>
          <lineBasicMaterial color="#ffffff" transparent opacity={0.14} />
        </lineSegments>
        <lineSegments ref={scaffold} geometry={bodyEdges} scale={1.14} position={[0, 0, -7]}>
          <lineBasicMaterial color="#c0c0c0" transparent opacity={0.16} depthWrite={false} />
        </lineSegments>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Orbits, nodes, verification signals                               */
/* ------------------------------------------------------------------ */

type Orbit = { r: number; tilt: [number, number, number]; speed: number; nodes: number };

const HERO_ORBITS: Orbit[] = [
  { r: 2.9, tilt: [1.35, 0.1, -0.22], speed: 0.16, nodes: 3 },
  { r: 3.5, tilt: [1.62, -0.35, 0.3], speed: -0.11, nodes: 2 },
  { r: 4.2, tilt: [1.2, 0.5, 0.05], speed: 0.07, nodes: 4 },
];
const CTA_ORBITS: Orbit[] = [
  { r: 2.5, tilt: [1.42, 0.12, -0.18], speed: 0.14, nodes: 2 },
  { r: 3.1, tilt: [1.58, -0.4, 0.28], speed: -0.09, nodes: 3 },
];

function OrbitRing({ orbit, reduced, index }: { orbit: Orbit; reduced: boolean; index: number }) {
  const spin = useRef<THREE.Group>(null);
  const signal = useRef<THREE.Mesh>(null);
  const nodeRefs = useRef<(THREE.Mesh | null)[]>([]);

  const dashed = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const n = 256;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * orbit.r, Math.sin(a) * orbit.r, 0));
    }
    const g = new THREE.BufferGeometry().setFromPoints(pts);
    return g;
  }, [orbit.r]);

  const lineObj = useMemo(() => {
    const mat = new THREE.LineDashedMaterial({
      color: "#bdbdbd",
      dashSize: index === 1 ? 0.04 : 0.6,
      gapSize: index === 1 ? 0.08 : 0.12,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
    });
    const l = new THREE.Line(dashed, mat);
    l.computeLineDistances();
    return l;
  }, [dashed, index]);

  useFrame((state, dt) => {
    if (reduced) return;
    if (spin.current) spin.current.rotation.z += orbit.speed * dt;
    const t = state.clock.elapsedTime;
    if (signal.current) {
      // A bright verification signal sweeping the orbit, flaring as it passes each node.
      const a = t * 0.9 * Math.sign(orbit.speed) + index * 2;
      signal.current.position.set(Math.cos(a) * orbit.r, Math.sin(a) * orbit.r, 0);
      const m = signal.current.material as THREE.MeshBasicMaterial;
      m.opacity = 0.5 + 0.5 * Math.pow(Math.abs(Math.cos(a * orbit.nodes * 0.5)), 24);
    }
    nodeRefs.current.forEach((n, i) => {
      if (n) n.rotation.set(t * 0.6 + i, t * 0.4, 0);
    });
  });

  return (
    <group rotation={orbit.tilt}>
      <group ref={spin}>
        <primitive object={lineObj} />
        {Array.from({ length: orbit.nodes }).map((_, i) => {
          const a = (i / orbit.nodes) * Math.PI * 2 + index;
          return (
            <mesh
              key={i}
              ref={(el) => {
                nodeRefs.current[i] = el;
              }}
              position={[Math.cos(a) * orbit.r, Math.sin(a) * orbit.r, 0]}
            >
              <octahedronGeometry args={[0.075 + (i % 2) * 0.03, 0]} />
              <meshStandardMaterial color="#d8d8d8" metalness={1} roughness={0.2} envMapIntensity={1.5} />
            </mesh>
          );
        })}
      </group>
      <mesh ref={signal}>
        <sphereGeometry args={[0.028, 12, 12]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.8} toneMapped={false} />
      </mesh>
    </group>
  );
}

/** Concentric pulses expanding on the horizontal plane: a "verification sweep". */
function VerificationPulse({ reduced, y }: { reduced: boolean; y: number }) {
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    refs.current.forEach((m, i) => {
      if (!m) return;
      const p = reduced ? 0.5 + i * 0.2 : ((t * 0.22 + i / 3) % 1);
      const s = 0.6 + p * 4.8;
      m.scale.setScalar(s);
      (m.material as THREE.MeshBasicMaterial).opacity = reduced ? 0.08 : (1 - p) * 0.22 * Math.min(p * 6, 1);
    });
  });
  return (
    <group position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
        >
          <ringGeometry args={[0.985, 1, 128]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

/** Small 3D crosshair coordinate markers. */
function Markers({ positions }: { positions: [number, number, number][] }) {
  const geo = useMemo(() => {
    const s = 0.09;
    const pts: number[] = [];
    for (const [x, y, z] of positions) {
      pts.push(x - s, y, z, x + s, y, z, x, y - s, z, x, y + s, z);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, [positions]);
  return (
    <lineSegments geometry={geo}>
      <lineBasicMaterial color="#9a9a9a" transparent opacity={0.6} />
    </lineSegments>
  );
}

/* ------------------------------------------------------------------ */
/* Particles (custom shader)                                           */
/* ------------------------------------------------------------------ */

const particleVert = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  attribute float aSeed;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    p.y += sin(uTime * 0.25 + aSeed * 6.2831) * 0.12;
    p.x += cos(uTime * 0.2 + aSeed * 3.1) * 0.08;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float twinkle = 0.55 + 0.45 * sin(uTime * (0.6 + aSeed) + aSeed * 40.0);
    vAlpha = twinkle * smoothstep(18.0, 4.0, -mv.z);
    gl_PointSize = (1.4 + aSeed * 2.2) * uPixelRatio * (8.0 / -mv.z);
  }
`;
const particleFrag = /* glsl */ `
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(vec3(0.92), a * vAlpha * 0.75);
  }
`;

function Particles({ count, reduced }: { count: number; reduced: boolean }) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const dpr = useThree((s) => s.viewport.dpr);
  const geo = useMemo(() => {
    // Deterministic pseudo-random so the field is identical every mount.
    let seed = 1337;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    const pos = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const r = 2.4 + rnd() * 7;
      const th = rnd() * Math.PI * 2;
      const ph = Math.acos(2 * rnd() - 1);
      pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      pos[i * 3 + 1] = (r * Math.cos(ph)) * 0.55;
      pos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th) - 2;
      seeds[i] = rnd();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    return g;
  }, [count]);
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uPixelRatio: { value: 1 } }), []);
  useFrame((state) => {
    if (!mat.current) return;
    mat.current.uniforms.uPixelRatio.value = dpr;
    if (!reduced) mat.current.uniforms.uTime.value = state.clock.elapsedTime;
  });
  return (
    <points geometry={geo}>
      <shaderMaterial
        ref={mat}
        vertexShader={particleVert}
        fragmentShader={particleFrag}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/* ------------------------------------------------------------------ */
/* Perspective grid floor (custom shader)                              */
/* ------------------------------------------------------------------ */

const gridVert = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorld;
  void main() {
    vUv = uv;
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;
const gridFrag = /* glsl */ `
  uniform float uTime;
  varying vec3 vWorld;
  float grid(vec2 p, float size) {
    vec2 g = abs(fract(p / size - 0.5) - 0.5) / fwidth(p / size);
    return 1.0 - min(min(g.x, g.y), 1.0);
  }
  void main() {
    vec2 p = vWorld.xz + vec2(0.0, uTime * 0.12);
    float minor = grid(p, 0.5) * 0.35;
    float major = grid(p, 2.5) * 0.8;
    float d = length(vWorld.xz - vec2(0.0, -1.5));
    float fade = smoothstep(14.0, 1.5, d);
    // a soft scanning band sweeping toward the viewer
    float band = smoothstep(0.6, 0.0, abs(fract(uTime * 0.05) * 18.0 - 12.0 - vWorld.z)) * 0.35;
    float a = (max(minor, major) * (0.55 + band)) * fade;
    gl_FragColor = vec4(vec3(0.78), a * 0.55);
  }
`;

function GridFloor({ y, reduced }: { y: number; reduced: boolean }) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);
  useFrame((state) => {
    if (mat.current && !reduced) mat.current.uniforms.uTime.value = state.clock.elapsedTime;
  });
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]}>
      <planeGeometry args={[40, 40, 1, 1]} />
      <shaderMaterial
        ref={mat}
        vertexShader={gridVert}
        fragmentShader={gridFrag}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}

/* ------------------------------------------------------------------ */
/* Lighting                                                            */
/* ------------------------------------------------------------------ */

/** Cursor-following key light: the chrome responds subtly to the visitor. */
function CursorLight({ reduced }: { reduced: boolean }) {
  const l = useRef<THREE.PointLight>(null);
  useFrame((_, dt) => {
    if (!l.current || reduced) return;
    const k = 1 - Math.exp(-dt * 2.5);
    l.current.position.x += (pointer.x * 4 - l.current.position.x) * k;
    l.current.position.y += (pointer.y * 3 + 1 - l.current.position.y) * k;
  });
  return <pointLight ref={l} position={[2, 2, 4]} intensity={18} distance={14} color="#ffffff" />;
}

function StudioEnvironment() {
  // Built from local light-formers: no HDR download, fully controllable highlights.
  return (
    <Environment resolution={256} frames={1}>
      <color attach="background" args={["#050505"]} />
      <Lightformer form="rect" intensity={3.2} position={[0, 5, -2]} rotation-x={Math.PI / 2} scale={[10, 2, 1]} />
      <Lightformer form="rect" intensity={2.2} position={[-5, 1, 1]} rotation-y={Math.PI / 2} scale={[8, 0.35, 1]} />
      <Lightformer form="rect" intensity={2.2} position={[-5, -1, 1]} rotation-y={Math.PI / 2} scale={[8, 0.2, 1]} />
      <Lightformer form="rect" intensity={1.6} position={[5, 0.4, 0]} rotation-y={-Math.PI / 2} scale={[6, 0.6, 1]} />
      <Lightformer form="ring" intensity={1.4} position={[2, 2, 6]} scale={2.5} />
      <Lightformer form="rect" intensity={0.9} color="#bdbdbd" position={[0, 0.5, 9]} scale={[14, 5, 1]} />
      <Lightformer form="rect" intensity={2.4} position={[0, 3, 8]} scale={[14, 0.25, 1]} />
      <Lightformer form="rect" intensity={0.6} position={[0, -4, 2]} rotation-x={-Math.PI / 2} scale={[10, 4, 1]} />
    </Environment>
  );
}

/* ------------------------------------------------------------------ */
/* Scene                                                               */
/* ------------------------------------------------------------------ */

function HeroRig() {
  // Offset the composition right on wide screens so it sits beside the headline.
  useFrame(({ camera, size }) => {
    const wide = size.width >= 900;
    const targetX = wide ? -2.55 : 0;
    const targetY = wide ? 0.1 : -1.25;
    camera.position.x += (targetX - camera.position.x) * 0.1;
    camera.position.y += (targetY + 0.6 - camera.position.y) * 0.1;
    camera.lookAt(targetX, targetY, 0);
  });
  return null;
}

function Ready({ onReady }: { onReady: () => void }) {
  const done = useRef(false);
  useFrame(() => {
    if (!done.current) {
      done.current = true;
      requestAnimationFrame(onReady);
    }
  });
  return null;
}

export default function EmblemCanvas({ variant, tier, reduced, active, onReady }: Props) {
  const hero = variant === "hero";
  const [dpr, setDpr] = useState(() => Math.min(window.devicePixelRatio || 1, tier === "high" ? 1.75 : 1.25));
  usePointerTracking(!reduced);

  const orbits = hero ? HERO_ORBITS : CTA_ORBITS;
  const particleCount = hero ? (tier === "high" ? 900 : 320) : tier === "high" ? 360 : 140;
  const markers = useMemo<[number, number, number][]>(
    () =>
      hero
        ? [
            [-3.6, 1.8, -1],
            [3.8, -1.2, -0.5],
            [2.6, 2.4, -2],
            [-2.8, -1.6, 0.5],
          ]
        : [
            [-3, 1.4, -1],
            [3, -1, -1],
          ],
    [hero],
  );

  return (
    <Canvas
      dpr={dpr}
      frameloop={active && !reduced ? "always" : "demand"}
      camera={{ position: [0, 0.6, hero ? 8.2 : 7.4], fov: 38, near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ background: "transparent" }}
    >
      <PerformanceMonitor
        onDecline={() => setDpr(1)}
        onIncline={() => setDpr(Math.min(window.devicePixelRatio || 1, tier === "high" ? 1.75 : 1.25))}
      />
      <Ready onReady={onReady} />
      {hero && <HeroRig />}
      <StudioEnvironment />
      <ambientLight intensity={0.08} />
      <directionalLight position={[3, 5, 2]} intensity={1.2} />
      <CursorLight reduced={reduced} />

      <Emblem variant={variant} tier={tier} reduced={reduced} />
      {orbits.map((o, i) => (
        <OrbitRing key={i} orbit={o} index={i} reduced={reduced} />
      ))}
      <VerificationPulse reduced={reduced} y={hero ? -2.05 : -1.8} />
      <Markers positions={markers} />
      <Particles count={particleCount} reduced={reduced} />
      {hero && <GridFloor y={-2.1} reduced={reduced} />}
    </Canvas>
  );
}
