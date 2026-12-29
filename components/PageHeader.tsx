import Link from "next/link";
import type { ReactNode } from "react";

/** The logo and an optional link, for pages other than the home page. */
export default function PageHeader({ children }: { children?: ReactNode }) {
  return (
    <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-6">
      <Link href="/" className="flex items-center gap-2 font-display text-xl font-extrabold tracking-tight">
        <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden>
          <path d="M9 21 16 10 23 21" className="fill-none stroke-ink" strokeWidth="2" />
          <rect x="5" y="18" width="8" height="8" rx="2" className="fill-paper stroke-ink" strokeWidth="2" />
          <rect x="19" y="18" width="8" height="8" rx="2" className="fill-paper stroke-ink" strokeWidth="2" />
          <rect x="12" y="5" width="8" height="8" rx="2" className="fill-blue stroke-ink" strokeWidth="2" />
        </svg>
        DiagramGen
      </Link>
      <nav className="flex gap-6 whitespace-nowrap text-sm font-medium">{children}</nav>
    </header>
  );
}
