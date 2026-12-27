import { DemoLink } from "./demo-link";
import catalog from "@/lib/commercial.json";
import { ProductMockup } from "@/components/marketing/product-mockup";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";

export function Hero() {
  return (
    <section className="home-intro">
      <Container className="grid items-center gap-10 py-10 sm:py-16 lg:grid-cols-[1.05fr_1fr] lg:gap-14 xl:gap-20 xl:py-20">
        <div className="min-w-0">
          <span className="eyebrow">Capella Ops para negocios</span>
          <h1 className="mt-5 text-balance">Software de inventario y punto de venta para tu negocio</h1>
          <p className="mt-6 max-w-xl text-lg leading-8">
            Controla compras y existencias desde ${catalog.plans[0].monthlyPrice} USD al mes.
            Vende en mostrador con Pro desde ${catalog.plans[1].monthlyPrice} USD al mes. IVA incluido.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <DemoLink />
            <ButtonLink href="/planes" prefetch={false} variant="secondary">Ver planes</ButtonLink>
            <a className="self-center py-2 font-semibold text-green-900 underline" href="#diagnostico">¿Qué necesito?</a>
          </div>
          <p className="mt-4 text-sm font-semibold text-green-800">
            Prueba cualquier plan gratis durante {catalog.trialDays} días sin tarjeta ni cargos al finalizar.
          </p>
        </div>
        <ProductMockup />
      </Container>
    </section>
  );
}
