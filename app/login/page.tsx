import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import AuthCard from "./AuthCard";
import styles from "./login.module.css";

// Loaded here, not in the root layout, so only this page pays for them.
const serif = Playfair_Display({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-playfair" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta" });

export const metadata: Metadata = {
  title: "Sign in | DiagramGen",
  description: "Sign in to DiagramGen or create an account.",
};

export default function LoginPage() {
  return (
    <main className={`${styles.page} ${serif.variable} ${jakarta.variable}`}>
      <AuthCard />
    </main>
  );
}
