import { contentJsonLd, jsonLdString } from "@/shared/lib/jsonld";
import { buildContentMetadata } from "@/shared/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getContentBySlug,
  getContentList,
  getSimilarContent,
} from "@/features/media/api/client";
import { SeriesDetailClient } from "@/features/series/ui/SeriesDetailClient";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  // Сборка не должна зависеть от доступности CMS: при ошибке страницы
  // просто рендерятся по запросу (dynamicParams по умолчанию включён).
  try {
    const { items } = await getContentList(1, 100, "series");

    return items.map((content) => ({
        slug: content.slug,
      }));
  } catch (error) {
    console.error("generateStaticParams(series): CMS недоступен, пропускаем", error);
    return [];
  }
}

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { slug } = await params;
  const series = await getContentBySlug(slug);

  if (!series || series.type !== "series") {
    return {};
  }

  // SEO-поля из CMS (content.meta) с fallback на данные тайтла.
  return buildContentMetadata(series);
}

export default async function SeriesPage({
  params,
}: Props) {
  const { slug } = await params;
  const series = await getContentBySlug(slug);

  if (!series || series.type !== "series") {
    notFound();
  }

  const normalizedSeries = {
    ...series,
    seasons: Array.isArray(series.seasons)
      ? series.seasons
      : [],
  };

  const similar = await getSimilarContent(normalizedSeries);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(contentJsonLd(normalizedSeries)) }}
      />
      <SeriesDetailClient
        series={normalizedSeries}
        similar={similar}
      />
    </>
  );
}
