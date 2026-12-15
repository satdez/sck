import Image from "next/image";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { SAMPLE } from "@/lib/sample";
import { CoinFavicon } from "@/components/coin-favicon";
import { CoinO } from "@/components/coin-o";
import { HomeLogo } from "@/components/home-logo";
import { ChromePrefs } from "@/components/solo/chrome";
import { SoloLogo } from "@/components/solo-logo";
import { ClaimForm } from "./claim-form";
import { type FaceShape, faceMask } from "./face-shapes";
import { LandingSections } from "./landing/sections";
import { SmoothScroll } from "./landing/smooth-scroll";

// The sky (Gemini, watermark cropped): day, and night when the app theme is dark (Preferences › Light / Dark / System,
// applied by <ChromePrefs> as html[data-ui-dark]). The CSS sky under it shows while it loads. The cloud layer
// (.lp-clouds in globals.css) swaps with it.
const SKY = `${process.env.NEXT_PUBLIC_BASE_PATH}/landing/sky.webp`;
const SKY_NIGHT = `${process.env.NEXT_PUBLIC_BASE_PATH}/landing/sky-night.webp`;

// Creators floating around the hero. x/y are % of the hero box; r = tilt; s = size (px); d = float phase (s);
// z = parallax depth (1 far, drifts with the sky; 3 near, rushes past). Bigger faces sit nearer.
const FLOATERS = [
  { src: `${process.env.NEXT_PUBLIC_BASE_PATH}/demo/people/ananya.jpg`, shape: "clover", x: 10, y: 10, r: -8, s: 84, d: 0, z: 3 },
  { src: `${process.env.NEXT_PUBLIC_BASE_PATH}/demo/people/kabir.jpg`, shape: "circle", x: 4, y: 52, r: 0, s: 64, d: 1.6, z: 2 },
  { src: `${process.env.NEXT_PUBLIC_BASE_PATH}/demo/people/meghna.jpg`, shape: "arch", x: 17, y: 86, r: -5, s: 62, d: 3.1, z: 1 },
  { src: `${process.env.NEXT_PUBLIC_BASE_PATH}/demo/people/rohan.jpg`, shape: "flower", x: 89, y: 8, r: 10, s: 78, d: 0.8, z: 2 },
  { src: `${process.env.NEXT_PUBLIC_BASE_PATH}/demo/people/tara.jpg`, shape: "pill", x: 96, y: 46, r: -7, s: 74, d: 2.4, z: 3 },
  { src: `${process.env.NEXT_PUBLIC_BASE_PATH}/demo/people/vikram.jpg`, shape: "cookie", x: 83, y: 84, r: 0, s: 60, d: 3.8, z: 1 },
] satisfies { shape: FaceShape; [k: string]: unknown }[];

// back to front: the side phones fan out behind the centre one
const PHONES = [{ slot: "left" }, { slot: "right" }, { slot: "center" }] as const;

export default function Home() {
  return (
    <div className="app lp relative isolate min-h-dvh overflow-clip text-white">
      <CoinFavicon />
      <SmoothScroll />
      {/* the app theme prefs (light/dark/system, tone) apply here too, so the sky and the claim screen match the app */}
      <ChromePrefs />

      {/* ── sky ── */}
      {/* pinned to the window and drifting up at ~30% of the scroll (the far layer of the parallax), so the page scrolls
          over it and the phones rise out of its clouds.
          Both skies are lazy, so the hidden one (display: none) is never fetched. */}
      <div aria-hidden className="lp-sky lp-drift pointer-events-none fixed inset-x-0 top-0 -z-10">
        <Image src={SKY} alt="" fill loading="lazy" sizes="100vw" className="lp-day object-cover object-bottom" />
        <Image src={SKY_NIGHT} alt="" fill loading="lazy" sizes="100vw" className="lp-night object-cover object-bottom" />
      </div>

      <header className="relative z-20 mx-auto flex max-w-6xl items-center justify-between px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-2 sm:px-6">
        <HomeLogo />
        <nav className="flex items-center gap-1 sm:gap-2">
          <Link
            href={`/${SAMPLE.slug}`}
            className="hidden h-10 items-center rounded-xl px-3.5 text-sm font-semibold text-white underline-offset-4 hover:underline sm:inline-flex"
          >
            Live example
          </Link>
          {/* the whole suite (page, inbox, deals, store), not just the page editor */}
          <Link
            href="/kit"
            className="ui-press group inline-flex h-10 items-center gap-1.5 rounded-xl bg-white px-4 text-sm font-semibold text-[#0b0b0b] shadow-[0_6px_18px_-6px_rgb(16_52_96/0.35)]"
          >
            Open your kit
            <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </nav>
      </header>

      {/* bottom padding = scroll runway: you scroll down into the cloud bank, which gives the parallax room to play */}
      <main className="relative mx-auto max-w-6xl px-5 pb-[12vh] sm:px-6 lg:pb-[20vh]">
        {/* creators drifting around the hero (wide screens only: on phones they'd crowd the headline) */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-6 h-[560px] hidden lg:block">
          {FLOATERS.map((f, i) => (
            <div
              key={f.src}
              className="enter absolute"
              style={{ left: `${f.x}%`, top: `${f.y}%`, ["--i" as string]: 4 + i, translate: "-50% 0" }}
            >
              {/* shadow on the unmasked parent (a mask would clip it); white shape = the rim, photo = same shape inset 3px */}
              {/* the face itself takes the pointer (the layer around it doesn't), so hovering it lifts it a little */}
              <div className={`lp-float lp-face lp-z${f.z} pointer-events-auto`} style={{ ["--d" as string]: `${-f.d}s`, ["--r" as string]: `${f.r}deg` }}>
                <div className="lp-shape lp-face-in bg-white p-[3px]" style={{ width: f.s, height: f.s, ["--mask" as string]: faceMask(f.shape) }}>
                  <Image src={f.src} alt="" width={f.s * 2} height={f.s * 2} className="lp-shape block size-full object-cover" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* ── the ask ── */}
        <section className="lp-copy pointer-events-none relative z-10 flex flex-col items-center [&>*]:pointer-events-auto pt-10 text-center sm:pt-12 lg:pt-14">
          <h1
            aria-label="Your work, your numbers, one link."
            className="lp-title enter max-w-[14ch] text-[clamp(2.9rem,8.4vw,5.25rem)] leading-[0.94] font-semibold tracking-[-0.045em] text-balance lg:max-w-[16ch]"
            style={{ ["--i" as string]: 0 }}
          >
            Your work, your numbers, {/* one toss on load, then only on hover/tap: a constant flip pulls the eye off the headline */}
            <span className="whitespace-nowrap"><CoinO repeat={false} />ne</span> link.
          </h1>
          <p className="lp-sub enter mt-5 max-w-[36ch] text-[17px] leading-relaxed font-medium text-pretty text-white sm:text-lg" style={{ ["--i" as string]: 1 }}>
            The page brands check before they book you. Build it in minutes, drop it in your bio.
          </p>
          <div className="enter pointer-events-none! mt-8 flex w-full flex-col items-center gap-4 [&>*]:pointer-events-auto" style={{ ["--i" as string]: 2 }}>
            <ClaimForm tone="light" />
            <Link
              href={`/${SAMPLE.slug}`}
              className="text-sm font-semibold text-white underline underline-offset-4 sm:hidden"
            >
              See a live example
            </Link>
          </div>
        </section>

        {/* ── three phones rising out of the clouds: separate pre-rendered images (scripts/render-hero.mjs), so each
            gets its own parallax. Positions recreate the old 720 × 760 fan stage, in % (.lp-ph-* in globals.css). ── */}
        <div
          role="img"
          aria-label="Three example creator pages on iPhones"
          className="lp-phones enter relative left-1/2 z-10 -mt-2 aspect-[720/760] w-[min(118vw,640px)] -translate-x-1/2 sm:mt-2"
          style={{ ["--i" as string]: 3 }}
        >
          {PHONES.map((p) => (
            <div key={p.slot} className={`lp-ph lp-ph-${p.slot}`}>
              <Image src={`${process.env.NEXT_PUBLIC_BASE_PATH}/hero/phone-${p.slot}.webp`} alt="" width={760} height={1440} priority sizes="(min-width: 640px) 340px, 60vw" className="lp-ph-img h-auto w-full select-none" draggable={false} />
            </div>
          ))}
        </div>
      </main>

      {/* what the kit does: a sheet that slides up over the cloud bank */}
      <LandingSections />

      {/* the ask again, back on the sky, above the cloud bank */}
      <section className="relative z-20 flex min-h-[82svh] flex-col items-center px-5 pt-[18svh] pb-[max(2rem,env(safe-area-inset-bottom))] text-center">
        <h2 className="lp-title lp-rise text-[clamp(2.5rem,7vw,4.5rem)] leading-[0.96] font-semibold tracking-[-0.045em] text-balance">
          Claim your link.
        </h2>
        <div className="mt-9 flex w-full justify-center">
          <ClaimForm tone="light" />
        </div>
        {/* signed off in the cloud bank: frosted glass with dark ink on the light clouds (.lp-glass flips it at night) */}
        {/* the words and the wordmark share a baseline (the svg's foot is the logo's baseline), and the pair is centred
            on its ink (cap/x-height band), not its line box, so it sits optically in the middle of the pill */}
        <p className="lp-glass mt-auto flex h-9 items-center rounded-full px-4">
          <span className="inline-flex translate-y-[var(--lp-glass-nudge)] items-baseline gap-1.5 text-[13px] leading-none font-semibold">
            <span className="opacity-60">Powered by</span>
            <SoloLogo height={13} color="currentColor" />
          </span>
        </p>
      </section>

      {/* the same sky again, in front of the phones but masked to its cloud bank, so the phones rise out of the clouds */}
      <div aria-hidden className="lp-clouds lp-drift pointer-events-none fixed inset-x-0 top-0 z-10" />
    </div>
  );
}
