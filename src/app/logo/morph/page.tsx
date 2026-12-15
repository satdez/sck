import { Suspense } from "react";
import { MorphLab } from "./morph-lab";

// Exploration route only: not for indexing.
export const metadata = {
  title: "SCK logo morph · lab",
  robots: { index: false, follow: false },
};

// ?p=0.5 opens paused at that point of the morph (0 = SCK, 1 = ball, ball, cube)
async function Lab({ searchParams }: { searchParams: Promise<{ p?: string }> }) {
  const { p } = await searchParams;
  const start = p === undefined ? undefined : Math.min(1, Math.max(0, Number(p) || 0));
  return <MorphLab start={start} />;
}

// searchParams is request data, so it reads inside Suspense (cacheComponents can't prerender it otherwise)
export default function Page({ searchParams }: { searchParams: Promise<{ p?: string }> }) {
  return (
    <Suspense>
      <Lab searchParams={searchParams} />
    </Suspense>
  );
}
