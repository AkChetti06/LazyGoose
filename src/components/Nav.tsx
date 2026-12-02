"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { LogoMark, Wordmark } from "./Logo";
import { GithubIcon } from "./ui/GithubIcon";
import { REPO_URL } from "@/lib/goose";

const LINKS = [
  { href: "#overview", label: "Overview" },
  { href: "#architecture", label: "Architecture" },
  { href: "#security", label: "Security" },
  { href: "#research", label: "Research" },
];

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <nav
        aria-label="Primary"
        className={`glass relative mx-auto flex h-14 max-w-6xl items-center justify-between rounded-[10px] border px-3 transition-[background-color,border-color,box-shadow] duration-500 sm:px-4 ${
          scrolled
            ? "border-line bg-abyss/80 shadow-[0_20px_60px_-30px_rgba(0,0,0,0.9)]"
            : "border-white/[0.06] bg-transparent"
        }`}
      >
        <a href="#top" className="group flex items-center gap-2.5 rounded-sm" aria-label="LazyGoose — back to top">
          <span className="grid h-8 w-8 place-items-center rounded-[6px] border border-line bg-surface">
            <LogoMark className="h-5 w-5 transition-transform duration-500 group-hover:-translate-y-px" />
          </span>
          <Wordmark className="text-[15px]" />
        </a>

        <ul className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className="rounded-[6px] px-3 py-2 text-[13px] text-muted transition-colors hover:text-platinum"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-2 md:flex">
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 rounded-[6px] px-3 py-2 text-[13px] text-muted transition-colors hover:text-platinum"
          >
            <GithubIcon className="h-4 w-4" />
            GitHub
            <span className="sr-only">(opens in a new tab)</span>
          </a>
          <a
            href="#demo"
            className="btn-chrome flex items-center gap-1.5 rounded-[6px] px-3.5 py-2 text-[13px] font-medium"
          >
            Explore System
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <button
          type="button"
          className="grid h-10 w-10 place-items-center rounded-[6px] border border-line text-silver md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>

        <motion.div
          aria-hidden="true"
          className="absolute inset-x-3 bottom-0 h-px origin-left bg-gradient-to-r from-transparent via-silver/60 to-transparent"
          style={{ scaleX: reduce ? scrollYProgress : progress }}
        />
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={reduce ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="glass mx-auto mt-2 max-w-6xl rounded-[10px] border border-line bg-abyss/90 p-2 md:hidden"
          >
            <ul className="flex flex-col">
              {LINKS.map((l, i) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between rounded-[6px] px-3 py-3.5 text-[15px] text-silver hover:bg-surface hover:text-platinum"
                  >
                    {l.label}
                    <span className="font-mono text-[10px] text-steel">0{i + 1}</span>
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-2 grid grid-cols-2 gap-2 border-t border-line pt-2">
              <a
                href={REPO_URL}
                target="_blank"
                rel="noreferrer"
                className="btn-ghost flex items-center justify-center gap-2 rounded-[6px] py-3 text-[13px] text-silver"
              >
                <GithubIcon className="h-4 w-4" /> GitHub
              </a>
              <a
                href="#demo"
                onClick={() => setOpen(false)}
                className="btn-chrome flex items-center justify-center gap-1.5 rounded-[6px] py-3 text-[13px] font-medium"
              >
                Explore System
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
