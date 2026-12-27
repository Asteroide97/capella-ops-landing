export const lessons = [
  {
    slug: "inventario-en-excel", name: "Inventario en Excel", title: "Inventario en Excel con entradas y salidas y plantilla gratis",
    summary: "Descarga una plantilla gratis con fórmulas para controlar existencias en Excel. Prueba entradas y salidas y detecta saldos negativos sin registrarte.",
    question: "¿Cómo hago un inventario en Excel?",
    answer: "Asigna un código único a cada producto. Suma las entradas al inventario inicial y resta las salidas. Compara el resultado con el conteo físico antes de ajustar el saldo. Si dos personas venden al mismo tiempo, acuerden quién registra cada movimiento.",
    steps: ["En Registro, sustituye los ejemplos por tus códigos (SKU), artículos y cantidades iniciales.", "En Movimientos, borra los ejemplos y registra cada operación con el mismo SKU y un folio distinto.", "Revisa las alertas. Si esperabas 23 piezas y cuentas 21, comprueba los movimientos de las dos que faltan."],
    example: "Con 20 piezas iniciales, 8 recibidas y 5 vendidas, quedan 23. En una hoja sencilla, si B2 es el saldo inicial, C2 las entradas y D2 las salidas, escribe =B2+C2-D2.",
    file: "inventario", next: ["kardex-en-excel","software-de-inventario","sistema-de-inventario-y-ventas"]
  },
  {
    slug: "kardex-en-excel", name: "Kardex en Excel", title: "Plantilla de kardex en Excel con saldo por movimiento",
    summary: "Descarga un kardex gratis para Excel. Sigue el historial de un artículo y revisa cómo una compra, venta o devolución afecta su saldo.",
    question: "¿Cómo se llena un kardex?",
    answer: "El kardex registra la historia de un artículo. Usa una fila por movimiento, con folio, motivo y cantidad. El saldo de cada fila resulta de sumar las entradas y restar las salidas al saldo anterior. Así puedes localizar el primer movimiento que produjo una diferencia.",
    steps: ["Guarda una copia por artículo y captura su existencia inicial en la primera entrada.", "Registra los movimientos en orden. Anota la cantidad como positiva en una sola columna.", "Para corregir una salida duplicada, registra una entrada de reversión con referencia al folio original."],
    example: "Abres con 40 unidades. Una compra de 12 lleva el saldo a 52 y una venta de 7 lo deja en 45. Si el cliente devuelve 2 piezas aptas para venta, registra una entrada de 2 y comprueba que queden 47.",
    file: "kardex", next: ["kardex-de-inventario","inventario-en-excel"]
  },
  {
    slug: "corte-de-caja", name: "Corte de caja", title: "Cómo hacer un corte de caja diario en Excel",
    summary: "Descarga un formato de corte de caja por turno. Calcula el efectivo esperado y compara el conteo con las ventas, devoluciones y retiros.",
    question: "¿Qué se suma en el corte de caja?",
    answer: "Suma al fondo inicial las ventas cobradas en efectivo. Resta los retiros y las devoluciones pagadas en efectivo. Compara ese resultado con el dinero del cajón. Separa tarjetas y transferencias para evitar que aparezca un faltante que en realidad corresponde a otro medio de pago.",
    steps: ["Identifica el turno y cuenta billetes y monedas por denominación.", "Guarda los comprobantes de retiros e incluye las devoluciones una sola vez.", "Si hay diferencia, vuelve a contar y revisa los tickets antes de entregar la caja."],
    example: "Con $500 de fondo, $1,800 de ventas en efectivo y $200 de retiros, esperas $2,100 MXN. Si cuentas $2,080, faltan $20. Revisa si pagaste un gasto menor sin registrarlo.",
    file: "corte", next: ["punto-de-venta","software-para-tiendas","punto-de-venta-para-abarrotes"]
  },
  {
    slug: "tipos-de-inventarios", name: "Tipos de inventarios", title: "Tipos de inventarios y cuándo usar cada uno",
    summary: "Compara inventario periódico, perpetuo y conteo cíclico. Elige cómo actualizar existencias y cuándo contar los productos de tu negocio.",
    question: "¿Cuándo conviene un inventario perpetuo?",
    answer: "El inventario perpetuo actualiza el saldo después de cada movimiento y sirve cuando necesitas confirmar existencias antes de vender. El periódico establece el saldo mediante conteos a intervalos. El conteo cíclico comprueba grupos de artículos por turnos y puede complementar un registro perpetuo.",
    steps: ["Periódico. Define una fecha de corte si puedes esperar al conteo para confirmar el saldo.", "Perpetuo. Registra compras, ventas y devoluciones al ocurrir si prometes entregas durante el día.", "Cíclico. Cuenta con mayor frecuencia los productos de alta rotación o con diferencias repetidas."],
    example: "Una tienda con 300 artículos puede contar 15 distintos cada día durante 20 jornadas. PEPS trata otro problema, el orden en que asignas costos a las salidas. No determina cuándo contar.",
    next: ["inventario-en-excel","control-de-almacenes","software-de-inventario"]
  },
  {
    slug: "formato-de-cotizacion", name: "Formato de cotización", title: "Formato de cotización en Excel con importes en pesos",
    summary: "Descarga una cotización editable con importes automáticos en pesos mexicanos. Define vigencia y cantidades y organiza el siguiente contacto.",
    question: "¿Qué debe incluir una cotización comercial?",
    answer: "Identifica al cliente, asigna un folio y anota la vigencia. Desglosa cantidades, precios unitarios, importes y moneda. Explica si los precios incluyen impuestos, cuánto tarda la entrega y qué condiciones de pago aplican. Conserva una copia de la versión que recibió el cliente.",
    steps: ["Cambia el cliente, folio y vigencia de la fila superior.", "Reemplaza los ejemplos e identifica cada concepto con un código para calcular su importe.", "Confirma disponibilidad y acuerda una fecha de seguimiento antes del vencimiento."],
    example: "Cuatro cajas a $120 y dos sacos a $210 suman $900 MXN. Si el cliente pide otra cantidad, guarda una segunda versión y vuelve a validar las existencias.",
    file: "cotizacion", next: ["crm-para-pymes","embudo-de-ventas"]
  },
  {
    slug: "embudo-de-ventas", name: "Embudo de ventas", title: "Cómo crear un embudo de ventas para pymes",
    summary: "Calcula la conversión de contactos a cotizaciones y ventas. Identifica en qué etapa se detienen tus clientes y decide a quién llamar primero.",
    question: "¿Cómo se calcula la conversión de ventas?",
    answer: "Divide los clientes que avanzan entre los que empezaron la etapa y multiplica por cien. Compara el mismo grupo de prospectos durante todo el recorrido. Si mezclas contactos nuevos con pedidos de meses anteriores, el porcentaje ya no explica qué ocurrió con ese grupo.",
    steps: ["Anota cada oportunidad una sola vez y asigna un responsable.", "Marca las cotizaciones enviadas y separa las pendientes de las rechazadas.", "Revisa primero las propuestas próximas a vencer y documenta por qué se perdieron las demás."],
    example: "De 20 contactos, 8 reciben cotización y 2 compran. La primera conversión es 40 %, la segunda es 25 % y la conversión total es 10 %. Pregunta a los otros seis cotizados qué falta para decidir.",
    next: ["formato-de-cotizacion","que-es-un-crm","crm-para-pymes"]
  },
  {
    slug: "que-es-un-erp", name: "Qué es un ERP", title: "Qué es un ERP y cuándo conviene a una pyme",
    summary: "Compara un ERP con un sistema de inventario. Revisa qué necesitas conectar entre compras, almacén, ventas y administración antes de elegir.",
    question: "¿En qué se diferencia un ERP de un sistema de inventario?",
    answer: "Un ERP es un sistema de planificación de recursos empresariales que integra procesos de varias áreas sobre datos compartidos. Un sistema de inventario se concentra en existencias y movimientos. Elige según los procesos que necesites coordinar y las integraciones que puedas comprobar en una demostración.",
    steps: ["Si desconoces las existencias, prueba primero la recepción y la salida de mercancía.", "Si duplicas ventas, comprueba que una venta descuente existencias una sola vez.", "Si requieres contabilidad integral o nómina, valida esos requisitos por separado antes de contratar."],
    example: "Una ferretería que compra por caja y vende por pieza puede probar un pedido de dos cajas de 50 y una venta de 8. El saldo esperado es 92. Para evaluar Capella Ops, revisa el alcance concreto de cada módulo.",
    next: ["software-de-inventario","sistema-de-inventario-y-ventas"]
  },
  {
    slug: "punto-de-venta-para-abarrotes", name: "Abarrotes", title: "Punto de venta para abarrotes y control de existencias",
    summary: "Organiza ventas por pieza, reposición por caja y cierre de turno en una tienda de abarrotes. Practica con un ejemplo de mostrador.",
    question: "¿Cómo controlar las ventas por pieza en abarrotes?",
    answer: "Elige una unidad base para cada artículo. Al recibir una caja convierte su contenido en piezas, registra las ventas en la misma unidad y separa la mercancía dañada. Antes de cambiar de turno, compara tickets, efectivo y existencias de los productos de mayor rotación.",
    steps: ["Al recibir tres cajas de 12 bebidas, suma 36 piezas al inventario.", "Si vendes 19 y se rompe una, registra la merma por separado. Deben quedar 16.", "Con un consumo de 10 al día y dos días de entrega, necesitas al menos 20 para cubrir la espera. Revisa el pedido hoy."],
    example: "Si cada bebida cuesta $18 al cliente, las 19 ventas suman $342 MXN. Con $90 pagados por transferencia, solo $252 entran al cajón. La botella rota reduce existencias sin generar un cobro.",
    next: ["punto-de-venta","corte-de-caja","software-para-tiendas"]
  },
  {
    slug: "que-es-un-crm", name: "Qué es un CRM", title: "Qué es un CRM y para qué sirve en ventas",
    summary: "Aprende a pasar de una lista de contactos a un seguimiento comercial con responsables, cotizaciones, fechas y próximos pasos.",
    question: "¿Para qué sirve un CRM en un negocio pequeño?",
    answer: "Un CRM es un sistema para gestionar la relación con los clientes. Reúne conversaciones, propuestas y tareas pendientes en torno a cada oportunidad. Sirve para saber quién atendió al cliente, qué solicitó y cuándo contactarlo de nuevo, incluso si cambia la persona responsable.",
    steps: ["Registra la necesidad concreta del cliente y la fecha de entrega deseada.", "Asocia el folio de la cotización y señala quién dará seguimiento.", "Agenda la próxima conversación y cierra la oportunidad cuando haya una decisión."],
    example: "Una compradora pide precio para 40 luminarias el lunes. El martes recibe la propuesta. El jueves, la persona responsable confirma si necesita una entrega parcial. Una lista de teléfonos por sí sola no conserva ese contexto.",
    next: ["crm-para-pymes","embudo-de-ventas","formato-de-cotizacion"]
  }
];

export const learningPaths = lessons.map(item => "/" + item.slug);
