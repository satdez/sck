"use client";

import { BadgeCheck, ChevronRight, Star } from "lucide-react";
import { useSolo } from "@/lib/solo/store";

/**
 * The proof a brand checks first, right under the name: verified, rating, paid collabs,
 * on time. Tapping it goes to the case studies (DealHistory). Uses the page theme.
 */
export function TrustRow({ slug, className = "" }: { slug: string; className?: string }) {
  const s = useSolo((x) => x);
  if (slug !== s.creator.slug) return null;
  const done = s.threads.filter((t) => t.stage === "paid");
  if (!done.length) return null;
  const rated = done.filter((t) => t.rating);
  const avg = rated.length ? rated.reduce((n, t) => n + (t.rating ?? 0), 0) / rated.length : 0;

  return (
    <a
      href="#collabs"
      data-ed-auto="collabs"
      className={`ui-press flex w-fit max-w-full items-center gap-3 rounded-[calc(var(--p-radius)*0.7)] bg-surface py-2 pr-3 pl-2 text-left shadow-[inset_0_0_0_1px_var(--p-line)] ${className}`}
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-[calc(var(--p-radius)*0.7-8px)] bg-surface-2">
        <BadgeCheck className="size-5 text-[var(--p-accent)]" />
      </span>
      <span className="min-w-0">
        <span className="block text-sm leading-tight font-semibold">{s.creator.idVerified ? "Verified creator" : "Collabs on Solo"}</span>
        <span className="mt-1 flex flex-wrap items-center gap-x-1.5 text-xs text-muted tabular-nums">
          {avg > 0 && (
            <span className="inline-flex items-center gap-1">
              <Star className="size-3 fill-current text-[#f5b301]" />
              {avg.toFixed(1)} ·
            </span>
          )}
          <span>
            {done.length} paid collab{done.length === 1 ? "" : "s"} ·
          </span>
          <span>100% on time</span>
        </span>
      </span>
      <ChevronRight className="size-4 shrink-0 text-muted" />
    </a>
  );
}
