import type { Metadata } from "next";
import { PricingSection } from "@/components/sections/pricing-section";

export const metadata: Metadata = {
  title: "Planes y precios en México",
  description: "Compara los planes Básico, Pro y Total de Capella Ops por precio, usuarios, almacenes y funciones incluidas."
};

export default function PlansPage() {
  return <PricingSection />;
}
