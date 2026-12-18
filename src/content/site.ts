/**
 * Contact data, business facts and every value the founders must confirm.
 * Search this file for "TODO(founders)" before publishing.
 */
export type StartingPrice = {
  /** e.g. "CRM con WhatsApp" */
  label: string;
  /** Amount in COP, e.g. 2500000. Rendered as "$2.500.000 COP". */
  fromCop: number;
};

export const site = {
  name: "SYDANEX Tech Group",
  shortName: "SYDANEX",
  /** Absolute URL of the deployed site. CI sets it from GitHub Pages; override with NEXT_PUBLIC_SITE_URL. */
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  locale: "es-CO",
  location: {
    city: "Cali",
    region: "Valle del Cauca",
    country: "Colombia",
    countryCode: "CO",
  },
  contact: {
    // WhatsApp Business number (digits only, with country code). Confirmed by founders 2026-12-12.
    whatsapp: "573156223218",
    // Support inbox (contact section, footer, data policy, JSON-LD). Confirmed by founders 2026-12-18.
    email: "sydanextechgroup@gmail.com",
    /**
     * True once `whatsapp` and `email` above are real (both confirmed). While false they stay out of
     * the structured data (JSON-LD) that search engines read.
     */
    confirmed: true,
  },
  /**
   * Time to confirm the appointment after the visitor sends the booking request (booking
   * confirmation). Founders, 2026-12-18. It never replaces `whatsappReply`, the first reply.
   */
  responseTime: "menos de 2 horas hábiles",
  /**
   * First reply on WhatsApp (hero, booking confirmation, commitments, /agendar/). Confirmed by the
   * founders 2026-12-18 ("Te respondemos por WhatsApp en ...").
   */
  whatsappReply: "menos de 1 minuto",
  pricing: {
    /**
     * TODO(founders): "desde" prices per solution. While this list is empty the site says the exact
     * price comes in writing after the free diagnosis, and no amount is shown.
     */
    startingPrices: [] as StartingPrice[],
  },
  /**
   * TODO(founders): public booking page (Cal.com, Calendly...), e.g. "https://cal.com/sydanex/diagnostico".
   * When set, "Agendar cita" opens it in a new tab with the visitor's data as query params
   * (name, notes, phone, company, time, pain, modules). Cal.com reads name and notes; map the
   * rest to booking questions with the same identifiers.
   * While empty, the flow opens WhatsApp (contact.whatsapp) with a prefilled message instead.
   */
  bookingUrl: "",
  /** Process timings shown in "Cómo trabajamos". TODO(founders): confirm each one. */
  timings: {
    diagnostico: "45 min, sin costo",
    demo: "1 a 2 semanas",
    implementacion: "2 a 6 semanas por fase",
    crecimiento: "Mes a mes",
  },
  /**
   * Founders. Photos live in /public/team/ as 4:5 portraits, 800x1000: a .webp plus a .jpg fallback
   * with the same name ("photo" is the path without extension). Empty strings are not rendered;
   * an empty photo shows the monogram placeholder.
   * TODO(founders): both profile URLs.
   */
  people: {
    santiago: { photo: "/team/santiago-marin", linkedin: "", github: "" },
    daniel: { photo: "/team/daniel-borrero", linkedin: "", instagram: "" },
  },
  /** ISO date of the last change to the data policy page. Update it whenever that text changes. */
  privacyUpdated: "2026-12-11",
} as const;

export type Site = typeof site;
