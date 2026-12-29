import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import PageHeader from "@/components/PageHeader";
import SharedDiagram from "@/components/SharedDiagram";
import { getSharedDiagram } from "@/lib/diagrams";
import { preview } from "@/lib/site";

type Props = { params: Promise<{ id: string }> };

export const dynamic = "force-dynamic"; // sharing can be turned off at any moment

const load = cache(getSharedDiagram); // the title and the page read it in the same request

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const shared = await load((await params).id);
  if (!shared) return { title: "Diagram not found | DiagramGen" };
  return {
    title: `${shared.title} | DiagramGen`,
    description: "A diagram made with DiagramGen.",
    robots: { index: false }, // only for people who were given the link
    ...preview(shared.title, "A diagram made with DiagramGen."),
  };
}

export default async function SharedPage({ params }: Props) {
  const shared = await load((await params).id);
  if (!shared) notFound();
  return (
    <div className="grid-paper min-h-[100svh]">
      <PageHeader><Link href="/" className="hover:text-blue">Make your own</Link></PageHeader>
      <main className="mx-auto max-w-6xl px-6 pb-20 pt-6">
        <h1 className="mb-6 break-words font-display text-3xl font-extrabold tracking-tight md:text-4xl">{shared.title}</h1>
        <SharedDiagram code={shared.code} />
      </main>
    </div>
  );
}
