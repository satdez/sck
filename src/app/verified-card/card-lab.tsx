"use client";

import { VerifiedSeal } from "@/components/solo/verified-seal";
import { SoloLogo } from "@/components/solo-logo";
import { fmtDay } from "@/lib/solo/money";
import { useSolo } from "@/lib/solo/store";
import css from "./cards.module.css";

/**
 * Three directions for the verified card on a sck.bio page. They differ in object, not just
 * colour: a membership pass, a paid-work receipt and a struck medal.
 */
export function CardLab() {
  const s = useSolo((x) => x);
  const done = s.threads.filter((t) => t.stage === "paid");
  const rated = done.filter((t) => t.rating);
  const rating = rated.length ? (rated.reduce((n, t) => n + (t.rating ?? 0), 0) / rated.length).toFixed(1) : "–";
  const c = s.creator;
  const url = `${c.slug}.sck.bio`;
  const jobs = done.map((t) => ({
    id: t.id,
    brand: s.brands.find((b) => b.id === t.brandId)?.name ?? "",
    day: fmtDay(t.paidAt ?? t.createdAt),
    result: t.result?.split(" · ")[0] ?? "",
  }));
  // same placeholder the public page shows today: on-time is not tracked yet
  const stats = [
    { k: "Brand rating", v: rating },
    { k: done.length === 1 ? "Paid collab" : "Paid collabs", v: String(done.length) },
    { k: "On time", v: "100%" },
  ];

  return (
    <main className={css.lab}>
      <section className={css.option}>
        <h2>A · Pass</h2>
        <article className={css.pass}>
          <header>
            <SoloLogo height={15} color="currentColor" />
            <VerifiedSeal kind="rosette" size={30} title="Verified creator" />
          </header>
          <div className={css.who}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={c.avatar} alt="" />
            <div>
              <p className={css.name}>{c.name}</p>
              <p className={css.sub}>Verified creator</p>
            </div>
          </div>
          <dl>
            {stats.map((x) => (
              <div key={x.k}>
                <dd>{x.v}</dd>
                <dt>{x.k}</dt>
              </div>
            ))}
          </dl>
          <footer>{url}</footer>
        </article>
      </section>

      <section className={css.option}>
        <h2>B · Receipt</h2>
        <article className={css.receipt}>
          <header>
            <VerifiedSeal kind="crest" size={34} title="Verified creator" />
            <div>
              <p className={css.name}>{c.name}</p>
              <p className={css.sub}>Verified creator</p>
            </div>
          </header>
          <ul>
            {jobs.map((j) => (
              <li key={j.id}>
                <span>
                  <b>{j.brand}</b>
                  <small>Paid {j.day}</small>
                </span>
                <span>{j.result}</span>
              </li>
            ))}
          </ul>
          <dl>
            {stats.map((x) => (
              <div key={x.k}>
                <dt>{x.k}</dt>
                <dd>{x.v}</dd>
              </div>
            ))}
          </dl>
          <footer>
            <SoloLogo height={12} color="currentColor" />
            <span>{url}</span>
          </footer>
        </article>
      </section>

      <section className={css.option}>
        <h2>C · Medal</h2>
        <article className={css.medal}>
          <div className={css.coin}>
            <svg viewBox="0 0 200 200" aria-hidden>
              <defs>
                <path id="ring" d="M100 100m-80 0a80 80 0 1 1 160 0a80 80 0 1 1-160 0" />
              </defs>
              <text>
                <textPath href="#ring" textLength="498" lengthAdjust="spacing">
                  VERIFIED CREATOR ★ PAID THROUGH SOLO ESCROW ★
                </textPath>
              </text>
            </svg>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={c.avatar} alt="" />
          </div>
          <p className={css.name}>{c.name}</p>
          <dl>
            {stats.map((x) => (
              <div key={x.k}>
                <dd>{x.v}</dd>
                <dt>{x.k}</dt>
              </div>
            ))}
          </dl>
          <footer>{url}</footer>
        </article>
      </section>
    </main>
  );
}
