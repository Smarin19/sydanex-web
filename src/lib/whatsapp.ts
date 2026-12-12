import { site } from "@/content/site";

/** Click-to-chat link with a prefilled message. https://faq.whatsapp.com/5913398998672934/ */
export function whatsappUrl(text?: string): string {
  const base = `https://wa.me/${site.contact.whatsapp}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}
