"use client";

import { ArrowUpRight } from "@/components/icons";
import { toast } from "sonner";
import type { UiPrefs } from "../editor/prefs";
import { SoloMark } from "../solo-logo";

/**
 * Home's Pro card, in the style picked in Preferences › Pro card. Same words in every style; each one is a different
 * build, not a recolour. Colours, corners and type come from the theme's tokens, so every style works in every theme.
 * "auto" is handled by the caller (KitHome draws Night, DebitHome its teal card).
 */
export type ProStyle = Exclude<UiPrefs["proCard"], "auto">;

const HEADLINE = "Pro is free any month you close a deal on Solo.";
const PERKS = ["5% deal fee instead of 8%", "DM automation on stories and lives", "Link analytics and custom domain"];
const seePro = () => toast("Pro is ₹299 a month", { description: "Waived for any month you close a deal on Solo." });

/** The bolt from the Solo mark (solo-logo SoloMark), alone. viewBox "13 8 25 34". */
const BOLT =
  "M34.3935 10.6074C34.8683 9.812 33.8919 9.0402 33.2119 9.5723L14.7412 24.0351C14.1472 24.4701 14.3755 25.2848 14.9941 25.4473L23.1465 27.5889L16.6084 39.3828C16.131 40.1789 17.1096 40.9512 17.79 40.417L36.3027 25.9219C36.8085 25.5241 36.6461 24.7176 36.0078 24.5478L27.8652 22.3916L34.3935 10.6074Z";
const Bolt = ({ className = "" }: { className?: string }) => (
  <svg aria-hidden viewBox="13 8 25 34" className={className}>
    <path d={BOLT} fill="currentColor" />
  </svg>
);

export function ProCard({ style }: { style: ProStyle }) {
  if (style === "block") return <Block />;
  if (style === "ticket") return <Ticket />;
  if (style === "strip") return <Strip />;
  if (style === "quiet") return <Quiet />;
  return <Night />;
}

/** Night: the dark card, three perks with Solo bolts, the brand button */
function Night() {
  return (
    <div className="pro-card relative overflow-hidden rounded-2xl border border-ui-line bg-[#0b0b0b] p-5 text-white">
      <p className="display relative max-w-[24ch] font-heading text-[22px] leading-tight font-semibold tracking-tight">{HEADLINE}</p>
      <ul className="relative mt-3 flex flex-col gap-1.5 text-[13px] text-white/70">
        {PERKS.map((t, i) => (
          <li key={t} className="flex items-center gap-2">
            <SoloMark className="pro-li-bolt size-4 shrink-0" style={{ ["--i" as string]: i }} />
            {t}
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={seePro}
        className="pro-cta ui-press relative mt-4 inline-flex h-10 items-center gap-1.5 rounded-xl bg-ui-brand px-4 text-sm font-semibold text-[var(--ui-brand-ink,#000)]"
      >
        <Bolt className="pro-cta-bolt h-3.5 w-3" />
        See Pro <ArrowUpRight className="size-4" />
      </button>
    </div>
  );
}

/** Block: the theme's accent as one loud block, a big headline, a big bolt bleeding off the corner */
function Block() {
  return (
    <div className="pro-block relative overflow-hidden rounded-2xl bg-ui-accent p-5 text-ui-accent-ink sm:p-6">
      <Bolt className="pointer-events-none absolute -top-6 -right-5 h-40 w-28 rotate-12 opacity-[0.12]" />
      <p className="display relative max-w-[16ch] font-heading text-[28px] leading-[1.02] font-extrabold tracking-[-0.03em]">{HEADLINE}</p>
      <ul className="relative mt-4 flex flex-col gap-1 text-[13.5px] font-medium opacity-75">
        {PERKS.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      <button
        type="button"
        onClick={seePro}
        className="pro-cta ui-press relative mt-5 inline-flex h-11 items-center gap-1.5 rounded-xl bg-[var(--ui-accent-ink)] px-5 text-[15px] font-bold text-ui-accent"
      >
        See Pro <ArrowUpRight className="size-4" />
      </button>
    </div>
  );
}

/** Ticket: a coupon. An accent stub with the bolt, a perforated cut with notches, the offer on the body */
function Ticket() {
  return (
    <div className="pro-ticket relative flex overflow-hidden rounded-2xl bg-ui-panel shadow-[inset_0_0_0_1px_var(--ui-line)]">
      <div className="flex w-[84px] shrink-0 flex-col items-center justify-center gap-1 bg-ui-accent text-ui-accent-ink">
        <Bolt className="h-7 w-5" />
        <span className="text-[11px] font-bold tracking-[0.16em] uppercase">Pro</span>
      </div>
      {/* the perforation: a dashed cut between stub and body */}
      <span aria-hidden className="w-0 border-l-2 border-dashed border-ui-line" />
      <div className="flex min-w-0 flex-1 flex-col gap-3 p-4">
        <p className="font-heading text-[16px] leading-snug font-semibold tracking-[-0.01em] text-balance">{HEADLINE}</p>
        <p className="text-[12.5px] leading-snug text-ui-muted">{PERKS.join(" · ")}</p>
        <button type="button" onClick={seePro} className="ui-press inline-flex h-9 items-center gap-1 self-start rounded-xl bg-ui-ink px-3.5 text-[13px] font-semibold text-ui-bg">
          See Pro <ArrowUpRight className="size-3.5" />
        </button>
      </div>
    </div>
  );
}

/** Strip: one slim row, the bolt in an accent disc, the headline, a round arrow. The perks wait behind the tap */
function Strip() {
  return (
    <button type="button" onClick={seePro} className="ui-card ui-press group flex w-full items-center gap-3 rounded-2xl border border-ui-line bg-ui-panel py-3 pr-3 pl-3 text-left">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-ui-accent text-ui-accent-ink">
        <Bolt className="h-5 w-3.5" />
      </span>
      <span className="min-w-0 flex-1 text-[14px] leading-snug font-semibold">{HEADLINE}</span>
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-ui-sunken transition-transform duration-200 group-hover:translate-x-0.5">
        <ArrowUpRight className="size-4" />
      </span>
    </button>
  );
}

/** Quiet: a plain card that doesn't shout. The perks as small chips, a text link to see more */
function Quiet() {
  return (
    <div className="ui-card flex flex-col gap-3 rounded-2xl border border-ui-line bg-ui-panel p-5">
      <p className="font-heading text-[17px] leading-snug font-semibold tracking-[-0.01em]">{HEADLINE}</p>
      <div className="flex flex-wrap gap-1.5">
        {PERKS.map((t) => (
          <span key={t} className="rounded-full bg-ui-sunken px-2.5 py-1 text-[12px] font-medium text-ui-muted">
            {t}
          </span>
        ))}
      </div>
      <button type="button" onClick={seePro} className="group inline-flex items-center gap-1 self-start text-[13.5px] font-semibold underline-offset-4 hover:underline">
        See Pro <ArrowUpRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </button>
    </div>
  );
}
