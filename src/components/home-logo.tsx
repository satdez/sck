import { readFileSync } from "node:fs";
import path from "node:path";
import { HomeLogoView } from "./home-logo-view";

// the 3D Solo Creator Kit lockup (solo-c-k-01.svg), inlined so it can animate.
// It's a Figma 3D export: the art is HTML inside a <foreignObject>, which iOS Safari draws at its native
// 284 x 201 px whatever size the <svg> is given. So keep the svg at native size and shrink it with a CSS
// transform (Safari honours that); .lp-logo in globals.css sizes the box and the scale.
const MARKUP = readFileSync(path.join(process.cwd(), "public/logo/11-imported-solo-c-k-01.svg"), "utf8").replace(
  "<svg ",
  '<svg role="img" aria-label="Solo Creator Kit" class="lp-logo-art block overflow-visible" ',
);

export function HomeLogo() {
  return <HomeLogoView markup={MARKUP} />;
}
