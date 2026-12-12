import type { ModuleId, PainId, StageId } from "./types";

/**
 * All Spanish copy for the site. Neutral Latin American Spanish, tuteo, sentence case.
 * Placeholders in braces ({responseTime}, {pain}...) are filled at render time from site.ts.
 * To add English later: create en.ts with the same shape (type Messages) and switch in content/index.ts.
 */
export const es = {
  meta: {
    title: "SYDANEX Tech Group | Software a la medida para pymes",
    description:
      "CRM, inventario, finanzas y WhatsApp conectados en un sistema hecho a la medida de tu pyme. Primero ves la demo con tus procesos, después decides. Desde Palmira, Valle del Cauca.",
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

  nav: {
    items: [
      { label: "Soluciones", href: "#sistema" },
      { label: "Cómo trabajamos", href: "#proceso" },
      { label: "Demo", href: "#demo" },
      { label: "Nosotros", href: "#nosotros" },
      { label: "Contacto", href: "#contacto" },
    ],
    cta: "Agenda tu demo",
    whatsapp: "Escríbenos por WhatsApp",
  },

  preloader: {
    line: "Ordenando el caos…",
  },

  hero: {
    /** Two sentences, rendered on separate lines; the second one is quieter. */
    titleLines: ["Primero ves tu sistema funcionando.", "Después decides."],
    subtitle:
      "Sistemas a la medida para pymes: CRM, inventario, finanzas y WhatsApp. Ves la demo con tus procesos antes de invertir.",
    primaryCta: "Agenda tu demo",
    secondaryCta: "Mira cómo funciona",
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
    title: "Estos espacios son para nuestros primeros clientes.",
    placeholder: "Tu empresa aquí",
    pause: "Pausar logos",
    play: "Mover logos",
  },

  pains: {
    title: "¿Te suena?",
    intro: "Así se ve una empresa que funciona con cuaderno, Excel y WhatsApp.",
    items: [
      { title: "El inventario no cuadra.", detail: "Lo cuentas a mano a fin de mes y siempre falta algo." },
      { title: "Los clientes se pierden en el WhatsApp de alguien.", detail: "Nadie sabe quién respondió ni qué se cotizó." },
      { title: "Sabes cuánto vendiste, pero no cuánto ganaste.", detail: "Los números viven en tres archivos de Excel distintos." },
      { title: "Todo depende de que alguien se acuerde.", detail: "Cobros, seguimientos y pedidos, a pura memoria." },
      { title: "Cada semana armas el mismo reporte.", detail: "Copiar, pegar, revisar y volver a enviar." },
    ],
    closing: ["No necesitas otro Excel.", "Necesitas un sistema hecho para cómo trabajas."],
  },

  system: {
    title: "Empieza por lo que más te duele. Lo demás se conecta después.",
    intro:
      "Cada módulo se conecta con los demás, así que lo que construimos no se rehace cuando tu empresa crece.",
    legend: "¿Dónde te duele?",
    diagramLabel: "Mapa de módulos del sistema y cómo se conectan entre sí",
    demoTitle: "Tu demo incluiría",
    modulesTitle: "Módulos",
    cta: "Agenda tu demo",
    modules: {
      whatsapp: { label: "WhatsApp", detail: "Conversaciones con clientes" },
      leads: { label: "Leads", detail: "Quién te escribió y de dónde" },
      crm: { label: "CRM", detail: "Clientes, cotizaciones y ventas" },
      inventario: { label: "Inventario", detail: "Existencias por bodega" },
      finanzas: { label: "Finanzas", detail: "Ingresos, gastos y cartera" },
      automatizaciones: { label: "Automatizaciones", detail: "Lo repetitivo, sin manos" },
      reportes: { label: "Reportes y ERP", detail: "Toda la operación en números" },
    } satisfies Record<ModuleId, { label: string; detail: string }>,
    pains: {
      all: {
        label: "Quiero ver todo el sistema",
        short: "quiero ordenar toda la operación",
        summary: "Así se conecta un sistema completo. En el diagnóstico elegimos por dónde empezar.",
        demo: [
          "Un recorrido por los módulos que más usaría tu equipo.",
          "Tus datos de ejemplo cargados en el sistema.",
          "Un plan por fases con lo primero que conviene construir.",
        ],
      },
      whatsapp: {
        label: "Pierdo clientes en WhatsApp",
        short: "pierdo clientes en WhatsApp",
        summary: "Cada conversación se vuelve un lead con responsable y nadie se queda sin respuesta.",
        demo: [
          "Cada chat de WhatsApp entra como un lead con responsable.",
          "Un recordatorio automático cuando un cliente lleva horas sin respuesta.",
          "Un tablero para ver en qué etapa va cada venta.",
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
        summary: "Ventas, gastos y cartera en un solo lugar, con el reporte listo cuando lo necesitas.",
        demo: [
          "Ventas, gastos y cuentas por cobrar en un solo lugar.",
          "El reporte de utilidad del mes, sin armarlo a mano.",
          "La cartera vencida con nombre y fecha.",
        ],
      },
      manual: {
        label: "Hago todo a mano",
        short: "hago todo a mano",
        summary: "Lo que hoy depende de la memoria de alguien pasa solo, a tiempo y con registro.",
        demo: [
          "Mensajes de seguimiento que salen solos.",
          "Cotizaciones y cuentas de cobro generadas desde el sistema.",
          "Tareas que se asignan sin que nadie tenga que acordarse.",
        ],
      },
    } satisfies Record<PainId, { label: string; short: string; summary: string; demo: string[] }>,
  },

  demo: {
    title: "Así se mueve una venta en tu sistema.",
    intro:
      "Arrastra una tarjeta a la siguiente etapa o usa las flechas. Es el mismo tipo de pantalla que construimos, con datos inventados.",
    badge: "Datos de ejemplo",
    appTitle: "Ventas",
    boardLabel: "Ejemplo de embudo de ventas",
    reset: "Reiniciar ejemplo",
    prev: "Mover {company} a {stage}",
    next: "Mover {company} a {stage}",
    moved: "{company} pasó a {stage}.",
    empty: "Suelta aquí una tarjeta",
    inPipeline: "En negociación",
    closed: "Cerrado",
    source: "Origen",
    stages: {
      nuevo: "Nuevo",
      contactado: "Contactado",
      demo: "Demo agendada",
      cerrado: "Cerrado",
    } satisfies Record<StageId, string>,
  },

  process: {
    title: "Sabes qué recibes, cuándo y cuánto cuesta en cada paso.",
    timeLabel: "Tiempo",
    deliverableLabel: "Recibes",
    steps: [
      {
        key: "diagnostico",
        title: "Diagnóstico",
        body: "Una conversación para descubrir dónde se te van el tiempo y el dinero.",
        deliverable: "Un mapa de tus procesos y de lo que más te está costando.",
      },
      {
        key: "demo",
        title: "Demo personalizada",
        body: "Construimos una versión funcional con tus procesos reales.",
        deliverable: "Una demo que puedes usar antes de decidir.",
      },
      {
        key: "implementacion",
        title: "Implementación por fases",
        body: "Entregamos módulo por módulo, empezando por el que más te duele.",
        deliverable: "Módulos funcionando, tus datos migrados y tu equipo capacitado.",
      },
      {
        key: "crecimiento",
        title: "Crecemos contigo",
        body: "Conectamos nuevos módulos cuando tu operación los necesita.",
        deliverable: "Soporte, ajustes y nuevas automatizaciones.",
      },
    ] as const,
  },

  founders: {
    title: "Hablas directamente con quienes construyen tu sistema.",
    intro:
      "Somos dos, en Palmira, Valle del Cauca. Quien te escucha en el diagnóstico es quien construye y quien te acompaña después.",
    photoPending: "Foto de {name} pendiente",
    people: [
      {
        key: "santiago",
        name: "Santiago",
        role: "Desarrollo de software, sistemas y automatizaciones",
        bio: "Lleva más de 4 años construyendo software, sistemas y automatizaciones. Diseña y programa cada sistema de SYDANEX, y es quien te presenta la demo.",
      },
      {
        key: "daniel",
        name: "Daniel",
        role: "Marketing, pauta y crecimiento",
        bio: "Se encarga de que los clientes te encuentren: campañas, pauta y captación. Su trabajo es que cada lead llegue ordenado a tu sistema.",
      },
    ] as const,
  },

  commitments: {
    title: "Lo que te prometemos.",
    items: [
      { title: "El código y los datos son tuyos.", body: "Si un día decides irte, te llevas todo. Sin amarres." },
      { title: "Ves la demo antes de pagar.", body: "Decides con el sistema funcionando, no con una presentación." },
      { title: "Entregamos por fases.", body: "Cada fase tiene alcance, fecha y precio acordados antes de empezar." },
      { title: "Te respondemos en {responseTime}.", body: "Escríbenos por WhatsApp y te contesta una persona del equipo." },
    ],
  },

  pricing: {
    title: "Cómo cobramos.",
    intro: "No vendemos paquetes cerrados, porque cada empresa trabaja distinto. Esto es lo que siempre se cumple:",
    receiptTitle: "Así se ve un proyecto con nosotros",
    receiptNote: "Ejemplo ilustrativo",
    receipt: [
      { item: "Diagnóstico", value: "Sin costo" },
      { item: "Demo con tus procesos", value: "La ves antes de pagar" },
      { item: "Fase 1: lo que más te duele", value: "Precio fijo" },
      { item: "Fases siguientes", value: "Precio fijo por fase" },
      { item: "Soporte y mejoras", value: "Mensual, opcional" },
    ],
    receiptFooter: "El precio exacto te llega por escrito después del diagnóstico.",
    fromLabel: "Desde",
    factorsTitle: "Lo que mueve el precio",
    factors: [
      "Cuántos módulos necesitas",
      "Cuántas personas lo van a usar",
      "Qué conexiones con otros programas hacen falta",
      "Cuántos datos hay que pasar desde Excel o cuadernos",
    ],
    rules: [
      { title: "El diagnóstico no tiene costo.", body: "Sales con claridad sobre tu operación, aunque no trabajemos juntos." },
      { title: "Pagas por fases.", body: "Nunca pagas todo el proyecto por adelantado." },
    ],
  },

  stack: {
    title: "Con qué construimos y cómo cuidamos tus datos.",
    toolsTitle: "Construimos con",
    toolsNote: "Herramientas, no clientes.",
    // TODO(founders): confirm the stack you actually use.
    tools: ["TypeScript", "React", "Next.js", "Node.js", "PostgreSQL", "API oficial de WhatsApp Business"],
    securityTitle: "Seguridad",
    security: [
      // TODO(founders): confirm backup frequency.
      { key: "backups", title: "Copias de seguridad diarias", body: "Un error no borra tu operación." },
      { key: "roles", title: "Roles y permisos", body: "Cada persona ve y edita solo lo que le corresponde." },
      { key: "https", title: "Conexión cifrada", body: "Todo viaja por HTTPS." },
      { key: "law", title: "Ley 1581 de 2012", body: "Tratamos los datos personales según la ley colombiana." },
    ] as const,
  },

  faq: {
    title: "Preguntas frecuentes",
    items: [
      {
        q: "¿Cuánto cuesta un sistema?",
        a: "Depende de cuántos módulos necesitas, cuántas personas lo usan y qué datos hay que migrar. Después del diagnóstico te enviamos el precio por escrito, dividido por fases, para que sepas cuánto pagas en cada una.",
      },
      {
        q: "¿Cuánto se demora?",
        a: "La demo suele estar lista en {demoTime}. La implementación va por fases: {phaseTime}, según el alcance. Siempre sabes qué se entrega y cuándo.",
      },
      {
        q: "¿Tengo que pagar para ver la demo?",
        a: "No. Primero ves la demo funcionando con tus procesos y después decides si seguimos.",
      },
      {
        q: "¿El software queda a mi nombre?",
        a: "Sí. El código y los datos son tuyos. Si algún día decides cambiar de proveedor, te entregamos todo.",
      },
      {
        q: "¿Se conecta con lo que ya uso?",
        a: "Casi siempre empezamos importando tus archivos de Excel. Otras conexiones, como facturación electrónica o pasarelas de pago, las revisamos en el diagnóstico según lo que uses hoy.",
      },
      {
        q: "¿Usan la API oficial de WhatsApp?",
        a: "Sí. Trabajamos con la plataforma oficial de WhatsApp Business, así tu número no corre riesgo de bloqueo.",
      },
      {
        q: "¿Mis datos están seguros?",
        a: "Usamos conexión cifrada, copias de seguridad y permisos por usuario. Tratamos los datos personales según la Ley 1581 de 2012.",
      },
      {
        q: "¿Solo trabajan en Palmira?",
        a: "Estamos en Palmira, Valle del Cauca, pero trabajamos por videollamada con empresas de cualquier ciudad.",
      },
      {
        q: "¿Qué pasa después de la entrega?",
        a: "Seguimos contigo: soporte, ajustes y nuevos módulos cuando los necesites. El sistema crece con tu empresa, sin rehacer lo que ya funciona.",
      },
    ],
  },

  contact: {
    title: "Cuéntanos qué te está frenando.",
    intro: "Te respondemos en {responseTime}. El diagnóstico no tiene costo.",
    painLegend: "¿Qué te está frenando?",
    messageLabel: "Tu mensaje de WhatsApp",
    messageAll: "Hola, vi la página de SYDANEX y quiero contarles un problema de mi empresa.",
    messagePain: "Hola, vi la página de SYDANEX. En mi empresa {pain} y quiero ver una demo.",
    whatsappCta: "Escríbenos por WhatsApp",
    formTitle: "O déjanos tus datos",
    fields: {
      name: "Nombre",
      company: "Empresa",
      phone: "WhatsApp",
      phoneHint: "Con indicativo si no es de Colombia.",
      message: "¿Qué te está frenando?",
      messageHint: "Opcional. Con una línea nos basta.",
    },
    consent:
      "Autorizo a SYDANEX Tech Group a usar mis datos solo para responder esta solicitud, según la Ley 1581 de 2012 y la",
    consentLink: "política de tratamiento de datos",
    submit: "Enviar solicitud",
    sending: "Enviando…",
    errors: {
      name: "Escribe tu nombre.",
      phone: "Escribe un número de WhatsApp válido, solo números.",
      consent: "Necesitamos tu autorización para responderte.",
      network: "No pudimos enviar tu solicitud. Escríbenos por WhatsApp y te atendemos enseguida.",
    },
    successMailto: "Listo. Abrimos tu correo con el mensaje escrito; solo falta que le des enviar.",
    successEndpoint: "Recibimos tus datos. Te escribimos en {responseTime}.",
    mailSubject: "Solicitud de demo desde la web",
  },

  footer: {
    tagline: "Software a la medida para pymes.",
    location: "Palmira, Valle del Cauca, Colombia",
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
        body: "SYDANEX Tech Group, con domicilio en Palmira, Valle del Cauca, Colombia. Contacto: {email}.",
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
