import type { GuideSlug } from "./public-pages";
import { money } from "./pricing";

type Field = [label: string, initial: number, min?: number, max?: number, step?: number];
type Result = { label: string; value: string; note: string; rows?: [string, string][]; bars?: number[] };
type Tool = {
  title: string;
  instruction: string;
  fields: Field[];
  solve: (values: number[]) => Result;
};

const quantity = (n: number) => n.toLocaleString("es-MX");
const units = (n: number) => quantity(n) + (Math.abs(n) === 1 ? " unidad" : " unidades");
const price = (n: number) => money(n / 100) + " USD";
const amount = (label: string, initial: number): Field => [label, initial, 0, 999999, 0.01];

export const tools: Record<Exclude<GuideSlug, "software-para-tiendas">, Tool> = {
  "software-de-inventario": {
    title: "Calcula el punto de reorden",
    instruction: "Usa el consumo promedio por día y el tiempo habitual de entrega. No incluyas pedidos sin confirmar.",
    fields: [["Unidades por día", 6], ["Días de entrega", 4], ["Reserva de seguridad", 8], ["Existencias", 12], ["En camino", 8]],
    solve: ([daily, days, reserve, stock, incoming]) => {
      const threshold = daily * days + reserve;
      const available = stock + incoming;
      return { label: "Punto de reorden", value: units(threshold),
        note: available <= threshold ? "Revisa la reposición y confirma cuándo llegará el pedido pendiente. El umbral indica cuándo pedir, no cuánto comprar." : "Estás por encima del umbral. Revisa de nuevo si cambia la demanda o el plazo de entrega.",
        rows: [["Consumo durante la espera", units(daily * days)], ["Existencias más entregas previstas", units(available)]] };
    }
  },
  "punto-de-venta": {
    title: "Simula una venta en efectivo",
    instruction: "Prepara un ticket de ejemplo para un artículo. El precio unitario es final. Una devolución posterior no cambia el pago inicial. Devuelve como máximo las piezas vendidas. Aquí no se realizan cobros.",
    fields: [["Cantidad", 3, 1], amount("Precio unitario (USD)", 4.50), amount("Efectivo recibido (USD)", 20), ["Piezas devueltas tras la venta", 0]],
    solve: ([count, unit, paid, returned]) => {
      const total = count * Math.round(unit * 100);
      const balance = Math.round(paid * 100) - total;
      return { label: balance < 0 ? "Falta por cobrar" : "Cambio a devolver", value: price(Math.abs(balance)),
        note: balance < 0 ? "Confirma el pago restante antes de entregar la mercancía." : "Antes de entregar el cambio, verifica la cantidad y el total del ticket.",
        rows: [[quantity(count) + " × " + price(Math.round(unit * 100)), price(total)], ["Recibido", price(Math.round(paid * 100))], ...(returned ? [["Reembolso posterior",price(returned * Math.round(unit * 100))] as [string,string]] : [])] };
    }
  },
  "control-de-almacenes": {
    title: "Compara el conteo de dos ubicaciones",
    instruction: "Introduce el saldo registrado y el conteo físico del mismo artículo en cada ubicación.",
    fields: [["Tienda · sistema", 12], ["Tienda · conteo", 10], ["Bodega · sistema", 8], ["Bodega · conteo", 10]],
    solve: ([a,b,c,d]) => {
      const diff = b - a + d - c;
      return { label: "Diferencia total", value: units(diff),
        rows: [["Tienda", units(b-a)], ["Bodega", units(d-c)]],
        note: a === b && c === d ? "Ambos conteos coinciden." : diff === 0 ? "El total coincide, pero hay diferencias entre ubicaciones. Revisa en qué almacén se registró cada movimiento." : "Un saldo negativo indica faltantes y uno positivo, sobrantes. Revisa cada ubicación antes de ajustar." };
    }
  },
  "sistema-de-inventario-y-ventas": {
    title: "Concilia las ventas del día",
    instruction: "Usa el mismo artículo, almacén y periodo. Excluye las ventas de otras salidas y las devoluciones de las recepciones para evitar duplicarlas.",
    fields: [["Saldo inicial", 15], ["Recepciones", 6], ["Unidades vendidas", 4], ["Otras salidas", 0], ["Conteo final", 17], ["Devoluciones que vuelven al stock", 0]],
    solve: ([start, inbound, sold, other, counted, returns]) => {
      const expected = start + inbound + returns - sold - other;
      const delta = counted - expected;
      return { label: "Diferencia del conteo", value: units(delta), rows: [["Saldo esperado", units(expected)], ["Saldo físico", units(counted)]],
        note: expected < 0 ? "Las salidas superan las unidades disponibles. Comprueba el periodo y las entradas." : delta === 0 ? "El conteo coincide con los movimientos." : delta < 0 ? "Hay menos unidades de las esperadas. Revisa las salidas sin registrar." : "Hay más unidades de las esperadas. Busca entradas pendientes o salidas duplicadas." };
    }
  },
  "kardex-de-inventario": {
    title: "Reconstruye el saldo del kardex",
    instruction: "Prueba una recepción, una salida y un ajuste. Escribe el ajuste con signo negativo cuando retires piezas.",
    fields: [["Saldo inicial", 40], ["Entrada", 12], ["Salida", 7], ["Ajuste", -2, -999999]],
    solve: ([start, add, remove, adjust]) => {
      const subtotal = start + add - remove;
      return { label: "Saldo final", value: units(subtotal + adjust),
        rows: [["Apertura", units(start)], ["Después de recibir", units(start+add)], ["Después de entregar", units(subtotal)], ["Tras el ajuste", units(subtotal+adjust)]],
        note: subtotal < 0 || subtotal+adjust < 0 ? "El saldo fue negativo. Comprueba el orden de los movimientos." : "Compara cada saldo con los documentos de ese momento para ubicar el primer descuadre." };
    }
  },
  "software-para-ferreterias": {
    title: "Convierte cajas en piezas",
    instruction: "Calcula cuántas cajas completas quedan al vender por pieza. Incluye en el conteo las piezas sueltas y las que siguen en cajas cerradas.",
    fields: [["Cajas recibidas", 3], ["Piezas por caja", 50, 1], ["Piezas vendidas", 18], ["Piezas contadas en total", 128]],
    solve: ([boxes, size, sold, counted]) => {
      const left = boxes * size - sold;
      const delta = counted - left;
      return { label: left < 0 ? "Piezas faltantes" : "Piezas disponibles", value: quantity(Math.abs(left)),
        note: left < 0 ? "La venta supera las piezas recibidas. Comprueba si había saldo previo." : "Se supone que todas las cajas tienen el mismo contenido y que el saldo inicial era cero.",
        rows: left < 0 ? [] : [["Cajas completas según registro", quantity(Math.floor(left/size))], ["Piezas sueltas según registro", quantity(left % size)],
          ["Conteo menos saldo", delta === 0 ? "El conteo cuadra" : (delta < 0 ? "Faltante de " : "Sobrante de ") + units(Math.abs(delta))]] };
    }
  },
  "gestion-de-compras": {
    title: "Revisa una orden de compra",
    instruction: "Compara lo pedido con lo entregado al mismo precio unitario final. Este ejercicio no envía pedidos.",
    fields: [["Unidades pedidas", 25, 1], ["Unidades recibidas", 22], amount("Costo unitario (USD)", 7.50)],
    solve: ([ordered, received, unit]) => {
      const cents = Math.round(unit * 100);
      return { label: received > ordered ? "Excedente" : "Pendiente de recibir", value: units(Math.abs(ordered-received)),
        rows: [["Importe de la orden", price(ordered*cents)], ["Valor recibido", price(received*cents)]],
        note: received === ordered ? "Las cantidades coinciden. Verifica también el estado de la mercancía." : "Anota la diferencia y confírmala con el proveedor antes de cerrar la recepción." };
    }
  },
  "crm-para-pymes": {
    title: "Prioriza dos cotizaciones",
    instruction: "Estima el valor de cada oportunidad multiplicando el importe por la probabilidad de cierre. Usa cifras de ejemplo.",
    fields: [amount("Cotización A (USD)", 1200), ["Probabilidad A (%)", 50, 0, 100], amount("Cotización B (USD)", 900), ["Probabilidad B (%)", 80, 0, 100]],
    solve: ([a,p,b,q]) => {
      const x = Math.round(Math.round(a*100)*p/100), y = Math.round(Math.round(b*100)*q/100);
      return { label: "Valor ponderado conjunto", value: price(x+y), rows: [["Oportunidad A", price(x)], ["Oportunidad B", price(y)]],
        note: (x === y ? "Ambas tienen el mismo valor ponderado." : "La oportunidad " + (x > y ? "A" : "B") + " tiene mayor valor ponderado.") + " Revisa también la próxima fecha de contacto. El cálculo no garantiza ingresos." };
    }
  },
  "gestion-de-proyectos": {
    title: "Planifica una entrega por etapas",
    instruction: "Asigna días naturales a cada etapa consecutiva y comprueba cuánto margen tienes antes de la entrega.",
    fields: [["Preparación", 2, 1, 365], ["Instalación", 3, 1, 365], ["Revisión", 1, 1, 365], ["Plazo acordado", 7, 1, 1095]],
    solve: ([a,b,c,deadline]) => {
      const total = a+b+c;
      const span = (start: number, end: number) => start === end ? "Día " + start : "Días " + start + " a " + end;
      return { label: "Duración prevista", value: total + " días", bars: [a,b,c],
        rows: [["Preparación", span(1,a)], ["Instalación", span(a+1,a+b)], ["Revisión", span(a+b+1,total)]],
        note: deadline === total ? "La entrega coincide con el plazo, sin margen adicional." : (deadline > total ? "Hay un margen de " : "Se prevé un retraso de ") + Math.abs(deadline-total) + (Math.abs(deadline-total) === 1 ? " día." : " días.") };
    }
  }
};

export function calculate(tool: Tool, raw: string[]) {
  const values = raw.map(Number);
  if (raw.length !== tool.fields.length || tool.fields.some(([, , min=0, max=999999, step=1], i) => {
    const n = values[i];
    return !raw[i].trim() || !Number.isFinite(n) || n < min || n > max || n !== Math.round(n / step) / (1 / step);
  })) return null;
  if (tool === tools["punto-de-venta"] && values[3] > values[0]) return null;
  return tool.solve(values);
}
