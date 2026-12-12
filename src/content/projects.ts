/**
 * "Proyectos en los que ha participado nuestro equipo" (team experience, labelled as such: 02 §3.4).
 *
 * Rules for this file:
 *   - Only state what the founders confirmed. Leave `sector`, `country`, `role`, `url` and `logo` empty
 *     when unknown: empty fields are not rendered, nothing is filled in automatically.
 *   - `public: false` hides a project everywhere (use it when a client has not approved being named).
 *   - Logos: monochrome SVG in /public/projects/ (e.g. "/projects/pickkon.svg"), drawn in one light
 *     colour (#E8EBF4) on transparent. Only with the client's written permission.
 *
 * TODO(founders): confirm each project's sector, country, the team's role, a link and logo permission.
 */
export type Project = {
  /** Short stable key, used for ids. */
  key: string;
  name: string;
  /** e.g. "Seguros". Empty: not shown. */
  sector?: string;
  /** e.g. "Venezuela". Empty: not shown. */
  country?: string;
  /** One neutral sentence. No metrics unless they are measured and approved. */
  summary: string;
  /** What our team did on it, e.g. "Desarrollo y automatizaciones". Empty: not shown. */
  role?: string;
  tags: string[];
  /** Path inside /public, starting with "/". Empty: the mono code is shown instead. */
  logo?: string;
  url?: string;
  public: boolean;
};

export const projects: Project[] = [
  {
    key: "seguros-venezuela",
    name: "Seguros Venezuela",
    sector: "Seguros",
    country: "Venezuela",
    summary: "Sistema para una aseguradora, con automatizaciones de punta a punta.",
    // TODO(founders): confirm the team's role on this project.
    role: "",
    tags: ["Sistema a la medida", "Automatizaciones"],
    logo: "",
    url: "",
    public: true,
  },
  {
    key: "pickkon",
    name: "Pickkon",
    // TODO(founders): sector, country and role. Do not guess them.
    sector: "",
    country: "",
    summary: "Sistema internacional con automatizaciones de punta a punta.",
    role: "",
    tags: ["Automatizaciones"],
    logo: "",
    url: "",
    public: true,
  },
  {
    key: "spatium",
    name: "Spatium",
    // TODO(founders): sector, country and role. Do not guess them.
    sector: "",
    country: "",
    summary: "Sistema internacional con automatizaciones de punta a punta.",
    role: "",
    tags: ["Automatizaciones"],
    logo: "",
    url: "",
    public: true,
  },
  {
    key: "industrias-iberia",
    name: "Industrias Iberia",
    // TODO(founders): sector, country and role. Do not guess them.
    sector: "",
    country: "",
    summary: "Sistema internacional con automatizaciones de punta a punta.",
    role: "",
    tags: ["Automatizaciones"],
    logo: "",
    url: "",
    public: true,
  },
];

export const visibleProjects = (): Project[] => projects.filter((p) => p.public);
