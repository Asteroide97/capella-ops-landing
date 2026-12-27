import Link from "next/link";

const clips = {
  reorden: {
    title: "¿Qué pasa si tu proveedor tarda dos días más?",
    steps: [
      "Con seis ventas diarias, pasa de cuatro a seis días de entrega. Con ocho piezas de reserva, el punto de reorden sube de 32 a 44.",
      "Aumenta la reserva a diez piezas. Ahora el umbral es de 46 unidades.",
      "Con 41 en almacén y ocho confirmadas en camino sumas 49. Superas el umbral si el pedido llega a tiempo."
    ]
  },
  saldos: {
    title: "Cómo investigar un saldo negativo",
    steps: [
      "Registra cinco entradas de pintura. Con 15 iniciales y 17 salidas quedan tres.",
      "Cambia las salidas de cemento a 36. El saldo baja a −1. Revisa los comprobantes antes de cambiar la hoja.",
      "Si la recepción documentada era de 15 sacos en vez de diez, corrige esa entrada. El saldo final es de cuatro."
    ]
  }
};

export function StockVideo({ clip }: { clip: keyof typeof clips }) {
  const { title, steps } = clips[clip];
  return <section id="video" className="scroll-mt-28 space-y-5">
    <h2 className="text-3xl">{title}</h2>
    <div className="grid items-center gap-6 sm:grid-cols-2">
      <video controls playsInline preload="none" width="800" height="850" aria-label={title}
        className="w-full rounded-2xl border border-green-900/15" poster={"/recursos/"+clip+".jpg"}
        src={"/recursos/"+clip+".mp4"} />
      <div className="space-y-4">
        <p className="text-sm font-semibold text-green-900">Simulación de esta guía · 17 s · Sin audio</p>
        <ol className="guide-steps">{steps.map(step=><li key={step}>{step}</li>)}</ol>
        <a className="inline-block font-semibold text-green-800 underline" href={clip==="saldos"?"#simulador":"#herramienta"}>Repetir el ejercicio</a>
      </div>
    </div>
  </section>;
}

export function Replenishment() {
  return <section id="comparar" className="scroll-mt-28 space-y-5">
    <h2 className="text-3xl">Excel, Capella Ops, Odoo o Zoho para reponer mercancía</h2>
    <p>Imagina una ferretería con 12 cajas de tornillos y ocho por recibir. Vende seis al día. Si el proveedor entrega en cuatro días, necesitará 24 para cubrir la espera. Incluso si recibe las ocho a tiempo, faltarán cuatro. ¿Quién detecta el faltante y quién decide la compra?</p>
    <dl className="divide-y divide-green-900/15 border-y border-green-900/15">
      {[
        [<Link key="excel" href="/inventario-en-excel">Plantilla de Excel</Link>, "Si una persona lleva el registro, puede sumar entradas y restar salidas. Para anticipar el faltante, añade el plazo de entrega y comprueba los pedidos pendientes antes de comprar."],
        [<Link key="capella" href="/modulos">Capella Ops</Link>, "Si compras y almacén se reparten la tarea, revisa las alertas de existencias y abre el kardex para explicar el saldo. Contrasta las órdenes pendientes con el proveedor antes de emitir otra."],
        [<a key="odoo" href="https://www.odoo.com/documentation/19.0/es_419/applications/inventory_and_mrp/inventory/warehouses_storage/replenishment/reordering_rules.html">Odoo 19</a>, "Si necesitas automatizar el reabastecimiento, puedes configurar reglas por mínimo y máximo sobre la cantidad prevista. La ruta y el activador determinan si se propone o se inicia una operación."],
        [<a key="zoho" href="https://www.zoho.com/us/inventory/kb/items/item-reorder-notification.html">Zoho Inventory</a>, "Si compras trabaja por correo, es posible activar notificaciones y definir el nivel de reposición de cada artículo. Comprueba quién recibirá el aviso y cómo confirmará el pedido."]
      ].map(([name,body],i)=><div className="grid gap-2 py-4 sm:grid-cols-[9rem_1fr]" key={i}>
        <dt className="font-semibold text-green-800 underline">{name}</dt><dd>{body}</dd>
      </div>)}
    </dl>
    <p className="text-sm">Comparación de tareas preparada por Capella Ops a partir de la plantilla y las funciones documentadas en los enlaces. Confirma los módulos, la configuración y el costo total con cada proveedor.</p>
    <h3 className="text-xl">Cómo pasar de Excel a un sistema sin perder el saldo inicial</h3>
    <ol className="guide-steps">
      <li>Guarda una copia con fecha de corte. Separa las piezas de las cajas y asigna un código único a cada presentación.</li>
      <li>Cuenta primero diez productos de alta rotación por almacén y documenta las diferencias con la hoja.</li>
      <li>Prueba una compra, una venta y una devolución con esos códigos. Compara el saldo final con la hoja y acuerda cuándo dejarás de capturar por duplicado.</li>
    </ol>
    <Link className="inline-block font-semibold text-green-800 underline" href="/demo?tema=inventario-en-excel">Probar el cambio con un ejemplo en una demo</Link>
  </section>;
}
