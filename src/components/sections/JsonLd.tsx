import { copy, site } from "@/content";

/** Organization / ProfessionalService structured data. Contact points appear only once confirmed. */
export function JsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": `${site.url}/#organization`,
    name: site.name,
    alternateName: site.shortName,
    url: `${site.url}/`,
    logo: `${site.url}/icon.svg`,
    image: `${site.url}/opengraph-image.png`,
    description: copy.meta.description,
    areaServed: [{ "@type": "Country", name: "Colombia" }],
    address: {
      "@type": "PostalAddress",
      addressLocality: site.location.city,
      addressRegion: site.location.region,
      addressCountry: site.location.countryCode,
    },
    founder: copy.founders.people.map((p) => ({ "@type": "Person", name: p.name, jobTitle: p.role })),
    knowsAbout: ["CRM", "Inventario", "ERP", "Automatización de procesos", "WhatsApp Business"],
    ...(site.contact.confirmed
      ? {
          email: site.contact.email,
          telephone: `+${site.contact.whatsapp}`,
          contactPoint: {
            "@type": "ContactPoint",
            contactType: "sales",
            telephone: `+${site.contact.whatsapp}`,
            email: site.contact.email,
            availableLanguage: ["es"],
          },
        }
      : {}),
  };
  return (
    <script
      type="application/ld+json"
      // JSON-LD must be a raw script; the content is our own static data, escaped for "<".
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
