# LazyGoose

**LazyGoose: Security-Aware Multi-Agent Software Engineering through Continuous Human Feedback and Independent Verification**

This repository currently contains the project's landing page. The agent system it describes is a research direction. Everything shown in the architecture is a *proposed conceptual design*, and the command-centre demo is a scripted, client-side simulation.

## Stack

- Next.js 16 (App Router), React 19, TypeScript
- Tailwind CSS 4
- Motion (`motion/react`) for reveals and scroll-linked transforms
- three.js + React Three Fiber + Drei for the hero and closing scenes (custom GLSL for the floor pathways and scan band, meshopt-compressed GLB)
- Self-hosted fonts: Geist, Space Grotesk, JetBrains Mono

## Scripts

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run lint       # ESLint (next/core-web-vitals + TypeScript)
npm run typecheck  # tsc --noEmit
```

## Structure

```
src/
  app/              layout, page, global styles / design tokens
  components/       page sections (Hero, Architecture, Problem, Principles,
                    Security, Demo, Research, FinalCTA, Footer, Nav)
  components/three/ WebGL emblem scene, capability gate, static fallback
  components/ui/    Reveal, section labels, icons
  lib/              brand geometry, architecture model, demo script
```

## Brand

- `src/assets/brand/lazygoose-logo.png` is the official lockup (sleeping goose + wordmark), converted from the black-background artwork to transparency.
- `src/lib/goose.ts` holds the goose traced part by part from the logo (body, wing, beak, foot, "zzz"). The 3D emblem and the static SVG fallback are both built from it.
- `src/app/icon.png`, `apple-icon.png` and `opengraph-image.png` are generated from the logo.

## The goose sculpture

The hero figurine is a real 3D model, not an extruded logo. `scripts/sculpt-goose.py` builds it as a signed-distance field: body, neck, head, folded and sprawled wings, tail, beak and feet are blended with smooth unions in the logo's sleeping pose. The script then:

1. meshes the field with marching cubes, smooths and decimates it;
2. snaps the vertices back onto the exact surface and takes normals from the field gradient, so the shading stays smooth;
3. bakes a matching soft contact shadow (`public/models/goose-shadow.png`).

To regenerate it:

```bash
python scripts/sculpt-goose.py        # needs numpy, scikit-image, trimesh, fast-simplification, scipy, pillow
npx gltfpack -i scripts/.out/goose-raw.glb -o public/models/goose.glb -cc -kn -vp 16 -vn 14
```

`public/models/goose-poster.webp` is a still render of the live scene. It is used while the scene loads and on devices without WebGL.

In the hero, scrolling sweeps a verification plane across the goose, turning glazed ceramic into brushed titanium, while three verification gates light in sequence. The caption explains each stage as it happens.

## Performance & accessibility notes

- 3D scenes are dynamically imported, mounted only near the viewport, and paused off-screen.
- Device pixel ratio adapts at runtime, and particle and bevel counts drop on lower-end or narrow devices.
- Without WebGL, or with Save-Data on, the page shows a static SVG emblem instead.
- `prefers-reduced-motion` disables ambient animation and freezes the 3D scene to a single frame.
