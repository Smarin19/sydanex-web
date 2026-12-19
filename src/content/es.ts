import type { ModuleId, PainId, ScenarioId, TimeSlot } from "./types";
import type { SimEventId, SimNode } from "./simulator";

/** A piece of the "sin sistema" pile in the day simulator. */
export type SimArtifact =
  | { kind: "chat"; text: string; meta: string }
  | { kind: "note"; text: string }
  | { kind: "loss"; text: string }
  | { kind: "sheet"; rows: readonly (readonly [string, string])[] };

/**
 * All Spanish copy for the site. Neutral Latin American Spanish, tuteo, sentence case.
 * Placeholders in braces ({whatsappReply}, {pain}...) are filled at render time from site.ts.
 * To add English later: create en.ts with the same shape (type Messages) and switch in content/index.ts.
 */
export const es = {
  meta: {
    title: "SYDANEX Tech Group | Software a la medida para pymes",
    description:
      "Tus clientes, inventario, cuentas y WhatsApp en un solo sistema hecho a la medida de tu pyme (CRM, inventario y finanzas). Primero ves la demo, después decides. Desde Cali, Valle del Cauca.",
    ogAlt: "SYDANEX Tech Group: primero ves tu sistema funcionando, después decides.",
  },

  a11y: {
    skipToContent: "Saltar al contenido",
    mainNav: "Navegación principal",
    openMenu: "Abrir menú",
    closeMenu: "Cerrar menú",
    home: "SYDANEX Tech Group, ir al inicio",
    pauseMotion: "Pausar movimiento",
    playMotion: "Reanudar movimiento",
    newTab: "(se abre en una pestaña nueva)",
  },

  /** The one booking label, repeated at every decision point (header, hero, sticky bar, sections). */
  cta: "Agendar cita",

  /** Header status pill: reflects what the visitor is doing with the system on the page. */
  status: {
    label: "Estado del sistema",
    ready: "Sistema listo",
    modules: "{n} módulos",
    oneModule: "1 módulo",
    test: "Procesando pedido…",
    testStep: "Probando · {module}",
    testDone: "Prueba completa · {n} módulos",
    booked: "Cita lista",
    events: {
      pedido: "Procesando pedido…",
      stock: "Consultando inventario…",
      agotado: "Reponiendo inventario…",
      cierre: "Cerrando la caja…",
    } satisfies Record<SimEventId, string>,
  },

  nav: {
    items: [
      { label: "Qué hacemos", href: "#dolores" },
      { label: "Demo", href: "#demo" },
      { label: "Cómo trabajamos", href: "#proceso" },
      /** Price is the most searched-for answer: its own item, straight to "Cómo cobramos". */
      { label: "Precios", href: "#precios" },
      { label: "Equipo", href: "#nosotros" },
      { label: "Contacto", href: "#contacto" },
    ],
    whatsapp: "Escríbenos por WhatsApp",
  },

  preloader: {
    line: "Ordenando el caos…",
  },

  hero: {
    /** What and for whom, then where: the first trust marker above the headline. */
    /** The founders' target businesses (contexto.md), so an owner sees their own type at a glance. */
    eyebrow: "Software a la medida para tiendas, distribuidoras, restaurantes, talleres y empresas de servicios",
    location: "Cali, Valle del Cauca",
    /** Two sentences, rendered on separate lines; the second one is quieter. */
    titleLines: ["Primero ves tu sistema funcionando.", "Después decides."],
    /** Plain words first (research 06): no "CRM" or "operación" on the first screen. */
    subtitle: "Tus clientes, tu inventario, tus cuentas y tu WhatsApp en un solo sistema. Lo hacemos a la medida de tu negocio.",
    /** The one primary action of the first screen: the booking flow, which ends in WhatsApp. */
    cta: "Agendar cita por WhatsApp",
    /** Under the CTA. Reply time confirmed by the founders (site.whatsappReply). */
    microcopy: "Te respondemos por WhatsApp en {whatsappReply}.",
    secondaryCta: "Mira cómo funciona",
    /**
     * Key points: only promises already made in "Cómo trabajamos" (commitments, pricing, process).
     * Three on phones; the fourth joins on wide screens. The free first conversation leads; the demo
     * point goes last because the headline already says it.
     */
    pointsLabel: "Lo que siempre se cumple",
    points: [
      "La primera conversación (el diagnóstico) no tiene costo.",
      "Pagas por partes, nunca todo por adelantado.",
      "El sistema y tus datos quedan a tu nombre.",
      "Ves la demo antes de pagar.",
    ],
    ordered: "Del caos al sistema.",
    canvasLabel:
      "Animación: puntos dispersos que, al bajar por la página, se ordenan y forman el símbolo de SYDANEX.",
    fragments: {
      whatsapp: { from: "Cliente nuevo", text: "¿Me confirmas el pedido?", time: "9:47 p. m." },
      excel: { formula: "=SUMA(B2:B90)", error: "#¡REF!", item: "Arroz x 25", amount: "48.500", total: "Total" },
      note: { lines: ["llamar cliente", "3 días sin respuesta"] },
      invoice: { title: "Factura #0921", status: "Pendiente", due: "Venció ayer" },
      notebook: { lines: ["Doña Marta debe", "$180.000"] },
    },
  },

  clients: {
    /** Truthful label: these companies worked with the team. No metrics, no testimonials. */
    title: "Han confiado en nuestro equipo",
    pause: "Pausar logos",
    play: "Mover logos",
  },

  /** "¿Te suena?" merged with the module map: tap a pain, see the module that solves it. */
  pains: {
    title: "¿Te suena?",
    intro: "Así se ve una empresa que funciona con cuaderno, Excel y WhatsApp.",
    legend: "Toca lo que te pasa y mira qué parte del sistema lo resuelve.",
    items: [
      { key: "inventario", pain: "inventario", module: "inventario", title: "El inventario no cuadra.", detail: "Lo cuentas a mano a fin de mes y siempre falta algo." },
      { key: "whatsapp", pain: "whatsapp", module: "whatsapp", title: "Los clientes se pierden en el WhatsApp de alguien.", detail: "Nadie sabe quién respondió ni qué se cotizó." },
      { key: "utilidad", pain: "excel", module: "finanzas", title: "Sabes cuánto vendiste, pero no cuánto ganaste.", detail: "Los números viven en tres archivos de Excel distintos." },
      { key: "memoria", pain: "manual", module: "automatizaciones", title: "Todo depende de que alguien se acuerde.", detail: "Cobros, seguimientos y pedidos, a pura memoria." },
      { key: "reporte", pain: "excel", module: "reportes", title: "Cada semana armas el mismo reporte.", detail: "Copiar, pegar, revisar y volver a enviar." },
    ] satisfies readonly { key: string; pain: PainId; module: ModuleId; title: string; detail: string }[],
    all: "Ver el sistema completo",
    solves: "Lo resuelve",
    connects: "Se conecta con",
    empty: "Toca uno de estos problemas y aquí aparece la parte del sistema que lo resuelve.",
    closing: ["No necesitas otro Excel.", "Necesitas un sistema hecho para cómo trabajas."],
  },

  system: {
    title: "Empieza por lo que más te urge. Lo demás se suma después.",
    intro:
      "Arma tu sistema con las partes que necesitas hoy. Todas usan la misma información. Así, lo que hacemos primero no se rehace cuando sumas lo siguiente.",
    legend: "¿Qué quieres resolver primero?",
    diagramLabel: "Mapa de módulos. Toca una parte para sumarla a tu sistema o quitarla.",
    /** Shown on the WhatsApp tile while the map camera starts close on it (decorative). */
    cameraMessage: "Nuevo mensaje de un cliente",
    demoTitle: "Tu demo incluiría",
    modulesTitle: "Partes del sistema",
    hint: "Toca las partes del mapa para armar tu sistema y pruébalo con un pedido.",
    builder: {
      title: "Tu sistema",
      empty: "Elige un problema o toca las partes del mapa para armarlo.",
    },
    test: {
      button: "Probar mi sistema",
      title: "Pedido de prueba: 12 bultos de arroz por WhatsApp",
      noWhatsapp: "Sin WhatsApp conectado, este pedido llegaría por llamada y alguien tendría que anotarlo.",
      done: "{n} partes del sistema reaccionaron solas, sin que nadie copiara un dato.",
      reactions: {
        whatsapp: "mensaje recibido y respondido en 1 minuto.",
        leads: "contacto guardado, con el canal por donde llegó.",
        crm: "cliente guardado con su historial.",
        inventario: "12 bultos reservados en bodega.",
        finanzas: "factura #1024 generada.",
        automatizaciones: "recordatorio de pago programado.",
        reportes: "ventas del día actualizadas.",
      } satisfies Record<ModuleId, string>,
    },
    panel: {
      does: "Qué hace",
      example: "Ejemplo",
      include: "En mi sistema",
      close: "Cerrar",
    },
    /**
     * `label` keeps the product name (owners search for "CRM" or "ERP"); `detail` is its plain
     * one-line meaning, shown under the name wherever the module appears (research 06, section 5).
     */
    modules: {
      whatsapp: {
        label: "WhatsApp",
        detail: "Todos tus chats en un solo número",
        does: "Todos los chats de tus clientes llegan a un solo número. Cada chat tiene un responsable y queda guardado.",
        example: "Un cliente escribe a las 9 p. m. y su mensaje queda asignado y visible para el equipo al día siguiente.",
      },
      leads: {
        label: "Leads",
        detail: "Personas que preguntan y aún no compran",
        does: "Anota a cada persona que te escribe, de dónde llegó y en qué va. Así nadie se queda sin respuesta.",
        example: "Ves que esta semana llegaron 12 contactos desde Instagram y que 3 siguen pendientes.",
      },
      crm: {
        label: "CRM",
        detail: "Tus clientes y ventas en un solo lugar",
        does: "Guarda tus clientes, cotizaciones y ventas en una sola ficha por cliente.",
        example: "Abres un cliente y ves qué compró, qué se le cotizó y quién lo atendió.",
      },
      inventario: {
        label: "Inventario",
        detail: "Cuánto hay de cada producto, en cada bodega",
        does: "Sabes cuánto hay de cada producto en cada bodega. Cada venta lo descuenta solo.",
        example: "Recibes un aviso cuando un producto llega a su mínimo, antes de quedarte sin él.",
      },
      finanzas: {
        label: "Finanzas",
        detail: "Lo que entra, lo que sale y lo que te deben",
        does: "Ingresos, gastos y lo que te deben, siempre al día. Sin juntar archivos a fin de mes.",
        example: "Sabes qué clientes tienen facturas vencidas, desde cuándo y por cuánto.",
      },
      automatizaciones: {
        label: "Automatizaciones",
        detail: "Tareas que el sistema hace solo",
        does: "El sistema hace a tiempo los cobros, seguimientos y tareas que se repiten. Y deja anotado lo que hizo.",
        example: "Si un cliente lleva 3 días sin responder, el sistema le envía un recordatorio.",
      },
      reportes: {
        label: "Reportes y ERP",
        detail: "Cómo va tu negocio, en números",
        does: "Te muestra cómo va el negocio en números claros, cuando quieras verlo.",
        example: "La utilidad del mes sale en un reporte, sin copiar y pegar entre archivos.",
      },
    } satisfies Record<ModuleId, { label: string; detail: string; does: string; example: string }>,
    pains: {
      all: {
        label: "Quiero ver todo el sistema",
        short: "quiero ordenar todo el negocio",
        summary: "Así se conecta un sistema completo. En el diagnóstico elegimos por dónde empezar.",
        demo: [
          "Un recorrido por las partes que más usaría tu equipo.",
          "Tus datos de ejemplo cargados en el sistema.",
          "Un plan por fases con lo primero que conviene construir.",
        ],
      },
      whatsapp: {
        label: "Pierdo clientes en WhatsApp",
        short: "pierdo clientes en WhatsApp",
        summary: "Cada conversación queda con una persona a cargo y nadie se queda sin respuesta.",
        demo: [
          "Cada chat de WhatsApp queda guardado, con una persona a cargo.",
          "Un recordatorio automático cuando un cliente lleva horas sin respuesta.",
          "Una pantalla para ver en qué va cada venta.",
        ],
      },
      inventario: {
        label: "No sé cuánto inventario tengo",
        short: "no sé cuánto inventario tengo",
        summary: "Cada venta descuenta del inventario y sabes qué hay en cada bodega sin contar a mano.",
        demo: [
          "Tu inventario cargado desde el Excel que ya usas.",
          "Entradas y salidas registradas con cada venta.",
          "Una alerta cuando un producto llega al mínimo.",
        ],
      },
      excel: {
        label: "Mis números están en Excel",
        short: "mis números están regados en Excel",
        summary: "Ventas, gastos y lo que te deben en un solo lugar, con el reporte listo cuando lo necesitas.",
        demo: [
          "Ventas, gastos y cuentas por cobrar en un solo lugar.",
          "El reporte de utilidad del mes, sin armarlo a mano.",
          "Quién te debe y desde cuándo.",
        ],
      },
      manual: {
        label: "Hago todo a mano",
        short: "hago todo a mano",
        summary: "Lo que hoy depende de la memoria de alguien pasa solo, a tiempo, y queda anotado.",
        demo: [
          "Mensajes de seguimiento que salen solos.",
          "Cotizaciones y cuentas de cobro generadas desde el sistema.",
          "Tareas que se asignan sin que nadie tenga que acordarse.",
        ],
      },
    } satisfies Record<PainId, { label: string; short: string; summary: string; demo: string[] }>,
  },

  demo: {
    title: "Mira el cambio en un día de trabajo.",
    intro:
      "Un martes en una distribuidora, contado dos veces: hoy, sin sistema, y con SYDANEX. Toca cada momento o mira el día completo.",
    badge: "Ejemplo ilustrativo",
    business: "Distribuidora ficticia, cifras de ejemplo",
    /** The first moment of the day as the customer sees it: their message, "escribiendo…", the reply. */
    chat: {
      caption: "Así le llega la respuesta a tu cliente",
      business: "Tu negocio",
      online: "en línea",
      typing: "escribiendo…",
      customer: "Tu cliente",
      replyMeta: "1 minuto después",
      inside: "Mientras tanto, en tu sistema:",
      skip: "Toca para ver la respuesta completa",
      replay: "Ver de nuevo",
      replies: {
        distribuidora: "¡Buenos días! Sí, te despachamos los 12 bultos mañana. Ya quedaron reservados en bodega y aquí te envío la factura.",
        tienda: "¡Hola! Sí, te la separo. La chaqueta negra talla M queda apartada para las 5. Aquí te envío la foto y el precio.",
        restaurante: "¡Hola! Claro, 4 almuerzos ejecutivos para la 1. Aquí te envío el menú y el total.",
        servicios: "¡Buenos días! Sí, hay cita el jueves. Aquí te envío los horarios libres para que elijas.",
        fabrica: "¡Buenas! Sí, las fabricamos. Aquí te envío la cotización de las 30 sillas.",
      } satisfies Record<ScenarioId, string>,
    },
    play: "Ver un día completo",
    pause: "Pausar",
    replay: "Ver el día de nuevo",
    reset: "Reiniciar",
    scrubber: "Avanzar el día",
    dayStart: "8:00 a. m.",
    eventsLabel: "Momentos del día",
    worldsLabel: "Versión del día",
    worlds: {
      before: { title: "Hoy, sin sistema", note: "WhatsApp, cuaderno y Excel" },
      after: { title: "Con SYDANEX", note: "Todo se actualiza solo" },
    },
    unseen: "hay cambios",
    swipeHint: "Desliza o toca para comparar",
    metrics: {
      response: "Respuesta promedio",
      lost: "Pedidos perdidos",
      hours: "Horas en Excel",
      sales: "Ventas registradas",
    },
    other: "Sin sistema: {value}",
    emptyBefore: "Así arranca el día: un celular, un cuaderno y un Excel.",
    emptyAfter: "Toca un momento del día y mira cómo se mueve por todo el sistema.",
    idle: "En espera",
    events: {
      pedido: {
        time: "9:12 a. m.",
        label: "Llega un pedido por WhatsApp",
        before: [
          { kind: "chat", text: "Buenos días, ¿me despachan 12 bultos de arroz para mañana?", meta: "Sin responder · 47 min" },
          { kind: "note", text: "Pedido Don Pepe: ¿12 o 15 bultos?" },
        ],
        after: {
          whatsapp: "Respondido en 1 minuto, con confirmación",
          crm: "Cliente creado: Tienda Don Pepe",
          inventario: "12 bultos reservados en bodega",
          finanzas: "Factura #1024 por $480.000",
        },
      },
      stock: {
        time: "10:40 a. m.",
        label: "Un cliente pregunta por stock",
        before: [
          { kind: "chat", text: "¿Tienen cemento gris? Necesito 20 bultos hoy.", meta: "Sin responder · 1 h 35 min" },
          { kind: "loss", text: "Venta perdida: le compró a otro proveedor." },
        ],
        after: {
          whatsapp: "Respuesta en 1 minuto: hay 34 bultos",
          crm: "Cotización aceptada por $320.000",
          inventario: "20 bultos apartados para hoy",
        },
      },
      agotado: {
        time: "2:15 p. m.",
        label: "Se acaba un producto",
        before: [
          { kind: "sheet", rows: [["Arroz x 25", "40 und."], ["Última actualización", "hace 9 días"]] },
          { kind: "loss", text: "Se vendió arroz que ya no había: pedido cancelado." },
        ],
        after: {
          inventario: "Alerta: arroz bajo el mínimo (8 bultos)",
          finanzas: "Orden de compra lista para aprobar",
          reportes: "Reposición registrada con proveedor y fecha",
        },
      },
      cierre: {
        time: "6:00 p. m.",
        label: "Cierre de caja",
        before: [
          { kind: "sheet", rows: [["=SUMA(B2:B90)", "#¡REF!"], ["Diferencia en caja", "-$95.000"]] },
          { kind: "note", text: "2 horas cuadrando caja. Mañana se revisa." },
        ],
        after: {
          finanzas: "Caja cuadrada, sin diferencias",
          reportes: "Ventas del día: $800.000, enviadas a tu WhatsApp",
        },
      },
    } satisfies Record<
      SimEventId,
      {
        time: string;
        label: string;
        before: readonly SimArtifact[];
        after: Partial<Record<SimNode, string>>;
      }
    >,
    announce: "{time}. {label}. Sin sistema: {before}. Con SYDANEX: {after}.",
    summary: {
      title: "En un día de ejemplo",
      saved: "pedidos salvados",
      hours: "horas fuera del Excel",
      sales: "en ventas registradas, contra {before} sin sistema",
      note: "Cifras ilustrativas para mostrar el cambio, no resultados medidos.",
      lead: "En el diagnóstico armamos este mismo ejercicio con los números de tu empresa.",
    },
    /** "Antes, y con SYDANEX", folded into the demo. On phones it follows the demo's world switch. */
    compare: {
      title: "Antes, y con SYDANEX.",
      intro: "Lo mismo que haces hoy, ordenado en un sistema. Sin promesas de porcentajes: así cambia el trabajo diario.",
      columns: { aspect: "En tu negocio", before: "Antes", after: "Con SYDANEX" },
      rows: [
        { aspect: "Clientes y pedidos", before: "En el WhatsApp de quien atendió.", after: "En un solo lugar, con quién lo atiende y en qué va." },
        { aspect: "Inventario", before: "Se cuenta a mano a fin de mes.", after: "Se descuenta solo con cada venta, en cada bodega." },
        { aspect: "Números del mes", before: "Tres archivos de Excel que no cuadran.", after: "Un reporte listo, sin copiar y pegar." },
        { aspect: "Cobros y seguimientos", before: "Dependen de que alguien se acuerde.", after: "Recordatorios que salen solos, y todo queda anotado." },
        { aspect: "Si alguien falta", before: "Nadie sabe en qué quedó cada cliente.", after: "Cualquiera del equipo ve en qué quedó cada cliente." },
        { aspect: "Cuando creces", before: "Otro Excel y otro grupo de WhatsApp.", after: "Una parte nueva que se suma a lo que ya tienes." },
      ],
      source: "Comparación cualitativa. No son métricas medidas.",
      /** Second act of the demo, its own block. Each row turns from "Antes" to "Con SYDANEX" on scroll. */
      headline: "Así cambia tu día a día con SYDANEX.",
      sub: "Lo mismo que haces hoy, antes y después de tener un sistema.",
      hint: "Toca una fila para ver el antes y el después.",
      flip: "Ver {aspect} con SYDANEX",
      unflip: "Ver {aspect} como era antes",
    },
  },

  /** "Cómo trabajamos": process, pricing and commitments in one section. */
  process: {
    nav: "Cómo trabajamos y precios",
    title: "Sabes qué recibes, cuándo y cuánto cuesta en cada paso.",
    stepsLabel: "Los cuatro pasos",
    swipeHint: "Desliza para ver los cuatro pasos",
    timeLabel: "Tiempo",
    deliverableLabel: "Recibes",
    steps: [
      {
        key: "diagnostico",
        title: "Diagnóstico",
        body: "Una conversación para descubrir dónde se te van el tiempo y el dinero.",
        deliverable: "Un mapa claro de cómo trabajas hoy y de lo que más te está costando.",
      },
      {
        key: "demo",
        title: "Demo personalizada",
        body: "Armamos una versión que ya funciona, con tu forma real de trabajar.",
        deliverable: "Una demo que puedes usar antes de decidir.",
      },
      {
        key: "implementacion",
        title: "Entrega por fases",
        body: "Entregamos parte por parte, empezando por lo que más te urge.",
        deliverable: "Cada parte funcionando, tu información pasada al sistema y tu equipo capacitado.",
      },
      {
        key: "crecimiento",
        title: "Crecemos contigo",
        body: "Sumamos partes nuevas cuando tu negocio las necesita.",
        deliverable: "Soporte, ajustes y nuevas tareas automáticas.",
      },
    ] as const,
  },

  founders: {
    title: "Hablas directamente con quienes construyen tu sistema.",
    /** The co-founders each lead a department (founders, 2026-12-18). No headcount is claimed. */
    intro:
      "SYDANEX nace en Cali y la dirigen sus dos cofundadores. La misma persona que te escucha en el diagnóstico dirige la construcción de tu sistema. Y te sigue acompañando después de la entrega.",
    photoPending: "Foto de {name} pendiente",
    photoAlt: "Retrato de {name}",
    card: {
      flip: "Dar la vuelta",
      flipLabel: "Dar la vuelta a la carta de {name}",
      leads: "Dirige",
      city: "Ciudad",
      work: "En SYDANEX",
      bio: "Trayectoria",
    },
    people: [
      {
        key: "santiago",
        name: "Santiago Marín",
        role: "Cofundador · CEO",
        department: "Dirección de Tecnología",
        areas: "Desarrollo de software, sistemas y automatizaciones",
        bio: "Desarrollador de software. Lleva más de 4 años creando sistemas y automatizaciones para empresas.",
        work: "Diseña y construye cada sistema. Es quien te muestra la demo con tus procesos.",
      },
      {
        key: "daniel",
        name: "Daniel Borrero",
        role: "Cofundador · CEO",
        department: "Dirección de Marca y Crecimiento",
        areas: "Producción audiovisual, contenido y campañas",
        bio: "Creador audiovisual con 4 años en comunicación visual y producción de contenido. Ha hecho videos comerciales, contenido para redes, campañas publicitarias y estrategias visuales para empresas, marcas y emprendimientos.",
        work: "Desde la Dirección de Marca y Crecimiento lideramos la imagen y la comunicación: que tu negocio se vea profesional y que tus clientes te encuentren.",
      },
    ] as const,
  },

  commitments: {
    title: "Lo que te prometemos.",
    items: [
      { title: "El sistema y tus datos quedan a tu nombre.", body: "Si un día decides irte, te llevas todo. Sin amarres." },
      { title: "Ves la demo antes de pagar.", body: "Decides con el sistema funcionando, no con una presentación." },
      { title: "Entregamos por fases.", body: "Antes de empezar cada fase, acordamos qué incluye, la fecha y el precio." },
      { title: "Te respondemos por WhatsApp en {whatsappReply}.", body: "Escríbenos y te contesta una persona del equipo." },
    ],
  },

  pricing: {
    title: "Cómo cobramos.",
    intro: "No vendemos paquetes cerrados, porque cada negocio trabaja distinto. Esto es lo que siempre se cumple:",
    receiptTitle: "Así se ve un proyecto con nosotros",
    receiptNote: "Ejemplo ilustrativo",
    receipt: [
      { item: "Diagnóstico", value: "Sin costo" },
      { item: "Demo con tus procesos", value: "La ves antes de pagar" },
      { item: "Fase 1: lo que más te urge", value: "Precio fijo" },
      { item: "Fases siguientes", value: "Precio fijo por fase" },
      { item: "Soporte y mejoras", value: "Mensual, opcional" },
    ],
    receiptFooter: "El precio exacto te llega por escrito después del diagnóstico.",
    fromLabel: "Desde",
    factorsTitle: "Lo que mueve el precio",
    factors: [
      "Cuántas partes del sistema necesitas",
      "Cuántas personas lo van a usar",
      "Qué conexiones con otros programas hacen falta",
      "Cuántos datos hay que pasar desde Excel o cuadernos",
    ],
    rules: [
      { title: "El diagnóstico no tiene costo.", body: "Sales con claridad sobre tu negocio, aunque no trabajemos juntos." },
      { title: "Pagas por fases.", body: "Nunca pagas todo el proyecto por adelantado." },
    ],
  },

  faq: {
    title: "Preguntas frecuentes",
    items: [
      {
        q: "¿Cuánto cuesta un sistema?",
        a: "Depende de cuántas partes necesitas, cuántas personas lo usarán y cuánta información hay que pasar al sistema. Después del diagnóstico te enviamos una propuesta por escrito, por fases, con el precio de cada una.",
      },
      {
        q: "¿Cuánto se demora?",
        // {phaseTime} already ends in "por fase" (site.timings.implementacion), so it is not repeated here.
        a: "La demo suele estar lista en {demoTime}. Después entregamos parte por parte: {phaseTime}, según lo que incluya cada una. Siempre sabes qué se entrega y cuándo.",
      },
      {
        q: "¿Tengo que pagar para ver la demo?",
        a: "No. Primero ves la demo funcionando con tu forma de trabajar y después decides si seguimos.",
      },
      {
        q: "¿El software queda a mi nombre?",
        a: "Sí. El sistema y tus datos quedan a tu nombre, también el código (el programa en sí). Si algún día decides cambiar de proveedor, te entregamos todo.",
      },
      {
        q: "¿Se conecta con lo que ya uso?",
        a: "Casi siempre empezamos pasando tus archivos de Excel al sistema. Si usas facturación electrónica o pagos en línea, lo revisamos en el diagnóstico.",
      },
      {
        q: "¿Usan el WhatsApp oficial para empresas?",
        // No absolute "sin riesgo de bloqueo": the official API lowers the risk, Meta's rules still apply.
        a: "Sí. Usamos la plataforma oficial de WhatsApp Business (su API, la conexión oficial para empresas). Eso reduce el riesgo de que bloqueen tu número, siempre que los mensajes sigan las reglas de WhatsApp.",
      },
      {
        // TODO(founders): confirm the backup frequency before saying "diarias".
        q: "¿Mis datos están seguros?",
        a: "Tu información viaja cifrada (HTTPS, el candado que ves en el navegador). Hacemos copias de seguridad para que un error no borre tu información. Cada persona ve y edita solo lo que le corresponde. Tratamos los datos personales según la Ley 1581 de 2012.",
      },
      {
        // TODO(founders): confirm the stack you actually use.
        q: "¿Con qué tecnología lo construyen?",
        a: "Para los técnicos: usamos TypeScript, React, Next.js, Node.js y PostgreSQL, y la API oficial de WhatsApp Business para los mensajes.",
      },
      {
        q: "¿Solo trabajan en Cali?",
        a: "Estamos en Cali, Valle del Cauca, pero trabajamos por videollamada con empresas de cualquier ciudad.",
      },
      {
        q: "¿Qué pasa después de la entrega?",
        a: "Seguimos contigo con soporte, ajustes y partes nuevas cuando las necesites. El sistema crece con tu negocio sin rehacer lo que ya funciona.",
      },
    ],
  },

  contact: {
    title: "Cuéntanos qué te está frenando.",
    intro: "Agenda un diagnóstico sin costo. Son dos pasos y toma menos de un minuto.",
    email: "¿Prefieres escribirnos un correo?",
  },

  /** Short booking flow. Header, hero, sticky bar, module panels and the final section all open it. */
  booking: {
    title: "Agendar cita",
    intro: "Dos pasos, menos de un minuto. El diagnóstico no tiene costo.",
    step: "Paso {n} de 2",
    painLegend: "¿Qué te está frenando?",
    modulesTitle: "Para tu demo",
    removeModule: "Quitar {module}",
    chosen: "Elegiste",
    change: "Cambiar",
    next: "Continuar",
    fields: {
      name: "Nombre",
      phone: "WhatsApp",
      phoneHint: "Con indicativo si no es de Colombia.",
      company: "Empresa",
      optional: "opcional",
      time: "¿A qué hora te queda mejor?",
    },
    times: { manana: "Mañana", tarde: "Tarde" } satisfies Record<TimeSlot, string>,
    consent:
      "Autorizo a SYDANEX Tech Group a usar mis datos solo para agendar y responder esta solicitud, según la Ley 1581 de 2012 y la",
    consentLink: "política de tratamiento de datos",
    errors: {
      pain: "Elige una opción para continuar.",
      name: "Escribe tu nombre.",
      phone: "Escribe un WhatsApp válido, solo números.",
      time: "Elige mañana o tarde.",
      consent: "Necesitamos tu autorización para agendarte.",
    },
    successTitle: "¡Listo, {name}!",
    successWhatsapp:
      "Abrimos WhatsApp con tu mensaje escrito. Solo falta que le des enviar. Te respondemos en {whatsappReply} y confirmamos tu cita en {responseTime}.",
    successBooking: "Abrimos el calendario con tus datos. Elige la hora que te quede mejor.",
    reopen: "¿No se abrió? Ábrelo aquí",
    close: "Cerrar",
    restart: "Hacer otra solicitud",
    whatsappDirect: "Prefiero escribir por WhatsApp",
    /** WhatsApp message lines, kept short so they read well in the chat bubble. */
    message: {
      greeting: "Hola, quiero agendar una cita con SYDANEX.",
      name: "Nombre",
      company: "Empresa",
      phone: "WhatsApp",
      pain: "Lo que me frena",
      business: "Tipo de negocio",
      day: "En la página vi",
      modules: "Módulos de interés",
      time: "Horario preferido",
      consent: "Autorizo el tratamiento de mis datos según la Ley 1581 de 2012.",
    },
    stickyNote: "Diagnóstico sin costo",
  },

  /**
   * /agendar/: the one link for Instagram bios, ads and WhatsApp. The promise, key points and reply
   * time are reused from hero/booking/founders; only the labels below are new.
   */
  agendar: {
    meta: {
      title: "Agenda tu cita · SYDANEX Tech Group",
      description:
        "Agenda un diagnóstico sin costo con SYDANEX en dos pasos. Primero ves tu sistema funcionando, después decides. Te respondemos por WhatsApp en {whatsappReply}.",
    },
    formTitle: "Agenda tu cita",
    teamLabel: "Te atienden",
    team: "{a} y {b}",
    back: "Conocer SYDANEX",
  },

  /** "Sigue un pedido de principio a fin": chapters, the thread and the payoff before booking. */
  journey: {
    navLabel: "Capítulos",
    chapter: "Capítulo {n} de {total}",
    following: "Siguiendo tu pedido · capítulo {n}",
    arrived: "Tu pedido llegó · listo para la demo",
    /** One chapter per section (the client logos live inside the first screen). */
    /**
     * Same words as the header menu (nav.items). "proceso" holds both "Cómo trabajamos" (the steps)
     * and "Precios"; the short form keeps the phone chapter list on one line per item.
     */
    chapters: [
      { id: "inicio", label: "Inicio" },
      { id: "dolores", label: "Qué hacemos" },
      { id: "demo", label: "Demo" },
      { id: "proceso", label: "Pasos y precios" },
      { id: "nosotros", label: "Equipo" },
      { id: "preguntas", label: "Preguntas" },
      { id: "contacto", label: "Contacto" },
    ],
    payoff: {
      title: "Tu sistema está listo para la demo.",
      emptyTitle: "Tu demo empieza con una conversación.",
      empty: "No tienes que elegir nada antes. En la cita vemos cómo trabajas y armamos el sistema contigo.",
      business: "Negocio",
      pain: "Lo que te frena",
      modules: "Partes del sistema",
      day: "Tu día de ejemplo",
      noBusiness: "Sin definir",
      dayFull: "{saved} pedidos salvados y {hours} horas fuera del Excel",
      dayPartial: "{n} de 4 momentos del día",
      tested: "Probaste tu sistema con un pedido",
      note: "Todo esto viaja en el mensaje de la cita. Tú solo confirmas.",
    },
  },

  footer: {
    tagline: "Software a la medida para pymes.",
    location: "Cali, Valle del Cauca, Colombia",
    contactTitle: "Contacto",
    sectionsTitle: "Sitio",
    privacy: "Política de tratamiento de datos",
    rights: "Todos los derechos reservados.",
  },

  privacy: {
    title: "Política de tratamiento de datos personales",
    updated: "Última actualización: {date}",
    // TODO(legal): review this text with a lawyer and add legal name, NIT and address before launch.
    sections: [
      {
        title: "Responsable",
        body: "SYDANEX Tech Group, con domicilio en Cali, Valle del Cauca, Colombia. Contacto: {email}.",
      },
      {
        title: "Qué datos recogemos",
        body: "Los que nos das en el formulario o por WhatsApp: nombre, empresa, número de contacto y el mensaje que nos escribes.",
      },
      {
        title: "Para qué los usamos",
        body: "Solo para responder tu solicitud, agendar el diagnóstico y enviarte la información que nos pediste. No vendemos ni cedemos tus datos.",
      },
      {
        title: "Tus derechos",
        body: "Según la Ley 1581 de 2012 y el Decreto 1377 de 2013 puedes conocer, actualizar, rectificar y pedir que eliminemos tus datos, y revocar la autorización cuando quieras.",
      },
      {
        title: "Cómo ejercerlos",
        body: "Escríbenos a {email} con el asunto «Datos personales». Respondemos consultas en máximo 10 días hábiles y reclamos en máximo 15 días hábiles, como indica la ley.",
      },
    ],
    back: "Volver al inicio",
  },
};

export type Messages = typeof es;
export type PainCopy = Messages["system"]["pains"][PainId];
