"use client";

import { ArrowUpRight, ChevronRight, Zap } from "@/components/icons";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { inr } from "@/lib/solo/money";
import { nextStep } from "@/lib/solo/stages";
import { openThread, useSolo } from "@/lib/solo/store";
import { KitTools } from "./kit-tools";
import { SoloMark } from "../solo-logo";
import { Burst } from "./art/burst";
import { ShaderArt } from "./art/shader-art";
import { AppShell } from "./shell";
import { useArtOn } from "./skins";
import { BrandMark, Card, Chip } from "./ui";

/** The bolt from the Solo mark (solo-logo SoloMark), alone. viewBox "13 8 25 34". */
const BOLT =
  "M34.3935 10.6074C34.8683 9.812 33.8919 9.0402 33.2119 9.5723L14.7412 24.0351C14.1472 24.4701 14.3755 25.2848 14.9941 25.4473L23.1465 27.5889L16.6084 39.3828C16.131 40.1789 17.1096 40.9512 17.79 40.417L36.3027 25.9219C36.8085 25.5241 36.6461 24.7176 36.0078 24.5478L27.8652 22.3916L34.3935 10.6074Z";

export function KitHome() {
  const s = useSolo((x) => x);
  const router = useRouter();
  const art = useArtOn();
  const first = s.creator.name.split(" ")[0];
  const names = (brandId: string) => ({ brand: s.brands.find((b) => b.id === brandId)!.name, creator: first });

  const questions = s.orders.filter((o) => o.status === "awaiting");
  const todo = s.threads.map((t) => ({ t, step: nextStep(t, "creator", names(t.brandId)) })).filter((x) => x.step.yours);

  const go = (id: string) => {
    openThread("creator", id);
    router.push("/inbox");
  };

  return (
    <AppShell role="creator">
      <div className="flex flex-col gap-8">
        {/* the kit leads: Home is where you open your tools. Money lives on Payouts. */}
        <div className="enter flex flex-col gap-5" style={{ ["--i" as string]: 0 }}>
          {art ? (
            // ribbons stream in from the right edge and dissolve into the page before they reach the title
            <div className="relative -mx-4 flex h-[118px] items-end overflow-hidden px-4 pb-1 sm:mx-0 sm:h-[136px] sm:rounded-2xl sm:px-0">
              <ShaderArt kind="ribbons" flip surface="--ui-bg" className="kit-ribbons absolute top-0 right-0 h-full w-full sm:w-[78%]" />
              <h1 className="ui-title relative font-heading text-[clamp(1.75rem,4.5vw,2.25rem)] leading-tight font-semibold tracking-tight">Your Creator Kit</h1>
            </div>
          ) : (
            <h1 className="ui-title font-heading text-[clamp(1.75rem,4.5vw,2.25rem)] leading-tight font-semibold tracking-tight">Your Creator Kit</h1>
          )}
          <KitTools />
        </div>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          {/* needs you */}
          <div className="enter flex flex-col gap-3" style={{ ["--i" as string]: 1 }}>
            <Card className="overflow-hidden">
              {questions.length > 0 && (
                <Link href="/kit/store" className="flex items-center gap-3 border-b border-ui-line px-4 py-3.5 transition-colors hover:bg-ui-sunken/60">
                  <span className="grid size-10 place-items-center rounded-lg bg-ui-accent text-ui-accent-ink">
                    <Zap className="size-[18px]" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px] font-semibold">
                      {questions.length} paid question{questions.length === 1 ? "" : "s"}
                    </span>
                    <span className="block truncate text-[13px] text-ui-muted">{inr(questions.reduce((n, o) => n + o.amount, 0))}</span>
                  </span>
                  <ChevronRight className="size-4 shrink-0 text-ui-muted" />
                </Link>
              )}
              {todo.length === 0 ? (
                art ? (
                  <div className="burst-host flex items-center gap-3 py-2 pr-5 pl-2">
                    <Burst size={84} />
                    <p className="text-sm text-ui-muted">You&apos;re all caught up.</p>
                  </div>
                ) : (
                  <p className="p-5 text-sm text-ui-muted">You&apos;re all caught up.</p>
                )
              ) : (
                <ul className="divide-y divide-ui-line">
                  {todo.map(({ t, step }) => {
                    const b = s.brands.find((x) => x.id === t.brandId)!;
                    return (
                      <li key={t.id}>
                        <button type="button" onClick={() => go(t.id)} className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-ui-sunken/60">
                          <BrandMark brand={b} size={40} />
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center gap-2">
                              <span className="truncate text-[14px] font-semibold">{b.name}</span>
                              {t.folder === "requests" && <Chip>Request</Chip>}
                              {t.unread.creator > 0 && <span className="size-2 rounded-full bg-ui-accent shadow-[0_0_0_1px_rgb(0_0_0/0.2)]" />}
                            </span>
                            <span className="block truncate text-[13px] text-ui-muted">{step.text}</span>
                          </span>
                          <ChevronRight className="size-4 shrink-0 text-ui-muted" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Card>
          </div>

          {/* pro */}
          <div className="enter flex flex-col gap-3" style={{ ["--i" as string]: 2 }}>
            <div className="pro-card relative overflow-hidden rounded-2xl border border-ui-line bg-[#0b0b0b] p-5 text-white">
              {art && (
                <>
                  <ShaderArt kind="reeded" className="absolute inset-0 size-full" />
                  {/* the light moves; a scrim on the text side keeps the copy readable whatever frame it's on */}
                  <span aria-hidden className="absolute inset-0 bg-[linear-gradient(100deg,rgb(0_0_0/0.72),rgb(0_0_0/0.4)_50%,transparent_80%)]" />
                </>
              )}
              <p className="display relative max-w-[24ch] font-heading text-[22px] leading-tight font-semibold tracking-tight">
                Pro is free any month you close a deal on Solo.
              </p>
              <ul className="relative mt-3 flex flex-col gap-1.5 text-[13px] text-white/70">
                {["5% deal fee instead of 8%", "DM automation on stories and lives", "Link analytics and custom domain"].map((t, i) => (
                  <li key={t} className="flex items-center gap-2">
                    <SoloMark className="pro-li-bolt size-4 shrink-0" style={{ ["--i" as string]: i }} />
                    {t}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => toast("Pro is ₹299 a month", { description: "Waived for any month you close a Solo deal." })}
                className="pro-cta ui-press relative mt-4 inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#96ff43] px-4 text-sm font-semibold text-black"
              >
                <svg aria-hidden viewBox="13 8 25 34" className="pro-cta-bolt h-3.5 w-3">
                  <path d={BOLT} fill="currentColor" />
                </svg>
                See Pro <ArrowUpRight className="size-4" />
              </button>
            </div>
          </div>
        </div>

      </div>
    </AppShell>
  );
}
