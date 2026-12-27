import Link from "next/link";
import { ProjectTools } from "./project-tools";

const link = "font-semibold text-green-800 underline underline-offset-4";

export function ProjectGuide() {
  return <>
    <section id="plantillas-proyecto" className="scroll-mt-28 space-y-4">
      <h2 className="text-3xl">Plantillas de Excel para gestión de proyectos</h2>
      <p>Descarga gratis los archivos con fórmulas para 20 tareas. Sustituye las tres filas de ejemplo en las celdas amarillas. Los cambios que hagas en las calculadoras se quedan en esta página.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="surface-panel flex flex-col gap-4 p-5">
          <h3 className="text-xl">Cronograma de proyecto en Excel</h3>
          <p className="grow">Asigna responsables, registra inicio y entrega y cambia la fecha de revisión para detectar plazos vencidos.</p>
          <a className={link} download href="/recursos/cronograma-proyecto.xlsx">Descargar cronograma (.xlsx)</a>
        </div>
        <div className="surface-panel flex flex-col gap-4 p-5">
          <h3 className="text-xl">Plantilla de seguimiento de proyectos en Excel</h3>
          <p className="grow">Anota las horas y el avance de cada tarea para calcular el porcentaje global y las horas pendientes.</p>
          <a className={link} download href="/recursos/seguimiento-proyecto.xlsx">Descargar seguimiento (.xlsx)</a>
        </div>
      </div>
    </section>
    <ProjectTools />
    <section className="space-y-4 leading-7">
      <h2 className="text-3xl">Cómo elegir software de gestión de proyectos para tu pyme</h2>
      <p>Para comparar programas, prueba una entrega real. Pide a dos personas que cambien una fecha y revisen las tareas por responsable. ¿Ambas pueden identificar qué falta, quién lo hará y qué fecha comunicar al cliente?</p>
      <h3 className="text-xl">¿Excel o una aplicación para gestionar tareas y proyectos?</h3>
      <p>Una hoja funciona bien si una persona actualiza el cronograma de actividades. Cuando circulan varias versiones, la gestión de proyectos en línea permite que el equipo consulte un plan común. Con Capella Ops Total puedes organizar tareas, consultar fechas y revisar avances.</p>
      <h3 className="text-xl">Cómo coordinar la gestión de proyectos y ventas</h3>
      <p>Si buscas software para cotizar proyectos, empieza por separar materiales, horas y entregables en el <Link className={link} href="/formato-de-cotizacion">formato de cotización</Link>. Cuando el cliente acepte, convierte cada partida en una tarea con responsable y fecha de entrega.</p>
      <p>Usa un <Link className={link} href="/crm-para-pymes">CRM para dar seguimiento al cliente</Link> y registrar acuerdos. Si el trabajo depende de existencias y compras, evalúa también un <Link className={link} href="/que-es-un-erp">ERP para coordinar la operación</Link>. Antes de prometer una fecha, revisa los insumos disponibles.</p>
      <h3 className="text-xl">Seguimiento de entregables en construcción e informática</h3>
      <p><strong>Construcción.</strong> Para instalar diez ventanas, registra cuántas quedaron colocadas y revisadas. Si el cliente acepta seis y todas exigen el mismo trabajo, reporta un 60 % de avance y asigna las cuatro pendientes.</p>
      <p><strong>Proyectos informáticos.</strong> Para migrar un catálogo, separa limpieza, carga y pruebas. Si la carga termina el jueves, reserva tiempo el viernes para que el cliente valide existencias y precios antes de cerrar la entrega.</p>
    </section>
  </>;
}
