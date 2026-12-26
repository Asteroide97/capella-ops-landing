import Link from "next/link";
import { InfoPage } from "@/components/sections/info-page";
import { company } from "@/lib/company";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("/contacto", "Contacto comercial, soporte y privacidad",
  "Escribe al equipo de Capella Ops para comparar planes, solicitar ayuda técnica o consultar el tratamiento de tus datos personales.");

const channels = [
  ["Ventas y demostraciones", "Indica cuántas personas y almacenes tienes y qué tareas necesitas cubrir.", company.sales],
  ["Soporte técnico", "Describe el módulo, la acción que intentaste y el mensaje que apareció. Evita enviar contraseñas, códigos o datos de clientes.", company.support],
  ["Privacidad y asuntos legales", "Para consultas sobre tus datos personales o notificaciones relacionadas con los términos del servicio.", company.privacy]
];

export default function ContactPage() {
  return (
    <InfoPage label="Contacto" title="¿Con quién necesitas hablar?" intro={company.legalName + " · " + company.location}>
      <Link className="inline-block font-semibold text-green-800 underline" href="/distribuidores">¿Quieres distribuir Capella Ops? Consulta el programa de socios</Link>
      <div className="surface-panel divide-y divide-green-900/15 px-6 sm:px-9">
        {channels.map(([name, detail, email]) => (
          <section key={email} className="grid gap-3 py-7 sm:grid-cols-2">
            <div><h2 className="text-2xl">{name}</h2>
              <a className="inline-block break-all py-3 font-semibold text-green-800 underline" href={"mailto:" + email}>{email}</a>
            </div>
            <p>{detail}</p>
          </section>
        ))}
      </div>
    </InfoPage>
  );
}
