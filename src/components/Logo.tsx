import Image from "next/image";
import logo from "@/assets/brand/lazygoose-logo.png";

/** Official LazyGoose lockup: sleeping goose + wordmark. */
export function Logo({ className, priority = false }: { className?: string; priority?: boolean }) {
  return (
    <Image
      src={logo}
      alt="LazyGoose"
      priority={priority}
      sizes="(max-width: 768px) 140px, 180px"
      className={`h-auto w-auto select-none ${className ?? ""}`}
      draggable={false}
    />
  );
}

