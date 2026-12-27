import { AnalyticsChoice } from "@/components/sections/analytics-choice";
import { company } from "@/lib/company";
import { infoLinks } from "@/lib/public-pages";
import Link from "next/link";

import { legalLinks, navigationLinks, portalUrl, secondaryNavigationLinks } from "@/lib/site";
import { Container } from "@/components/ui/container";

export function Footer() {
  return (
    <footer className="border-t border-[color:var(--line)] bg-white/70 py-10 backdrop-blur">
      <Container className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-md space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-green-700">Capella Ops</p>
          <p className="text-2xl font-semibold tracking-[-0.04em] text-ink">
            Inventario, compras y ventas para tu negocio.
          </p>
          <p className="text-sm text-slate-600">
            Operado por {company.legalName}<br />{company.location}
          </p>
        </div>

        <div className="grid gap-6 text-sm sm:grid-cols-3">
          <div className="space-y-3">
            <p className="font-semibold text-ink">Navegación</p>
            <div className="space-y-2 text-slate-600">
              <Link href="/" className="block hover:text-green-800">
                Inicio
              </Link>
              {navigationLinks.map((link) => (
                <Link prefetch={false} key={link.href} href={link.href} className="block hover:text-green-800">
                  {link.label}
                </Link>
              ))}
              {secondaryNavigationLinks.map((link) => (
                <Link prefetch={false} key={link.href} href={link.href} className="block hover:text-green-800">
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <p className="font-semibold text-ink">Empresa y soporte</p>
            <div className="space-y-2 text-slate-600">
              {[...infoLinks, ...legalLinks].map((link) => (
                <Link prefetch={false} key={link.href} href={link.href} className="block hover:text-green-800">
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <p className="font-semibold text-ink">Acciones</p>
            <div className="space-y-2 text-slate-600">
              <Link href="/demo" className="block hover:text-green-800">
                Solicitar demo
              </Link>
              <Link href={portalUrl} className="block hover:text-green-800" target="_blank" rel="noreferrer">
                Entrar al portal
              </Link>
              <AnalyticsChoice />
              <a className="block break-all hover:underline" href={"mailto:" + company.sales}>{company.sales}</a>
            </div>
          </div>
        </div>
      </Container>
    </footer>
  );
}
