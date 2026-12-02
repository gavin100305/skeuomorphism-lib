import { pageMetadata } from "@/lib/seo";
import { NativeCatalog } from "@/components/native/catalog";
export const metadata = pageMetadata(
  "/docs/mobile/blocks",
  "React Native blocks",
  "Browse reusable React Native layouts for activity, balances, and transactions.",
);
export default function Page() {
  return <NativeCatalog category="Blocks" />;
}
