export const portalUrl = "https://app.capellaops.com";

export const navigationLinks = [
  { href: "/producto", label: "Producto" },
  { href: "/ayuda", label: "Herramientas" },
  { href: "/modulos", label: "Módulos" },
  { href: "/planes", label: "Planes" },
  { href: "/demo", label: "Demo" }
];

export const secondaryNavigationLinks = [{ href: "/distribuidores", label: "Distribuidores" }];

export const legalLinks = [
  { href: "/politica-de-privacidad", label: "Política de privacidad" },
  { href: "/terminos-de-servicio", label: "Términos de servicio" }
];

export const painPoints = [
  "Inventario llevado en hojas separadas, sin historial ni alertas de movimiento.",
  "Ventas registradas en distintos puntos y sin una foto clara del día.",
  "Seguimiento comercial que depende de WhatsApp, notas sueltas o memoria del equipo.",
  "Compras, proyectos y ventas operando sin un flujo compartido ni trazabilidad."
];

export const flowSteps = ["Compra", "Inventario", "Venta", "Cliente", "Seguimiento", "Reporte"];

export const productProblems = [
  {
    title: "Inventario disperso",
    description: "Stock, ajustes y movimientos repartidos en hojas separadas que vuelven lento cualquier seguimiento."
  },
  {
    title: "Ventas sin trazabilidad",
    description: "La operación comercial se registra tarde o por partes, sin una lectura clara del día ni del cierre."
  },
  {
    title: "Clientes sin seguimiento",
    description: "Las conversaciones y pendientes comerciales viven en mensajes, notas sueltas o memoria del equipo."
  },
  {
    title: "Compras desconectadas",
    description: "Las reposiciones no tienen el contexto completo del inventario, proveedores ni ritmo de salida."
  },
  {
    title: "Proyectos sin control operativo",
    description: "Tareas, entregas y responsables avanzan sin un tablero común para coordinar ejecución."
  },
  {
    title: "Reportes tardíos o manuales",
    description: "La visibilidad llega tarde porque depende de consolidar información desde varias herramientas."
  }
] as const;

export const productBusinessFit = [
  "Negocios con inventario que necesitan control más confiable de entradas, salidas y disponibilidad.",
  "Empresas con ventas recurrentes que requieren claridad diaria sobre operación y desempeño.",
  "Operaciones con varios usuarios que ya no pueden depender de mensajes o decisiones aisladas.",
  "Equipos que necesitan más visibilidad para coordinar compras, clientes, proyectos y seguimiento.",
  "Empresas que quieren dejar Excel y WhatsApp como centro operativo antes de escalar más."
] as const;

export const productDifferentiators = [
  {
    title: "Una sola fuente de verdad",
    description: "Compras, inventario, ventas, clientes y reportes comparten el mismo criterio operativo."
  },
  {
    title: "Módulos por plan",
    description: "El plan contratado determina los módulos disponibles."
  },
  {
    title: "Usuarios y roles",
    description: "Cada equipo trabaja con permisos y responsabilidades visibles dentro del mismo sistema."
  },
  {
    title: "Reportes para decidir",
    description: "La operación deja señal utilizable para detectar pendientes, ritmo comercial y puntos de fricción."
  },
  {
    title: "Escalable por plan",
    description: "La propuesta comercial permite empezar simple y ampliar cobertura conforme crece el negocio."
  }
] as const;

export const moduleCatalog = [
  {
    title: "Inventario",
    status: "Todos los planes",
    description: "Consulta existencias por almacén y revisa el historial de movimientos.",
    bullets: ["Entradas, salidas y ajustes", "Kardex y movimientos", "Alertas de stock"]
  },
  {
    title: "POS / Ventas",
    status: "Pro y Total",
    description: "Registra ventas de mostrador en un turno abierto y consulta los tickets.",
    bullets: ["Registro de ventas", "Tickets y turnos de caja", "Historial de ventas"]
  },
  {
    title: "CRM",
    status: "Total",
    description: "Centraliza clientes, oportunidades y acciones pendientes para no perder continuidad comercial.",
    bullets: ["Seguimiento comercial", "Clientes y oportunidades", "Actividades y cotizaciones"]
  },
  {
    title: "Compras",
    status: "Todos los planes",
    description: "Ordena reposiciones, recepciones y control de proveedores dentro del mismo flujo operativo.",
    bullets: ["Órdenes de compra", "Recepción de inventario", "Control de proveedores"]
  },
  {
    title: "Proyectos",
    status: "Total",
    description: "Organiza tareas por proyecto y revisa sus fechas y avances.",
    bullets: ["Seguimiento operativo", "Tareas y avances", "Cronograma del proyecto"]
  },
  {
    title: "Reportes de ventas",
    status: "Pro y Total",
    description: "Consulta la actividad del punto de venta según tus permisos.",
    bullets: ["Ventas registradas", "Turnos de caja", "Consulta de tickets"]
  }
] as const;

export const modules = moduleCatalog;
