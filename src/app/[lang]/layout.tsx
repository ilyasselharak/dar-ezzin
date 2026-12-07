import type { Metadata, Viewport } from "next";
import { Readex_Pro } from "next/font/google";
import { Providers } from "@/components/providers";
import { I18nProvider } from "@/i18n/client";
import { dirOf, LANG_TAG, LOCALES } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/server";
import { keywordList, siteBase, STORE_NAME_AR } from "@/lib/seo";
import { getSeoSettings } from "@/server/queries/seo";
import "../globals.css";

// One variable family for both scripts (Arabic and Latin drawn together): see design-system/dar-ezzin/MASTER.md.
const readex = Readex_Pro({ variable: "--font-readex", subsets: ["latin", "arabic"], display: "swap", axes: ["HEXP"] });

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

// Site-wide defaults, editable in Admin → SEO → Paramètres globaux. Pages override them.
export async function generateMetadata(): Promise<Metadata> {
  const [seo, locale] = await Promise.all([getSeoSettings(), getLocale()]);
  const keywords = keywordList(seo.defaultKeywords);
  return {
    metadataBase: new URL(siteBase(seo)),
    title: { default: seo.defaultTitle, template: `%s | ${locale === "ar" ? STORE_NAME_AR : seo.siteName}` },
    description: seo.defaultDescription,
    ...(keywords.length ? { keywords } : {}),
    applicationName: seo.siteName,
    formatDetection: { telephone: false },
    openGraph: { siteName: seo.siteName, locale: "fr_MA", type: "website" },
    robots: { index: seo.robotsIndex, follow: seo.robotsFollow },
    verification: {
      ...(seo.googleVerification ? { google: seo.googleVerification } : {}),
      ...(seo.bingVerification ? { other: { "msvalidate.01": seo.bingVerification } } : {}),
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#1f4a5c",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const locale = await getLocale();
  const t = await getDictionary(locale);
  return (
    <html lang={LANG_TAG[locale]} dir={dirOf(locale)} className={`${readex.variable} h-full antialiased`}>
      <body className="min-h-full bg-background text-foreground flex flex-col">
        <I18nProvider locale={locale} t={t}>
          <Providers>{children}</Providers>
        </I18nProvider>
      </body>
    </html>
  );
}
