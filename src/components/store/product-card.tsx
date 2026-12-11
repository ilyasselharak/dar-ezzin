import { StoreImage } from "@/components/shared/store-image";
import { Price } from "@/components/store/price";
import { AddToCartButton } from "@/components/store/add-to-cart-button";
import { Link } from "@/i18n/client";
import { localName } from "@/i18n/config";
import { fmt } from "@/i18n/fmt";
import { getDictionary, getLocale } from "@/i18n/server";
import { discountPercent } from "@/lib/money";
import { productDisplayName, productImageAlt } from "@/lib/product-name";
import { cn } from "@/lib/utils";
import type { ProductCardData } from "@/server/queries/catalog";

/** Products at or under this stock show "Only N left" (real stock, never invented urgency). */
const LOW_STOCK = 3;

export async function ProductCard({ product, priority }: { product: ProductCardData; priority?: boolean }) {
  const locale = await getLocale();
  const t = await getDictionary(locale);
  // Same display name as the product H1, and the same alt rule as the product gallery (DAR-008, DAR-027).
  const name = productDisplayName(locale, product);
  const [first, second] = product.images;
  const off = discountPercent(product.price, product.compareAtPrice);
  const stock =
    product.stock <= 0
      ? { label: t.common.outOfStock, tone: "bg-muted-foreground/50" }
      : product.stock <= LOW_STOCK
        ? { label: fmt(t.product.lowStock, { count: product.stock }), tone: "bg-amber-500" }
        : { label: t.common.inStock, tone: "bg-success" };

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[20px] bg-card ring-1 ring-border/60 transition-[box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:shadow-tile hover:ring-border motion-reduce:hover:translate-y-0">
      <Link href={`/produit/${product.slug}`} prefetch={false} tabIndex={-1} aria-hidden className="relative m-2 mb-0 block aspect-square overflow-hidden rounded-2xl bg-stage">
        <StoreImage
          imageKey={first?.key}
          alt={productImageAlt(first?.alt, product) ?? name}
          fill
          sizes="(min-width: 1280px) 290px, (min-width: 768px) 33vw, 50vw"
          className={cn("object-contain p-5 transition-transform duration-500 group-hover:scale-[1.03]", product.stock <= 0 && "opacity-60")}
          priority={priority}
        />
        {second ? (
          <StoreImage imageKey={second.key} alt="" fill sizes="(min-width: 1280px) 290px, 33vw" className="object-contain p-5 opacity-0 transition-opacity duration-500 group-hover:opacity-100 max-md:hidden" />
        ) : null}
        {off ? <span dir="ltr" className="absolute start-2.5 top-2.5 rounded-full bg-destructive px-2.5 py-1 text-xs font-semibold text-white tabular-nums">-{off}%</span> : null}
      </Link>
      <div className="flex flex-1 flex-col gap-1 p-3 pt-3 sm:p-4">
        {product.brand ? <span className="text-xs font-medium text-muted-foreground">{product.brand.name}</span> : null}
        <h3 className="line-clamp-2 min-h-10 text-sm font-medium leading-5 text-foreground">
          <Link href={`/produit/${product.slug}`} prefetch={false} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
            {name}
          </Link>
        </h3>
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <div className="min-w-0 space-y-1">
            <Price price={product.price} compareAtPrice={product.compareAtPrice} size="sm" />
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className={cn("size-1.5 shrink-0 rounded-full", stock.tone)} aria-hidden /> {stock.label}
            </p>
          </div>
          <div className="relative z-10 shrink-0">
            {/* The cart keeps the catalog name, as the product page buy box does (DAR-008): no change to the cart flow. */}
            <AddToCartButton
              variant="icon"
              product={{ productId: product.id, slug: product.slug, name: localName(locale, product), price: product.price, imageKey: first?.key ?? null, maxQuantity: product.stock }}
            />
          </div>
        </div>
      </div>
    </article>
  );
}

export function ProductGrid({ products, priorityCount = 0 }: { products: ProductCardData[]; priorityCount?: number }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
      {products.map((p, i) => (
        <li key={p.id}><ProductCard product={p} priority={i < priorityCount} /></li>
      ))}
    </ul>
  );
}

/** Horizontal scroller on mobile, 4-column grid on desktop. */
export function ProductRail({ products }: { products: ProductCardData[] }) {
  return (
    <ul className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 scrollbar-none sm:-mx-6 sm:gap-4 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-4 lg:overflow-visible lg:px-0">
      {products.map((p) => (
        <li key={p.id} className="w-[46%] shrink-0 snap-start sm:w-[31%] lg:w-auto">
          <ProductCard product={p} />
        </li>
      ))}
    </ul>
  );
}
