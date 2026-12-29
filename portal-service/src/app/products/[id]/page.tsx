import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ShieldCheck } from 'lucide-react';
import { fetchProductById, SITE_URL } from '@/lib/api';
import { buildBreadcrumbJsonLd, buildProductJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/JsonLd';
import { ProductMediaGallery } from '@/components/ProductMediaGallery';
import { ProductConfigurator } from '@/components/ProductConfigurator';
import { MarkdownRenderer } from '@/components/MarkdownRenderer';
import { ProductTracker } from '@/components/ProductTracker';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = await fetchProductById(id);
  if (!product) {
    return { title: 'Product Not Found' };
  }
  return {
    title: product.seoTitle || product.title,
    description: product.seoDescription || product.summary,
    alternates: {
      canonical: `${SITE_URL}/products/${product.id}`,
    },
    other: product.altSource ? { 'ai:alt-source': product.altSource } : undefined,
    openGraph: {
      title: product.seoTitle || product.title,
      description: product.seoDescription || product.summary,
      url: `${SITE_URL}/products/${product.id}`,
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await fetchProductById(id);

  if (!product) {
    notFound();
  }

  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: 'AURAON', url: SITE_URL },
    {
      name: product.categoryName,
      url: `${SITE_URL}/catalog?categoryId=${product.categoryId}`,
    },
    { name: product.title, url: `${SITE_URL}/products/${product.id}` },
  ]);

  return (
    <article
      className="max-w-7xl mx-auto px-4 sm:px-6 py-10"
      itemScope
      itemType="https://schema.org/Product"
      data-alt-source={product.altSource || undefined}
    >
      {product.altSource && <meta itemProp="description" content={product.altSource} />}
      {product.video?.altSource && (
        <meta itemProp="video" content={`${product.video.url} | ${product.video.altSource}`} />
      )}

      <ProductTracker productId={product.id} />
      <JsonLd data={[buildProductJsonLd(product), breadcrumbLd]} />

      <nav aria-label="Breadcrumb" className="text-xs text-[#6e6e73] mb-8 flex items-center gap-2">
        <Link href="/" className="hover:text-[#1d1d1f]">
          AURAON
        </Link>
        <span>/</span>
        <Link href={`/catalog?categoryId=${product.categoryId}`} className="hover:text-[#1d1d1f]">
          {product.categoryName}
        </Link>
        <span>/</span>
        <span className="text-[#1d1d1f] font-medium">{product.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start mb-16">
        <div className="lg:col-span-7 lg:sticky lg:top-28 space-y-4">
          <ProductMediaGallery product={product} />

          <div className="flex flex-wrap items-center gap-2">
            {(product.certifications || []).map((cert) => (
              <span
                key={cert.id}
                title={cert.certificateNo ? `${cert.fullName} (${cert.certificateNo})` : cert.fullName}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#f5f5f7] text-xs font-semibold text-[#1d1d1f]"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#0071e3]" />
                {cert.name}
              </span>
            ))}
            {(product.protocols || []).map((pr) => (
              <span
                key={pr.id}
                title={pr.description}
                className="px-3 py-1 rounded-full bg-white border border-black/10 text-xs font-medium text-[#1d1d1f]"
              >
                {pr.name}
              </span>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5">
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#1d1d1f] leading-tight">
            {product.title}
          </h1>
          <p className="text-base text-[#6e6e73] mt-3 mb-6 leading-relaxed">{product.summary}</p>

          <ProductConfigurator product={product} />
        </div>
      </div>

      {product.richContentMd && (
        <section className="rounded-3xl bg-white border border-black/8 p-7 sm:p-10 mb-12">
          <MarkdownRenderer content={product.richContentMd} />
        </section>
      )}

      {product.certifications && product.certifications.length > 0 && (
        <section className="rounded-3xl bg-[#f5f5f7] p-7 sm:p-9 border border-black/5">
          <h2 className="text-lg font-semibold text-[#1d1d1f] mb-4">Compliance &amp; Certifications</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            {product.certifications.map((cert) => (
              <div key={cert.id} className="rounded-2xl bg-white p-4 border border-black/5">
                <div className="font-semibold text-[#1d1d1f] flex items-center justify-between gap-2">
                  <span>{cert.name}</span>
                  {cert.certificateNo && (
                    <span className="font-mono text-[10px] text-[#6e6e73]">{cert.certificateNo}</span>
                  )}
                </div>
                <div className="text-[#6e6e73] mt-1">{cert.fullName}</div>
              </div>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
