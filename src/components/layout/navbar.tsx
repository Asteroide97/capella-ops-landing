"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { navigationLinks, portalUrl, secondaryNavigationLinks } from "@/lib/site";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const path = usePathname();
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => { setIsOpen(false); }, [path]);
  const mobileLinks = [...navigationLinks, ...secondaryNavigationLinks];

  return (
    <header onKeyDown={e => {
      if (isOpen && e.key === "Escape") { setIsOpen(false); toggle.current?.focus(); }
    }} className="sticky top-0 z-50 border-b border-white/70 bg-[rgba(248,251,248,0.8)] backdrop-blur-xl">
      <Container className="flex min-h-[78px] items-center justify-between gap-6">
        <Link href="/" className="flex items-center gap-3" aria-label="Capella Ops">
          <Image src="/icon.svg" width={40} height={40} alt="" unoptimized />
          <span className="brand-text">Capella Ops</span>
        </Link>

        <nav className="hidden items-center gap-2 rounded-full border border-[color:var(--line)] bg-white/70 px-2 py-2 xl:flex">
          {navigationLinks.map((link) => (
            <Link
              key={link.href}
              prefetch={false} href={link.href} aria-current={path === link.href ? "page" : undefined}
              className="rounded-full px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-green-50 hover:text-green-800"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-4 xl:flex">
          {secondaryNavigationLinks.map((link) => (
            <Link
              key={link.href}
              prefetch={false} href={link.href} aria-current={path === link.href ? "page" : undefined}
              className="text-sm font-medium text-slate-600 transition hover:text-green-800"
            >
              {link.label}
            </Link>
          ))}
          <ButtonLink href={portalUrl} variant="secondary" target="_blank" rel="noreferrer">
            Entrar al portal
          </ButtonLink>
        </div>

        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[color:var(--line)] bg-white/80 xl:hidden"
          onClick={() => setIsOpen((open) => !open)}
          aria-expanded={isOpen}
          ref={toggle} aria-label={isOpen ? "Cerrar navegación" : "Abrir navegación"}
        >
          <div aria-hidden="true" className="menu-icon space-y-1.5">
            <span className="block h-0.5 w-5 rounded-full bg-ink" />
            <span className="block h-0.5 w-5 rounded-full bg-ink" />
            <span className="block h-0.5 w-5 rounded-full bg-ink" />
          </div>
        </button>
      </Container>

      {isOpen ? (
        <div className="menu-reveal max-h-[75dvh] overflow-y-auto border-t border-[color:var(--line)] bg-white xl:hidden">
          <Container className="flex flex-col gap-2 py-4">
            {mobileLinks.map((link) => (
              <Link
                key={link.href}
                prefetch={false} href={link.href} aria-current={path === link.href ? "page" : undefined}
                className="rounded-2xl px-4 py-3 text-sm font-medium text-slate-700 hover:bg-green-50 hover:text-green-800"
                onClick={() => setIsOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <ButtonLink href={portalUrl} variant="primary" target="_blank" rel="noreferrer">
              Entrar al portal
            </ButtonLink>
          </Container>
        </div>
      ) : null}
    </header>
  );
}
