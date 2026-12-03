import type { MetadataRoute } from "next";
import { getAllActiveSlugs } from "@/lib/catalog";
import { normalizePublicUrl, publicStaticPages, siteUrl } from "@/lib/site";

// Rebuild hourly so newly added products appear without a redeploy.
export const revalidate = 3600;

const xmlEntities: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" };

// Next.js writes image URLs into the XML verbatim, so query strings such as `?id=..&sz=..` must be escaped here.
function sitemapImage(url: string | null | undefined) {
  if (!url) return null;
  const absolute = url.startsWith("/") ? `${siteUrl}${url}` : url;
  return absolute.replace(/[&<>"']/g, (character) => xmlEntities[character]);
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { categories, products } = await getAllActiveSlugs();
  const staticPages = publicStaticPages.map(({ path, priority }) => ({
    url: `${siteUrl}${path}`,
    changeFrequency: "weekly" as const,
    priority,
  }));

  const productEntries = products.flatMap((product) => {
    const url = `${siteUrl}/produk/${product.slug}`;
    // A product whose canonical points to another URL is not indexed under this one, so listing it only wastes crawl budget.
    if (product.canonical_url && normalizePublicUrl(product.canonical_url) !== url) return [];

    const images = [...product.product_images]
      .sort((first, second) => first.sort_order - second.sort_order)
      .map((image) => sitemapImage(image.image_url))
      .filter((image): image is string => Boolean(image));

    return [{
      url,
      lastModified: new Date(product.updated_at),
      changeFrequency: "weekly" as const,
      priority: 0.7,
      ...(images.length ? { images } : {}),
    }];
  });

  return [
    ...staticPages,
    ...categories.map((category) => {
      const image = sitemapImage(category.image_url);
      return {
        url: `${siteUrl}/${category.slug}`,
        lastModified: new Date(category.updated_at),
        changeFrequency: "weekly" as const,
        priority: 0.8,
        ...(image ? { images: [image] } : {}),
      };
    }),
    ...productEntries,
  ];
}
