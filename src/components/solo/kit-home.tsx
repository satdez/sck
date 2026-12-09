"use client";

import { ChevronRight, Zap } from "@/components/icons";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { inr } from "@/lib/solo/money";
import { nextStep } from "@/lib/solo/stages";
import { openThread, useSolo } from "@/lib/solo/store";
import { DebitHome } from "./debit-home";
import { Obj3D } from "./debit-ui";
import { KitTools } from "./kit-tools";
import { ModeSwitch } from "./mode-switch";
import { useHomeLayout, useProCard, useSkin } from "./skins";
import { ProCard } from "./pro-card";
import { AppShell } from "./shell";
import { BrandMark, Card, Chip } from "./ui";

/** Debit lays Home out its own way (CRED's home) unless a layout is picked in Preferences; every other theme shares this one. */
export function KitHome() {
  const skin = useSkin();
  const layout = useHomeLayout();
  return skin.id === "debit" && layout === "auto" ? <DebitHome /> : <KitHomeDefault />;
}

function KitHomeDefault() {
  const pro = useProCard();
  const s = useSolo((x) => x);
  const router = useRouter();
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
          <div className="flex items-center justify-between gap-4">
            <h1 className="ui-title font-heading text-[clamp(1.75rem,4.5vw,2.25rem)] leading-tight font-semibold tracking-tight">Your Creator Kit</h1>
            <ModeSwitch />
          </div>
          <KitTools />
        </div>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          {/* needs you */}
          <div className="enter flex flex-col gap-3" style={{ ["--i" as string]: 1 }}>
            <Card className="overflow-hidden">
              {questions.length > 0 && (
                <Link href="/kit/store" className="flex items-center gap-3 border-b border-ui-line px-4 py-3.5 transition-colors hover:bg-ui-sunken/60">
                  <span className="ui-ico-flat grid size-10 place-items-center rounded-lg bg-ui-accent text-ui-accent-ink">
                    <Zap className="size-[18px]" />
                  </span>
                  <span className="ui-ico-3d debit-obj-well hidden !size-10">
                    <Obj3D name="high-voltage" size={40} />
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
                <p className="p-5 text-sm text-ui-muted">You&apos;re all caught up.</p>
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
            <ProCard style={pro === "auto" ? "night" : pro} />
          </div>
        </div>

      </div>
    </AppShell>
  );
}
