/**
 * Single source for the site's public contact details.
 *
 * WhatsApp numbers are the ones already published across the site.
 * Email, office address, opening hours and social links are intentionally
 * `null` / empty until the owner provides them — the contact sections
 * render only non-null values, so nothing is ever invented here.
 * Fill these in (one place) and the homepage contact section + footer
 * pick them up automatically.
 */
export const SITE_CONTACT = {
  whatsappBangladesh: "8801714640238",
  whatsappBangladeshDisplay: "+880 1714 640238",
  whatsappBangladeshLabel: "Bangladesh office (WhatsApp)",
  whatsappPakistan: "37062616992",
  whatsappPakistanDisplay: "+370 626 16992",
  whatsappPakistanLabel: "Pakistan admissions (WhatsApp)",
  email: null as string | null,
  address: null as string | null,
  openingHours: null as string | null,
  socials: [] as { label: string; href: string }[],
};
