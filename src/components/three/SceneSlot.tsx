"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { StaticEmblem } from "./StaticEmblem";

export type SceneVariant = "hero" | "cta";
export type Tier = "high" | "low";

const EmblemCanvas = dynamic(() => import("./EmblemCanvas"), {
  ssr: false,
  loading: () => null,
});

type Capability = { mode: "pending" | "webgl" | "static"; tier: Tier; reduced: boolean };

function detect(): Capability {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (conn?.saveData) return { mode: "static", tier: "low", reduced };
  let ok = false;
  try {
    const c = document.createElement("canvas");
    ok = !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    ok = false;
  }
  if (!ok) return { mode: "static", tier: "low", reduced };
  const cores = navigator.hardwareConcurrency ?? 4;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  const small = window.matchMedia("(max-width: 768px)").matches;
  const tier: Tier = cores <= 4 || mem <= 4 || small ? "low" : "high";
  return { mode: "webgl", tier, reduced };
}

/**
 * Mounts the WebGL emblem scene only when (a) the device can render it and
 * (b) the slot is near the viewport. The scene is paused whenever it scrolls
 * out of view. Devices without WebGL, or with Save-Data enabled, get a
 * lightweight static SVG instead.
 */
export function SceneSlot({ variant, className }: { variant: SceneVariant; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [cap, setCap] = useState<Capability>({ mode: "pending", tier: "low", reduced: false });
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Capability can only be read in the browser; this runs once after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCap(detect());
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const lazy = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), {
      rootMargin: "400px 0px",
    });
    const vis = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0 });
    lazy.observe(el);
    vis.observe(el);
    return () => {
      lazy.disconnect();
      vis.disconnect();
    };
  }, []);

  const showCanvas = cap.mode === "webgl" && near;

  return (
    <div ref={ref} className={`relative ${className ?? ""}`} aria-hidden="true">
      <div
        className={`absolute inset-0 transition-opacity duration-[1400ms] ${
          showCanvas && ready ? "opacity-0" : "opacity-100"
        }`}
      >
        {cap.mode !== "pending" && <StaticEmblem variant={variant} />}
      </div>
      {showCanvas && (
        <div
          className={`absolute inset-0 transition-opacity duration-[1400ms] ${ready ? "opacity-100" : "opacity-0"}`}
        >
          <EmblemCanvas
            variant={variant}
            tier={cap.tier}
            reduced={cap.reduced}
            active={visible}
            onReady={() => setReady(true)}
          />
        </div>
      )}
    </div>
  );
}
