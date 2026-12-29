import type { Metadata } from "next";
import { getSiteUrl } from "./siteUrl";

export const OG_IMAGE_URL =
  "https://ac.goit.global/fullstack/react/notehub-og-meta.jpg";

export function buildPageMetadata({
  title,
  description,
  pathname,
}: {
  title: string;
  description: string;
  pathname: string;
}): Metadata {
  const url = new URL(pathname, getSiteUrl()).toString();

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url,
      images: [{ url: OG_IMAGE_URL }],
    },
  };
}
