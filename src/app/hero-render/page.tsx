import { existsSync } from "node:fs";
import path from "node:path";
import { notFound } from "next/navigation";
import { IPhoneFrame } from "@/components/editor/iphone-frame";
import { PortfolioView } from "@/components/portfolio/portfolio-view";
import { SAMPLE } from "@/lib/sample";
import { getPreset, presetTheme, resolveTheme } from "@/lib/themes";

/**
 * Development-only stage for the landing page's phone images.
 * `node scripts/render-hero.mjs` screenshots each phone (?phone=<preset>) at 2x into public/hero/phone-*.webp,
 * so the landing page ships light images instead of three live pages.
 */
// local copies written by the render script (remote hosts can refuse headless Chrome)
const local = (f: string) => existsSync(path.join(process.cwd(), "public/_render", f));
const profile = {
  ...SAMPLE.profile,
  avatar: local("avatar.jpg") ? "/_render/avatar.jpg" : SAMPLE.profile.avatar,
  banner: local("banner.jpg") ? { type: "image" as const, url: "/_render/banner.jpg" } : SAMPLE.profile.banner,
};

function Phone({ preset }: { preset: string }) {
  const theme = presetTheme(getPreset(preset));
  const { palette } = resolveTheme(theme);
  return (
    <IPhoneFrame barBg={palette.bg} barInk={palette.ink} still>
      <PortfolioView portfolio={{ ...SAMPLE, profile, theme }} className="min-h-full" />
    </IPhoneFrame>
  );
}

export default async function HeroRender({ searchParams }: PageProps<"/hero-render">) {
  if (process.env.NODE_ENV !== "development") notFound();
  // ?bg=none: transparent stage (the render script passes it), so the phones sit on the landing sky
  const sp = await searchParams;
  const clear = sp.bg === "none";
  const style = `nextjs-portal{display:none!important}${clear ? "html,body{background:transparent!important}.hero-stage{--phone-shadow:drop-shadow(0 18px 26px rgb(16 52 96 / 0.28))}" : ""}`;
  // ?phone=<preset>: one upright phone on a 380 × 720 stage (40px margin for its shadow). The landing renders the
  // three phones as separate images so each gets its own parallax; it fans the side ones itself.
  if (typeof sp.phone === "string") {
    return (
      <div className="hero-stage relative h-[720px] w-[380px] overflow-hidden">
        <style>{style}</style>
        <div className="absolute top-[40px] left-[40px] h-[613px] w-[300px]">
          <Phone preset={sp.phone} />
        </div>
      </div>
    );
  }
  return (
    // 720 × 760 stage
    <div className={`hero-stage relative h-[760px] w-[720px] overflow-hidden ${clear ? "" : "bg-[#0b0b0b]"}`}>
      {/* keep Next's dev badge out of the screenshot */}
      <style>{style}</style>
      <div className="fan-side absolute top-[118px] left-1/2 h-[530px] w-[259px]" style={{ ["--fan" as string]: "-1" }}>
        <Phone preset="golden" />
      </div>
      <div className="fan-side absolute top-[118px] left-1/2 h-[530px] w-[259px]" style={{ ["--fan" as string]: "1" }}>
        <Phone preset="acid" />
      </div>
      <div className="absolute top-[72px] left-1/2 z-10 h-[613px] w-[300px] -translate-x-1/2">
        <Phone preset="afterglow" />
      </div>
    </div>
  );
}
