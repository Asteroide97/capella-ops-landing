import type { ReactNode } from "react";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button-link";

export function InfoPage({ label, title, intro, children }: {
  label: string; title: string; intro: ReactNode; children: ReactNode;
}) {
  return (
    <Container>
      <article className="mx-auto max-w-4xl space-y-10 py-12 sm:py-20">
        <header className="space-y-5">
          <span className="eyebrow">{label}</span>
          <h1 className="text-balance text-4xl sm:text-6xl">{title}</h1>
          <p className="max-w-3xl text-lg leading-8">{intro}</p>
        </header>
        {children}
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/planes">Comparar planes</ButtonLink>
          <ButtonLink href="/demo" variant="secondary">Solicitar demo</ButtonLink>
        </div>
      </article>
    </Container>
  );
}
