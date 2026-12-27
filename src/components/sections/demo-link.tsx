"use client";

import Link from "next/link";

export function DemoLink() {
  return <Link href="/demo" className="button-primary demo-link"
    onPointerMove={event => {
      if (event.pointerType !== "mouse" || !window.matchMedia("(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)").matches) return;
      const el = event.currentTarget;
      const rect = el.getBoundingClientRect();
      el.style.setProperty("--pull-x", ((event.clientX - rect.left) / rect.width - .5) * 6 + "px");
      el.style.setProperty("--pull-y", ((event.clientY - rect.top) / rect.height - .5) * 4 + "px");
    }}>
    <span>Solicitar demo<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 10h14m-6-6 6 6-6 6"/>
    </svg></span>
  </Link>;
}
