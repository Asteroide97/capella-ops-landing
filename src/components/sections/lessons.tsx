import Link from "next/link";
import catalog from "@/lib/commercial.json";

const lessons = [
  ["inventario-inicial","Cómo llevar el inventario de un negocio pequeño",
   "Empieza con los diez artículos que más vendes. Asigna un código a cada presentación, define la unidad de venta y cuenta las existencias antes de abrir. Anota la fecha y el almacén de ese primer conteo.",
   "Si empiezas con 30 bolsas, recibes 12 y vendes 8, al cierre deben quedar 34. Si cuentas 32, revisa primero si hubo una venta pendiente de registrar. Guarda el comprobante de cualquier ajuste.",
   "Calcula cuándo reponer mercancía","/software-de-inventario#herramienta"],
  ["movimientos","Cómo controlar entradas y salidas de mercancía",
   "Usa un folio por operación. Registra la recepción cuando llega el producto, aunque la compra se haya solicitado días antes. Para una devolución, conserva la referencia al ticket y comprueba si el producto puede volver a venderse.",
   "Una compra de 50 piezas recibida en dos entregas de 35 y 15 debe generar dos entradas. Si también sumas la orden original, el saldo mostrará 50 piezas de más. Busca el folio en el kardex antes de corregir.",
   "Reconstruye el saldo del kardex","/kardex-de-inventario#herramienta"],
  ["excel","Cuándo cambiar de Excel a un sistema de inventario",
   "Una hoja puede bastar si una sola persona registra todos los movimientos y revisa el saldo cada día. Si compras y ventas editan copias distintas, revisa cuánto tiempo dedican a conciliar diferencias.",
   "Durante cinco días anota cada corrección y sus minutos. A 25 minutos diarios son 125 minutos semanales. Repite la misma semana de ejemplo en una prueba del sistema y compara el tiempo, los errores y el costo antes de decidir.",
   "Compara los módulos disponibles","/modulos"],
  ["ferreteria","Cómo administrar una ferretería pequeña",
   "Separa las presentaciones que suelen confundirse al cobrar. Para tornillos vendidos por pieza, registra la equivalencia de cada caja y conserva la medida en el nombre del artículo. Etiqueta los cajones con el mismo código que usa el mostrador.",
   "Tres cajas de 100 tornillos y 40 piezas sueltas suman 340 piezas. Después de vender 65 deben quedar 275. Revisa primero los cajones abiertos y después las cajas cerradas.",
   "Practica la conversión de cajas a piezas","/software-para-ferreterias#herramienta"],
  ["diferencias","Cuánto cuesta una diferencia de inventario",
   "Realiza un segundo conteo sin mostrar el saldo esperado. Revisa ventas, devoluciones y traspasos del mismo periodo. Separa los faltantes confirmados de los errores de captura.",
   "Si faltan 4 piezas con costo unitario de $85 MXN, el valor por investigar es de $340 MXN. Si encuentras dos en otra ubicación, quedan $170 MXN por aclarar. Usar el precio de venta mezclaría costo y utilidad esperada.",
   "Compara el conteo de dos ubicaciones","/control-de-almacenes#herramienta"],
  ["elegir-pos","Cómo elegir un punto de venta para tu negocio",
   "Prepara una venta típica antes de la demostración. Pide al asesor que registre el cobro, muestre el ticket y localice la salida de inventario. Pregunta por la compatibilidad con tu impresora y por el proceso de devolución.",
   "Prueba una compra de $165 MXN pagada con $200. El cambio debe ser de $35 y la caja debe aumentar $165. Revisa el cierre con el cajero y confirma qué plan incluye turnos de caja.",
   "Simula un cobro en efectivo","/punto-de-venta#herramienta"],
  ["almacenes","Cómo controlar varios almacenes desde un solo sistema",
   "Cuenta por ubicación antes de sumar el total. Para cada traslado registra origen, destino, responsable y cantidad enviada. Confirma el ingreso en destino antes de dar por cerrado el movimiento.",
   "Con 80 unidades en Centro y 20 en Norte, trasladar 15 deja 65 y 35. El total sigue en 100. Si Norte recibe solo 12, investiga las 3 en tránsito antes de registrar una pérdida.",
   "Revisa cómo organizar tus almacenes","/control-de-almacenes"],
  ["costo","Cuánto cuesta un sistema de inventario en México",
   "Compara la misma cantidad de usuarios y almacenes. Separa la suscripción de los gastos de equipo, capacitación y migración. Si vas a cobrar en mostrador, verifica que la propuesta incluya punto de venta.",
   `En Capella Ops, Básico cuesta $${catalog.plans[0].monthlyPrice} USD al mes y Pro cuesta $${catalog.plans[1].monthlyPrice} USD al mes, con IVA incluido. Con un tipo de cambio ilustrativo de 18 pesos por dólar, Pro equivaldría a $${(catalog.plans[1].monthlyPrice*18).toFixed(2)} MXN. Confirma el tipo de cambio de tu medio de pago.`,
   "Compara mensualidad y pago anual","/planes"]
];

export function Lessons(){
  return <section id="guias" className="scroll-mt-28">
    <h2 className="mb-5 text-3xl">Guías para comercios en México</h2>
    {lessons.map(([id,title,first,example,label,path])=>
      <details id={id} key={id} className="group scroll-mt-28 border-t border-green-900/15">
        <summary className="cursor-pointer py-5 text-lg font-semibold text-green-950">{title}</summary>
        <div className="max-w-3xl space-y-4 pb-7 leading-7">
          <p>{first}</p><p className="rounded-2xl bg-green-900/5 p-5">{example}</p>
          <Link href={path} className="inline-block font-semibold text-green-800 underline">{label}</Link>
        </div>
      </details>)}
  </section>;
}
