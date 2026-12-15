"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { toast } from "sonner";
import { ArrowUpRight, ChevronRight } from "@/components/icons";
import { fanNet, inr, settled } from "@/lib/solo/money";
import { nextStep } from "@/lib/solo/stages";
import { openThread, useSolo } from "@/lib/solo/store";
import { Obj3D, Pop, type Obj } from "./debit-ui";
import { ModeSwitch } from "./mode-switch";
import { SoloLogo } from "@/components/solo-logo";
import { AppShell } from "./shell";
import { useObjects, useProCard } from "./skins";
import { ProCard } from "./pro-card";

/** object sets with a hero drawing in public/hero-bio */
const HERO_BIO = new Set(["flat", "candy", "spot", "pop", "brand3d", "brandspot", "clay"]);
import { BrandMark, Chip } from "./ui";

/**
 * Creator Kit home in the Debit theme. Same content and order as every other theme's home
 * (title, the kit's tools with live status, coming soon, what needs you, Pro); only the craft is
 * borrowed from CRED: tiles with 3D objects, hairline cards, a serif title, a dark Pro card, a NeoPOP button.
 */
/**
 * Phones: the hero's sky runs up behind the top bar. While the page sits at the top the bar is see-through
 * (html[data-sky="top"], globals.css); the first scroll brings its frosted panel back.
 */
function useSkyBar() {
  useEffect(() => {
    const root = document.documentElement;
    const on = () => root.setAttribute("data-sky", window.scrollY > 4 ? "under" : "top");
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => {
      window.removeEventListener("scroll", on);
      root.removeAttribute("data-sky");
    };
  }, []);
}

export function DebitHome() {
  const pro = useProCard();
  const s = useSolo((x) => x);
  const router = useRouter();
  const objects = useObjects();
  useSkyBar();
  const first = s.creator.name.split(" ")[0];

  const dmSent = s.dmRules.reduce((n, r) => n + r.sent, 0);
  const sold = (k: string) =>
    s.orders.filter((o) => o.kind === k && settled(o));
  const questions = s.orders.filter((o) => o.status === "awaiting");
  const tips = sold("tip");
  const todo = s.threads
    .map((t) => ({
      t,
      step: nextStep(t, "creator", {
        brand: s.brands.find((b) => b.id === t.brandId)!.name,
        creator: first,
      }),
    }))
    .filter((x) => x.step.yours);

  const go = (id: string) => {
    openThread("creator", id);
    router.push("/inbox");
  };

  const tools: {
    name: string;
    obj: Obj;
    href: string;
    meta: ReactNode;
    alert?: boolean;
  }[] = [
    {
      name: "DM automation",
      obj: "robot",
      href: "/kit/dm",
      meta: `${dmSent.toLocaleString("en-IN")} sent`,
    },
    {
      name: "Digital store",
      obj: "package",
      href: "/kit/store",
      meta: `${sold("product").length} sales`,
    },
    {
      name: "Priority DM",
      obj: "high-voltage",
      href: "/kit/store",
      meta: questions.length ? `${questions.length} to answer` : "All answered",
      alert: questions.length > 0,
    },
    {
      name: "Tips",
      obj: "hot-beverage",
      href: "/kit/store",
      meta: tips.length
        ? inr(tips.reduce((n, o) => n + fanNet(o, s.creator.plan), 0))
        : "No tips yet",
    },
  ];

  const soon: { name: string; obj: Obj; pro?: boolean }[] = [
    { name: "Link analytics", obj: "bar-chart", pro: true },
    { name: "Media kit", obj: "page-facing-up" },
    { name: "Content calendar", obj: "spiral-calendar" },
    { name: "Caption writer", obj: "memo" },
  ];

  return (
    <AppShell role="creator">
      <div className="flex flex-col gap-10">
        <div
          className="enter flex flex-col gap-6"
          style={{ ["--i" as string]: 0 }}
        >
          {/* the hero layer: title and the sck.bio page on their own background, bleeding to the screen edges on phones */}
          <section className="debit-hero -mx-4 -mt-6 flex flex-col gap-5 rounded-b-[32px] px-4 pt-6 pb-4 sm:mx-0 sm:mt-0 sm:rounded-[32px] sm:p-4 sm:pt-5">
            <div className="flex items-center justify-between gap-4 sm:px-1">
              <h1 className="ui-title font-heading leading-tight">
                Your Creator Kit
              </h1>
              <ModeSwitch />
            </div>

            <Link
              href="/editor"
              className="debit-dark debit-bio debit-tile group relative flex h-full min-h-[176px] flex-col rounded-[16px] p-5 pr-[44%] sm:p-6 sm:pr-[44%]"
            >
              {/* a hero illustration drawn for each object set (public/hero-bio, cut by scripts/hero/cut.mjs):
                  bigger than a tile icon, kept inside the card */}
              {/* inside the card: stands on its bottom edge, inset from the right, clear of the top */}
              <span aria-hidden className="debit-bio-stage pointer-events-none absolute inset-0 overflow-hidden rounded-[16px]">
                {/* sets without a hero drawing yet (Glass) leave the card plain */}
                {HERO_BIO.has(objects) && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={`${process.env.NEXT_PUBLIC_BASE_PATH}/hero-bio/${objects}.webp`}
                    alt=""
                    draggable={false}
                    className="debit-bio-art absolute right-4 bottom-0 h-[84%] max-w-[42%] object-contain object-right-bottom select-none sm:right-6"
                  />
                )}
              </span>
              <span className="inline-flex items-center gap-2 text-[12px] font-semibold text-white">
                <span className="relative flex size-2">
                  <span className="absolute inset-0 animate-ping rounded-full bg-[#22c55e] opacity-60 [animation-duration:2.4s]" />
                  <span className="relative size-2 rounded-full bg-[#22c55e]" />
                </span>
                Live
              </span>
              <span className="mt-auto pt-8 text-[22px] leading-tight font-semibold sm:text-[26px]">
                sck.bio page
              </span>
              <span className="mt-1 text-[14px] leading-snug break-words text-white">
                {/* let a long address break before the domain, never inside it */}
                <span className="font-semibold text-white">{s.creator.slug}</span>
                <wbr />
                .sck.bio
              </span>
              <span className="debit-bio-btn mt-4 inline-flex h-9 items-center gap-1.5 self-start rounded-full bg-white px-4 text-[13px] font-semibold text-black transition-transform duration-200 group-hover:translate-x-0.5">
                Edit page <ChevronRight className="size-4" />
              </span>
            </Link>
          </section>

          {/* the other four tools, each with its live status underneath */}
          <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {tools.map((t) => (
              <li key={t.name} className="min-w-0">
                <Link
                  href={t.href}
                  className="debit-card debit-tile group relative flex h-full flex-col p-4 sm:p-5"
                >
                  <span className="debit-obj-well">
                    <Obj3D name={t.obj} size={34} />
                  </span>
                  <ChevronRight className="absolute top-5 right-4 size-4 text-ui-muted transition-transform duration-200 group-hover:translate-x-0.5 sm:right-5" />
                  <span className="mt-5 text-[15px] leading-tight font-semibold">
                    {t.name}
                  </span>
                  <span
                    className={`mt-1 text-[13px] leading-snug tabular-nums break-words ${t.alert ? "flex items-center gap-1.5 font-semibold text-ui-ink" : "text-ui-muted"}`}
                  >
                    {t.alert && (
                      <span className="size-1.5 shrink-0 rounded-full bg-[#ee4d37]" />
                    )}
                    {t.meta}
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <section className="flex flex-col gap-2.5">
            <h3 className="px-1 text-[12px] font-semibold text-ui-muted">
              Coming soon
            </h3>
            <div className="flex flex-wrap gap-2.5">
              {soon.map((x) => (
                <span key={x.name} className="debit-chip">
                  <Obj3D name={x.obj} size={26} />
                  {x.name}
                  {x.pro && <span className="debit-tag">Pro</span>}
                </span>
              ))}
            </div>
          </section>
        </div>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          {/* needs you */}
          <div className="enter" style={{ ["--i" as string]: 1 }}>
            <div className="debit-card overflow-hidden">
              {questions.length > 0 && (
                <Link
                  href="/kit/store"
                  className="group flex items-center gap-3.5 border-b border-ui-line px-4 py-4 transition-colors hover:bg-ui-sunken/70"
                >
                  <span className="debit-obj-well !size-11">
                    <Obj3D name="high-voltage" size={28} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-semibold">
                      {questions.length} paid question
                      {questions.length === 1 ? "" : "s"}
                    </span>
                    <span className="block truncate text-[13.5px] text-ui-muted">
                      {inr(questions.reduce((n, o) => n + o.amount, 0))}
                    </span>
                  </span>
                  <ChevronRight className="size-4 shrink-0 text-ui-muted transition-transform duration-200 group-hover:translate-x-0.5" />
                </Link>
              )}
              {todo.length === 0 ? (
                <p className="p-5 text-sm text-ui-muted">
                  You&apos;re all caught up.
                </p>
              ) : (
                <ul className="divide-y divide-ui-line">
                  {todo.map(({ t, step }) => {
                    const b = s.brands.find((x) => x.id === t.brandId)!;
                    return (
                      <li key={t.id}>
                        <button
                          type="button"
                          onClick={() => go(t.id)}
                          className="group flex w-full items-center gap-3.5 px-4 py-4 text-left transition-colors hover:bg-ui-sunken/70"
                        >
                          <BrandMark brand={b} size={44} />
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center gap-2">
                              <span className="truncate text-[15px] font-semibold">
                                {b.name}
                              </span>
                              {t.folder === "requests" && <Chip>Request</Chip>}
                              {t.unread.creator > 0 && (
                                <span
                                  className="size-2 shrink-0 rounded-full bg-[#ee4d37]"
                                  aria-label="Unread"
                                />
                              )}
                            </span>
                            <span className="mt-0.5 block truncate text-[13.5px] text-ui-muted">
                              {step.text}
                            </span>
                          </span>
                          <ChevronRight className="size-4 shrink-0 text-ui-muted transition-transform duration-200 group-hover:translate-x-0.5" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>

          {/* pro: the dark card with a 3D gem tucked in its corner, or the style picked in Preferences › Pro card */}
          <div className="enter" style={{ ["--i" as string]: 2 }}>
            {pro !== "auto" ? <ProCard style={pro} /> : (
            <div className="debit-dark debit-dark--teal relative overflow-hidden rounded-[18px] p-6">
              <Obj3D
                name="gem-stone"
                size={64}
                className="debit-corner-obj absolute top-5 right-5"
              />
              <p className="display pr-16 text-[24px] leading-[1.15] text-balance text-white">
                Pro is free any month you close a deal on Solo.
              </p>
              <ul className="mt-4 flex flex-col gap-2 text-[13.5px] text-white/70">
                {[
                  "5% deal fee instead of 8%",
                  "DM automation on stories and lives",
                  "Link analytics and custom domain",
                ].map((t) => (
                  <li key={t} className="flex items-center gap-2.5">
                    <span className="size-1.5 shrink-0 rotate-45 bg-ui-brand" />
                    {t}
                  </li>
                ))}
              </ul>
              <Pop
                className="mt-5"
                onClick={() =>
                  toast("Pro is ₹299 a month", {
                    description: "Waived for any month you close a Solo deal.",
                  })
                }
              >
                See Pro <ArrowUpRight className="size-4" />
              </Pop>
            </div>
            )}
          </div>
        </div>

        {/* page end: the solo wordmark as a thin outline, only its top half showing, fading where it's cut */}
        <div aria-hidden className="debit-signoff pointer-events-none -mt-2 aspect-[162/44] w-full overflow-hidden select-none">
          <SoloLogo color="transparent" className="block h-auto w-full" height={69} />
        </div>
      </div>
    </AppShell>
  );
}
