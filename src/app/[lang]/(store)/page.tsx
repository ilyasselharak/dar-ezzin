import { BadgePercent, MapPin, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CategoryIcon } from "@/components/shared/category-icon";
import { StoreImage } from "@/components/shared/store-image";
import { ProductRail } from "@/components/store/product-card";
import { Price } from "@/components/store/price";
import { WhatsAppIcon } from "@/components/store/whatsapp-button";
import { Link } from "@/i18n/client";
import { localName } from "@/i18n/config";
import { fmt, plural } from "@/i18n/fmt";
import { getDictionary, getLocale } from "@/i18n/server";
import { getActiveBrands, getHomeCollections, getNavCategories } from "@/server/queries/catalog";
import { getSettings } from "@/server/queries/settings";
import { getSeoSettings } from "@/server/queries/seo";
import { discountPercent, formatPrice } from "@/lib/money";
import { keywordList } from "@/lib/seo";
import { localizedMetadata } from "@/lib/seo-server";
import { imageUrl } from "@/lib/images";

export const revalidate = 600;

export async function generateMetadata() {
  const [seo, locale] = await Promise.all([getSeoSettings(), getLocale()]);
  const t = await getDictionary(locale);
  const ogKey = seo.homeOgImageKey || seo.ogImageKey;
  // The French homepage SEO is edited in Admin → SEO; Arabic uses the dictionary.
  return localizedMetadata({
    title: locale === "ar" ? `${t.brand.name} — ${t.home.heroBadge}` : seo.homeTitle || seo.defaultTitle,
    absoluteTitle: true,
    description: locale === "ar" ? t.home.seoText1 : seo.homeDescription || seo.defaultDescription,
    path: "/",
    keywords: locale === "ar" ? undefined : keywordList(seo.homeKeywords, seo.defaultKeywords),
    image: ogKey ? imageUrl(ogKey, 1200) : undefined,
    ogTitle: locale === "ar" ? null : seo.homeOgTitle || seo.ogTitle,
    ogDescription: locale === "ar" ? null : seo.homeOgDescription || seo.ogDescription,
    seo,
  });
}

function Section({ title, href, linkLabel, children }: { title: string; href?: string; linkLabel?: string; children: React.ReactNode }) {
  return (
    <section className="py-8 sm:py-10">
      <div className="container-page">
        <div className="mb-6 flex items-baseline justify-between gap-4">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-[28px]">{title}</h2>
          {href && linkLabel ? (
            <Link href={href} className="shrink-0 text-sm font-semibold text-primary underline-offset-4 hover:underline">{linkLabel}</Link>
          ) : null}
        </div>
        {children}
      </div>
    </section>
  );
}

export default async function HomePage() {
  const [collections, categories, brands, settings, seo, locale] = await Promise.all([getHomeCollections(), getNavCategories(), getActiveBrands(), getSettings(), getSeoSettings(), getLocale()]);
  const t = await getDictionary(locale);
  const pool = [...collections.featured, ...collections.deals, ...collections.newest, ...collections.bestSellers];
  // Best real discount in stock (with a photo when possible) for the bento deal tile.
  const topDeal = collections.deals.find((p) => p.images.length) ?? collections.deals[0] ?? pool.find((p) => p.images.length && p.stock > 0);
  const dealOff = topDeal ? discountPercent(topDeal.price, topDeal.compareAtPrice) : null;
  const free = settings.freeShippingThreshold > 0 ? fmt(t.home.heroNoteFree, { amount: formatPrice(settings.freeShippingThreshold, locale) }) : null;
  const seoParagraphs = locale === "fr" && seo.homeSeoText ? seo.homeSeoText.split(/\n{2,}/) : [t.home.seoText1, t.home.seoText2];
  const cities = locale === "ar" ? ["الدار البيضاء", "الرباط", "مراكش", "طنجة", "فاس", "أكادير"] : ["Casablanca", "Rabat", "Marrakech", "Tanger", "Fès", "Agadir"];

  return (
    <>
      {/* Bento hero (design-system MASTER § Layout): hero 2×2, best deal 1×2, delivery + advice. */}
      <section className="container-page pt-4 sm:pt-6">
        <div className="grid gap-3 sm:gap-4 lg:auto-rows-[minmax(13rem,auto)] lg:grid-cols-4">
          <div className="relative overflow-hidden rounded-3xl bg-primary text-primary-foreground lg:col-span-2 lg:row-span-2">
            <div className="absolute inset-0 bg-zellige opacity-40" aria-hidden />
            <div className="relative flex h-full flex-col justify-between gap-8 p-7 sm:p-10">
              <div className="max-w-md space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-500 motion-reduce:animate-none">
                <p className="inline-flex items-center gap-2 text-sm font-medium text-brass"><MapPin className="size-4" aria-hidden /> {t.home.heroBadge}</p>
                <h1 className="text-[2.25rem] font-semibold leading-[1.08] tracking-tight sm:text-5xl">
                  {locale === "fr" && seo.homeH1 ? seo.homeH1 : `${t.home.heroTitleA} ${t.home.heroTitleB}`}
                </h1>
                <p className="leading-7 opacity-85">{t.home.heroText}</p>
              </div>
              <div className="space-y-4">
                <div className="flex flex-wrap gap-3">
                  <Button asChild size="lg" className="h-12 rounded-full bg-brass px-6 text-base text-brass-foreground hover:bg-brass/90">
                    <Link href="/recherche">{t.home.heroCta}</Link>
                  </Button>
                  <Button asChild size="lg" variant="outline" className="h-12 rounded-full border-primary-foreground/30 bg-transparent px-6 text-base text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground">
                    <Link href="/promotions"><BadgePercent /> {t.home.heroPromo}</Link>
                  </Button>
                </div>
                <p className="text-sm opacity-75">{[free, t.home.heroNoteCod].filter(Boolean).join(" — ")}</p>
              </div>
            </div>
          </div>

          {topDeal ? (
            <Link href={`/produit/${topDeal.slug}`} className="group relative flex flex-col overflow-hidden rounded-3xl bg-card ring-1 ring-border/60 transition-shadow hover:shadow-tile lg:row-span-2">
              <span className="flex items-center justify-between gap-2 p-5 pb-0">
                <span className="text-sm font-semibold">{t.home.dealsTitle}</span>
                {dealOff ? <span dir="ltr" className="rounded-full bg-destructive px-2.5 py-1 text-xs font-semibold text-white">-{dealOff}%</span> : null}
              </span>
              <span className="relative mx-5 mt-4 block aspect-square flex-1 overflow-hidden rounded-2xl bg-stage max-lg:max-h-64">
                <StoreImage imageKey={topDeal.images[0]?.key} alt={topDeal.images[0]?.alt ?? localName(locale, topDeal)} fill priority sizes="(min-width: 1024px) 300px, 90vw" className="object-contain p-6 transition-transform duration-500 group-hover:scale-[1.03]" />
              </span>
              <span className="block space-y-1 p-5">
                <span className="line-clamp-2 text-sm font-medium">{localName(locale, topDeal)}</span>
                <Price price={topDeal.price} compareAtPrice={topDeal.compareAtPrice} size="md" />
              </span>
            </Link>
          ) : null}

          <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:row-span-2 lg:grid-cols-1">
            <div className="flex flex-col justify-between gap-4 rounded-3xl bg-accent p-6 text-accent-foreground">
              <Truck className="size-7" strokeWidth={1.75} aria-hidden />
              <div className="space-y-1">
                <p className="text-lg font-semibold leading-snug">{t.trust.deliveryTitle}</p>
                <p className="text-sm opacity-85">{[free, t.trust.codTitle].filter(Boolean).join(" — ")}</p>
              </div>
            </div>
            <a href={`https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(t.home.whatsappGreeting)}`} target="_blank" rel="noopener noreferrer" className="group flex flex-col justify-between gap-4 rounded-3xl bg-card p-6 ring-1 ring-border/60 transition-shadow hover:shadow-tile">
              <span className="flex size-11 items-center justify-center rounded-full bg-[#25D366]/15 text-[#0f7a5a]"><WhatsAppIcon className="size-5" /></span>
              <span className="space-y-1">
                <span className="block text-lg font-semibold leading-snug">{t.home.whatsappTitle}</span>
                <span className="block text-sm text-muted-foreground">{t.home.whatsappText}</span>
                <span className="block pt-1 text-sm font-semibold text-[#0f7a5a]">{t.home.whatsappCta}</span>
              </span>
            </a>
          </div>
        </div>
      </section>

      {categories.length ? (
        <Section title={t.home.categoriesTitle}>
          <ul className="-mx-4 grid auto-cols-[8.5rem] grid-flow-col gap-3 overflow-x-auto px-4 pb-2 scrollbar-none sm:-mx-6 sm:px-6 lg:mx-0 lg:auto-cols-fr lg:px-0">
            {categories.map((c) => (
              <li key={c.id}>
                <Link href={`/categorie/${c.slug}`} className="group flex h-full flex-col items-center gap-3 text-center">
                  <span className="arch relative flex aspect-[4/5] w-full items-end justify-center overflow-hidden bg-card text-primary ring-1 ring-border/60 transition-[box-shadow,background-color] duration-200 group-hover:bg-accent/50 group-hover:shadow-tile">
                    {c.imageKey ? (
                      <StoreImage imageKey={c.imageKey} alt={c.imageAlt || localName(locale, c)} fill sizes="160px" className="object-contain p-4 pt-8" />
                    ) : (
                      <CategoryIcon name={c.icon} className="mb-[30%] size-10" />
                    )}
                  </span>
                  <span className="space-y-0.5">
                    <span className="block text-sm font-semibold leading-tight">{localName(locale, c)}</span>
                    <span className="block text-xs text-muted-foreground">{plural(locale, c._count.products, t.home.categoryCount)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {collections.deals.length ? (
        <Section title={t.home.dealsTitle} href="/promotions" linkLabel={t.common.seeAll}>
          <ProductRail products={collections.deals} />
        </Section>
      ) : null}
      {collections.featured.length ? (
        <Section title={t.home.featuredTitle} href="/recherche" linkLabel={t.common.seeAll}>
          <ProductRail products={collections.featured} />
        </Section>
      ) : null}
      {collections.bestSellers.length ? (
        <Section title={t.home.bestTitle} href="/recherche?tri=meilleures-ventes" linkLabel={t.common.seeAll}>
          <ProductRail products={collections.bestSellers} />
        </Section>
      ) : null}
      {collections.newest.length ? (
        <Section title={t.home.newTitle} href="/recherche?tri=nouveautes" linkLabel={t.common.seeAll}>
          <ProductRail products={collections.newest} />
        </Section>
      ) : null}

      <section className="container-page py-10 sm:py-12">
        <div className="grid gap-8 rounded-3xl bg-primary p-7 text-primary-foreground sm:p-10 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <div>
            <h2 className="text-2xl font-semibold sm:text-3xl">{t.home.deliveryTitle}</h2>
            <p className="mt-3 max-w-xl leading-7 opacity-85">{t.home.deliveryText}</p>
            <Link href="/livraison-retours" className="mt-6 inline-block text-sm font-semibold text-brass underline-offset-4 hover:underline">{t.home.deliveryLink}</Link>
          </div>
          <div>
            <p className="text-sm opacity-80">{t.home.deliveryCities}</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {cities.map((c) => <li key={c} className="rounded-full bg-primary-foreground/10 px-3 py-1.5 text-sm">{c}</li>)}
            </ul>
            <p className="mt-2 text-sm opacity-80">{t.home.deliveryMore}</p>
          </div>
        </div>
      </section>

      {brands.length ? (
        <Section title={t.home.brandsTitle}>
          <ul className="flex flex-wrap gap-3">
            {brands.map((b) => (
              <li key={b.id}>
                <Link href={`/marque/${b.slug}`} className="flex h-14 min-w-28 items-center justify-center rounded-xl border bg-card px-5 transition-colors hover:border-primary/40">
                  {b.logoKey ? (
                    <span className="relative h-7 w-20"><StoreImage imageKey={b.logoKey} alt={b.name} fill sizes="80px" className="object-contain" /></span>
                  ) : (
                    <span className="font-heading text-[15px] font-bold text-foreground/75">{b.name}</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <section className="container-page pb-4 pt-6">
        <div className="max-w-3xl">
          <h2 className="mb-3 text-xl font-bold">{locale === "fr" && seo.homeSeoHeading ? seo.homeSeoHeading : t.home.seoTitle}</h2>
          <div className="prose-store text-muted-foreground">
            {seoParagraphs.map((para, i) => <p key={i} className="whitespace-pre-line">{para}</p>)}
          </div>
        </div>
      </section>
    </>
  );
}
