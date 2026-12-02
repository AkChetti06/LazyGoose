import { gooseEyeD, partPathD } from "@/lib/goose";
import type { SceneVariant } from "./SceneSlot";

/**
 * Lightweight, zero-JS stand-in for the WebGL emblem. Used while the 3D scene
 * loads, and permanently on devices without WebGL or with Save-Data enabled.
 */
export function StaticEmblem({ variant }: { variant: SceneVariant }) {
  const hero = variant === "hero";
  return (
    <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
      {hero && (
        <div
          className="absolute inset-x-[-20%] bottom-0 h-[45%] fine-grid opacity-60"
          style={{
            transform: "perspective(600px) rotateX(62deg)",
            transformOrigin: "50% 100%",
            maskImage: "radial-gradient(ellipse at 50% 100%, black 10%, transparent 70%)",
            WebkitMaskImage: "radial-gradient(ellipse at 50% 100%, black 10%, transparent 70%)",
          }}
        />
      )}
      <svg
        viewBox="-60 -60 220 220"
        className={hero ? "h-[min(72vh,640px)] w-auto max-w-[92%] md:translate-x-[22vw] md:-translate-y-[4%]" : "h-[min(52vh,460px)] w-auto"}
      >
        <defs>
          <linearGradient id={`se-${variant}`} x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.38" stopColor="#9b9b9b" />
            <stop offset="0.55" stopColor="#efefef" />
            <stop offset="0.8" stopColor="#6f6f6f" />
            <stop offset="1" stopColor="#bdbdbd" />
          </linearGradient>
          <linearGradient id={`sb-${variant}`} x1="0" y1="0" x2="0.3" y2="1">
            <stop offset="0" stopColor="#ffb25c" />
            <stop offset="0.5" stopColor="#e8801f" />
            <stop offset="1" stopColor="#a8560f" />
          </linearGradient>
          <radialGradient id={`sg-${variant}`}>
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.16" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="90" fill={`url(#sg-${variant})`} />
        <g fill="none" stroke="#c0c0c0" strokeWidth="0.35">
          <ellipse cx="50" cy="50" rx="92" ry="28" strokeOpacity="0.35" transform="rotate(-14 50 50)" />
          <ellipse cx="50" cy="50" rx="78" ry="78" strokeOpacity="0.18" strokeDasharray="1 3" />
          <ellipse cx="50" cy="50" rx="84" ry="22" strokeOpacity="0.25" transform="rotate(22 50 50)" />
        </g>
        <g fill="#d6d6d6">
          <circle cx="-38" cy="66" r="2" />
          <circle cx="136" cy="28" r="1.6" />
          <circle cx="118" cy="96" r="1.2" />
        </g>
        {/* same plate order as the logo: wing and foot behind the body, beak in front */}
        <g stroke="#ffffff" strokeOpacity="0.3" strokeWidth="0.4">
          <path d={partPathD("wing")} fill={`url(#se-${variant})`} opacity="0.8" />
          <path d={partPathD("foot")} fill={`url(#sb-${variant})`} />
          <path d={`${partPathD("body")} ${gooseEyeD()}`} fill={`url(#se-${variant})`} fillRule="evenodd" />
          <path d={partPathD("beak")} fill={`url(#sb-${variant})`} />
          <path d={partPathD("z1")} fill="#bdbdbd" />
          <path d={partPathD("z2")} fill="#bdbdbd" />
          <path d={partPathD("z3")} fill="#bdbdbd" />
        </g>
      </svg>
    </div>
  );
}
