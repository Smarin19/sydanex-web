import type { PlateId } from "./nucleo";
import type { SectionId } from "./sections";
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

  /** The one primary CTA label, repeated at every decision point (03 §3 C6). */
  cta: "Agenda tu demo",

  nav: {
    /** `section` gives the mono index shown before each link (03 §4 #11), see sections.ts. */
    items: [
      { section: "sistema", label: "Sistema", href: "#sistema" },
      { section: "demo", label: "Demo", href: "#demo" },
      { section: "proceso", label: "Proceso", href: "#proceso" },
      { section: "equipo", label: "Equipo", href: "#nosotros" },
      { section: "contacto", label: "Contacto", href: "#contacto" },
    ] satisfies { section: SectionId; label: string; href: string }[],
    whatsapp: "WhatsApp",
    whatsappLabel: "Escríbenos por WhatsApp",
  },

  /** Mono section indices at the margin: "03 / 12 — PROCESO" (03 §4 #12). */
  sections: {
    sistema: "Sistema",
    dolores: "Diagnóstico",
    picker: "Por dónde empezar",
    demo: "Demo",
    proyectos: "Experiencia",
    proceso: "Proceso",
    equipo: "Equipo",
    compromisos: "Compromisos",
    stack: "Stack",
    precios: "Precios",
    comparacion: "Antes / después",
    preguntas: "Preguntas",
    contacto: "Contacto",
  } satisfies Record<SectionId, string>,

  preloader: {
    /** Read by nobody (aria-hidden); the % is real load progress of the 3D scene and fonts. */
    line: "Calibrando el núcleo",
  },

  hero: {
    /** Rendered as one <h1>; the second sentence is set quieter. */
    titleLines: ["Primero ves tu sistema funcionando.", "Después decides."],
    subtitle:
      "Sistemas a la medida para pymes: ventas, inventario, finanzas y WhatsApp en un solo lugar. Ves la demo con tus procesos antes de invertir.",
    secondaryCta: "Ver cómo funciona",
    /** One proof line under the CTA (03 §3 C1). Each fragment is a fact the founders stated. */
    proof: ["Diagnóstico sin costo", "Demo antes de pagar", "Palmira, Valle del Cauca"],
    /** Giant wordmark behind the object. Decorative: the real heading is the <h1>. */
    giant: "SYDANEX",
    canvasLabel:
      "El núcleo SYDANEX: seis placas mecanizadas, una por módulo. Al bajar por la página pasan del desorden a un solo sistema alineado.",
  },

  nucleo: {
    title: "Seis módulos. Un solo sistema.",
    intro:
      "Cada placa es un módulo. Se construyen por separado y encajan en el mismo núcleo, así que lo que hoy armamos no se rehace cuando tu empresa crece.",
    /** One giant number + one line per scroll beat. Only honest numbers, each with a mono source line. */
    beats: [
      {
        value: "1",
        unit: "sistema",
        line: "Lo que hoy vive en cuadernos, Excel y chats sueltos, conectado en un solo lugar.",
        source: "SDX-01 → SDX-06 · un mismo núcleo",
      },
      {
        value: "6",
        unit: "módulos",
        line: "Empiezas por el que más te duele. Los demás se conectan después, sin rehacer nada.",
        source: "Ventas · CRM · Inventario · Finanzas · Automatizaciones · Reportes",
      },
      {
        value: "4+",
        unit: "años",
        line: "Construyendo software, sistemas y automatizaciones. Quien te presenta la demo es quien la programa.",
        source: "Experiencia de Santiago, fundador",
      },
    ],
    pickerLegend: "Abre un módulo",
    pickerHint: "Toca un código para ver qué hace cada placa.",
    drawingLabel:
      "Dibujo técnico del núcleo SYDANEX en vista explosionada: seis placas apiladas, cada una con su código de módulo.",
    stackedLabel: "Dibujo técnico del núcleo SYDANEX ensamblado: seis placas apiladas en una sola pieza.",
    plates: {
      ventas: { name: "Ventas", line: "WhatsApp y leads: cada conversación entra con responsable y nadie se queda sin respuesta." },
      crm: { name: "CRM", line: "Clientes, cotizaciones y ventas en un mismo lugar, con el historial completo." },
      inventario: { name: "Inventario", line: "Existencias por bodega, descontadas con cada venta. Sin contar a mano." },
      finanzas: { name: "Finanzas", line: "Ingresos, gastos y cartera al día, sin armar el Excel de fin de mes." },
      automatizaciones: { name: "Automatizaciones", line: "Seguimientos, cobros y tareas que pasan solos, a tiempo y con registro." },
      reportes: { name: "Reportes", line: "Toda la operación en números, listos cuando los necesitas." },
    } satisfies Record<PlateId, { name: string; line: string }>,
  },

  clients: {
    /** Shown only once clients.ts has real logos with written permission. */
    title: "Empresas que ya trabajan con su sistema",
  },

  pains: {
    title: "¿Te suena?",
    intro: "Así se ve una empresa que funciona con cuaderno, Excel y WhatsApp. Cada problema tiene una placa que lo resuelve.",
    /** `plate`: the module that fixes it; its plate slips out of register while the row is in view. */
    items: [
      { plate: "inventario", title: "El inventario no cuadra.", detail: "Lo cuentas a mano a fin de mes y siempre falta algo." },
      { plate: "ventas", title: "Los clientes se pierden en el WhatsApp de alguien.", detail: "Nadie sabe quién respondió ni qué se cotizó." },
      { plate: "finanzas", title: "Sabes cuánto vendiste, pero no cuánto ganaste.", detail: "Los números viven en tres archivos de Excel distintos." },
      { plate: "automatizaciones", title: "Todo depende de que alguien se acuerde.", detail: "Cobros, seguimientos y pedidos, a pura memoria." },
      { plate: "reportes", title: "Cada semana armas el mismo reporte.", detail: "Copiar, pegar, revisar y volver a enviar." },
    ] satisfies { plate: PlateId; title: string; detail: string }[],
    fixedBy: "Lo resuelve",
    closing: ["No necesitas otro Excel.", "Necesitas un sistema hecho para cómo trabajas."],
  },

  system: {
    title: "Empieza por lo que más te duele.",
    intro:
      "Elige tu problema y mira qué placa del núcleo lo resuelve y qué incluiría tu demo. Lo demás se conecta después.",
    legend: "¿Dónde te duele?",
    demoTitle: "Tu demo incluiría",
    modulesTitle: "Módulos",
    plateTitle: "Placa",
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
    /** Demo header: the pain picked above carries over (03 T7). */
    contextAll: "Recorrido general",
    contextPain: "Tu caso: {pain}",
    after: "¿Quieres verlo con tus datos y tus procesos?",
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

  projects: {
    title: "Proyectos en los que ha participado nuestro equipo.",
    intro:
      "Sistemas internacionales con automatizaciones de punta a punta. Es experiencia del equipo: el detalle de cada proyecto depende de lo que cada cliente autorice publicar.",
    columns: { code: "Ref.", name: "Proyecto", sector: "Sector", country: "País", scope: "Alcance" },
    previewNote: "Logo pendiente de autorización",
    pending: "Por confirmar",
    visit: "Ver proyecto",
    source: "Experiencia del equipo, no clientes de SYDANEX Tech Group",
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
        name: "Daniel Borrero",
        role: "Producción audiovisual, contenido y campañas",
        bio: "Creador audiovisual con 4 años en comunicación visual y producción de contenido. Ha hecho videos comerciales, contenido para redes, campañas publicitarias y estrategias visuales para empresas, marcas y emprendimientos. En SYDANEX se encarga de que tu negocio se vea bien y de que los clientes te encuentren.",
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

  comparison: {
    title: "Antes, y con SYDANEX.",
    intro: "Lo mismo que haces hoy, puesto en un sistema. Sin promesas de porcentajes: así cambia el día a día.",
    columns: { aspect: "Tu operación", before: "Antes", after: "Con SYDANEX" },
    beforeNote: "Cuaderno, Excel y WhatsApp suelto",
    afterNote: "Un sistema hecho a tu medida",
    rows: [
      { aspect: "Clientes y pedidos", before: "En el WhatsApp de quien atendió.", after: "En un CRM, con responsable y etapa." },
      { aspect: "Inventario", before: "Se cuenta a mano a fin de mes.", after: "Se descuenta con cada venta, por bodega." },
      { aspect: "Números del mes", before: "Tres archivos de Excel que no cuadran.", after: "Un reporte listo, sin copiar y pegar." },
      { aspect: "Cobros y seguimientos", before: "Dependen de que alguien se acuerde.", after: "Recordatorios automáticos, con registro." },
      { aspect: "Si alguien falta", before: "Nadie sabe en qué quedó cada cliente.", after: "El historial queda en el sistema." },
      { aspect: "Cuando creces", before: "Otro Excel y otro grupo de WhatsApp.", after: "Un módulo nuevo que se conecta a lo que ya tienes." },
    ],
    source: "Comparación cualitativa. No son métricas medidas.",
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
    intro: "Dos pasos y menos de un minuto. El diagnóstico no tiene costo.",
    /** Two-step form (03 §3 C5): one tap, then four fields. */
    step1: "Paso 1 de 2",
    step2: "Paso 2 de 2",
    painLegend: "¿Qué te está frenando?",
    next: "Continuar",
    back: "Cambiar",
    chosen: "Elegiste:",
    messageAll: "Hola, vi la página de SYDANEX y quiero contarles un problema de mi empresa.",
    messagePain: "Hola, vi la página de SYDANEX. En mi empresa {pain} y quiero ver una demo.",
    whatsappCta: "Prefiero escribir por WhatsApp",
    fields: {
      name: "Nombre",
      contact: "WhatsApp o correo",
      contactHint: "Te escribimos por donde prefieras. Número con indicativo si no es de Colombia.",
      business: "Tipo de negocio",
      businessHint: "Por ejemplo: ferretería, distribuidora, clínica veterinaria.",
      team: "¿Cuántas personas trabajan contigo?",
      teamOptions: ["1 a 5", "6 a 15", "16 a 50", "Más de 50"],
    },
    consent:
      "Autorizo a SYDANEX Tech Group a usar mis datos solo para responder esta solicitud, según la Ley 1581 de 2012 y la",
    consentLink: "política de tratamiento de datos",
    sending: "Enviando…",
    outcome: "Te respondemos en {responseTime}.",
    errors: {
      name: "Escribe tu nombre.",
      contact: "Escribe un WhatsApp (solo números) o un correo válido.",
      business: "Cuéntanos a qué se dedica tu negocio.",
      team: "Elige el tamaño de tu equipo.",
      consent: "Necesitamos tu autorización para responderte.",
      network: "No pudimos enviar tu solicitud. Escríbenos por WhatsApp y te atendemos enseguida.",
    },
    successMailto: "Listo. Abrimos tu correo con el mensaje escrito; solo falta que le des enviar.",
    successEndpoint: "Recibimos tus datos. Te escribimos en {responseTime}.",
    mailSubject: "Solicitud de demo desde la web",
  },

  footer: {
    wordmark: "SYDANEX",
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
