"use client";

import { useState } from "react";
import { BadgePercent, ChevronDown, LayoutGrid } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CategoryIcon } from "@/components/shared/category-icon";
import { Link, useI18n } from "@/i18n/client";
import type { MenuCategory } from "@/components/store/mobile-menu";

/** Desktop "Catégories" button: one panel with every category and its subcategories. */
export function CategoriesMenu({ categories }: { categories: MenuCategory[] }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger className="hidden h-11 shrink-0 items-center gap-2 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 data-[state=open]:bg-primary/90 lg:flex">
        <LayoutGrid className="size-4" aria-hidden />
        {t.header.categories}
        <ChevronDown className="size-4 transition-transform duration-200 [[data-state=open]_&]:rotate-180" aria-hidden />
      </PopoverTrigger>
      <PopoverContent align="start" sideOffset={10} className="w-[min(92vw,56rem)] rounded-3xl p-3 shadow-tile">
        <nav aria-label={t.header.categories}>
          <ul className="grid grid-cols-3 gap-1">
            {categories.map((c) => (
              <li key={c.id} className="rounded-2xl p-3 transition-colors hover:bg-muted/60">
                <Link href={`/categorie/${c.slug}`} onClick={close} className="flex items-center gap-3 font-medium hover:text-primary">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
                    <CategoryIcon name={c.icon} className="size-5" />
                  </span>
                  {c.label}
                </Link>
                {c.children.length ? (
                  <ul className="mt-2 space-y-0.5 ps-13">
                    {c.children.map((s) => (
                      <li key={s.id}>
                        <Link href={`/categorie/${s.slug}`} onClick={close} className="block py-1 text-sm text-muted-foreground hover:text-foreground">{s.label}</Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            ))}
          </ul>
          <div className="mt-2 flex items-center justify-between gap-3 border-t px-3 pt-3">
            <Link href="/recherche" onClick={close} className="text-sm font-medium text-primary hover:underline">{t.header.allProducts}</Link>
            <Link href="/promotions" onClick={close} className="inline-flex items-center gap-1.5 text-sm font-semibold text-destructive hover:underline">
              <BadgePercent className="size-4" aria-hidden /> {t.header.promotions}
            </Link>
          </div>
        </nav>
      </PopoverContent>
    </Popover>
  );
}
