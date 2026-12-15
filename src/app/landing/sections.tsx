import Image from "next/image";
import Link from "next/link";
import { Check, ChevronLeft, FileText, Lock, Mail, UserPlus } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { IPhoneFrame } from "@/components/editor/iphone-frame";
import { VerifiedSeal } from "@/components/solo/verified-seal";
import { SAMPLE } from "@/lib/sample";
import { InView } from "./in-view";
import { LivePage } from "./live-page";
import { TILE } from "./soft-art";
import { Pals } from "./pals";

const v = (o: Record<string, string | number>) => o as CSSProperties;
const yt = (id: string) => `${process.env.NEXT_PUBLIC_BASE_PATH}/demo/work/yt-${id}.jpg`;

/** Everything under the hero: a sheet that rises out of the cloud bank, one chapter per thing the kit does. */
export function LandingSections() {
  return (
    <div className="lp-sheet relative z-20 -mt-[110px] sm:-mt-[200px] rounded-b-[36px] sm:rounded-b-[48px]">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <p className="lp-rise mx-auto max-w-[24ch] pt-16 text-center text-[clamp(2rem,5vw,3.5rem)] leading-[1.02] font-semibold tracking-[-0.04em] text-balance sm:pt-32">
          One link out front. <span className="lp-muted block">The whole business behind it.</span>
        </p>
        <Pals />

        <PageChapter />
      </div>
      <DmChapter />
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <StoreChapter />
        <DealsChapter />
        <Footer />
      </div>
    </div>
  );
}

function Heading({ children, sub, className = "" }: { children: ReactNode; sub: string; className?: string }) {
  return (
    <div className={`lp-rise ${className}`}>
      <h2 className="text-[clamp(2.25rem,5.2vw,4rem)] leading-[0.98] font-semibold tracking-[-0.045em] text-balance">{children}</h2>
      <p className="lp-muted mt-5 max-w-[40ch] text-[17px] leading-relaxed font-medium text-pretty">{sub}</p>
    </div>
  );
}

/* ── 01 · the page: the real thing, live, in every look ── */
function PageChapter() {
  return (
    <section aria-labelledby="lp-page" className="pt-12 sm:pt-24">
      <LivePage>
        <div id="lp-page">
          <Heading sub="Your work, reach and wins, laid out the way brands read. Pick a look and publish in one sitting.">
            A page that gets you booked.
          </Heading>
        </div>
      </LivePage>
    </section>
  );
}

/* ── 02 · DM automation: a comment becomes a sale, played once as it comes into view ── */
function DmChapter() {
  return (
    <section aria-labelledby="lp-dm" className="px-3 pt-28 sm:px-4 sm:pt-40">
      <div className="lp-dark relative mx-auto max-w-[1240px] overflow-hidden rounded-[32px] px-5 pt-14 sm:rounded-[40px] sm:px-12 sm:pt-20 lg:px-16">
        <div className="grid gap-12 lg:grid-cols-[1fr_minmax(0,560px)] lg:items-center lg:gap-8">
          <div id="lp-dm" className="lg:-mt-14">
            <Heading sub="Someone comments GUIDE on your reel. Solo replies with the link, takes the payment and sends the file.">
              Comment a word. Get paid in the DM.
            </Heading>
            <ul className="mt-8 flex flex-wrap gap-1.5 text-[13px] font-semibold sm:mt-9 sm:gap-2 sm:text-[14px]">
              {(
                [
                  [UserPlus, "Follow to unlock"],
                  [Mail, "Email capture"],
                  [Lock, "Brand deal codes"],
                ] as const
              ).map(([Icon, label]) => (
                <li key={label} className="lp-chip inline-flex h-8 items-center gap-1.5 rounded-full px-3 sm:h-9 sm:gap-2 sm:px-3.5">
                  <Icon className="size-4 opacity-70" /> {label}
                </li>
              ))}
            </ul>
          </div>

          {/* the phone runs off the panel's foot; the comment that started it straddles its left edge */}
          <InView className="lp-dm relative mx-auto h-[500px] w-full max-w-[560px] sm:h-[560px]">
            <div className="absolute top-0 left-1/2 h-[640px] w-[312px] -translate-x-1/2 sm:h-[800px] sm:w-[392px] lg:right-0 lg:left-auto lg:translate-x-0">
              <IPhoneFrame barBg="#ffffff" barInk="#0b0b0b" still>
                <DmScreen />
              </IPhoneFrame>
            </div>
            <CommentCard />
          </InView>
        </div>
      </div>
    </section>
  );
}

function CommentCard() {
  return (
    <div className="dm-k lp-comment absolute top-[300px] -left-6 z-10 hidden w-[236px] rounded-[20px] bg-white p-2 text-[#0b0b0b] lg:block" style={v({ "--t": "0ms" })}>
      <div className="relative overflow-hidden rounded-[12px]">
        <Image src={yt("eYBEJBfq_Zs")} alt="" width={440} height={248} className="aspect-video w-full object-cover" />
      </div>
      <div className="flex items-center gap-2.5 px-1.5 pt-3 pb-1.5">
        <Image src={`${process.env.NEXT_PUBLIC_BASE_PATH}/demo/people/ishita.jpg`} alt="" width={56} height={56} className="size-7 shrink-0 rounded-full object-cover" />
        <p className="min-w-0 text-[13px] leading-tight">
          <span className="font-semibold">ishita.k</span> <span className="font-bold tracking-wide">GUIDE</span>
        </p>
      </div>
      <p className="dm-k flex items-center gap-1.5 px-1.5 pb-1.5 text-[12px] font-semibold text-[#2f7a12]" style={v({ "--t": "2900ms" })}>
        <Check className="size-3.5" strokeWidth={3} /> Bought in the DM · ₹199
      </p>
    </div>
  );
}

/** A DM thread, seen from the fan's phone. Real words only on what the story is about. */
function DmScreen() {
  return (
    <div className="flex h-full flex-col bg-white pt-[62px] text-[#0b0b0b]" style={{ fontFamily: "var(--font-sans)" }}>
      <div className="flex items-center gap-2.5 border-b border-black/[0.06] px-4 pb-3">
        <ChevronLeft className="size-6 shrink-0" />
        <Image src={SAMPLE.profile.avatar} alt="" width={72} height={72} className="size-9 rounded-full object-cover" />
        <div className="min-w-0 leading-tight">
          <p className="text-[16px] font-semibold">mrwhosetheboss</p>
          <p className="text-[12.5px] text-black/45">Arun Maini</p>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 px-3.5 pt-5 pb-3">
        <p className="dm-k mb-2 self-center rounded-full bg-black/[0.05] px-3 py-1 text-[12px] font-medium text-black/55" style={v({ "--t": "300ms" })}>
          You commented &ldquo;GUIDE&rdquo; on a reel
        </p>
        <Bubble t={900}>Here&rsquo;s the guide you asked for 📱</Bubble>
        <div className="dm-k w-[78%] overflow-hidden rounded-[22px] bg-[#f1f1f2]" style={v({ "--t": "1500ms" })}>
          <Image src={`${process.env.NEXT_PUBLIC_BASE_PATH}/demo/work/phone.jpg`} alt="" width={560} height={315} className="aspect-video w-full object-cover" />
          <div className="p-3">
            <p className="text-[15px] leading-snug font-semibold">Budget phone buying guide 2027</p>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-[15px] font-semibold tabular-nums">₹199</span>
              <span className="dm-press inline-flex h-9 items-center rounded-full bg-[#96ff43] px-4 text-[14px] font-semibold text-[#0b0b0b]">Get it</span>
            </div>
          </div>
        </div>
        <div className="dm-k flex w-[78%] items-center gap-3 rounded-[22px] bg-[#f1f1f2] p-3" style={v({ "--t": "3200ms" })}>
          <span className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-white">
            <FileText className="size-5" />
          </span>
          <span className="min-w-0 leading-tight">
            <span className="block truncate text-[14px] font-semibold">budget-phone-guide.pdf</span>
            <span className="mt-0.5 flex items-center gap-1 text-[12.5px] font-medium text-[#2f7a12]">
              <Check className="size-3.5" strokeWidth={3} /> Paid ₹199
            </span>
          </span>
        </div>
        <p className="dm-k mt-1 max-w-[78%] self-end rounded-[22px] bg-[#0b0b0b] px-4 py-2.5 text-[15px] leading-snug text-white" style={v({ "--t": "4000ms" })}>
          that was quick, thank you!! 🙌
        </p>
      </div>

    </div>
  );
}

function Bubble({ t, children }: { t: number; children: ReactNode }) {
  return (
    <p className="dm-k max-w-[78%] self-start rounded-[22px] bg-[#f1f1f2] px-4 py-2.5 text-[15px] leading-snug" style={v({ "--t": `${t}ms` })}>
      {children}
    </p>
  );
}

/* ── 03 · the store: small things, fanned out like a hand of cards ── */
const OFFERS = [
  { title: "Lightroom presets", price: "₹499", img: `${process.env.NEXT_PUBLIC_BASE_PATH}/demo/work/desk.jpg`, x: -2, r: -9, y: 46 },
  { title: "Ask me anything tech", price: "₹299", art: "bolt", x: -1, r: -4.5, y: 12 },
  { title: "Budget phone buying guide 2027", price: "₹199", img: `${process.env.NEXT_PUBLIC_BASE_PATH}/demo/work/phone.jpg`, x: 0, r: 0, y: 0, focus: true },
  { title: "1:1 setup consult", price: "₹1,499", art: "phone", meta: "30 min", x: 1, r: 4.5, y: 12 },
  { title: "Buy me a chai", price: "₹50", art: "chai", x: 2, r: 9, y: 46 },
] as const;

function StoreChapter() {
  return (
    <section aria-labelledby="lp-store" className="pt-28 sm:pt-40">
      <div id="lp-store" className="flex flex-col items-center text-center">
        <Heading className="flex flex-col items-center" sub="Guides, presets, a call, a paid question. Each one a link in your bio, paid straight to your bank.">
          Sell the small things.
        </Heading>
      </div>
      <InView className="lp-fan no-scrollbar relative mx-auto mt-10 max-w-[1100px] sm:mt-14 lg:h-[360px]" threshold={0.5}>
        {OFFERS.map((o) => (
          <div
            key={o.title}
            className={`lp-card absolute top-0 left-1/2 w-[210px] rounded-[24px] p-2 sm:w-[232px] ${"focus" in o ? "lp-card-focus" : ""}`}
            // nearer the centre = nearer the front
            style={v({ "--x": o.x, "--r": `${o.r}deg`, "--y": `${o.y}px`, "--i": Math.abs(o.x), zIndex: 3 - Math.abs(o.x) })}
          >
            {"img" in o ? (
              <Image src={o.img} alt="" width={464} height={348} className="aspect-[4/3] w-full rounded-[16px] object-cover" />
            ) : (
              // the tile holds its 4:3 like the photos do; the art sizes itself inside it, never the other way round
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[16px]" style={{ background: TILE[o.art].bg }}>
                {TILE[o.art].art}
              </div>
            )}
            <div className="px-2 pt-3.5 pb-2 text-left">
              <p className="line-clamp-2 min-h-[2.5em] text-[15px] leading-tight font-semibold">{o.title}</p>
              {/* one fixed-height row, Buy button or not, so every card is the same height */}
              <div className="mt-3 flex h-8 items-center justify-between">
                <span className="text-[15px] font-semibold tabular-nums">{o.price}</span>
                {"focus" in o ? (
                  <span className="inline-flex h-8 items-center rounded-full bg-[#96ff43] px-3.5 text-[13px] font-semibold text-[#0b0b0b]">Buy</span>
                ) : (
                  "meta" in o && <span className="lp-muted text-[13px] font-medium">{o.meta}</span>
                )}
              </div>
            </div>
          </div>
        ))}
      </InView>
    </section>
  );
}

/* ── 04 · brands and money: two tiles, one story each ── */
const STEPS = [
  { label: "Brief accepted" },
  { label: "Fee held for you" },
  { label: "Reel goes live" },
  { label: "Paid out", amount: "₹1,20,000" },
];

function DealsChapter() {
  return (
    <section aria-label="Brand deals" className="grid gap-4 pt-28 sm:pt-40 md:grid-cols-2">
      <article className="lp-tile flex flex-col overflow-hidden rounded-[32px]">
        <div className="lp-rise p-7 sm:p-10">
          <h2 className="text-[clamp(1.75rem,3.2vw,2.5rem)] leading-[1.02] font-semibold tracking-[-0.04em] text-balance">Brands write to you here.</h2>
          <p className="lp-muted mt-3 max-w-[34ch] text-[16px] leading-relaxed font-medium text-pretty">They verify first, so your inbox is briefs, not spam.</p>
        </div>
        {/* a thread, cropped by the tile's foot: the brief arrives, they type, you say yes, the brief lands (once) */}
        <InView className="lp-thread lp-window mx-5 mt-auto -mb-6 rounded-t-[22px] p-4 pb-10 sm:mx-10">
          <div className="flex items-center gap-2.5 pb-4">
            <Image src={`${process.env.NEXT_PUBLIC_BASE_PATH}/demo/brands/boat.png`} alt="" width={64} height={64} className="size-8 rounded-full bg-white object-contain" />
            <span className="flex items-center gap-1 text-[15px] font-semibold">
              boAt <VerifiedSeal size={18} />
            </span>
          </div>
          <div className="flex flex-col gap-2 text-[14.5px] leading-snug">
            <p className="th-k lp-bubble max-w-[85%] self-start rounded-[18px] px-3.5 py-2.5" style={v({ "--t": "250ms" })}>
              Loved the earbuds video. Up for a launch reel on 10 Jan?
            </p>
            {/* the reply and its typing dots share one spot, so nothing jumps when one becomes the other */}
            <div className="grid justify-items-end">
              <span className="th-typing col-start-1 row-start-1 inline-flex h-10 items-center gap-1 rounded-[18px] bg-[#0b0b0b] px-4">
                <i /> <i /> <i />
              </span>
              <p className="th-k col-start-1 row-start-1 max-w-[85%] rounded-[18px] bg-[#0b0b0b] px-3.5 py-2.5 text-white" style={v({ "--t": "1700ms" })}>
                Yes! Send the brief over.
              </p>
            </div>
            <p className="th-k lp-bubble inline-flex items-center gap-2 self-start rounded-[14px] px-3 py-2 text-[13.5px] font-semibold" style={v({ "--t": "2500ms" })}>
              <FileText className="size-4" /> Launch brief · 1 reel
            </p>
          </div>
        </InView>
      </article>

      <article className="lp-tile flex flex-col overflow-hidden rounded-[32px]">
        <div className="lp-rise p-7 sm:p-10">
          <h2 className="text-[clamp(1.75rem,3.2vw,2.5rem)] leading-[1.02] font-semibold tracking-[-0.04em] text-balance">Paid when you deliver.</h2>
          <p className="lp-muted mt-3 max-w-[34ch] text-[16px] leading-relaxed font-medium text-pretty">The fee is held before you start and released when the work is live.</p>
        </div>
        <InView className="lp-steps lp-window mx-5 mt-auto -mb-6 rounded-t-[22px] p-5 pb-10 sm:mx-10">
          {/* the deal walks itself through: each step ticks in turn as the rail fills down to it, ending paid */}
          <ol className="relative flex flex-col gap-5">
            <span aria-hidden className="lp-rail absolute top-3 bottom-3 left-[13px] w-0.5 rounded-full" />
            <span aria-hidden className="lp-rail-fill absolute top-3 bottom-3 left-[13px] w-0.5 rounded-full" />
            {STEPS.map((s, i) => (
              <li key={s.label} className="lp-step relative flex items-center gap-3.5 text-[15px] font-semibold" style={v({ "--i": i })}>
                <span className="lp-dot-next relative z-10 grid size-7 shrink-0 place-items-center rounded-full">
                  <span
                    className={`lp-dot-fill absolute inset-0 grid place-items-center rounded-full ${s.amount ? "bg-[#96ff43] text-[#0b0b0b]" : "lp-dot-ink"}`}
                  >
                    <Check className="size-3.5" strokeWidth={3} />
                  </span>
                </span>
                <span className="lp-step-label">{s.label}</span>
                {s.amount && (
                  <span className="lp-step-amount ml-auto rounded-full bg-[#96ff43] px-2.5 py-1 text-[13px] font-semibold text-[#0b0b0b] tabular-nums">
                    {s.amount}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </InView>
      </article>
    </section>
  );
}

function Footer() {
  return (
    <footer className="lp-muted flex flex-col items-center justify-between gap-3 py-14 text-[14px] font-medium sm:flex-row">
      <span>Solo Creator Kit</span>
      <nav className="flex gap-6">
        <Link href={`/${SAMPLE.slug}`} className="hover:underline">
          Live example
        </Link>
        <Link href="/kit" className="hover:underline">
          Open your kit
        </Link>
      </nav>
    </footer>
  );
}
