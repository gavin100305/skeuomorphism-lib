import { pageMetadata } from "@/lib/seo";
import { Suspense } from "react";
import { RouteSkeleton } from "@/components/route-skeleton";
import { notFound } from "next/navigation";
import catalog from "../../../../../mobile/catalog.json";
import unlisted from "../../../../../mobile/unlisted.json";
import { NativeDocumentation } from "@/components/native/catalog";
export function generateStaticParams() {
  return catalog.map((item) => ({ slug: item.slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = catalog.find((entry) => entry.slug === slug);
  if (!item) return { title: "Mobile item not found", robots: { index: false } };

  const metadata = pageMetadata(`/docs/mobile/${slug}`, `${item.name} for Expo`, item.description);
  if (unlisted.includes(slug)) return { ...metadata, robots: { index: false } };

  return metadata;
}
async function Content({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!catalog.some((item) => item.slug === slug)) notFound();
  return <NativeDocumentation key={slug} slug={slug} />;
}
export default function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={<RouteSkeleton />}
    >
      <Content params={params} />
    </Suspense>
  );
}
