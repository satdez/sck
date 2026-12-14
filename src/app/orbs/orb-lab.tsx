"use client";

import { useState } from "react";
import {
  House, Tray, Briefcase, ShoppingBag, Wallet, User, DeviceMobile, ChatCircleDots, Package, Phone,
  Lightning, Coffee, ChartBar, Images, CalendarDots, PenNib, Lock, Coins, SealCheck, Rocket, Diamond,
  Bell, LinkSimple, Hourglass, Gavel, Fire, Trophy, MapPin, Ticket, Scissors, GameController, Gift,
} from "@phosphor-icons/react";
import { Orb, type OrbHue, type OrbGlyph } from "@/components/orb";
import { orbLight } from "@/vivid/orb-light.js";
import s from "./orbs.module.css";

type Mod = { name: string; icon: OrbGlyph; hue: OrbHue; note?: string };

// Sheet A: SCK kit modules, same glyphs and hues as the Gemini sheet
const KIT: Mod[] = [
  { name: "Home", icon: House, hue: "blue" },
  { name: "Inbox", icon: Tray, hue: "blue" },
  { name: "Deals", icon: Briefcase, hue: "violet" },
  { name: "Store", icon: ShoppingBag, hue: "pink" },
  { name: "Payouts", icon: Wallet, hue: "lime" },
  { name: "Profile", icon: User, hue: "blue" },
  { name: "sck.bio", icon: DeviceMobile, hue: "lime" },
  { name: "DM automation", icon: ChatCircleDots, hue: "pink" },
  { name: "Digital store", icon: Package, hue: "violet" },
  { name: "Paid calls", icon: Phone, hue: "lime" },
  { name: "Priority DM", icon: Lightning, hue: "orange" },
  { name: "Tips", icon: Coffee, hue: "sun" },
  { name: "Analytics", icon: ChartBar, hue: "cyan" },
  { name: "Media kit", icon: Images, hue: "violet" },
  { name: "Calendar", icon: CalendarDots, hue: "orange" },
  { name: "Captions", icon: PenNib, hue: "pink" },
];

const ROWS: Mod[] = [
  { name: "DM automation", icon: ChatCircleDots, hue: "pink", note: "142 sent this week" },
  { name: "Digital store", icon: Package, hue: "violet", note: "9 sales" },
  { name: "Paid calls", icon: Phone, hue: "lime", note: "Next: Thu 6:30 pm" },
  { name: "Priority DM", icon: Lightning, hue: "orange", note: "3 waiting" },
  { name: "Tips", icon: Coffee, hue: "sun", note: "₹1,240 this month" },
  { name: "Escrow", icon: Lock, hue: "violet", note: "₹18,000 held" },
  { name: "Coins", icon: Coins, hue: "lime", note: "320 Solo Coins" },
  { name: "Verified", icon: SealCheck, hue: "cyan", note: "Brand check passed" },
  { name: "Launch", icon: Rocket, hue: "pink", note: "Page is live" },
  { name: "Pro", icon: Diamond, hue: "violet", note: "Free this month" },
  { name: "Alerts", icon: Bell, hue: "sun", note: "2 new" },
  { name: "Link", icon: LinkSimple, hue: "cyan", note: "sck.bio/aditya" },
  { name: "In review", icon: Hourglass, hue: "violet", note: "About 36 hours" },
  { name: "Dispute", icon: Gavel, hue: "orange", note: "None open" },
  { name: "Trending", icon: Fire, hue: "orange", note: "Top 5% this week" },
  { name: "Leaderboard", icon: Trophy, hue: "sun", note: "Rank 4" },
  { name: "Nearby", icon: MapPin, hue: "cyan", note: "12 outlets" },
  { name: "Passes", icon: Ticket, hue: "sun", note: "Free cold brew" },
  { name: "Salon", icon: Scissors, hue: "pink", note: "3 offers" },
  { name: "Game zone", icon: GameController, hue: "violet", note: "1 offer" },
  { name: "Rewards", icon: Gift, hue: "pink", note: "Redeem at counter" },
];

export function OrbLab() {
  const [tilt, setTilt] = useState<"off" | "on" | "no">("off");
  return (
    <main className={s.page}>
      <header className={s.head}>
        <p className={s.kicker}>Vivid · glass orb</p>
        <h1 className={s.h1}>One light, every orb</h1>
        <p className={s.lede}>
          A light hangs above the screen. Scroll, and the orbs move under it. Move a cursor or drag a finger, and the light follows. Tilt the phone, and it swings. Press an orb, and its core blooms.
        </p>
        <button
          className={s.btn}
          onClick={async () => setTilt((await orbLight.enableTilt()) ? "on" : "no")}
        >
          {tilt === "on" ? "Tilt is on" : tilt === "no" ? "No motion sensor" : "Turn on tilt"}
        </button>
      </header>

      <section className={s.hero}>
        <Orb icon={ChatCircleDots} hue="pink" size={168} label="DM automation" />
        <Orb icon={Wallet} hue="lime" size={120} label="Payouts" />
        <Orb icon={Lightning} hue="orange" size={88} label="Priority DM" />
      </section>

      <section>
        <h2 className={s.h2}>Creator Kit</h2>
        <div className={s.grid}>
          {KIT.map((m) => (
            <button key={m.name} className={s.cell}>
              <Orb icon={m.icon} hue={m.hue} size={64} />
              <span>{m.name}</span>
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2 className={s.h2}>In a list</h2>
        <ul className={s.list}>
          {ROWS.map((m) => (
            <li key={m.name} className={s.row}>
              <Orb icon={m.icon} hue={m.hue} size={40} />
              <span className={s.rowText}>
                <b>{m.name}</b>
                <small>{m.note}</small>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className={s.h2}>Sizes</h2>
        <div className={s.sizes}>
          {[24, 32, 40, 56, 72, 96].map((z) => (
            <Orb key={z} icon={Coffee} hue="sun" size={z} />
          ))}
        </div>
      </section>

      <section className={s.lightSurface}>
        <h2 className={s.h2}>On a light page</h2>
        <div className={s.sizes}>
          {KIT.slice(0, 6).map((m) => (
            <Orb key={m.name} icon={m.icon} hue={m.hue} size={56} />
          ))}
        </div>
      </section>
    </main>
  );
}
