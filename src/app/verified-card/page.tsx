import { CardLab } from "./card-lab";

// Exploration route only: not for indexing.
export const metadata = {
  title: "Verified card options · Solo",
  robots: { index: false, follow: false },
};

export default function VerifiedCardPage() {
  return <CardLab />;
}
