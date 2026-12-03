import Image from "next/image";
import s from "./flow.module.css";

// Internal explainer: the core product flow, nothing else.
export const metadata = {
  title: "Product flow · Solo",
  robots: { index: false, follow: false },
};

type Step = { icon: string; title: string; note: string };

const BIO: Step = { icon: "bio-page", title: "Bio", note: "The creator's sck.bio page" };
const CHAT: Step = { icon: "inbox", title: "Chat", note: "Brand and creator, one on one" };
const DEAL: Step[] = [
  { icon: "brief", title: "Brief", note: "Brand sends the brief" },
  { icon: "payouts", title: "Payout", note: "Creator gets paid" },
];

function Node({ step }: { step: Step }) {
  return (
    <div className={s.node}>
      <Image className={s.icon} src={`/icons/brand3d/${step.icon}.png`} alt="" width={48} height={48} />
      <div>
        <div className={s.title}>{step.title}</div>
        <div className={s.note}>{step.note}</div>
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

export default function FlowchartPage() {
  return (
    <main className={s.page}>
      <h1 className={s.h1}>Product flow</h1>
      <ol className={s.flow}>
        <li><Node step={BIO} /></li>
        <li aria-hidden="true"><Arrow /></li>
        <li><Node step={CHAT} /></li>
        <li aria-hidden="true"><Arrow /></li>
        <li className={s.deal}>
          <span className={s.dealTag}>Deal</span>
          <Node step={DEAL[0]} />
          <Arrow />
          <Node step={DEAL[1]} />
        </li>
      </ol>
    </main>
  );
}
