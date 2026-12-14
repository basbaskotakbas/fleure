import { notFound } from "next/navigation";
import { collection, findItem } from "@/data/collection";
import { RenderStill } from "./RenderStill";

// Development tool: renders a collection bouquet from its exact recipe for scripts/bouquet-images.mjs (see README).
// Not part of the shop: it is a 404 in production builds.
export const metadata = { robots: { index: false } };

export function generateStaticParams() {
  return process.env.NODE_ENV === "production" ? [] : collection.map((c) => ({ slug: c.slug }));
}

export default async function RenderPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { slug } = await params;
  const q = await searchParams;
  if (slug !== "mix" && !findItem(slug)) notFound();
  return <RenderStill slug={slug} mix={q.mix ? String(q.mix) : undefined} view={String(q.view ?? "front")} theme={q.theme ? String(q.theme) : undefined} />;
}
