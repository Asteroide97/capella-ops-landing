import Link from "next/link";
import { InfoPage } from "@/components/sections/info-page";
import { company } from "@/lib/company";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("/nosotros", "Empresa de software de inventarios en Monterrey",
  "Conoce a la empresa que opera Capella Ops en Monterrey, México, y cómo se conectan compras, inventario y ventas para pequeños negocios.");

export default function AboutPage() {
  return (
    <InfoPage label="Nosotros" title="La empresa detrás de Capella Ops"
      intro={company.legalName + " opera Capella Ops desde " + company.location + ". Nuestro software permite a los equipos de compras, almacén y mostrador consultar los movimientos de su negocio en un mismo lugar."}>
      <address className="flex flex-wrap gap-x-8 gap-y-3 border-y border-green-900/15 py-5 not-italic">
        <a className="font-semibold text-green-800 underline" href={"mailto:" + company.sales}>{company.sales}</a>
        <a className="font-semibold text-green-800 underline" href={"mailto:" + company.support}>{company.support}</a>
      </address>
      <section className="space-y-4">
        <h2 className="text-3xl">De la compra al mostrador</h2>
        <p>Cuando llega un pedido, quien recibe la mercancía puede cotejar las cantidades con la orden de compra. Después, el responsable del almacén puede revisar la entrada en el kardex. Si hay una diferencia, ambos tienen un punto de partida para investigarla.</p>
        <p>Los negocios que también venden en mostrador pueden revisar tickets y turnos de caja con Pro o Total. Total añade oportunidades comerciales, cotizaciones y seguimiento de proyectos.</p>
        <Link className="inline-block font-semibold text-green-800 underline" href="/modulos">Ver las funciones de cada módulo</Link>
      </section>
      <section className="space-y-4">
        <h2 className="text-2xl">Tu primera prueba con datos de ejemplo</h2>
        <p>Elige un producto y un almacén. Empieza con 100 piezas, recibe 50 y vende 5. El saldo esperado es de 145. En la demostración, pide a tu asesor que te ayude a comprobar los dos movimientos y el cierre con tu equipo.</p>
        <figure className="mx-auto max-w-xl">
          <video controls playsInline preload="none" aria-label="Recorrido de inventario con cifras de ejemplo" className="w-full rounded-2xl border border-green-900/15"
            width="592" height="498" poster="/recursos/recorrido.png" src="/recursos/recorrido.mp4" />
          <figcaption className="mt-2 text-sm text-slate-600">Simulación de una compra, una venta y el cierre de turno. Video sin audio de 30 segundos.</figcaption>
        </figure>
        <Link className="inline-block font-semibold text-green-800 underline" href="/producto#recorrido">Ver el recorrido interactivo de seis pasos</Link>
        <p>Para preparar la puesta en marcha, confirma con el asesor cómo cargar tu catálogo, asignar permisos y organizar la capacitación. Para soporte, indica el paso donde surgió la duda y evita enviar contraseñas o datos personales.</p>
      </section>
      <section className="surface-panel space-y-4 p-6 sm:p-9">
        <h2 className="text-2xl">Cómo trabajamos contigo</h2>
        <p>En una demostración puedes plantear un caso concreto, por ejemplo, cómo controlar dos almacenes. Antes de contratar, un asesor confirma contigo el plan, el periodo, el importe total y el medio de pago.</p>
        <Link href="/contacto" className="inline-block font-semibold text-green-800 underline">Contactar con la empresa</Link>
      </section>
      <section id="experiencia" className="scroll-mt-28 space-y-4">
        <h2 className="text-2xl">Comparte tu experiencia con Capella Ops</h2>
        <p>Si ya usaste el sistema, cuéntanos qué tarea intentaste, qué funcionó y qué faltó. Puedes señalar problemas o sugerir mejoras. Evita incluir datos de clientes, contraseñas y documentos internos.</p>
        <p>Tu comentario se envía al equipo de soporte. Para publicarlo como caso de uso te pediremos autorización por separado.</p>
        <a className="inline-block font-semibold text-green-800 underline" href={"mailto:"+company.support+"?subject=Experiencia%20con%20Capella%20Ops"}>Enviar comentarios por correo</a>
      </section>
    </InfoPage>
  );
}
