"use client";

import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ClaimVeil, signedIn } from "./claim-veil";

type Claim = { slug: string; clip: string; needsAuth: boolean };

/** "yourname.sck.bio  [Claim]": the one thing the landing page asks you to do. */
export function ClaimForm({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const light = tone === "light";
  const router = useRouter();
  const [slug, setSlug] = useState("");
  const [claim, setClaim] = useState<Claim | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => router.prefetch("/editor"), [router]);

  return (
    <>
      <form
        ref={form}
        onSubmit={(e) => {
          e.preventDefault();
          if (claim) return;
          // nothing to claim yet: send them back to the field instead of an empty celebration
          if (!slug) return input.current?.focus();
          // the veil starts exactly over the pill, so it reads as the pill opening up
          const r = form.current!.getBoundingClientRect();
          const clip = `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px round 20px)`;
          setClaim({ slug, clip, needsAuth: !signedIn() });
        }}
        className={
          light
            ? // solid white over the landing sky: a see-through pill turned grey-blue and dulled the text and the lime button
              "flex w-full max-w-[440px] items-center gap-1.5 rounded-[20px] bg-white p-1.5 shadow-[0_14px_34px_-10px_rgb(4_40_80/0.45)] transition-shadow focus-within:shadow-[0_0_0_4px_rgb(150_255_67/0.7),0_14px_34px_-10px_rgb(4_40_80/0.45)]"
            : "flex w-full max-w-[440px] items-center gap-1.5 rounded-[20px] bg-white/[0.06] p-1.5 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.1)] transition-shadow focus-within:shadow-[inset_0_0_0_1px_rgb(150_255_67/0.55),0_0_0_4px_rgb(150_255_67/0.12)]"
        }
      >
        <label className="flex min-w-0 flex-1 cursor-text items-center pl-3.5 text-[16px]">
          <span className="sr-only">Choose your page name</span>
          <input
            ref={input}
            value={slug}
            onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 30))}
            placeholder="yourname"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="go"
            size={Math.max(slug.length, 8)}
            // the whole pill shows the focus ring, so the field itself drops the global outline
            style={{ fieldSizing: "content", outline: "none" } as React.CSSProperties}
            className={`max-w-[18ch] min-w-[2ch] bg-transparent font-semibold ${light ? "text-[#0b0b0b] placeholder:text-[#5f6672]" : "text-white placeholder:text-white/35"}`}
          />
          <span className={`truncate ${light ? "text-[#5f6672]" : "text-white/45"}`}>.sck.bio</span>
        </label>
        <button
          type="submit"
          className={`ui-press inline-flex h-12 shrink-0 items-center gap-2 rounded-[14px] bg-[#96ff43] px-5 text-[15px] font-semibold text-[#0b0b0b] ${
            // on white the lime needs an edge of its own (deep Solo green) to read as a button
            light ? "shadow-[inset_0_0_0_1px_rgb(55_113_15/0.45),inset_0_-2px_0_rgb(55_113_15/0.35)]" : "shadow-[inset_0_-2px_0_rgb(0_0_0/0.12)]"
          }`}
        >
          Claim <ArrowRight className="size-4" />
        </button>
      </form>
      {claim &&
        createPortal(
          <ClaimVeil
            {...claim}
            onDone={() => router.push(`/editor?slug=${encodeURIComponent(claim.slug)}`)}
            onClose={() => {
              setClaim(null);
              input.current?.focus();
            }}
          />,
          document.body,
        )}
    </>
  );
}
