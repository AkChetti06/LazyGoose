type Props = { index: string; children: React.ReactNode; className?: string };

/** Technical section eyebrow: `[03] — SECURITY` */
export function SectionLabel({ index, children, className }: Props) {
  return (
    <p
      className={`flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em] text-muted ${className ?? ""}`}
    >
      <span className="text-silver">[{index}]</span>
      <span aria-hidden="true" className="h-px w-8 bg-line" />
      <span>{children}</span>
    </p>
  );
}

export function Crosshair({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className={`h-3 w-3 text-steel ${className ?? ""}`}>
      <path d="M8 0v6M8 10v6M0 8h6M10 8h6" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}
