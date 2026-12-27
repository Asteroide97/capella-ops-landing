import Link from "next/link";
import { ReactNode } from "react";

type ButtonLinkProps = {
  href: string;
  variant?: "primary" | "secondary" | "ghost";
  children: ReactNode;
  className?: string;
  prefetch?: boolean;
  target?: string;
  rel?: string;
};

const variants = {
  primary: "button-primary",
  secondary: "button-secondary",
  ghost: "button-ghost"
};

export function ButtonLink({
  href,
  variant = "primary",
  children,
  className = "",
  prefetch,
  target,
  rel
}: ButtonLinkProps) {
  return (
    <Link
      href={href}
      className={`${variants[variant]} ${className}`.trim()}
      prefetch={prefetch}
      target={target}
      rel={rel}
    >
      {children}
    </Link>
  );
}
