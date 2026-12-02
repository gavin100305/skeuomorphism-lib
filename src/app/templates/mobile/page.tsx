import { pageMetadata } from "@/lib/seo";
import DocsShell from "@/components/docs-shell";
import { NativeCatalog } from "@/components/native/catalog";
export const metadata = pageMetadata(
  "/templates/mobile",
  "Expo templates",
  "Preview and install tactile mobile app templates for Expo and React Native.",
);
export default function Page() {
  return (
    <DocsShell wide>
      <NativeCatalog category="Templates" />
    </DocsShell>
  );
}
