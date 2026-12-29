import type { Metadata } from "next";
import ResetCard from "./ResetCard";

export const metadata: Metadata = {
  title: "Reset your password | DiagramGen",
  robots: { index: false },
  referrer: "no-referrer", // the address holds the one-time code from the email
};

type Props = { searchParams: Promise<{ token?: string | string[]; error?: string | string[] }> };

export default async function ResetPasswordPage({ searchParams }: Props) {
  const { token, error } = await searchParams;
  return (
    <main className="grid-paper grid min-h-[100svh] place-items-center bg-vellum px-5 py-8 text-ink">
      <ResetCard token={typeof token === "string" ? token : ""} expired={!!error} />
    </main>
  );
}
