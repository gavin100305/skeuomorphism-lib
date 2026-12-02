import Landing from "@/components/landing";
import { pageMetadata, siteDescription, siteName, siteUrl } from "@/lib/seo";

export const metadata = {
  ...pageMetadata("/", "Tactile React and React Native components", siteDescription),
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
