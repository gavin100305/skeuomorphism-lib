import { pageMetadata } from "@/lib/seo";
import DocsIntroduction from "@/components/docs-introduction";
export const metadata = pageMetadata(
  "/docs",
  "React component documentation",
  "Browse interactive previews, installation commands, and usage guides for tactile React components.",
);
export default function Documentation() { return <DocsIntroduction />; }
