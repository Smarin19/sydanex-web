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
    city: "Palmira",
    region: "Valle del Cauca",
    country: "Colombia",
    countryCode: "CO",
  },
  contact: {
    // TODO(founders): real WhatsApp number, digits only, with country code (57 + 10 digits).
    whatsapp: "573000000000",
    // TODO(founders): real inbox, ideally on the company domain.
    email: "hola@sydanex.com",
    /**
     * Flip to true once `whatsapp` and `email` above are real.
     * While false they stay out of the structured data (JSON-LD) that search engines read.
     */
    confirmed: false,
  },
  /**
   * TODO(founders): a reply time the team can ALWAYS keep. Rendered in the copy as
   * "Te respondemos en {responseTime}".
   */
  responseTime: "menos de 24 horas hábiles",
  pricing: {
    /**
     * TODO(founders): "desde" prices per solution. While this list is empty the site says the exact
     * price comes in writing after the free diagnosis, and no amount is shown.
     */
    startingPrices: [] as StartingPrice[],
  },
  /**
   * TODO(founders): form endpoint (Formspree, Basin, a serverless function...). It receives a JSON POST.
   * While null, the form opens the visitor's email app with the message already written (mailto:).
   */
  formEndpoint: null as string | null,
  /** Process timings shown in "Cómo trabajamos". TODO(founders): confirm each one. */
  timings: {
    diagnostico: "45 min, sin costo",
    demo: "1 a 2 semanas",
    implementacion: "2 a 6 semanas por fase",
    crecimiento: "Mes a mes",
  },
  /**
   * Founders. TODO(founders): real photos (put them in /public/team/, 4:5 portrait, e.g. "/team/santiago.jpg")
   * and profile URLs. Empty strings are not rendered; an empty photo shows the monogram placeholder.
   */
  people: {
    santiago: { photo: "", linkedin: "", github: "" },
    daniel: { photo: "", linkedin: "", instagram: "" },
  },
  /** ISO date of the last change to the data policy page. Update it whenever that text changes. */
  privacyUpdated: "2026-12-11",
} as const;

export type Site = typeof site;
