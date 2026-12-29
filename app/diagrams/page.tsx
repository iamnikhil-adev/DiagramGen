import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import DiagramList from "@/components/DiagramList";
import PageHeader from "@/components/PageHeader";
import SignOut from "@/components/SignOut";
import { currentUserId } from "@/lib/auth/user";
import { db } from "@/lib/db";
import { listDiagrams } from "@/lib/diagrams";

export const metadata: Metadata = { title: "My diagrams | DiagramGen", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function DiagramsPage() {
  const userId = await currentUserId();
  if (!userId) redirect("/login");
  const diagrams = db ? await listDiagrams(userId) : [];
  return (
    <div className="grid-paper min-h-[100svh]">
      <PageHeader><Link href="/" className="hover:text-blue">New diagram</Link><SignOut /></PageHeader>
      <main className="mx-auto max-w-6xl px-6 pb-20 pt-6">
        <h1 className="mb-6 font-display text-4xl font-extrabold tracking-tight md:text-5xl">My diagrams</h1>
        <DiagramList initial={diagrams} />
      </main>
    </div>
  );
}
