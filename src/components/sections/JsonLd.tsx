import { copy, fmt, site } from "@/content";

/**
 * Structured data: the organization (ProfessionalService; contact points only once confirmed) and
 * the FAQ section, which also carries the data, security and stack answers. Same copy as the page.
 */
export function JsonLd() {
  const org = {
    "@type": "ProfessionalService",
    "@id": `${site.url}/#organization`,
    name: site.name,
    alternateName: site.shortName,
    url: `${site.url}/`,
    logo: `${site.url}/icon-512.png`,
    image: `${site.url}/og.png`,
    description: copy.meta.description,
    areaServed: [{ "@type": "Country", name: "Colombia" }],
    address: {
      "@type": "PostalAddress",
      addressLocality: site.location.city,
      addressRegion: site.location.region,
      addressCountry: site.location.countryCode,
    },
    founder: copy.founders.people.map((p) => ({ "@type": "Person", name: p.name, jobTitle: `${p.role}, ${p.department}` })),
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
  const vars = { demoTime: site.timings.demo, phaseTime: site.timings.implementacion };
  const faq = {
    "@type": "FAQPage",
    "@id": `${site.url}/#preguntas`,
    mainEntity: copy.faq.items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: fmt(item.a, vars) },
    })),
  };
  const data = { "@context": "https://schema.org", "@graph": [org, faq] };
  return (
    <script
      type="application/ld+json"
      // JSON-LD must be a raw script; the content is our own static data, escaped for "<".
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
