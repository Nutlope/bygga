import { Suspense } from "react";
import type { Metadata } from "next";
import { catalogSpec } from "@/lib/catalog";
import PackGuide from "@/components/guide/PackGuide";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = decodeURIComponent((await params).slug);
  const s = catalogSpec(slug);
  return { title: `Take apart: ${s ? `${s.name} ${s.variant.toLowerCase()}` : "furniture"} | Bygga`, robots: { index: false }, alternates: { canonical: `/build/${slug}` } };
}

export default function Page({ params }: Props) {
  return (
    <Suspense fallback={<div className="pack-doc" />}>
      <Inner params={params} />
    </Suspense>
  );
}

async function Inner({ params }: Props) {
  const { slug } = await params;
  return <PackGuide slug={decodeURIComponent(slug)} />;
}
