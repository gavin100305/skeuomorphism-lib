import { pageMetadata } from "@/lib/seo";
import { NativeCatalog } from "@/components/native/catalog";
export const metadata = pageMetadata(
  "/docs/mobile",
  "React Native components",
  "Preview and install tactile React Native components, blocks, and templates for Expo.",
);
export default function MobilePage() {
  return <NativeCatalog />;
}
