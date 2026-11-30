import type { Metadata } from "next";
import { ProfileScreen } from "@/components/solo/profile-screen";

export const metadata: Metadata = { title: "Profile · Solo" };

export default function Page() {
  return <ProfileScreen role="creator" />;
}
