import Landing from "@/components/landing";
import { pageMetadata, siteDescription, siteName, siteUrl } from "@/lib/seo";

const homepageTitle = `${siteName} — Component Library for React & Expo`;
const homepageMetadata = pageMetadata("/", homepageTitle, siteDescription);

export const metadata = {
  ...homepageMetadata,
  title: { absolute: homepageTitle },
  openGraph: { ...homepageMetadata.openGraph, title: homepageTitle },
  twitter: { ...homepageMetadata.twitter, title: homepageTitle },
  verification: { google: "GSZWHl9hHUdTvrFxZEAA9RZzU0CgyjOAbVwzDblWvZQ" },
};

const website = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: siteName,
  url: siteUrl,
  description: siteDescription,
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(website).replace(/</g, "\\u003c") }}
      />
      <Landing />
    </>
  );
}
