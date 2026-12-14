import { OrbLab } from "./orb-lab";

// Internal lab: the Vivid glass orb, live in code, reacting to one shared light.
export const metadata = {
  title: "Glass orbs · Vivid",
  robots: { index: false, follow: false },
};

export default function OrbsPage() {
  return <OrbLab />;
}
