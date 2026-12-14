import {
  Bricolage_Grotesque,
  DM_Sans,
  Geist,
  Gloock,
  Geist_Mono,
  Inter,
  Instrument_Serif,
  Plus_Jakarta_Sans,
  Space_Grotesk,
} from "next/font/google";
import localFont from "next/font/local";
// Font *loaders* — import only from the root layout. The CSS stacks live in font-map.ts.

const geist = Geist({ subsets: ["latin"], variable: "--f-geist" });
const inter = Inter({ subsets: ["latin"], variable: "--f-inter" });
// Gilroy (licensed files in src/fonts): headings across the app, optional on creator pages.
const gilroy = localFont({
  src: [
    { path: "../fonts/Gilroy-Regular.ttf", weight: "400", style: "normal" },
    { path: "../fonts/Gilroy-Italic.ttf", weight: "400", style: "italic" },
    { path: "../fonts/Gilroy-SemiBold.ttf", weight: "600", style: "normal" },
    { path: "../fonts/Gilroy-SemiBoldItalic.ttf", weight: "600", style: "italic" },
  ],
  variable: "--f-gilroy",
  display: "swap",
});
// LT Remark (files in public/LTRemark-V2001-2): the display serif for the Vault app theme.
const remark = localFont({
  src: [
    { path: "../../public/LTRemark-V2001-2/LTRemark-Regular.otf", weight: "400", style: "normal" },
    { path: "../../public/LTRemark-V2001-2/LTRemark-Italic.otf", weight: "400", style: "italic" },
    { path: "../../public/LTRemark-V2001-2/LTRemark-Bold.otf", weight: "700", style: "normal" },
    { path: "../../public/LTRemark-V2001-2/LTRemark-BoldItalic.otf", weight: "700", style: "italic" },
    { path: "../../public/LTRemark-V2001-2/LTRemark-Black.otf", weight: "900", style: "normal" },
    { path: "../../public/LTRemark-V2001-2/LTRemark-BlackItalic.otf", weight: "900", style: "italic" },
  ],
  variable: "--f-remark",
  display: "swap",
  preload: false,
});
const grotesk = Space_Grotesk({ subsets: ["latin"], variable: "--f-grotesk", preload: false });
// wdth: Butter's headlines run it condensed (font-stretch), heavy and tight
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--f-bricolage", axes: ["wdth"], preload: false });
const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--f-serif",
  preload: false,
});
// Plus Jakarta Sans: the Glass app theme (after ClickUp)
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--f-jakarta", preload: false });
const dmsans = DM_Sans({ subsets: ["latin"], variable: "--f-dmsans", preload: false });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--f-mono", preload: false });

// Vivid's display serif: big money numbers only (DESIGN.md 2.3), shared with Solo
const gloock = Gloock({ subsets: ["latin", "latin-ext"], weight: "400", variable: "--f-gloock", display: "swap" });

export const fontVariables = [gloock, geist, inter, gilroy, remark, grotesk, bricolage, serif, dmsans, jakarta, mono]
  .map((f) => f.variable)
  .join(" ");
