"use client";

import Image from "next/image";
import { useState } from "react";
import s from "./flow.module.css";

type Step = { id: string; icon: string; title: string; note: string; more: string[] };

const BIO: Step = {
  id: "bio",
  icon: "bio-page",
  title: "Bio",
  note: "The creator's sck.bio page",
  more: [
    "The creator shares one link: name.sck.bio",
    "Brands see audience, reach and past work at a glance",
    "Reach out opens a chat with the creator",
  ],
};
const CHAT: Step = {
  id: "chat",
  icon: "inbox",
  title: "Chat",
  note: "Brand and creator, one on one",
  more: [
    "Verified brands message the creator on the web, no app needed",
    "They agree on the idea, timing and price",
    "When both are ready, the brand starts a deal",
  ],
};
const DEAL: Step[] = [
  {
    id: "brief",
    icon: "deals",
    title: "Brief",
    note: "Brand sends the brief",
    more: [
      "Deliverables, deadline and price in one place",
      "The brand pays into escrow up front",
      "The creator accepts and starts the work",
    ],
  },
  {
    id: "payout",
    icon: "payouts",
    title: "Payout",
    note: "Creator gets paid",
    more: [
      "The creator submits the work in the deal",
      "The brand reviews and approves it",
      "Escrow releases the money to the creator",
    ],
  },
];

function Node({ step, open, onToggle }: { step: Step; open: boolean; onToggle: () => void }) {
  const panel = `${step.id}-more`;
  return (
    <div className={s.node} data-open={open || undefined}>
      <button type="button" className={s.head} aria-expanded={open} aria-controls={panel} onClick={onToggle}>
        <Image className={s.icon} src={`${process.env.NEXT_PUBLIC_BASE_PATH}/icons/butter/${step.icon}.png`} alt="" width={48} height={48} />
        <span className={s.text}>
          <span className={s.title}>{step.title}</span>
          <span className={s.note}>{step.note}</span>
        </span>
        <svg className={s.chev} viewBox="0 0 24 24" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      <div id={panel} className={s.more} inert={!open}>
        <div className={s.moreInner}>
          <ul className={s.list}>
            {step.more.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function Arrow() {
  return (
    <svg className={s.arrow} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3v17m0 0-6-6m6 6 6-6" />
    </svg>
  );
}

export function Flow() {
  const [open, setOpen] = useState<string | null>(null);
  const node = (step: Step) => (
    <Node step={step} open={open === step.id} onToggle={() => setOpen(open === step.id ? null : step.id)} />
  );
  return (
    <ol className={s.flow}>
      <li>{node(BIO)}</li>
      <li aria-hidden="true"><Arrow /></li>
      <li>{node(CHAT)}</li>
      <li aria-hidden="true"><Arrow /></li>
      <li className={s.deal}>
        <span className={s.dealTag}>Deal</span>
        {node(DEAL[0])}
        <Arrow />
        {node(DEAL[1])}
      </li>
    </ol>
  );
}
