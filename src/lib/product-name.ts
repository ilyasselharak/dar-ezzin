import type { Locale } from "@/i18n/config";

type Named = { name: string; nameAr?: string | null; seo?: { h1?: string | null } | null };

const clean = (s: string) => s.replace(/\s+/g, " ").trim();

/**
 * Name shown to shoppers and search engines (product H1, JSON-LD name, last breadcrumb, product cards,
 * ItemList, image alt fallback): the SEO H1 from Admin, else the name with clean spacing, never the raw
 * internal name when an H1 exists (DAR-008, DAR-027). Arabic: the Arabic name when written, else the
 * same French display name.
 */
export function productDisplayName(locale: Locale, product: Named) {
  const fr = clean(product.seo?.h1?.trim() || product.name);
  return locale === "ar" && product.nameAr?.trim() ? clean(product.nameAr) : fr;
}

/**
 * A stored image alt that only repeats the raw internal name counts as missing (the importer filled alt
 * with the name), so the caller falls back to the display name. Real custom alts are kept.
 */
export function productImageAlt(alt: string | null | undefined, product: { name: string }) {
  const norm = (s: string) => clean(s).toLowerCase();
  return alt?.trim() && norm(alt) !== norm(product.name) ? alt : null;
}
