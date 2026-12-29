import type { Metadata } from "next";

export const SITE = "https://diagramgen-beta.vercel.app";

/** The title, text and picture that chat apps and social sites show for a link to this site. */
export function preview(title: string, description: string): Pick<Metadata, "openGraph" | "twitter"> {
  const images = [{ url: "/preview.png", width: 1200, height: 630, alt: "DiagramGen: describe it, get the diagram" }];
  return {
    openGraph: { type: "website", siteName: "DiagramGen", title, description, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
