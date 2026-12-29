import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronDown, ShieldCheck } from 'lucide-react';
import { fetchProductById, SITE_URL } from '@/lib/api';
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildProductJsonLd,
  buildVideoObjectJsonLd,
} from '@/lib/seo';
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
  const primaryImage = product.images?.[0];
  const canonicalUrl = `${SITE_URL}/products/${product.id}`;
  const title = product.seoTitle || product.title;
  const description = product.seoDescription || product.summary;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    other: {
      ...(product.altSource ? { 'ai:alt-source': product.altSource } : {}),
      ...(product.updatedAt ? { 'article:modified_time': product.updatedAt } : {}),
    },
    openGraph: {
      type: 'website',
      title,
      description,
      url: canonicalUrl,
      ...(primaryImage
        ? {
            images: [
              {
                url: primaryImage.url,
                alt: primaryImage.altSource || product.altSource || product.title,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      ...(primaryImage ? { images: [primaryImage.url] } : {}),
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

  const videoLd = buildVideoObjectJsonLd(product);
  const allFaqs = product.faqs || [];
  const visibleFaqs = allFaqs.filter((f) => f.visibleToVisitor);
  const faqLd = allFaqs.length > 0 ? buildFaqJsonLd(allFaqs) : null;
  const structuredData = [
    buildProductJsonLd(product),
    breadcrumbLd,
    ...(videoLd ? [videoLd] : []),
    ...(faqLd ? [faqLd] : []),
  ];

  return (
    <article
      className="max-w-7xl mx-auto px-4 sm:px-6 py-10"
      itemScope
      itemType="https://schema.org/Product"
      data-alt-source={product.altSource || undefined}
    >
      <meta itemProp="brand" content="AURAON" />
      <meta itemProp="category" content={product.categoryName} />
      <meta itemProp="url" content={`${SITE_URL}/products/${product.id}`} />
      {product.altSource && <meta itemProp="description" content={product.altSource} />}
      {product.video?.altSource && (
        <meta itemProp="video" content={`${product.video.url} | ${product.video.altSource}`} />
      )}

      <ProductTracker productId={product.id} />
      <JsonLd data={structuredData} />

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
                className="px-3 py-1 rounded-full bg-white border border-black/10 text-xs font-medium text-[#1d1d1f]"
              >
                <abbr title={pr.description || pr.name} className="no-underline">
                  {pr.name}
                </abbr>
              </span>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5">
          <h1
            itemProp="name"
            className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#1d1d1f] leading-tight"
          >
            {product.title}
          </h1>
          <p
            itemProp={product.altSource ? 'disambiguatingDescription' : 'description'}
            className="text-base text-[#6e6e73] mt-3 mb-6 leading-relaxed"
          >
            {product.summary}
          </p>

          <ProductConfigurator product={product} />

          {product.updatedAt && (
            <p className="text-[11px] text-[#86868b] mt-4">
              Specification updated{' '}
              <time dateTime={product.updatedAt}>
                {new Date(product.updatedAt).toISOString().slice(0, 10)}
              </time>
            </p>
          )}
        </div>
      </div>

      {product.richContentMd && (
        <section
          aria-label="Product Specifications and Details"
          className="rounded-3xl bg-white border border-black/8 p-7 sm:p-10 mb-12"
        >
          <MarkdownRenderer content={product.richContentMd} />
        </section>
      )}

      {product.certifications && product.certifications.length > 0 && (
        <section
          aria-labelledby="certifications-heading"
          className="rounded-3xl bg-[#f5f5f7] p-7 sm:p-9 border border-black/5 mb-12"
        >
          <h2 id="certifications-heading" className="text-lg font-semibold text-[#1d1d1f] mb-4">
            Compliance &amp; Certifications
          </h2>
          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            {product.certifications.map((cert) => (
              <div key={cert.id} className="rounded-2xl bg-white p-4 border border-black/5">
                <dt className="font-semibold text-[#1d1d1f] flex items-center justify-between gap-2">
                  <abbr title={cert.fullName} className="no-underline">
                    {cert.name}
                  </abbr>
                  {cert.certificateNo && (
                    <span className="font-mono text-[10px] text-[#6e6e73]">{cert.certificateNo}</span>
                  )}
                </dt>
                <dd className="text-[#6e6e73] mt-1">{cert.fullName}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {visibleFaqs.length > 0 && (
        <section
          aria-labelledby="product-faq-heading"
          className="rounded-3xl bg-[#f5f5f7] p-7 sm:p-9 border border-black/5"
        >
          <h2 id="product-faq-heading" className="text-lg font-semibold text-[#1d1d1f] mb-4">
            Frequently Asked Questions
          </h2>
          <div className="space-y-2.5">
            {visibleFaqs.map((faq) => (
              <details
                key={faq.id}
                className="group rounded-2xl bg-white border border-black/6 px-5 py-4"
              >
                <summary className="list-none flex items-center justify-between gap-4 text-sm font-semibold text-[#1d1d1f] cursor-pointer">
                  <span>{faq.question}</span>
                  <ChevronDown className="w-4 h-4 text-[#6e6e73] shrink-0 transition-transform duration-200 group-open:rotate-180" />
                </summary>
                <p className="text-xs sm:text-sm text-[#6e6e73] mt-3 leading-relaxed whitespace-pre-line">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
