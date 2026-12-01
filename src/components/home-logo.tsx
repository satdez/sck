import { readFileSync } from "node:fs";
import path from "node:path";
import { HomeLogoView } from "./home-logo-view";

// the 3D Solo Creator Kit lockup (solo-c-k-01.svg), inlined so it can animate.
// It's a Figma 3D export: the art is HTML inside a <foreignObject>, which iOS Safari draws at its native
// 284 x 201 px whatever size the <svg> is given. So keep the svg at native size and shrink it with a CSS
// transform (Safari honours that); .lp-logo in globals.css sizes the box and the scale.

// "CREATOR KIT" (the two 3D plates) smaller beside "solo": the plates' wrapper is scaled by K about the block's
// near-left corner (11.5, 52.5 in its own space, which sits at 11, 76.5), so the block keeps the same spot and gap
// under the wordmark and only shrinks towards it. The source file stays as drawn (the /logo playground uses it).
const K = 0.78;
const BLOCK = `transform:matrix(${K}, 0, 0, ${K}, ${+(11 - 11.5 * K).toFixed(2)}, ${+(76.5 - 52.5 * K).toFixed(2)})`;

const MARKUP = readFileSync(path.join(process.cwd(), "public/logo/11-imported-solo-c-k-01.svg"), "utf8")
  .replace("<svg ", '<svg role="img" aria-label="Solo Creator Kit" class="lp-logo-art block overflow-visible" ')
  .replace("transform:matrix(1, 0, 0, 1, 0, 24)", BLOCK);

export function HomeLogo() {
  return <HomeLogoView markup={MARKUP} />;
}
