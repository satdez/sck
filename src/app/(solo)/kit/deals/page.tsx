import { redirect } from "next/navigation";

// The Deals page was removed (2026-12-02): every deal lives in its Inbox chat, so old links land there.
export default function Page() {
  redirect("/inbox");
}
