import { GOOSE_WING, gooseEyeD, goosePathD } from "@/lib/goose";

type Props = { className?: string; title?: string; detailed?: boolean };

/** Minimal LazyGoose mark: a precision goose profile inside a calibration frame. */
export function LogoMark({ className, title, detailed = false }: Props) {
  const id = detailed ? "lg-metal-d" : "lg-metal";
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.45" stopColor="#a9a9a9" />
          <stop offset="0.62" stopColor="#e6e6e6" />
          <stop offset="1" stopColor="#7d7d7d" />
        </linearGradient>
      </defs>
      <path d={`${goosePathD()} ${gooseEyeD()}`} fill={`url(#${id})`} fillRule="evenodd" />
      <polyline
        points={GOOSE_WING.map((p) => p.join(",")).join(" ")}
        fill="none"
        stroke="#050505"
        strokeOpacity={0.55}
        strokeWidth={2}
        strokeLinecap="square"
      />
      {detailed && (
        <g stroke="#777" strokeWidth={0.6} fill="none">
          <path d="M2 2h8M2 2v8M98 2h-8M98 2v8M2 98h8M2 98v-8M98 98h-8M98 98v-8" />
        </g>
      )}
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={`font-display font-medium tracking-[-0.02em] ${className ?? ""}`}>
      Lazy<span className="text-muted">Goose</span>
    </span>
  );
}
