import { Phone } from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { SearchBox } from "@/components/store/search-box";
import { CartButton, CartSheet } from "@/components/store/cart-sheet";
import { MobileMenu } from "@/components/store/mobile-menu";
import { CategoriesMenu } from "@/components/store/categories-menu";
import { AccountButton } from "@/components/store/account-button";
import { LanguageSwitch } from "@/components/store/language-switch";
import { Link } from "@/i18n/client";
import { localName } from "@/i18n/config";
import { fmt } from "@/i18n/fmt";
import { getDictionary, getLocale } from "@/i18n/server";
import { formatPrice } from "@/lib/money";
import { getNavCategories } from "@/server/queries/catalog";
import { getSettings } from "@/server/queries/settings";

export async function Header() {
  const [categories, settings, locale] = await Promise.all([getNavCategories(), getSettings(), getLocale()]);
  const t = await getDictionary(locale);
  // The announcement is written in French in Settings; Arabic shows the equivalent store promise.
  const announcement =
    locale === "fr"
      ? settings.announcement
      : `${fmt(t.home.heroNoteFree, { amount: formatPrice(settings.freeShippingThreshold, locale) })} — ${t.trust.codTitle}`;
  const menu = categories.map((c) => ({ id: c.id, slug: c.slug, icon: c.icon, label: localName(locale, c), children: c.children.map((s) => ({ id: s.id, slug: s.slug, label: localName(locale, s) })) }));

  return (
    <>
      <div className="bg-foreground text-background">
        <div className="container-page flex h-9 items-center justify-between gap-4 text-xs">
          <p className="truncate font-medium">{announcement}</p>
          <div className="flex shrink-0 items-center gap-5">
            <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="hidden items-center gap-1.5 opacity-90 hover:opacity-100 sm:flex" dir="ltr">
              <Phone className="size-3.5" aria-hidden /> {settings.phone}
            </a>
            <LanguageSwitch className="opacity-90 hover:opacity-100" />
          </div>
        </div>
      </div>
      <header className="sticky top-0 z-40 border-b border-border/70 bg-card/95 backdrop-blur-xl supports-[backdrop-filter]:bg-card/80">
        <div className="container-page flex h-16 items-center gap-3 lg:h-[72px] lg:gap-8">
          <MobileMenu categories={menu} phone={settings.phone} />
          <Logo className="shrink-0" />
          <CategoriesMenu categories={menu} />
          <SearchBox className="hidden max-w-2xl flex-1 md:block" />
          <div className="ms-auto flex items-center gap-1">
            <Link href="/promotions" className="hidden h-10 items-center rounded-full px-3 text-sm font-semibold text-destructive transition-colors hover:bg-destructive/10 xl:flex">
              {t.header.promotions}
            </Link>
            <AccountButton />
            <CartButton />
          </div>
        </div>
        <div className="container-page pb-3 md:hidden">
          <SearchBox />
        </div>
      </header>
      <CartSheet freeShippingThreshold={settings.freeShippingThreshold} whatsapp={settings.whatsapp} />
    </>
  );
}
