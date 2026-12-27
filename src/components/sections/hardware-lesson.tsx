import Link from "next/link";

const movements = [
  ["R-07", "3 cajas de 50", "+150", "150"],
  ["V-18", "Venta en mostrador", "−18", "132"],
  ["V-19", "Ticket recuperado", "−4", "128"],
  ["R-08", "1 caja de 40", "+40", "168"],
];

export function HardwareLesson() {
  return (
    <section id="cajas" className="scroll-mt-28 space-y-5 leading-7">
      <h2 className="text-balance text-3xl">Inventario de ferretería en Excel cuando compras por caja y vendes por pieza</h2>
      <p>¿Cuándo debes ajustar el inventario? Primero verifica las unidades y los folios. En este ejercicio ficticio de Capella Ops, el encargado cuenta 128 tornillos y el registro marca 132. Los cuatro que faltan tienen una explicación.</p>
      <div className="surface-panel space-y-4 p-5 sm:p-8">
        <h3 className="text-xl">Plantilla de cajas y piezas</h3>
        <p>Abre Ejemplo para seguir los folios. Duplica la pestaña Plantilla por producto y almacén. Escribe el SKU y llena las celdas amarillas en orden, sin saltar filas. Usa una fila por entrada o salida. Deja el conteo vacío hasta que revises las existencias.</p>
        <a className="button-primary" download href="/recursos/ferreteria.xlsx">Descargar Excel gratis ↓</a>
        <p className="text-sm">Incluye 60 filas por hoja con fórmulas de saldo y diferencia. Descarga sin registro.</p>
      </div>
      <table className="w-full text-left text-sm tabular-nums sm:text-base">
        <caption className="pb-3 text-left font-semibold">Movimientos del tornillo TOR-08 en piezas</caption>
        <thead><tr><th scope="col">Folio</th><th scope="col">Movimiento</th><th scope="col" className="text-right">Cambio</th><th scope="col" className="text-right">Saldo</th></tr></thead>
        <tbody>{movements.map(([id, label, change, total]) =>
          <tr className="border-t border-green-900/15" key={id}>
            <th scope="row" className="whitespace-nowrap py-3 pr-2">{id}</th><td>{label}</td>
            <td className="text-right">{change}</td><td className="pl-2 text-right font-semibold">{total}</td>
          </tr>)}</tbody>
      </table>
      <h3 className="text-xl">¿Qué pasa si el proveedor cambia la presentación?</h3>
      <p>En R-08, escribe 1 en Empaques y 40 en Pzas./emp. Mantén las 50 piezas originales de R-07. Si también cambias ese folio a 40, restarás por error 30 tornillos del historial.</p>
      <video controls playsInline preload="none" width="1280" height="720" className="w-full rounded-2xl" poster="/recursos/ferreteria.jpg" src="/recursos/ferreteria.mp4" aria-label="Cómo aclarar una diferencia de cuatro piezas. Video sin audio de 66 segundos" />
      <details>
        <summary className="cursor-pointer font-semibold text-green-800">Leer el ejercicio del video paso a paso</summary>
        <ol className="guide-steps mt-4">
          <li>R-07 confirma tres cajas de 50 tornillos. Registra 150 piezas.</li>
          <li>V-18 descuenta 18. Deben quedar dos cajas cerradas y 32 piezas sueltas.</li>
          <li>Solo hay 28 sueltas y las dos cajas. El conteo da 128. Vuelve a contar antes de ajustar.</li>
          <li>Revisa las salidas y devoluciones del turno. En el ejemplo aparece el ticket V-19 por cuatro piezas sin registrar.</li>
          <li>Registra esa salida una sola vez. El saldo baja a 128. Si falta el comprobante, documenta la diferencia y sigue investigando.</li>
          <li>R-08 añade 40 piezas en una nueva fila. El saldo sube a 168.</li>
        </ol>
      </details>
      <p>Prueba en el <a href="#herramienta" className="underline">conversor</a> con 22 piezas vendidas y 128 contadas. El conteo debe cuadrar antes de recibir la siguiente caja.</p>
      <div className="flex flex-wrap gap-4 font-semibold text-green-800 underline">
        <Link href="/inventario-en-excel#saldo-negativo">Corregir un saldo negativo en Excel</Link>
        <Link href="/kardex-en-excel">Revisar el kardex por folio</Link>
        <Link href="/demo?tema=software-para-ferreterias">Solicitar una demo de venta por pieza</Link>
      </div>
    </section>
  );
}
