"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { SoundToggle } from "../button-sound-effects";
import { Icon } from "../icons";
import { useThemeToggle } from "../use-theme-toggle";
import "./desk-nav.css";

const destinations = [
  { label: "Components", href: "/docs#components" },
  { label: "Templates", href: "/templates" },
  { label: "Docs", href: "/docs" },
] as const;

function subscribeTheme(update: () => void) {
  const observer = new MutationObserver(update);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

function ThemeKey() {
  const dark = useSyncExternalStore(subscribeTheme, () => document.documentElement.dataset.theme === "dark", () => false);
  const toggle = useThemeToggle();
  return (
    <button type="button" className="desk-nav-theme" role="switch" aria-label="Dark theme" aria-checked={dark}
      onClick={() => void toggle()}>
      <Icon name="sun" size={14} /><Icon name="moon" size={14} />
      <span aria-hidden="true"><Icon name={dark ? "moon" : "sun"} size={15} /></span>
    </button>
  );
}

export default function DeskNav({ repo }: { repo: string }) {
  const pathname = usePathname();
  const [hash, setHash] = useState("");
  const [hovered, setHovered] = useState<string>();
  const [openFor, setOpenFor] = useState<string>();
  const shell = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const tray = useRef<HTMLElement>(null);
  const reduced = useReducedMotion() === true;
  const { scrollY } = useScroll();
  const scale = useTransform(scrollY, [0, 40, 112], [1, 1, 0.96]);
  const ambient = useTransform(scrollY, [0, 40, 112], [1, 1, 0]);
  const contact = useTransform(scrollY, [0, 40, 112], [0, 0, 1]);
  const open = openFor === pathname;

  useEffect(() => {
    const syncHash = () => setHash(window.location.hash);
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const root = tray.current;
    const button = trigger.current;
    if (!root || !button) return;
    const desktop = matchMedia("(min-width: 768px)");
    const controls = () => [button, ...root.querySelectorAll<HTMLElement>("a[href], button:not(:disabled)")];
    const close = () => { setOpenFor(undefined); button.focus(); };
    const outside = (event: PointerEvent) => {
      if (!shell.current?.contains(event.target as Node)) close();
    };
    const keepFocus = (event: FocusEvent) => {
      if (event.target !== button && !root.contains(event.target as Node)) controls()[1]?.focus();
    };
    const keys = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); close(); }
      if (event.key !== "Tab") return;
      const items = controls();
      const index = items.indexOf(document.activeElement as HTMLElement);
      event.preventDefault();
      items[(index + (event.shiftKey ? -1 : 1) + items.length) % items.length]?.focus();
    };
    const resize = () => { if (desktop.matches) setOpenFor(undefined); };
    controls()[1]?.focus({ preventScroll: true });
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", keepFocus);
    document.addEventListener("keydown", keys);
    desktop.addEventListener("change", resize);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", keepFocus);
      document.removeEventListener("keydown", keys);
      desktop.removeEventListener("change", resize);
    };
  }, [open]);

  const current = pathname.startsWith("/templates") ? "/templates"
    : pathname === "/docs" && hash === "#components" ? "/docs#components"
    : pathname.startsWith("/docs") ? "/docs" : undefined;
  const highlighted = hovered ?? current;

  const actions = () => (
    <>
      <a href={repo} target="_blank" rel="noreferrer" className="desk-nav-key desk-nav-icon"
        aria-label="GitHub repository" data-sk-sound=""><Icon name="github" size={18} /></a>
      <SoundToggle className="desk-nav-key desk-nav-icon desk-nav-sound" />
      <Link href="/docs#getting-started" className="desk-nav-key desk-nav-start"
        data-sk-sound="" onClick={() => setOpenFor(undefined)}>Get started <Icon name="arrow" size={14} /></Link>
    </>
  );

  return (
    <header ref={shell} className="desk-nav-shell">
      <div className="desk-nav-entry">
        <motion.div className="desk-nav-slab" style={{ scale }}>
          <motion.span className="desk-nav-shadow" aria-hidden="true" style={{ opacity: ambient }} />
          <motion.span className="desk-nav-shadow desk-nav-shadow-close" aria-hidden="true" style={{ opacity: contact }} />
          <div className="desk-nav-face">
            <motion.span className="desk-nav-contrast" aria-hidden="true" style={{ opacity: contact }} />
            <Link href="/" className="desk-nav-brand" aria-current={pathname === "/" ? "page" : undefined} data-sk-sound=""
              onClick={() => setOpenFor(undefined)}>
              <span className="desk-nav-key desk-nav-logo"><span className="brand-mark" aria-hidden="true"><i /><i /><i /></span></span>
              <span>skeuomorphism<span className="brand-period">.</span></span>
            </Link>
            <nav id="primary-nav" className="desk-nav-track" aria-label="Main navigation"
              onPointerLeave={() => setHovered(undefined)} onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setHovered(undefined);
              }}>
              {destinations.map(({ href, label }) => (
                <Link key={href} href={href} onPointerEnter={() => setHovered(href)} onFocus={() => setHovered(href)}
                  aria-current={current === href ? "page" : undefined}>
                  {highlighted === href && <motion.span className="desk-nav-pill" aria-hidden="true"
                    layoutId={reduced ? undefined : "desk-nav-pill"}
                    transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 28 }} />}
                  <span>{label}</span>
                </Link>
              ))}
            </nav>
            <div className="desk-nav-tools">
              <div className="desk-nav-desktop-actions">{actions()}</div>
              <button ref={trigger} type="button" className="desk-nav-key desk-nav-icon desk-nav-menu"
                aria-label={open ? "Close navigation" : "Open navigation"} aria-controls="desk-mobile-nav" aria-expanded={open}
                onClick={() => setOpenFor(open ? undefined : pathname)}>
                <Icon name={open ? "close" : "menu"} size={18} />
              </button>
              <ThemeKey />
            </div>
          </div>
          <AnimatePresence>
            {open && (
              <motion.nav key="tray" ref={tray} id="desk-mobile-nav" aria-label="Mobile navigation" className="desk-nav-tray"
                initial={reduced ? false : { opacity: 0, y: -9 }} animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -6 }} transition={{ duration: reduced ? 0 : 0.23, ease: [0.22, 1, 0.36, 1] }}>
                <div className="desk-nav-tray-links">
                  {destinations.map(({ href, label }) => <Link key={href} href={href} className="desk-nav-key"
                    aria-current={current === href ? "page" : undefined} onClick={() => setOpenFor(undefined)}>
                    {label} <Icon name="diagonal" size={15} />
                  </Link>)}
                </div>
                <div className="desk-nav-tray-actions">{actions()}</div>
              </motion.nav>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </header>
  );
}
