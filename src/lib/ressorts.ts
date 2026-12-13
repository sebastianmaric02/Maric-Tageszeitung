import type { Ressort, RessortSlug } from "./types";

export const RESSORTS: Ressort[] = [
  {
    slug: "schweiz",
    name: "Schweiz",
    title: "Schweiz",
    description: "Nachrichten und Entwicklungen aus allen Landesteilen.",
  },
  {
    slug: "basel",
    name: "Basel",
    title: "Basel und Nordwestschweiz",
    description: "Stadt, Region und Dreiländereck im Blick.",
  },
  {
    slug: "international",
    name: "International",
    title: "International",
    description: "Weltgeschehen, eingeordnet aus Schweizer Perspektive.",
  },
  {
    slug: "politik",
    name: "Politik",
    title: "Politik",
    description: "Bundeshaus, Kantone, Abstimmungen und Parteien.",
  },
  {
    slug: "wirtschaft",
    name: "Wirtschaft",
    title: "Wirtschaft",
    description: "Unternehmen, Arbeitsmarkt und Konjunktur.",
  },
  {
    slug: "finanzen",
    name: "Finanzen",
    title: "Finanzen",
    description: "Märkte, Geldpolitik und persönliche Finanzen.",
  },
  {
    slug: "technologie",
    name: "Technologie",
    title: "Technologie",
    description: "Digitalisierung, Software, Infrastruktur und Innovation.",
  },
  {
    slug: "wissen",
    name: "Wissen",
    title: "Wissen",
    description: "Forschung, Medizin, Umwelt und Bildung.",
  },
  {
    slug: "gesellschaft",
    name: "Gesellschaft",
    title: "Gesellschaft",
    description: "Leben, Kultur und Zusammenleben.",
  },
  {
    slug: "hintergrund",
    name: "Hintergrund",
    title: "Hintergrund und Analysen",
    description: "Einordnungen, Analysen und lange Lesestücke.",
  },
];

export const RESSORT_SLUGS = RESSORTS.map((r) => r.slug);

export function getRessort(slug: string): Ressort | undefined {
  return RESSORTS.find((r) => r.slug === slug);
}

export function isRessortSlug(slug: string): slug is RessortSlug {
  return RESSORT_SLUGS.includes(slug as RessortSlug);
}
