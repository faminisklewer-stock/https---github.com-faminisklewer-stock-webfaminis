import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/ProductCard";
import { ProductGallery } from "@/components/ProductGallery";
import { ProductPurchasePanel } from "@/components/cart/ProductPurchasePanel";
import { ShareProductButton } from "@/components/ShareProductButton";
import { SeoJsonLd } from "@/components/SeoJsonLd";
import { StockNotice } from "@/components/StockNotice";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { getProductBySlug, getProducts } from "@/lib/catalog";
import { formatRupiah } from "@/lib/format";
import { normalizePublicUrl, siteUrl } from "@/lib/site";
import { getSiteSettings } from "@/lib/site-settings";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Produk tidak ditemukan", robots: { index: false, follow: false } };

  const title = product.seo_title || product.name;
  const description = product.seo_description || `${product.name} tersedia di katalog Faminis Barokah. Hubungi Admin untuk detail dan konfirmasi stok.`;
  const url = normalizePublicUrl(product.canonical_url || `${siteUrl}/produk/${product.slug}`);
  const socialImage = product.og_image || product.product_images[0]?.image_url;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "website", images: socialImage ? [socialImage] : undefined },
    twitter: { card: socialImage ? "summary_large_image" : "summary", title, description, images: socialImage ? [socialImage] : undefined },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [product, settings] = await Promise.all([getProductBySlug(slug), getSiteSettings()]);
  if (!product) notFound();
  const categoryProducts = product.categories?.slug
    ? await getProducts({ categorySlug: product.categories.slug, limit: 9 })
    : [];
  const relatedProducts = categoryProducts.filter((item) => item.id !== product.id).slice(0, 8);

  const categoryUrl = `${siteUrl}/${product.categories?.slug ?? "produk"}`;
  const productUrl = `${siteUrl}/produk/${product.slug}`;
  const productDescription = product.seo_description || `${product.name} tersedia di katalog Faminis Barokah. Hubungi Admin untuk detail dan konfirmasi stok.`;
  const stockLabel = {
    AVAILABLE: "Tersedia menurut katalog",
    LOW_STOCK: "Stok menipis menurut katalog",
    OUT_OF_STOCK: "Habis menurut katalog",
    CONFIRM: "Stok perlu dikonfirmasi",
  }[product.stock_status];
  // CONFIRM means the catalog does not know, so no availability is claimed for it.
  const schemaAvailability = {
    AVAILABLE: "https://schema.org/InStock",
    LOW_STOCK: "https://schema.org/LimitedAvailability",
    OUT_OF_STOCK: "https://schema.org/OutOfStock",
    CONFIRM: undefined,
  }[product.stock_status];
  const stockMessage = [
    "Halo Admin Faminis Barokah, saya ingin menanyakan detail dan ketersediaan produk ini.",
    "",
    `Produk: ${product.name}`,
    `SKU: ${product.sku}`,
    `Tautan: ${productUrl}`,
    "",
    "Mohon bantu cek stok serta pilihan warna atau ukurannya. Terima kasih.",
  ].join("\n");
  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      description: productDescription,
      sku: product.sku,
      url: productUrl,
      ...(product.categories?.name ? { category: product.categories.name } : {}),
      brand: { "@type": "Brand", name: "Faminis Barokah" },
      image: product.product_images.map((image) => image.image_url.startsWith("/") ? `${siteUrl}${image.image_url}` : image.image_url),
      offers: {
        "@type": "Offer",
        priceCurrency: "IDR",
        price: product.ecer_price,
        url: productUrl,
        itemCondition: "https://schema.org/NewCondition",
        ...(schemaAvailability ? { availability: schemaAvailability } : {}),
        seller: { "@type": "Organization", name: "Faminis Barokah", url: siteUrl },
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Beranda", item: siteUrl },
        { "@type": "ListItem", position: 2, name: product.categories?.name ?? "Produk", item: categoryUrl },
        { "@type": "ListItem", position: 3, name: product.name, item: productUrl },
      ],
    },
  ];
  return (
    <div className="page-wrap product-detail-page">
      <SeoJsonLd data={schema} />
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Beranda</Link><span>/</span>
        <Link href={categoryUrl}>{product.categories?.name ?? "Produk"}</Link><span>/</span>
        <span>{product.name}</span>
      </nav>
      <div className="product-detail-layout">
        <ProductGallery images={product.product_images} productName={product.name} />
        <div className="product-detail-copy">
          <Link className="product-category" href={categoryUrl}>{product.categories?.name ?? "Fashion Muslim"}</Link>
          <h1>{product.name}</h1>
          <p className="product-sku">SKU: {product.sku}</p>
          {product.isSample ? <p className="product-sample-label">Produk contoh</p> : null}
          <div className="detail-price">
            <span>{product.isSample ? "Harga ecer (contoh)" : "Harga ecer mulai"}</span>
            <strong>{formatRupiah(product.ecer_price)}</strong>
          </div>
          {product.grosir_price !== null ? (
            <div className="wholesale-price">
              <span>{product.isSample ? "Harga grosir (contoh)" : "Harga grosir"}</span>
              <strong>{formatRupiah(product.grosir_price)}</strong>
              <small>Minimum {product.grosir_min_qty} item, konfirmasi kembali kepada Admin.</small>
            </div>
          ) : null}
          <p className="detail-stock">{stockLabel}. Status katalog bukan jaminan stok fisik.</p>
          <ProductPurchasePanel
            product={{
              id: product.id,
              slug: product.slug,
              name: product.name,
              ecerPrice: product.ecer_price,
              imageUrl: product.product_images[0]?.image_url ?? null,
            }}
            variants={product.product_variants}
            grosirPrice={product.grosir_price}
            grosirMinQty={product.grosir_min_qty}
            isSample={product.isSample}
          />
          <StockNotice />
          <WhatsAppButton
            number={settings?.whatsapp_admin_number}
            message={stockMessage}
            label="Tanya Stok via WhatsApp"
            className="button-secondary button-wide"
          />
          <ShareProductButton name={product.name} url={productUrl} />
        </div>
      </div>
      {relatedProducts.length ? (
        <section className="home-latest-products related-products" aria-labelledby="related-products-title">
          <div className="section-heading">
            <h2 id="related-products-title">{product.categories?.name ? `${product.categories.name} lainnya` : "Produk lainnya"}</h2>
            <Link href={categoryUrl} className="text-link">Lihat semua</Link>
          </div>
          <div className="product-grid">
            {relatedProducts.map((item) => <ProductCard key={item.id} product={item} />)}
          </div>
        </section>
      ) : null}
    </div>
  );
}
