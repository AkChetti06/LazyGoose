import Image from "next/image";
import type { SceneVariant } from "./SceneSlot";

/**
 * Zero-JS stand-in for the WebGL scene: a still render of the same sculpture
 * (public/models/goose-poster.webp, captured from the live scene). Shown while
 * the 3D scene loads, and permanently on devices without WebGL or with
 * Save-Data enabled. The render sits on the page colour, so it blends in.
 */
export function StaticEmblem({ variant }: { variant: SceneVariant }) {
  const hero = variant === "hero";
  return (
    <div className="absolute inset-0 overflow-hidden">
      <Image
        src="/models/goose-poster.webp"
        alt=""
        width={1600}
        height={1001}
        priority={hero}
        sizes={hero ? "(min-width: 900px) 62vw, 100vw" : "(min-width: 768px) 48rem, 100vw"}
        style={{
          // feather the render's studio floor into the page colour
          maskImage: "radial-gradient(closest-side, #000 58%, transparent 100%)",
          WebkitMaskImage: "radial-gradient(closest-side, #000 58%, transparent 100%)",
        }}
        className={
          hero
            ? "absolute left-1/2 top-[6%] w-[150%] max-w-none -translate-x-1/2 md:left-auto md:right-[-6%] md:top-1/2 md:w-[66%] md:-translate-x-0 md:-translate-y-[48%]"
            : "absolute left-1/2 top-1/2 w-full max-w-3xl -translate-x-1/2 -translate-y-1/2"
        }
      />
    </div>
  );
}
