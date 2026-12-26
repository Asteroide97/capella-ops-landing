import type { Metadata } from "next";
import { Manrope, Space_Grotesk } from "next/font/google";

import { Visit } from "@/components/sections/visit";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";

import "./globals.css";

const bodyFont = Manrope({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap"
});

const displayFont = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap"
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.capellaops.com"),
  title: "Capella Ops"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className={`${bodyFont.variable} ${displayFont.variable}`}>
        <div className="relative min-h-screen">
          <a className="skip-main" href="#contenido">Saltar al contenido</a>
          <Visit />
          <Navbar />
          <main id="contenido">{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
