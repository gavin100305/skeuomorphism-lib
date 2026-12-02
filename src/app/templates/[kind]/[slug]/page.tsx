import { pageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Suspense } from "react";
import { RouteSkeleton } from "@/components/route-skeleton";
import { templatePath, templates } from "@/data/templates";
import { TemplatePreview } from "@/components/templates/template-preview";

export function generateStaticParams() { return templates.map(({ kind, slug }) => ({ kind, slug })); }

export async function generateMetadata({ params }: { params: Promise<{ kind: string; slug: string }> }): Promise<Metadata> {
  const { kind, slug } = await params;
  const item = templates.find(entry => entry.kind === kind && entry.slug === slug);
  if (!item) return { title: "Template not found", robots: { index: false } };

  return pageMetadata(templatePath(item), `${item.name} template`, item.description);
}

async function TemplatePageContent({ params }: { params: Promise<{ kind: string; slug: string }> }) {
  const { kind, slug } = await params;
  const item = templates.find(entry => entry.kind === kind && entry.slug === slug);
  if (!item) notFound();
  return <TemplatePreview item={item} />;
}

export default function TemplatePage({ params }: { params: Promise<{ kind: string; slug: string }> }) {
  return <Suspense fallback={<RouteSkeleton template />}><TemplatePageContent params={params} /></Suspense>;
}
