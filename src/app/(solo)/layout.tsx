import { SoloFrame } from "@/components/solo/shell";

/** One persistent frame (top bar, tabs, role switcher) for every Solo page. */
export default function SoloLayout({ children }: LayoutProps<"/">) {
  return <SoloFrame>{children}</SoloFrame>;
}
