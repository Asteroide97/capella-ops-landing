import type { GuideSlug } from "./public-pages";

export const guides = [
  {
    slug: "software-de-inventario",
    plan: "basico", action: "Calcular el punto de reorden", offer: "Inventario y alertas de existencias",
    title: "Software de inventarios para pymes en México",
    label: "¿Qué hace falta reponer?",
    description: "Controla entradas y salidas por almacén con Capella Ops desde el plan Básico. Calcula cuándo reponer mercancía y compara opciones para pasar de Excel a un sistema.",
    how: "Cómo preparar una lista de reposición",
    steps: [
      "Selecciona un almacén y revisa los materiales bajo el mínimo.",
      "Consulta el kardex de cada artículo para distinguir una salida habitual de un ajuste puntual.",
      "Revisa las órdenes pendientes antes de pedir más unidades al proveedor."
    ],
    question: "¿Cuánto conviene pedir?",
    answer: "Si quieres tener 30 piezas, quedan 12 y ya esperas 8, faltan 10 para alcanzar tu objetivo. Haz este cálculo con las entregas confirmadas y revisa si habrá más salidas antes de recibirlas.",
    related: "kardex-de-inventario"
  },
  {
    slug: "punto-de-venta",
    plan: "pro", action: "Simular una venta", offer: "Punto de venta y turnos de caja",
    title: "Sistema de punto de venta para negocios con caja y tickets",
    label: "Ventas en mostrador",
    description: "Registra ventas en un turno abierto y consulta tickets e historial de ventas. El punto de venta de Capella Ops está incluido en los planes Pro y Total.",
    how: "Cómo revisar una venta al cambiar de turno",
    steps: [
      "Identifica el almacén y el turno en que se atendió al cliente.",
      "Localiza la venta en el historial y consulta su ticket.",
      "Contrasta los artículos y cantidades con lo que recibió el cliente antes de revisar el siguiente turno."
    ],
    question: "¿Por qué revisar el turno además del día?",
    answer: "Si dos cajeros atienden el mismo mostrador, el total del día reúne ventas de ambos. Una diferencia detectada a mediodía se investiga mejor revisando los tickets del turno de la mañana. El acceso a los reportes depende del rol asignado.",
    related: "software-para-tiendas"
  },
  {
    slug: "control-de-almacenes",
    plan: "pro", action: "Comparar dos almacenes", offer: "Control de hasta tres almacenes con Pro",
    title: "Control de almacenes con entradas, salidas y permisos",
    label: "Existencias por ubicación",
    description: "Consulta el inventario de cada almacén y asigna accesos según las tareas de tu equipo. Compara los límites de Básico, Pro y Total en Capella Ops.",
    how: "Cómo investigar diferencias entre ubicaciones",
    steps: [
      "Cuenta las unidades de cada ubicación por separado y anota la hora del conteo.",
      "Comprueba en qué almacén se registró la última recepción y revisa las salidas posteriores.",
      "Verifica los permisos de quienes reciben material y documenta la causa antes de ajustar existencias."
    ],
    question: "¿Qué pasa si el total coincide?",
    answer: "Si el sistema muestra 12 cajas en tienda y 8 en bodega, pero cuentas 10 en cada lugar, el total de 20 oculta una diferencia. Básico permite un almacén y Pro hasta tres. Para más de tres, confirma la capacidad de Total con un asesor.",
    related: "kardex-de-inventario"
  },
  {
    slug: "sistema-de-inventario-y-ventas",
    plan: "pro", action: "Conciliar el inventario", offer: "Ventas e inventario en el mismo plan",
    title: "Sistema de inventario y ventas para pequeños negocios",
    label: "De la recepción al ticket",
    description: "Relaciona compras, movimientos de almacén y tickets de venta con Capella Ops. Aprende a revisar el saldo al final del día con Pro o Total.",
    how: "Cómo conciliar las ventas con el inventario",
    steps: [
      "Anota la existencia inicial de un artículo y suma las recepciones del día.",
      "Revisa las unidades vendidas en los tickets del mismo almacén y periodo.",
      "Compara el saldo esperado con el kardex. Incluye otras salidas y ajustes una sola vez."
    ],
    question: "¿Cómo evitar contar dos veces una salida?",
    answer: "Con 15 unidades iniciales, 6 recibidas y 4 vendidas, esperarías 17 unidades si no hubo otros movimientos. Si las cuatro piezas ya figuran como salida en el kardex, usa el ticket para comprobar esa salida y evita restarlas otra vez.",
    related: "punto-de-venta"
  },
  {
    slug: "kardex-de-inventario",
    plan: "basico", action: "Probar el kardex", offer: "Historial de entradas, salidas y ajustes",
    title: "Kardex de almacén para revisar entradas y salidas",
    label: "¿Qué es un kardex?",
    description: "El kardex es el historial de movimientos de un artículo. Permite reconstruir su saldo a partir de entradas, salidas y ajustes. Está incluido en todos los planes de Capella Ops.",
    how: "Cómo leer el kardex de un artículo",
    steps: [
      "Elige el material y el almacén. Parte de un saldo que hayas comprobado con un conteo físico.",
      "Suma las entradas y resta las salidas en orden de fecha. Aplica cada ajuste con su signo.",
      "Compara el último saldo con el conteo actual y busca el primer movimiento que explique la diferencia."
    ],
    question: "¿Cómo se calcula el saldo final?",
    answer: "Supón que empiezas con 40 piezas, recibes 12, entregas 7 y registras un ajuste de menos 2 por daño. El saldo es 40 + 12 − 7 − 2 = 43 piezas. Si cuentas 42, queda una pieza por investigar.",
    related: "software-de-inventario"
  },
  {
    slug: "software-para-ferreterias",
    plan: "pro", action: "Convertir cajas en piezas", offer: "Compras y ventas en mostrador",
    title: "Software para ferreterías con inventario y punto de venta",
    label: "Piezas, cajas y presentaciones",
    description: "Organiza compras y existencias de tornillos, herramientas y materiales por almacén. Añade ventas en mostrador con los planes Pro y Total de Capella Ops.",
    how: "Cómo evitar diferencias entre cajas y piezas",
    steps: [
      "Distingue medidas y presentaciones en el nombre del material, por ejemplo, tornillo de 6 mm y tornillo de 8 mm.",
      "Acuerda con tu equipo en qué unidad se cuenta cada artículo antes de recibir al proveedor.",
      "Revisa que el conteo físico y las salidas de mostrador estén expresados en la misma unidad."
    ],
    question: "¿Cómo registrar una compra por caja si vendes por pieza?",
    answer: "Si recibes tres cajas de 50 tornillos y llevas el inventario por pieza, la entrada equivale a 150 tornillos. Tras vender 18 quedan 132. Comprueba el contenido por caja en cada pedido, especialmente cuando cambies de proveedor.",
    related: "gestion-de-compras"
  },
  {
    slug: "software-para-tiendas",
    plan: "pro", action: "Abrir la lista de cierre", offer: "Tickets e historial de ventas",
    title: "Punto de venta para tiendas con inventario y caja",
    label: "Cierre de tienda",
    description: "Revisa existencias, tickets y turnos de caja antes de cerrar tu tienda. Conoce cómo organizar la reposición del día siguiente con Capella Ops Pro o Total.",
    how: "Qué revisar antes de cerrar la tienda",
    steps: [
      "Consulta los tickets de los turnos del día e identifica los productos con más salidas.",
      "Cuenta los artículos de alta rotación y compara las cantidades con el inventario de la tienda.",
      "Separa los pedidos pendientes de recibir de los productos que aún necesitas comprar."
    ],
    question: "¿Qué conviene dejar al siguiente turno?",
    answer: "Anota el artículo, las unidades disponibles y el pedido pendiente. Por ejemplo, si quedan dos paquetes de café y se esperan doce, el siguiente turno podrá comprobar la entrega antes de emitir otra orden y evitar una compra duplicada.",
    related: "sistema-de-inventario-y-ventas"
  },
  {
    slug: "gestion-de-compras",
    plan: "basico", action: "Revisar una orden de compra", offer: "Proveedores y órdenes de compra",
    title: "Gestión de compras e inventarios con órdenes a proveedores",
    label: "Recepción de materiales",
    description: "Organiza proveedores, órdenes de compra y recepción de inventario en Capella Ops. Compras está disponible en Básico, Pro y Total.",
    how: "Cómo comprobar un pedido al recibirlo",
    steps: [
      "Revisa el proveedor, los materiales y las cantidades de la orden emitida.",
      "Cuenta la entrega en el almacén de destino y compara cada presentación con el pedido.",
      "Comprueba las entradas en el kardex y comunica cualquier diferencia al responsable de compras."
    ],
    question: "¿Qué revisar si llega menos material del solicitado?",
    answer: "Si pediste 25 cajas y llegan 22, identifica las tres faltantes en el documento de entrega y confirma con el proveedor si habrá un segundo envío. Antes de cerrar la revisión, contrasta las existencias con la cantidad que llegó físicamente.",
    related: "control-de-almacenes"
  },
  {
    slug: "crm-para-pymes",
    plan: "total", action: "Comparar cotizaciones", offer: "Clientes, oportunidades y cotizaciones",
    title: "CRM de ventas para pymes y seguimiento de cotizaciones",
    label: "Gestión comercial",
    description: "Organiza clientes, oportunidades, actividades y cotizaciones con el CRM de Capella Ops. El plan Total incluye seguimiento comercial y gestión de proyectos.",
    how: "Cómo dar seguimiento a una cotización",
    steps: [
      "Registra al cliente y concreta qué necesita comprar y para cuándo.",
      "Vincula el seguimiento a una oportunidad comercial y prepara la cotización.",
      "Define la próxima actividad, por ejemplo, confirmar las cantidades con el comprador el viernes."
    ],
    question: "¿En qué se diferencian un cliente y una oportunidad?",
    answer: "Un cliente puede tener varias compras en evaluación. Si una empresa pide material para dos obras con fechas distintas, conviene tratar cada obra como una oportunidad para revisar su cotización y el siguiente contacto por separado.",
    related: "gestion-de-proyectos"
  },
  {
    slug: "gestion-de-proyectos",
    plan: "total", action: "Crear un cronograma", offer: "Tareas y seguimiento de proyectos",
    title: "Software de gestión de proyectos para pymes en México",
    label: "Planificación del trabajo",
    description: "Organiza tareas y fechas de entrega con Capella Ops Total. Crea un cronograma, calcula el avance de tu proyecto y descarga dos plantillas de Excel gratis.",
    how: "Cómo hacer un cronograma de actividades",
    steps: [
      "Define qué recibirá el cliente y cuándo. Para una instalación, separa la preparación del material, el montaje y la revisión final.",
      "Asigna cada tarea a una persona. Anota las fechas de inicio y entrega y qué debe terminar antes de empezar la siguiente etapa.",
      "Revisa las tareas pendientes cada semana. Si cambian los plazos, calcula las horas que faltan y acuerda una nueva fecha con el cliente."
    ],
    question: "¿Cómo detectar un retraso antes de la entrega?",
    answer: "En una instalación prevista para el viernes, la revisión de materiales del miércoles puede condicionar todo el trabajo. Si falta una pieza, revisa la orden de compra y confirma su llegada antes de mantener la fecha de instalación.",
    related: "gestion-de-compras"
  }
] satisfies Array<{
  plan: "basico" | "pro" | "total"; action: string; offer: string;
  slug: GuideSlug; title: string; label: string; description: string; how: string;
  steps: string[]; question: string; answer: string; related: GuideSlug;
}>;
