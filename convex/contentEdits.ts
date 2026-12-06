import { v } from "convex/values";
import type { Doc } from "./_generated/dataModel";
import { internalMutation } from "./_generated/server";
import { fail } from "./lib/errors";
import { buildSearchText } from "./lib/products";
import { faqEntry, seoMeta } from "./schema";

/**
 * Original texts for products cloned from Electro Darna, written from the terminal (no admin session):
 *   npx convex run contentEdits:apply '{"items":[…],"dryRun":true}' --prod
 *
 * Text fields, specs and image ALT; on drafts also the slug (no public URL yet) and the category.
 * Never price, stock, images or status. Only DRAFT products cloned from Electro Darna, unless
 * allowPublished is set (text only then). Returns the previous
 * values, so a run can be undone by applying them back.
 */
const vChanges = v.object({
  name: v.optional(v.string()),
  nameAr: v.optional(v.string()),
  shortDescription: v.optional(v.string()),
  description: v.optional(v.string()),
  metaTitle: v.optional(v.string()),
  metaDescription: v.optional(v.string()),
  seo: v.optional(seoMeta),
  faq: v.optional(v.array(faqEntry)),
  specs: v.optional(v.array(v.object({ label: v.string(), value: v.string() }))),
  imageAlts: v.optional(v.array(v.object({ key: v.string(), alt: v.string() }))),
  slug: v.optional(v.string()),
  categorySlug: v.optional(v.string()),
});

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const LIMITS: Record<string, number> = { name: 160, nameAr: 160, shortDescription: 400, description: 8000, metaTitle: 120, metaDescription: 320 };

export const apply = internalMutation({
  args: {
    items: v.array(v.object({ sourceId: v.string(), changes: vChanges })),
    dryRun: v.boolean(),
    allowPublished: v.optional(v.boolean()),
  },
  handler: async (ctx, { items, dryRun, allowPublished }) => {
    const results = [];
    for (const { sourceId, changes } of items) {
      const product = await ctx.db.query("products").withIndex("by_source", (q) => q.eq("sourceId", sourceId)).first();
      if (!product) fail(`Aucun produit cloné pour ${sourceId}.`);
      if (product.status !== "DRAFT" && !allowPublished) fail(`${product.slug} n'est pas un brouillon : refusé.`);
      for (const [k, max] of Object.entries(LIMITS)) {
        const val = (changes as Record<string, unknown>)[k];
        if (typeof val === "string" && (!val.trim() || val.length > max)) fail(`${product.slug}: ${k} vide ou trop long.`);
      }

      const patch: Partial<Doc<"products">> = {};
      const before: Record<string, unknown> = {};
      const { imageAlts, slug, categorySlug, ...fields } = changes;
      if ((slug || categorySlug) && product.status !== "DRAFT") fail(`${product.slug}: slug et catégorie seulement sur un brouillon.`);
      if (slug && slug !== product.slug) {
        if (!SLUG_RE.test(slug) || slug.length > 96) fail(`Slug invalide : ${slug}`);
        const taken = await ctx.db.query("products").withIndex("by_slug", (q) => q.eq("slug", slug)).first();
        if (taken && taken._id !== product._id) fail(`Slug déjà utilisé : ${slug}`);
        before.slug = product.slug;
        patch.slug = slug;
      }
      if (categorySlug) {
        const category = await ctx.db.query("categories").withIndex("by_slug", (q) => q.eq("slug", categorySlug)).first();
        if (!category) fail(`Catégorie inconnue : ${categorySlug}`);
        if (category._id !== product.categoryId) {
          before.categoryId = product.categoryId ?? null;
          patch.categoryId = category._id;
        }
      }
      for (const [k, val] of Object.entries(fields)) {
        if (val === undefined) continue;
        before[k] = (product as Record<string, unknown>)[k] ?? null;
        (patch as Record<string, unknown>)[k] = val;
      }
      if (imageAlts) {
        const alts = new Map(imageAlts.map((a) => [a.key, a.alt]));
        before.imageAlts = product.images.map((i) => ({ key: i.key, alt: i.alt ?? "" }));
        patch.images = product.images.map((i) => (alts.has(i.key) ? { ...i, alt: alts.get(i.key) } : i));
      }
      results.push({ slug: product.slug, fields: Object.keys(before), before });
      if (dryRun) continue;

      const next = { ...product, ...patch };
      await ctx.db.patch(product._id, { ...patch, searchText: await buildSearchText(ctx, next), updatedAt: Date.now() });
    }
    return { dryRun, results };
  },
});
