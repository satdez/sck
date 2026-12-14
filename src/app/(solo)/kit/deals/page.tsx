import { redirect } from "next/navigation";

// The Deals page was removed (2026-12-02): every deal lives in its Inbox chat, so old links land there.
// The query comes along, so a look link (?skin=… / ?ui.…) still applies after the hop.
export default async function Page({ searchParams }: PageProps<"/kit/deals">) {
  const sp = await searchParams;
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(sp)) for (const x of [v ?? []].flat()) q.append(k, x);
  const qs = q.toString();
  redirect(qs ? `/inbox?${qs}` : "/inbox");
}
