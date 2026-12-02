"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Environment,
  Lightformer,
  MeshReflectorMaterial,
  PerformanceMonitor,
  useGLTF,
  useTexture,
} from "@react-three/drei";
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { SceneVariant, Tier } from "./SceneSlot";

type Props = { variant: SceneVariant; tier: Tier; reduced: boolean; active: boolean; onReady: () => void };

export const GOOSE_URL = "/models/goose.glb";
/** Contact shadow baked from the sculpt's distance field (scripts/sculpt-goose.py). */
const SHADOW_URL = "/models/goose-shadow.png";
const SHADOW_SIZE: [number, number] = [5.2, 3.4];

/* ------------------------------------------------------------------ */
/* Shared, allocation-free inputs                                      */
/* ------------------------------------------------------------------ */

const input = { px: 0, py: 0, scroll: 0 };

function useInputs(enabled: boolean, variant: SceneVariant) {
  useEffect(() => {
    if (!enabled) return;
    const move = (e: PointerEvent) => {
      input.px = (e.clientX / window.innerWidth) * 2 - 1;
      input.py = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    const scroll = () => {
      // 0 → 1 across the hero's pinned range (same progress the hero copy uses).
      if (variant !== "hero") return;
      const hero = document.getElementById("overview");
      const range = hero ? Math.max(hero.offsetHeight - window.innerHeight, 1) : window.innerHeight;
      input.scroll = THREE.MathUtils.clamp(window.scrollY / range, 0, 1);
    };
    scroll();
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll);
    return () => {
      window.removeEventListener("resize", scroll);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", scroll);
    };
  }, [enabled, variant]);
}

const smooth = (a: number, b: number, x: number) => THREE.MathUtils.smoothstep(x, a, b);

/* ------------------------------------------------------------------ */
/* Materials                                                           */
/* ------------------------------------------------------------------ */

type ScanUniforms = { uScanX: { value: number }; uScanOn: { value: number } };

/**
 * Brushed titanium with an emissive band at the scan plane. The band is
 * injected into the standard physical shader so it keeps full PBR lighting.
 */
function makeTitanium(u: ScanUniforms) {
  const m = new THREE.MeshPhysicalMaterial({
    color: "#b4b2ae",
    metalness: 1,
    roughness: 0.42,
    clearcoat: 0.25,
    clearcoatRoughness: 0.3,
    envMapIntensity: 1.7,
  });
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uScanX = u.uScanX;
    shader.uniforms.uScanOn = u.uScanOn;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vScanWorld;")
      .replace(
        "#include <worldpos_vertex>",
        "#include <worldpos_vertex>\nvScanWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;",
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nuniform float uScanX;\nuniform float uScanOn;\nvarying vec3 vScanWorld;",
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        float scanBand = exp(-abs(vScanWorld.x - uScanX) * 38.0) * uScanOn;
        totalEmissiveRadiance += vec3(0.95, 0.97, 1.0) * scanBand * 1.6;`,
      );
  };
  m.customProgramCacheKey = () => "lg-titanium-scan";
  return m;
}

type GooseMaterials = ReturnType<typeof createGooseMaterials>;

/** Per-frame scan state lives on the materials (uniforms + clip planes), updated outside React. */
function applyScan(m: GooseMaterials, x: number, on: number) {
  m.keepCeramic.constant = x;
  m.keepTitanium.constant = -x;
  m.scan.uScanX.value = x;
  m.scan.uScanOn.value = on;
}

function useGooseMaterials() {
  return useMemo(() => createGooseMaterials(), []);
}

function createGooseMaterials() {
  const scan: ScanUniforms = { uScanX: { value: 99 }, uScanOn: { value: 0 } };
  // Clip planes in world space: ceramic keeps x < s, titanium keeps x > s.
  const keepCeramic = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 99);
  const keepTitanium = new THREE.Plane(new THREE.Vector3(1, 0, 0), -99);

  const ceramic = new THREE.MeshPhysicalMaterial({
    color: "#f2f0eb",
    roughness: 0.34,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.07,
    sheen: 0.3,
    sheenRoughness: 0.6,
    sheenColor: new THREE.Color("#ffffff"),
    envMapIntensity: 1.05,
    clippingPlanes: [keepCeramic],
  });
  const titanium = makeTitanium(scan);
  titanium.clippingPlanes = [keepTitanium];
  // Beak and feet: satin anodised metal in the logo's orange — the only accent hue.
  const ember = new THREE.MeshPhysicalMaterial({
    color: "#d2702a",
    roughness: 0.38,
    metalness: 0.35,
    clearcoat: 0.7,
    clearcoatRoughness: 0.18,
    envMapIntensity: 1.0,
  });
  const eye = new THREE.MeshStandardMaterial({ color: "#121212", roughness: 0.35, metalness: 0.2 });
  return { ceramic, titanium, ember, eye, scan, keepCeramic, keepTitanium };
}

/* ------------------------------------------------------------------ */
/* The goose                                                           */
/* ------------------------------------------------------------------ */

type GooseProps = { variant: SceneVariant; reduced: boolean; onLoaded: () => void };

function Goose({ variant, reduced, onLoaded }: GooseProps) {
  const { scene } = useGLTF(GOOSE_URL, false, true);
  const shadow = useTexture(SHADOW_URL);
  const mats = useGooseMaterials();
  const rig = useRef<THREE.Group>(null);
  const model = useRef<THREE.Group>(null);
  const hero = variant === "hero";

  // Assemble the sculpture from the GLB's named parts. Whole node subtrees are
  // cloned (geometry is shared) so gltfpack's dequantisation transforms survive.
  const sculpture = useMemo(() => {
    const root = new THREE.Group();
    const add = (name: string, material: THREE.Material) => {
      const src = scene.getObjectByName(name);
      if (!src) return;
      const c = src.clone(true);
      c.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).material = material;
      });
      root.add(c);
    };
    add("body", mats.ceramic);
    if (hero) add("body", mats.titanium);
    add("beak", mats.ember);
    add("feet", mats.ember);
    add("eye", mats.eye);
    return root;
  }, [scene, mats, hero]);

  useEffect(() => {
    const id = requestAnimationFrame(onLoaded);
    return () => cancelAnimationFrame(id);
  }, [onLoaded]);

  useEffect(
    () => () => {
      [mats.ceramic, mats.titanium, mats.ember, mats.eye].forEach((m) => m.dispose());
    },
    [mats],
  );

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const k = 1 - Math.exp(-dt * 3);
    if (rig.current) {
      // Turn very slightly toward the visitor's cursor; no idle spinning.
      const yaw = (hero ? -0.08 : 0.05) + (reduced ? 0 : input.px * 0.1) + input.scroll * 0.28;
      rig.current.rotation.y += (yaw - rig.current.rotation.y) * k;
    }
    if (model.current && !reduced) {
      // Slow sleeping breath: a barely-there swell of the body.
      const b = Math.sin(t * 1.05);
      model.current.scale.set(-1 - b * 0.004, 1 + b * 0.012, 1 + b * 0.006);
    }
    // Verification sweep: tail → beak across the first viewport of scroll.
    const p = hero ? input.scroll : 0;
    const s = THREE.MathUtils.lerp(2.05, -2.15, smooth(0.1, 0.74, p));
    const on = hero ? smooth(0.06, 0.12, p) * (1 - smooth(0.72, 0.8, p)) : 0;
    applyScan(mats, s, on);
  });

  return (
    <group ref={rig}>
      {/* mirrored so the head faces into the composition; the sprawled wing stays toward camera */}
      <group ref={model} scale={[-1, 1, 1]}>
        <primitive object={sculpture} />
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} scale={[-1, 1, 1]} position={[0, 0.003, 0]} renderOrder={1}>
        <planeGeometry args={SHADOW_SIZE} />
        <meshBasicMaterial color="#000000" alphaMap={shadow} transparent opacity={0.92} depthWrite={false} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Execution pathways etched into the floor                            */
/* ------------------------------------------------------------------ */

const traceVert = /* glsl */ `
  attribute float aDist;
  attribute float aSeed;
  varying float vDist;
  varying float vSeed;
  varying vec3 vPos;
  void main() {
    vDist = aDist; vSeed = aSeed; vPos = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const traceFrag = /* glsl */ `
  uniform float uTime;
  uniform float uPulse;
  varying float vDist;
  varying float vSeed;
  varying vec3 vPos;
  void main() {
    // A signal packet travels along each route toward the sculpture, leaving a short tail.
    float phase = fract((vDist - uTime * (0.9 + vSeed * 0.6)) / (6.0 + vSeed * 4.0) + vSeed);
    float head = smoothstep(0.0, 0.006, phase) * exp(-phase * 55.0);
    float fade = smoothstep(11.0, 3.2, length(vPos.xz)) * smoothstep(1.55, 2.1, length(vPos.xz * vec2(0.62, 1.0)));
    float a = (0.13 + head * 1.6 * uPulse) * fade;
    gl_FragColor = vec4(vec3(0.86), a);
  }
`;

type Route = [number, number][];

/** Manhattan-routed paths from agent ports to the sculpture's perimeter. Deterministic. */
function buildRoutes(count: number): Route[] {
  const routes: Route[] = [];
  const g = 0.5;
  const snap = (v: number) => Math.round(v / g) * g;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + 0.35;
    const r0 = 8 + (i % 3) * 1.3;
    const start: [number, number] = [snap(Math.cos(a) * r0 * 1.25), snap(Math.sin(a) * r0 * 0.75 - 1)];
    const end: [number, number] = [snap(Math.cos(a) * 2.6), snap(Math.sin(a) * 1.7)];
    const midX = snap(THREE.MathUtils.lerp(start[0], end[0], 0.35 + (i % 4) * 0.12));
    routes.push(i % 2 ? [start, [start[0], end[1]], end] : [start, [midX, start[1]], [midX, end[1]], end]);
  }
  return routes;
}

function Pathways({ tier, reduced }: { tier: Tier; reduced: boolean }) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const { lines, ports } = useMemo(() => {
    const routes = buildRoutes(tier === "high" ? 16 : 10);
    const pos: number[] = [];
    const dist: number[] = [];
    const seed: number[] = [];
    const port: number[] = [];
    routes.forEach((r, ri) => {
      let acc = 0;
      const s = ((ri * 37) % 17) / 17;
      for (let i = 0; i < r.length - 1; i++) {
        const [x1, z1] = r[i];
        const [x2, z2] = r[i + 1];
        const len = Math.hypot(x2 - x1, z2 - z1);
        pos.push(x1, 0.004, z1, x2, 0.004, z2);
        dist.push(acc, acc + len);
        seed.push(s, s);
        acc += len;
      }
      // agent port: a small square pad where the route begins
      const [x, z] = r[0];
      const h = 0.09;
      port.push(x - h, 0.004, z - h, x + h, 0.004, z - h, x + h, 0.004, z - h, x + h, 0.004, z + h);
      port.push(x + h, 0.004, z + h, x - h, 0.004, z + h, x - h, 0.004, z + h, x - h, 0.004, z - h);
    });
    const lg = new THREE.BufferGeometry();
    lg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    lg.setAttribute("aDist", new THREE.Float32BufferAttribute(dist, 1));
    lg.setAttribute("aSeed", new THREE.Float32BufferAttribute(seed, 1));
    const pg = new THREE.BufferGeometry();
    pg.setAttribute("position", new THREE.Float32BufferAttribute(port, 3));
    return { lines: lg, ports: pg };
  }, [tier]);
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uPulse: { value: reduced ? 0 : 1 } }), [reduced]);
  useEffect(
    () => () => {
      lines.dispose();
      ports.dispose();
    },
    [lines, ports],
  );
  useFrame((state) => {
    if (mat.current && !reduced) mat.current.uniforms.uTime.value = state.clock.elapsedTime;
  });
  return (
    <group>
      <lineSegments geometry={lines}>
        <shaderMaterial
          ref={mat}
          vertexShader={traceVert}
          fragmentShader={traceFrag}
          uniforms={uniforms}
          transparent
          depthWrite={false}
        />
      </lineSegments>
      <lineSegments geometry={ports}>
        <lineBasicMaterial color="#8a8a8a" transparent opacity={0.45} depthWrite={false} />
      </lineSegments>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Verification gates                                                  */
/* ------------------------------------------------------------------ */

const GATE_W = 2.2;
const GATE_H = 1.75;

const GATE_OFF = new THREE.Color("#2c2c2c");
const GATE_ON = new THREE.Color("#f2f2f2");

/**
 * Three hairline frames behind the sculpture: layered verification boundaries.
 * Unlit they are faint graphite; as the page scrolls they energise in sequence.
 */
function Gates({ variant, reduced }: { variant: SceneVariant; reduced: boolean }) {
  const mats = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  // An open doorway: two posts and a lintel standing on the floor.
  const frame = useMemo(() => {
    const t = 0.022;
    const post = new THREE.BoxGeometry(t, GATE_H, t);
    const parts = [
      post.clone().translate(-GATE_W / 2, GATE_H / 2, 0),
      post.clone().translate(GATE_W / 2, GATE_H / 2, 0),
      new THREE.BoxGeometry(GATE_W + t, t, t).translate(0, GATE_H, 0),
    ];
    const merged = mergeGeometries(parts);
    post.dispose();
    parts.forEach((g) => g.dispose());
    return merged;
  }, []);
  useEffect(() => () => frame.dispose(), [frame]);

  useFrame(() => {
    const p = variant === "hero" ? input.scroll : 1;
    mats.current.forEach((m, i) => {
      if (!m) return;
      const lit = reduced && variant === "hero" ? 0 : smooth(0.12 + i * 0.24, 0.2 + i * 0.24, p);
      m.color.copy(GATE_OFF).lerp(GATE_ON, lit);
    });
  });

  return (
    <group position={[-0.5, 0, -2.2]} rotation={[0, 0.62, 0]}>
      {[0, 1, 2].map((i) => (
        <mesh key={i} geometry={frame} position={[i * 0.42, 0, -i * 0.95]}>
          <meshBasicMaterial
            ref={(m) => {
              mats.current[i] = m;
            }}
            color={GATE_OFF}
            toneMapped={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Studio: environment, cursor light, floor, camera                    */
/* ------------------------------------------------------------------ */

function Studio() {
  // Built from local light-formers (no HDR download): one large softbox,
  // two long strip lights for crisp ceramic highlights, a low fill and a rim.
  return (
    <Environment resolution={256} frames={1}>
      <color attach="background" args={["#030303"]} />
      <Lightformer form="rect" intensity={2.6} position={[0, 6, 1]} rotation-x={Math.PI / 2} scale={[9, 5, 1]} />
      <Lightformer form="rect" intensity={3.2} position={[-6, 2.2, 2]} rotation-y={Math.PI / 2} scale={[7, 0.45, 1]} />
      <Lightformer form="rect" intensity={1.6} position={[6, 1.4, -1]} rotation-y={-Math.PI / 2} scale={[6, 0.3, 1]} />
      <Lightformer form="rect" intensity={1.2} position={[0, 1.5, -7]} scale={[10, 1.2, 1]} />
      <Lightformer form="rect" intensity={0.5} color="#dcdcdc" position={[0, 1, 8]} scale={[10, 3, 1]} />
    </Environment>
  );
}

function CursorLight({ reduced }: { reduced: boolean }) {
  const l = useRef<THREE.SpotLight>(null);
  const target = useMemo(() => new THREE.Object3D(), []);
  useFrame((_, dt) => {
    if (!l.current) return;
    const k = 1 - Math.exp(-dt * 2.2);
    const x = reduced ? -1.5 : -1.5 + input.px * 3.2;
    const z = reduced ? 3.2 : 3.2 - input.py * 1.2;
    l.current.position.x += (x - l.current.position.x) * k;
    l.current.position.z += (z - l.current.position.z) * k;
  });
  return (
    <>
      <primitive object={target} position={[0, 0.3, 0]} />
      <spotLight
        ref={l}
        position={[-1.5, 4.2, 3.2]}
        angle={0.36}
        penumbra={1}
        intensity={22}
        distance={12}
        decay={1.6}
        target={target}
      />
    </>
  );
}

function Floor({ tier }: { tier: Tier }) {
  return (
    // Sits a hair below y = 0 so the contact-shadow camera (at the floor) never captures it.
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
      <planeGeometry args={[60, 60]} />
      {tier === "high" ? (
        <MeshReflectorMaterial
          resolution={512}
          blur={[400, 120]}
          mixBlur={1}
          mixStrength={2.2}
          mixContrast={1.1}
          depthScale={1.2}
          minDepthThreshold={0.3}
          maxDepthThreshold={1.2}
          roughness={1}
          metalness={0.85}
          color="#030303"
          mirror={0}
        />
      ) : (
        <meshStandardMaterial color="#060606" roughness={0.9} metalness={0.2} />
      )}
    </mesh>
  );
}

function Rig({ variant, reduced }: { variant: SceneVariant; reduced: boolean }) {
  const { camera, size } = useThree();
  const look = useMemo(() => new THREE.Vector3(), []);
  const scratch = useMemo(() => new THREE.Vector3(), []);
  // Frame the sculpture: to the right of the headline on wide screens, above it on narrow ones.
  useLayoutEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const wide = size.width >= 900;
    if (variant === "hero") {
      if (wide) cam.setViewOffset(size.width, size.height, -size.width * 0.23, -size.height * 0.03, size.width, size.height);
      else cam.setViewOffset(size.width, size.height, 0, size.height * 0.24, size.width, size.height);
    } else cam.clearViewOffset();
    cam.updateProjectionMatrix();
  }, [camera, size, variant]);
  useFrame((state, dt) => {
    const cam = state.camera;
    const k = 1 - Math.exp(-dt * 2);
    const p = variant === "hero" ? input.scroll : 0;
    const narrow = size.width < 900;
    const aspect = size.width / size.height;
    // Portrait screens need more distance for the goose to fit its width.
    const heroDist = narrow ? THREE.MathUtils.clamp(9 / aspect, 13.2, 22) : 13.2;
    const ctaDist = THREE.MathUtils.clamp(11 + 6 / aspect, 12.5, 22);
    const dist = (variant === "hero" ? heroDist : ctaDist) - p * 1.6;
    const az = (variant === "hero" ? 0.62 : 0.5) + (reduced ? 0 : input.px * 0.05) - p * 0.12;
    const el = (variant === "hero" ? 0.27 : 0.22) + (reduced ? 0 : input.py * 0.02) + p * 0.08;
    const tx = Math.sin(az) * Math.cos(el) * dist;
    const ty = Math.sin(el) * dist + 0.2;
    const tz = Math.cos(az) * Math.cos(el) * dist;
    cam.position.lerp(scratch.set(tx, ty, tz), k);
    look.set(-0.1, 0.32, -0.2);
    cam.lookAt(look);
  });
  return null;
}

export default function EmblemCanvas({ variant, tier, reduced, active, onReady }: Props) {
  const [dpr, setDpr] = useState(() => Math.min(window.devicePixelRatio || 1, tier === "high" ? 1.75 : 1.25));
  useInputs(!reduced, variant);

  return (
    <Canvas
      dpr={dpr}
      frameloop={active && !reduced ? "always" : "demand"}
      camera={{ position: [5, 2.6, 7], fov: 26, near: 0.1, far: 80 }}
      gl={{ antialias: true, powerPreference: "high-performance", localClippingEnabled: true }}
      onCreated={({ gl, scene }) => {
        gl.setClearColor("#050505");
        scene.fog = new THREE.Fog("#050505", 10, 24);
      }}
    >
      <PerformanceMonitor
        onDecline={() => setDpr(1)}
        onIncline={() => setDpr(Math.min(window.devicePixelRatio || 1, tier === "high" ? 1.75 : 1.25))}
      />
      <Rig variant={variant} reduced={reduced} />
      <Studio />
      <ambientLight intensity={0.04} />
      <directionalLight position={[-4, 6, 3]} intensity={0.7} />
      <CursorLight reduced={reduced} />
      <Floor tier={tier} />
      <Pathways tier={tier} reduced={reduced} />
      <Gates variant={variant} reduced={reduced} />
      <Suspense fallback={null}>
        <Goose variant={variant} reduced={reduced} onLoaded={onReady} />
      </Suspense>
    </Canvas>
  );
}

useGLTF.preload(GOOSE_URL, false, true);
