import { AssetLab } from "./asset-lab";

// Exploration route only: not for indexing.
export const metadata = {
  title: "Banner assets · Solo",
  robots: { index: false, follow: false },
};

export default function AssetsPage() {
  return <AssetLab />;
}
