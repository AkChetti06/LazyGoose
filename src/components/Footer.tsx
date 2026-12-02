import { PROJECT_TITLE, REPO_URL } from "@/lib/goose";
import { LogoMark, Wordmark } from "./Logo";

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-line bg-abyss">
      <div
        aria-hidden="true"
        className="fine-grid-sm absolute inset-0 opacity-50 [mask-image:linear-gradient(to_top,black,transparent_70%)]"
      />
      <div className="relative mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <div className="grid gap-12 md:grid-cols-[1.6fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <LogoMark className="h-7 w-7" />
              <Wordmark className="text-lg" />
            </div>
            <p className="mt-5 max-w-md text-[13px] leading-relaxed text-muted">{PROJECT_TITLE}</p>
          </div>

          <nav aria-label="Footer">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-steel">Sections</p>
            <ul className="mt-4 space-y-2.5 text-[13.5px]">
              <li><a className="text-silver hover:text-platinum" href="#architecture">Architecture</a></li>
              <li><a className="text-silver hover:text-platinum" href="#security">Security</a></li>
              <li><a className="text-silver hover:text-platinum" href="#research">Research</a></li>
              <li><a className="text-silver hover:text-platinum" href="#demo">Demonstration</a></li>
            </ul>
          </nav>

          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-steel">Source</p>
            <ul className="mt-4 space-y-2.5 text-[13.5px]">
              <li>
                <a className="text-silver hover:text-platinum" href={REPO_URL} target="_blank" rel="noreferrer">
                  Repository<span className="sr-only"> (opens in a new tab)</span> ↗
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-3 border-t border-line pt-6 font-mono text-[10.5px] tracking-[0.12em] text-steel sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} LazyGoose. Research in progress.</p>
          <p aria-hidden="true">LAT 00.0000 · LNG 00.0000 · SYS/CONCEPT</p>
        </div>
      </div>
    </footer>
  );
}
