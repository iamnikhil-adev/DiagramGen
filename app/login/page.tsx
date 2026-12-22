import type { Metadata } from "next";
import AuthCard from "./AuthCard";

export const metadata: Metadata = {
  title: "Sign in | DiagramGen",
  description: "Sign in to DiagramGen or create an account.",
};

export default function LoginPage() {
  return (
    <main className="grid-paper grid min-h-[100svh] place-items-center bg-vellum px-5 py-8 text-ink">
      <AuthCard />
    </main>
  );
}
