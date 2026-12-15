import type { Metadata } from "next";

export const siteName = "Skeuomorphism UI";
export const siteUrl = "https://skeuomorphismui.vercel.app";
export const siteDescription =
  "Explore tactile React and React Native components, interactive previews, and ready-to-use website and Expo templates.";

export const socialImage = {
  url: "/opengraph-image.png",
  alt: "Skeuomorphism UI. Interfaces you can almost feel. Tactile components for React and Expo.",
  width: 1200,
  height: 630,
};

export function pageMetadata(
  path: string,
  title: string,
  description: string,
): Metadata {
  const socialTitle = `${title} | ${siteName}`;

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName,
      locale: "en_US",
      url: path,
      images: [socialImage],
      title: socialTitle,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [socialImage],
    },
  };
}
