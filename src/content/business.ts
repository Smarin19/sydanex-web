import type { SimArtifact } from "./es";
import type { SimEventId, SimNode } from "./simulator";
import type { BusinessId, ModuleId, ScenarioId } from "./types";

/**
 * Personalization: the visitor's answer to "¿Qué tipo de negocio tienes?" picks one illustrative
 * scenario. Spanish copy lives here (one place per business); every figure is invented for the
 * example and the UI keeps the "Ejemplo ilustrativo" label. Unanswered = the distribuidora example.
 */

export type SimEventCopy = {
  time: string;
  label: string;
  before: readonly SimArtifact[];
  after: Partial<Record<SimNode, string>>;
};

export type BusinessCopy = {
  /** Chip label. */
  label: string;
  /** "tu restaurante": used in headings and microcopy ("Así se vería en tu restaurante"). */
  noun: string;
  /** "un restaurante": used in the simulator intro ("El mismo martes en un restaurante"). */
  article: string;
  scenario: ScenarioId;
};

export type ScenarioCopy = {
  /** Small line under the "Ejemplo ilustrativo" badge. */
  business: string;
  painsIntro: string;
  test: { title: string; reactions: Partial<Record<ModuleId, string>> };
  /** Module panel examples that read better for this business (the rest keep the generic copy). */
  examples: Partial<Record<ModuleId, string>>;
  /** Omitted = the distribuidora day in es.ts (demo.events). */
  events?: Record<SimEventId, SimEventCopy>;
};

export const businessOrder: readonly BusinessId[] = [
  "tienda",
  "distribuidora",
  "restaurante",
  "servicios",
  "fabrica",
  "otro",
];

export const businessCopy = {
  question: "¿Qué tipo de negocio tienes?",
  hint: "Opcional. Adaptamos los ejemplos de la página a tu negocio.",
  chosen: "Ejemplos para {noun}",
  change: "Cambiar",
  groupLabel: "Tipo de negocio",
  demoTitle: "Así se vería un día en {noun}.",
  demoIntro:
    "El mismo martes en {article}, contado dos veces: como se trabaja hoy y como se trabaja con un sistema conectado. Toca cada momento del día o reprodúcelo completo.",
  contactIntro: "Agenda un diagnóstico sin costo para {noun}. Son dos pasos y toma menos de un minuto.",
  items: {
    tienda: { label: "Tienda", noun: "tu tienda", article: "una tienda", scenario: "tienda" },
    distribuidora: { label: "Distribuidora", noun: "tu distribuidora", article: "una distribuidora", scenario: "distribuidora" },
    restaurante: { label: "Restaurante", noun: "tu restaurante", article: "un restaurante", scenario: "restaurante" },
    servicios: {
      label: "Servicios",
      noun: "tu consultorio o agencia",
      article: "un consultorio",
      scenario: "servicios",
    },
    fabrica: { label: "Fábrica o taller", noun: "tu fábrica o taller", article: "un taller", scenario: "fabrica" },
    otro: { label: "Otro", noun: "tu negocio", article: "un negocio como el tuyo", scenario: "distribuidora" },
  } satisfies Record<BusinessId, BusinessCopy>,
} as const;

const closing = "2 horas cuadrando caja. Mañana se revisa.";
const restock = "Reposición registrada con proveedor y fecha";
const squared = "Caja cuadrada, sin diferencias";

export const scenarios: Record<ScenarioId, ScenarioCopy> = {
  distribuidora: {
    business: "Distribuidora ficticia, cifras de ejemplo",
    painsIntro: "Así se ve una distribuidora que funciona con cuaderno, Excel y WhatsApp.",
    test: { title: "Pedido de prueba: 12 bultos de arroz por WhatsApp", reactions: {} },
    examples: {},
  },

  tienda: {
    business: "Tienda ficticia, cifras de ejemplo",
    painsIntro: "Así se ve una tienda que funciona con cuaderno, Excel y WhatsApp.",
    test: {
      title: "Pedido de prueba: una chaqueta talla M por WhatsApp",
      reactions: {
        crm: "clienta creada con su historial.",
        inventario: "chaqueta talla M descontada del stock.",
        automatizaciones: "aviso de recogida programado.",
      },
    },
    examples: {
      inventario: "Ves cuántas unidades quedan de cada talla y color, sin ir a contar a la bodega.",
      crm: "Abres una clienta y ves qué compró, qué talla usa y quién la atendió.",
    },
    events: {
      pedido: {
        time: "9:12 a. m.",
        label: "Llega un pedido por WhatsApp",
        before: [
          { kind: "chat", text: "Hola, ¿me separas la chaqueta negra talla M? Paso a las 5.", meta: "Sin responder · 47 min" },
          { kind: "note", text: "Separar chaqueta: ¿negra o azul?" },
        ],
        after: {
          whatsapp: "Respondido en 1 minuto, con foto y precio",
          crm: "Clienta creada: Laura Gómez",
          inventario: "Chaqueta talla M apartada",
          finanzas: "Factura #1024 por $189.000",
        },
      },
      stock: {
        time: "10:40 a. m.",
        label: "Una clienta pregunta por una talla",
        before: [
          { kind: "chat", text: "¿Tienen los jeans de la foto en talla 10?", meta: "Sin responder · 1 h 35 min" },
          { kind: "loss", text: "Venta perdida: compró en otra tienda." },
        ],
        after: {
          whatsapp: "Respuesta en 1 minuto: quedan 3 en talla 10",
          crm: "Venta cerrada por $142.000",
          inventario: "Jeans talla 10 apartados para hoy",
        },
      },
      agotado: {
        time: "2:15 p. m.",
        label: "Se acaba una referencia",
        before: [
          { kind: "sheet", rows: [["Jeans talla 10", "6 und."], ["Última actualización", "hace 9 días"]] },
          { kind: "loss", text: "Se vendió una talla que ya no había: pedido cancelado." },
        ],
        after: {
          inventario: "Alerta: jeans talla 10 bajo el mínimo (2)",
          finanzas: "Pedido al proveedor listo para aprobar",
          reportes: restock,
        },
      },
      cierre: {
        time: "6:00 p. m.",
        label: "Cierre de caja",
        before: [
          { kind: "sheet", rows: [["=SUMA(B2:B90)", "#¡REF!"], ["Diferencia en caja", "-$38.000"]] },
          { kind: "note", text: closing },
        ],
        after: { finanzas: squared, reportes: "Ventas del día: $331.000, enviadas a tu WhatsApp" },
      },
    },
  },

  restaurante: {
    business: "Restaurante ficticio, cifras de ejemplo",
    painsIntro: "Así se ve un restaurante que funciona con cuaderno, Excel y WhatsApp.",
    test: {
      title: "Pedido de prueba: 4 almuerzos a domicilio por WhatsApp",
      reactions: {
        inventario: "porciones descontadas de la cocina.",
        automatizaciones: "aviso al domiciliario programado.",
      },
    },
    examples: {
      whatsapp: "Un cliente pide un domicilio a las 9 p. m. y el pedido queda asignado y visible para la cocina.",
      inventario: "Recibes un aviso cuando un ingrediente llega a su mínimo, antes del servicio.",
      reportes: "Ves qué platos se venden más y cuánto deja cada uno, sin copiar y pegar.",
    },
    events: {
      pedido: {
        time: "11:20 a. m.",
        label: "Llega un domicilio por WhatsApp",
        before: [
          { kind: "chat", text: "Hola, ¿me mandan 4 almuerzos ejecutivos a la oficina para la 1?", meta: "Sin responder · 47 min" },
          { kind: "note", text: "Domicilio oficina: ¿4 o 5 almuerzos?" },
        ],
        after: {
          whatsapp: "Respondido en 1 minuto, con menú y total",
          crm: "Cliente creado: Oficina Torres & Cía.",
          inventario: "4 porciones descontadas de la cocina",
          finanzas: "Factura #1024 por $72.000",
        },
      },
      stock: {
        time: "12:10 p. m.",
        label: "Preguntan si hay un plato",
        before: [
          { kind: "chat", text: "¿Hoy tienen sancocho? Necesito 10 para un evento.", meta: "Sin responder · 1 h 35 min" },
          { kind: "loss", text: "Venta perdida: le pidieron a otro restaurante." },
        ],
        after: {
          whatsapp: "Respuesta en 1 minuto: hay 18 porciones",
          crm: "Pedido para evento aceptado por $180.000",
          inventario: "10 porciones apartadas para las 2 p. m.",
        },
      },
      agotado: {
        time: "3:30 p. m.",
        label: "Se acaba un ingrediente",
        before: [
          { kind: "sheet", rows: [["Pechuga de pollo", "12 kg"], ["Última actualización", "hace 9 días"]] },
          { kind: "loss", text: "No había pollo para un plato vendido: pedido cancelado." },
        ],
        after: {
          inventario: "Alerta: pollo bajo el mínimo (3 kg)",
          finanzas: "Orden de compra al proveedor lista",
          reportes: restock,
        },
      },
      cierre: {
        time: "10:00 p. m.",
        label: "Cierre de caja",
        before: [
          { kind: "sheet", rows: [["=SUMA(B2:B90)", "#¡REF!"], ["Diferencia en caja", "-$41.000"]] },
          { kind: "note", text: closing },
        ],
        after: { finanzas: squared, reportes: "Ventas del día: $252.000, enviadas a tu WhatsApp" },
      },
    },
  },

  servicios: {
    business: "Consultorio ficticio, cifras de ejemplo",
    painsIntro: "Así se ve un consultorio o una agencia que funciona con cuaderno, Excel y WhatsApp.",
    test: {
      title: "Solicitud de prueba: una cita por WhatsApp",
      reactions: {
        crm: "paciente creado con su historial.",
        inventario: "insumos de la consulta reservados.",
        finanzas: "cuenta de cobro #1024 generada.",
        automatizaciones: "recordatorio de la cita programado.",
        reportes: "agenda e ingresos del día actualizados.",
      },
    },
    examples: {
      crm: "Abres un paciente o cliente y ves sus citas, servicios y pagos.",
      automatizaciones: "Un día antes, el sistema le recuerda la cita al cliente por WhatsApp.",
    },
    events: {
      pedido: {
        time: "9:12 a. m.",
        label: "Piden una cita por WhatsApp",
        before: [
          { kind: "chat", text: "Buenos días, ¿tienen cita para limpieza dental el jueves?", meta: "Sin responder · 47 min" },
          { kind: "note", text: "Llamar a la señora del jueves: ¿9 o 10?" },
        ],
        after: {
          whatsapp: "Respondido en 1 minuto, con horarios libres",
          crm: "Paciente creada: Marta Ruiz",
          inventario: "Insumos de la consulta reservados",
          finanzas: "Cuenta de cobro #1024 por $150.000",
        },
      },
      stock: {
        time: "10:40 a. m.",
        label: "Preguntan precio y disponibilidad",
        before: [
          { kind: "chat", text: "¿Cuánto vale el blanqueamiento? ¿Me atienden esta semana?", meta: "Sin responder · 1 h 35 min" },
          { kind: "loss", text: "Paciente perdido: agendó en otro consultorio." },
        ],
        after: {
          whatsapp: "Respuesta en 1 minuto: precio y 3 horarios",
          crm: "Tratamiento aceptado por $450.000",
          inventario: "Kit de blanqueamiento apartado",
        },
      },
      agotado: {
        time: "2:15 p. m.",
        label: "Se acaba un insumo",
        before: [
          { kind: "sheet", rows: [["Guantes de nitrilo", "2 cajas"], ["Última actualización", "hace 9 días"]] },
          { kind: "loss", text: "Se canceló una consulta por falta de insumos." },
        ],
        after: {
          inventario: "Alerta: guantes bajo el mínimo (1 caja)",
          finanzas: "Orden de compra lista para aprobar",
          reportes: restock,
        },
      },
      cierre: {
        time: "6:00 p. m.",
        label: "Cierre del día",
        before: [
          { kind: "sheet", rows: [["=SUMA(B2:B90)", "#¡REF!"], ["Diferencia en caja", "-$60.000"]] },
          { kind: "note", text: closing },
        ],
        after: { finanzas: squared, reportes: "Ingresos del día: $600.000, enviados a tu WhatsApp" },
      },
    },
  },

  fabrica: {
    business: "Taller ficticio, cifras de ejemplo",
    painsIntro: "Así se ve una fábrica o un taller que funciona con cuaderno, Excel y WhatsApp.",
    test: {
      title: "Pedido de prueba: 30 sillas por WhatsApp",
      reactions: {
        inventario: "materiales reservados para la orden.",
        finanzas: "anticipo #1024 generado.",
        automatizaciones: "orden de producción enviada al taller.",
      },
    },
    examples: {
      inventario: "Sabes cuánto material queda y cuánto necesita cada orden antes de aceptarla.",
      reportes: "Ves cuánto te cuesta producir cada pedido y cuánto te deja.",
    },
    events: {
      pedido: {
        time: "9:12 a. m.",
        label: "Llega un pedido por WhatsApp",
        before: [
          { kind: "chat", text: "Buenas, ¿me fabrican 30 sillas como las de la foto para el 15?", meta: "Sin responder · 47 min" },
          { kind: "note", text: "Pedido sillas: ¿30 o 35? ¿Qué color?" },
        ],
        after: {
          whatsapp: "Respondido en 1 minuto, con cotización",
          crm: "Cliente creado: Hotel El Lago",
          inventario: "Madera y tela reservadas para la orden",
          finanzas: "Anticipo #1024 por $1.200.000",
        },
      },
      stock: {
        time: "10:40 a. m.",
        label: "Preguntan por un producto terminado",
        before: [
          { kind: "chat", text: "¿Tienen mesas de centro listas? Necesito 4 hoy.", meta: "Sin responder · 1 h 35 min" },
          { kind: "loss", text: "Venta perdida: compró en otra fábrica." },
        ],
        after: {
          whatsapp: "Respuesta en 1 minuto: hay 6 en bodega",
          crm: "Venta cerrada por $880.000",
          inventario: "4 mesas apartadas para despacho",
        },
      },
      agotado: {
        time: "2:15 p. m.",
        label: "Se acaba un material",
        before: [
          { kind: "sheet", rows: [["Tablero MDF 15 mm", "20 láminas"], ["Última actualización", "hace 9 días"]] },
          { kind: "loss", text: "Se paró la producción: no había material." },
        ],
        after: {
          inventario: "Alerta: MDF bajo el mínimo (5 láminas)",
          finanzas: "Orden de compra lista para aprobar",
          reportes: restock,
        },
      },
      cierre: {
        time: "6:00 p. m.",
        label: "Cierre de caja",
        before: [
          { kind: "sheet", rows: [["=SUMA(B2:B90)", "#¡REF!"], ["Diferencia en caja", "-$150.000"]] },
          { kind: "note", text: closing },
        ],
        after: { finanzas: squared, reportes: "Ventas del día: $2.080.000, enviadas a tu WhatsApp" },
      },
    },
  },
};
