# Gemini prompts: Solo icon sets

Four styles × two sheets = 8 images. Each sheet is a 4 × 4 grid of 16 icons, and the order matters:
`slice.mjs` names the cutouts row by row from [manifest.json](manifest.json).

## How to run them in Gemini

1. Use Gemini's image model (Nano Banana Pro / "Create image"). Pick the **highest resolution** offered (4K, otherwise 2K) and a **1:1** square.
2. Optional: attach the matching reference screenshot and start the prompt with
   *"Use the attached image only as a style reference for material, lighting and colour. Do not copy its objects."*
3. Send **sheet A**. When it's right, send **sheet B in the same chat**, so the style carries over.
4. Count before you download: exactly 16 icons, in the right order, none touching, and no text.
   If one is wrong, ask: *"Keep everything else identical. Redo only row 2, column 3 as: a chat bubble with a lightning bolt inside."*
5. Save as `scripts/icons/in/<style>-<sheet>.png`, e.g. `gloss-a.png`, `gloss-b.png`, `neon-a.png`.
6. Cut: `node scripts/icons/slice.mjs scripts/icons/in/gloss-a.png gloss a` writes `public/icons/gloss/*.png`
   and a review sheet at `scripts/icons/out/gloss-a.png`. If a light edge gets eaten or a halo remains, re-run with `--tol 20` or `--tol 36`.

The background colour and "no shadows / no floor" lines in every prompt are what make clean cutouts possible. Keep them.

---

## Style 1: Flat duotone (`flat`)

### Sheet A: app and kit

```
Create a flat vector icon set: 16 icons on one square 1:1 canvas at the highest resolution.

STYLE: modern flat duotone product icons. Each icon is built from 2 to 4 simple geometric shapes with softly rounded corners and solid fills only: one light pastel base tone plus one deeper saturated tone of the same hue for the details. Bold, chunky, friendly silhouettes that read clearly at 24 px. No outlines, no strokes, no gradients, no shadows, no highlights, no 3D, no texture, no noise. Each icon uses ONE hue family, rotating through these five across the set so neighbours differ:
- sky blue: base #8FD3FF, detail #1F5FD6
- sunflower: base #FFD15C, detail #E08A1E
- mint: base #9BE58A, detail #1E9E46
- bubblegum: base #FFB8DC, detail #F0328C
- coral: base #FFB6A3, detail #D8432E

LAYOUT (strict): exactly 16 icons in a 4 × 4 grid (4 rows, 4 columns), equal invisible cells. Each icon is centred in its cell and fills about 60% of it, with wide empty space between icons. Nothing touches or overlaps. All icons share the same visual weight and size.

BACKGROUND (strict): one flat solid pure white #FFFFFF across the whole canvas. No gradient, no vignette, no floor, no shadows, and no cards, tiles, circles or frames behind the icons. No grid lines.

NO TEXT: no letters, words, labels, numbers, captions, logos or watermarks anywhere, except the symbols named below.

ICONS, row by row, left to right:
Row 1: (1) a house with a pitched roof, a door and one round window · (2) an open inbox tray with an envelope dropping into it · (3) a briefcase with a handle · (4) a shopping bag with two handles
Row 2: (5) a wallet with two banknotes peeking out · (6) a person bust, head and shoulders · (7) a smartphone showing a simple profile card: a circle avatar and two short bars · (8) a chat bubble with a lightning bolt inside
Row 3: (9) a closed parcel box with a small down-arrow on its front · (10) a phone handset with two small sound waves · (11) a lightning bolt · (12) a coffee cup with a saucer and a curl of steam
Row 4: (13) three rising bars with an upward arrow · (14) a folder with a photo sticking out · (15) a desk calendar page with two rings on top and a checkmark · (16) a pencil drawing a short wavy line
```

### Sheet B: money, deals and system

```
Same style, palette, size and layout rules as the previous image: a flat duotone vector icon set, 16 icons in a strict 4 × 4 grid on one square 1:1 canvas, flat solid pure white #FFFFFF background, no shadows, no outlines, no gradients, no text, nothing touching. Rotate the five hue families (sky blue, sunflower, mint, bubblegum, coral) so neighbours differ.

ICONS, row by row, left to right:
Row 1: (1) a safe with a round dial and a handle · (2) a stack of three coins, the top coin with a simple ₹ sign · (3) a bundle of banknotes held by a paper band · (4) a receipt with a zigzag bottom edge and three lines
Row 2: (5) a clipboard with a checklist of three ticks · (6) a document with a fountain pen and a signature squiggle · (7) a shield with a checkmark · (8) a magnifying glass
Row 3: (9) a megaphone · (10) an alarm clock with two bells · (11) a warning triangle with an exclamation mark · (12) a rosette award badge with a checkmark in the centre
Row 4: (13) a cut diamond gem · (14) a notification bell · (15) two interlocked chain links · (16) a rocket pointing up and to the right
```

---

## Style 2: Soft gloss 3D (`gloss`)

### Sheet A: app and kit

```
Create a premium 3D icon set: 16 icons on one square 1:1 canvas at the highest resolution.

STYLE: soft glossy 3D objects like the icons in modern fintech apps. Smooth, rounded, simplified forms with chunky proportions and no tiny parts. Semi-gloss plastic and lightly brushed metal with crisp, soft reflections. Gentle studio lighting from the upper left with a soft rim light on the right edge. Camera in a slight three-quarter front view, about 20° above and 25° to the side, identical for every icon. High-end render quality (Cinema 4D / Octane look). Each object has a clearly defined silhouette: no part is pure white; light parts are pearl grey #DCE1E7. Restrained palette shared by the whole set:
- mint teal #38C9A0, shaded #179977
- warm gold #F4B63E, shaded #C98612
- pearl grey and light silver #DCE1E7, shaded #9AA3AD
- small accents only: coral red #F0524A
Spread the colours so the sheet looks balanced: about a third of the objects mainly mint, a third mainly gold, a third mainly silver.

LAYOUT (strict): exactly 16 icons in a 4 × 4 grid (4 rows, 4 columns), equal invisible cells. Each object is centred in its cell and fills about 60% of it, with wide empty space between objects. Nothing touches or overlaps. Same size, angle and lighting for all.

BACKGROUND (strict): one flat solid pure white #FFFFFF across the whole canvas. No gradient, no vignette, no floor or ground plane, no cast shadows, no contact shadows, no reflections below the objects, and no cards, tiles, circles or frames behind them. No grid lines.

NO TEXT: no letters, words, labels, numbers, captions, logos or watermarks anywhere, except the symbols named below.

ICONS, row by row, left to right:
Row 1: (1) a small house with a pitched roof, a door and one round window · (2) an open inbox tray with an envelope dropping into it · (3) a briefcase with a handle · (4) a shopping bag with two rope handles
Row 2: (5) a wallet with two banknotes peeking out · (6) a person bust, head and shoulders, smooth and faceless · (7) a smartphone showing a simple profile card: a circle avatar and two short bars · (8) a chat bubble with a lightning bolt on its face
Row 3: (9) a closed parcel box with a small down-arrow embossed on its front · (10) a phone handset · (11) a chunky lightning bolt · (12) a coffee cup on a saucer with a soft curl of steam
Row 4: (13) three rising bars with an upward arrow · (14) a folder with a photo sticking out · (15) a desk calendar with two rings on top and a checkmark on the page · (16) a pencil writing a short wavy line
```

### Sheet B: money, deals and system

```
Same style, materials, palette, camera angle, lighting, size and layout rules as the previous image: soft glossy 3D objects, 16 in a strict 4 × 4 grid on one square 1:1 canvas, flat solid pure white #FFFFFF background, no floor, no cast or contact shadows, no text, nothing touching. No pure-white surfaces: light parts are pearl grey #DCE1E7.

ICONS, row by row, left to right:
Row 1: (1) a safe with a round combination dial and a handle · (2) a stack of three gold coins, the top coin embossed with a simple ₹ sign · (3) a bundle of mint-green banknotes held by a paper band · (4) a receipt with a zigzag bottom edge and three printed lines
Row 2: (5) a clipboard with a checklist of three ticks · (6) a document with a fountain pen and a signature squiggle · (7) a shield with a checkmark · (8) a magnifying glass
Row 3: (9) a megaphone · (10) an alarm clock with two bells · (11) a warning triangle with an exclamation mark · (12) a rosette award badge with a checkmark in the centre
Row 4: (13) a cut diamond gem · (14) a notification bell · (15) two interlocked chain links · (16) a rocket pointing up and to the right
```

---

## Style 3: Clay toy 3D (`clay`)

### Sheet A: app and kit

```
Create a playful 3D icon set: 16 icons on one square 1:1 canvas at the highest resolution.

STYLE: chunky clay-toy objects with slightly exaggerated toy proportions and rounded, bevelled edges. Matte soft-touch plastic with a subtle clay texture and soft subsurface glow. Warm diffuse daylight from the upper left with gentle ambient occlusion. Three-quarter isometric view, camera about 30° above, identical for every icon. Blender / Cinema 4D render quality. Each object has a clearly defined silhouette, with no pure-white surfaces. Cheerful warm palette shared by the set:
- mustard yellow #F2B630
- tomato red #E5483A
- cobalt blue #3A4FD8
- teal #2BB3A3
- warm sand #EBD9B4 (instead of white)
- charcoal #2B2B2E for small details
Mix two or three of these colours per object, and vary the dominant colour from icon to icon.

LAYOUT (strict): exactly 16 icons in a 4 × 4 grid (4 rows, 4 columns), equal invisible cells. Each object is centred in its cell and fills about 60% of it, with wide empty space between objects. Nothing touches or overlaps. Same size, angle and lighting for all.

BACKGROUND (strict): one flat solid pure white #FFFFFF across the whole canvas. No gradient, no vignette, no floor or ground plane, no cast shadows, no contact shadows, and no cards, tiles, circles or frames behind the objects. No grid lines.

NO TEXT: no letters, words, labels, numbers, captions, logos or watermarks anywhere, except the symbols named below.

ICONS, row by row, left to right:
Row 1: (1) a small house with a pitched roof, a door and one round window · (2) an open inbox tray with an envelope dropping into it · (3) a briefcase with a handle · (4) a shopping bag with two handles
Row 2: (5) a wallet with two banknotes peeking out · (6) a person bust, head and shoulders, a simple smooth toy figure with no face · (7) a smartphone showing a simple profile card: a circle avatar and two short bars · (8) a chat bubble with a lightning bolt on its face
Row 3: (9) a closed parcel box with a small down-arrow on its front · (10) a retro phone handset · (11) a chunky lightning bolt · (12) a coffee mug with a curl of steam
Row 4: (13) three rising bars with an upward arrow · (14) a folder with a photo sticking out · (15) a desk flip calendar with two rings on top and a checkmark · (16) a pencil writing a short wavy line
```

### Sheet B: money, deals and system

```
Same style, materials, palette, camera angle, lighting, size and layout rules as the previous image: chunky matte clay-toy objects, 16 in a strict 4 × 4 grid on one square 1:1 canvas, flat solid pure white #FFFFFF background, no floor, no cast or contact shadows, no text, nothing touching, no pure-white surfaces (use warm sand #EBD9B4).

ICONS, row by row, left to right:
Row 1: (1) a safe with a round dial and a handle · (2) a stack of three gold coins, the top coin with a simple ₹ sign · (3) a bundle of banknotes held by a paper band · (4) a receipt with a zigzag bottom edge and three lines
Row 2: (5) a clipboard with a checklist of three ticks · (6) a document with a fountain pen and a signature squiggle · (7) a shield with a checkmark · (8) a magnifying glass
Row 3: (9) a megaphone · (10) an alarm clock with two bells · (11) a warning triangle with an exclamation mark · (12) a rosette award badge with a checkmark in the centre
Row 4: (13) a cut diamond gem · (14) a notification bell · (15) two interlocked chain links · (16) a toy rocket pointing up and to the right
```

---

## Style 4: Lime glass 3D on dark (`neon`)

Uses Solo's own lime (#96FF43) as the single colour, so this set is on-brand in the dark themes.

### Sheet A: app and kit

```
Create a dark-mode 3D icon set: 16 icons on one square 1:1 canvas at the highest resolution.

STYLE: every object is rendered in a single brand colour, lime green. Main surfaces #96FF43, shading deep olive green #3D7A14, highlights pale lime #E4FFC2. Materials are a mix of frosted translucent glass and glossy plastic, with a soft inner glow. Occasional small lemon-yellow accents (#F4F45A) and, on a few icons, two or three tiny white sparkle stars floating close to the object. Dramatic studio lighting: strong key light from the upper left, cool rim light on the edges. Dynamic three-quarter angles, each object tilted slightly but at the same overall camera height. Cinema 4D / Octane render quality. No other colours.

LAYOUT (strict): exactly 16 icons in a 4 × 4 grid (4 rows, 4 columns), equal invisible cells. Each object is centred in its cell and fills about 60% of it, with wide empty space between objects. Sparkles stay inside their own cell. Nothing touches or overlaps. Same size and lighting for all.

BACKGROUND (strict): one flat solid near-black #141519 across the whole canvas. No gradient, no vignette, no glow on the background, no floor, no discs or platforms under the objects, no cast shadows, no reflections below, and no cards, tiles or frames. No grid lines.

NO TEXT: no letters, words, labels, numbers, captions, logos or watermarks anywhere, except the symbols named below.

ICONS, row by row, left to right:
Row 1: (1) a small house with a pitched roof, a door and one round window · (2) an open inbox tray with an envelope dropping into it · (3) a briefcase with a handle · (4) a shopping bag with two handles
Row 2: (5) a wallet with two banknotes peeking out · (6) a person bust, head and shoulders, smooth and faceless · (7) a smartphone showing a simple profile card: a circle avatar and two short bars · (8) a chat bubble with a lightning bolt on its face
Row 3: (9) a closed parcel box with a small down-arrow on its front · (10) a phone handset · (11) a chunky lightning bolt · (12) a coffee cup with a curl of steam
Row 4: (13) three rising bars with an upward arrow · (14) a folder with a photo sticking out · (15) a desk calendar with two rings on top and a checkmark · (16) a pencil writing a short wavy line
```

### Sheet B: money, deals and system

```
Same style, single lime colour (#96FF43 / #3D7A14 / #E4FFC2 with small #F4F45A accents), materials, lighting, size and layout rules as the previous image: 16 objects in a strict 4 × 4 grid on one square 1:1 canvas, flat solid near-black #141519 background, no floor, no discs or platforms, no shadows, no text, nothing touching, sparkles kept inside their own cell.

ICONS, row by row, left to right:
Row 1: (1) a safe with a round dial and a handle · (2) a stack of three coins, the top coin with a simple ₹ sign · (3) a bundle of banknotes held by a paper band · (4) a receipt with a zigzag bottom edge and three lines
Row 2: (5) a clipboard with a checklist of three ticks · (6) a document with a fountain pen and a signature squiggle · (7) a shield with a checkmark · (8) a magnifying glass
Row 3: (9) a megaphone · (10) an alarm clock with two bells · (11) a warning triangle with an exclamation mark · (12) a rosette award badge with a checkmark in the centre
Row 4: (13) a cut diamond gem · (14) a notification bell · (15) two interlocked chain links · (16) a rocket pointing up and to the right
```

---

# Round 2: styles from the four reference images

Same pipeline as above: attach the reference, send **sheet A**, then **sheet B in the same chat**, save as
`scripts/icons/in/<style>-a.png` / `-b.png`. Each background colour below is picked so it never appears *inside* that
style's icons, which is what lets the cutter remove it cleanly. Don't change it, even if the reference uses another one.

Start each prompt with:
*"Use the attached image only as a style reference for shapes, materials and colour. Do not copy its objects, text or logos."*

---

## Style 5: Jade 3D (`jade`) · ref `public/Instagram.jpg`

### Sheet A: app and kit

```
Create a premium 3D icon set: 16 icons on one square 1:1 canvas at the highest resolution.

STYLE: glossy 3D app icons like a modern credit-card app. Simple, chunky, rounded objects built from a few soft-edged shapes, each turned slightly in a gentle three-quarter view, all at the same camera height and size. Smooth glossy plastic with soft, wide studio highlights from the upper left and gentle shading. No harsh reflections, no fine detail. The whole set is dominated by ONE emerald green, with soft white as the second colour and only tiny accents of anything else:
- emerald green #1DB46A, shaded #0E7A45, highlight #6FE3A4
- soft white #F2F5F3, shaded #C9D3CE (paper, screens, and symbols printed on the green)
- tiny accents only, on at most four icons: warm gold #F6C344, coral red #F0524A
Symbols on objects (ticks, arrows, bars) are white on green or green on white. Nothing is black or dark grey: the darkest tone anywhere is the shaded green #0E7A45.

LAYOUT (strict): exactly 16 icons in a 4 × 4 grid (4 rows, 4 columns), equal invisible cells. Each object is centred in its cell and fills about 60% of it, with wide empty space between objects. Nothing touches or overlaps. Same size, angle and lighting for all.

BACKGROUND (strict): one flat solid charcoal #1E1F22 across the whole canvas. No gradient, no vignette, no glow, no floor, no cast or contact shadows, no reflections below, and no cards, tiles, circles or frames behind the objects. No grid lines.

NO TEXT: no letters, words, labels, numbers, captions, logos or watermarks anywhere, except the symbols named below.

ICONS, row by row, left to right:
Row 1: (1) a small house with a pitched roof, a door and one round window · (2) an open inbox tray with an envelope dropping into it · (3) a briefcase with a handle · (4) a shopping bag with two handles
Row 2: (5) a wallet with two banknotes peeking out · (6) a round badge with a simple person silhouette on its face · (7) a smartphone showing a simple profile card: a circle avatar and two short bars · (8) a chat bubble with a lightning bolt on its face
Row 3: (9) a closed parcel box with a small down-arrow on its front · (10) a phone handset · (11) a chunky lightning bolt · (12) a coffee mug with a curl of steam
Row 4: (13) three rising bars with an upward arrow · (14) a folder with a photo sticking out · (15) a desk calendar with two rings on top and a checkmark on the page · (16) a pencil writing a short wavy line
```

### Sheet B: money, deals and system

```
Same style, palette, materials, camera, lighting, size and layout rules as the previous image: glossy emerald-green and soft-white 3D objects, 16 in a strict 4 × 4 grid on one square 1:1 canvas, flat solid charcoal #1E1F22 background, no floor, no shadows, no text, nothing touching, nothing black or dark grey.

ICONS, row by row, left to right:
Row 1: (1) a safe with a round dial and a handle · (2) a stack of three coins, the top coin with a simple ₹ sign · (3) a bundle of banknotes held by a paper band · (4) a receipt with a zigzag bottom edge and three lines
Row 2: (5) a clipboard with a checklist of three ticks · (6) a document with a fountain pen and a signature squiggle · (7) a shield with a checkmark · (8) a magnifying glass
Row 3: (9) a megaphone · (10) an alarm clock with two bells · (11) a warning triangle with an exclamation mark · (12) a rosette award badge with a checkmark in the centre
Row 4: (13) a cut diamond gem · (14) a notification bell · (15) two interlocked chain links · (16) a rocket pointing up and to the right
```

---

## Style 6: Indigo spot illustration (`spot`) · ref `public/Screenshot 2026-12-02 220623.png`

### Sheet A: app and kit

```
Create a flat vector spot-illustration icon set: 16 icons on one square 1:1 canvas at the highest resolution.

STYLE: flat vector illustrations like a modern SaaS marketing site. Each object is built from flat solid shapes with crisp edges and no outlines. Depth comes only from a darker side face offset slightly behind the front face, giving a gentle 2.5D thickness. No gradients, no soft shadows, no texture, no noise. Small secondary elements (a speech bubble, a tag, a chart, a card) may overlap the main object, as in editorial spot art. Under every object sits a small flat mint-green ground shape: a low, wide, gently wavy grass mound that touches the object's base and is part of the icon. Palette shared by the whole set:
- indigo #4B57E8 for main surfaces
- deep indigo #2A2F9E for side faces and small details
- periwinkle #A9B3FF for secondary parts
- white #FFFFFF for pages, screens and envelopes
- mint green #6EDC6A for the ground mound and one accent per icon (a bubble, a bar, a tag)
No other colours.

LAYOUT (strict): exactly 16 icons in a 4 × 4 grid (4 rows, 4 columns), equal invisible cells. Each icon, mound included, is centred in its cell and fills about 60% of it, with wide empty space between icons. Nothing touches or overlaps a neighbour. Same size and visual weight for all.

BACKGROUND (strict): one flat solid near-black #141414 across the whole canvas. No gradient, no vignette, no glow, and no cards, tiles, circles or frames behind the icons. No grid lines.

NO TEXT: no letters, words, labels, numbers, captions, logos or watermarks anywhere, except the symbols named below. Lines of "text" on pages and screens are plain bars.

ICONS, row by row, left to right:
Row 1: (1) a small house with a pitched roof, a door and one round window · (2) an open inbox tray with an envelope dropping into it · (3) a briefcase with a handle · (4) a shopping bag with two handles
Row 2: (5) a wallet with two banknotes peeking out · (6) a round portrait frame with a simple person bust inside · (7) a smartphone showing a simple profile card: a circle avatar and two short bars · (8) a chat bubble with a lightning bolt inside
Row 3: (9) a closed parcel box with a small down-arrow on its front · (10) a phone handset with two small sound waves · (11) a lightning bolt · (12) a coffee cup with a curl of steam
Row 4: (13) a clipboard with a rising bar chart · (14) a folder with a photo sticking out · (15) a desk calendar with two rings on top and a checkmark · (16) a laptop with a code-bracket speech bubble above it
```

### Sheet B: money, deals and system

```
Same style, palette, size and layout rules as the previous image: flat indigo, periwinkle, white and mint spot illustrations with a 2.5D side face, each on a small mint-green grass mound, 16 in a strict 4 × 4 grid on one square 1:1 canvas, flat solid near-black #141414 background, no outlines, no gradients, no text, nothing touching.

ICONS, row by row, left to right:
Row 1: (1) a safe with a round dial and a handle · (2) a stack of three coins, the top coin with a simple ₹ sign · (3) a bundle of banknotes held by a paper band · (4) a receipt with a zigzag bottom edge and three lines
Row 2: (5) a clipboard with a checklist of three ticks · (6) a document with a fountain pen and a signature squiggle · (7) a shield with a checkmark · (8) a magnifying glass
Row 3: (9) a megaphone · (10) an alarm clock with two bells · (11) a warning triangle with an exclamation mark · (12) a rosette award badge with a checkmark in the centre
Row 4: (13) a cut diamond gem · (14) a notification bell · (15) two interlocked chain links · (16) a rocket pointing up and to the right
```

---

## Style 7: Candy gloss on discs (`candy`) · ref `public/Screenshot 2026-12-02 220633.png`

### Sheet A: app and kit

```
Create a glossy app-menu icon set: 16 icons on one square 1:1 canvas at the highest resolution.

STYLE: vivid glossy icons like a super-app's service menu. Each icon is one chunky, rounded object with smooth vivid gradients (lighter at the top left, deeper at the bottom right), a soft glassy sheen along the top edge and slight 3D thickness. Simple symbols on the object (a tick, two bars, a heart, a smile curve) are in a pale tone, never pure white. Each object sits on its own perfectly round disc in a pale tint of the object's colour; the object is large and pokes slightly out of the disc at the top or one side. The disc is flat: one solid colour, no gradient, no border, no shadow. Each icon uses ONE colour family, rotating so neighbours differ:
- orange-gold: object #FFB21E to #FF7A1A, disc #FFE3C2
- sky blue: object #5AAEFF to #2F6BF0, disc #D6E8FF
- fresh green: object #5BE05A to #1FB83C, disc #D2F3CF
- coral red: object #FF8080 to #F03A4A, disc #FFD6D6
Symbols and light parts on objects use #E2E9F4 as their lightest tone. No pure white anywhere on an icon.

LAYOUT (strict): exactly 16 icons in a 4 × 4 grid (4 rows, 4 columns), equal invisible cells. Each disc is centred in its cell and fills about 55% of it, with wide empty space between icons. Nothing touches or overlaps a neighbour. All discs the same size.

BACKGROUND (strict): one flat solid pure white #FFFFFF across the whole canvas. No gradient, no colour wash, no vignette, no floor, no cast or contact shadows, and no cards or tiles. No grid lines.

NO TEXT: no letters, words, labels, numbers, captions, logos or watermarks anywhere, including on bags, tickets and cards, except the symbols named below.

ICONS, row by row, left to right:
Row 1: (1) a small house with a pitched roof, a door and one round window · (2) an open inbox tray with an envelope dropping into it · (3) a briefcase with a handle · (4) a shopping bag with two handles and a smile curve on its front
Row 2: (5) a wallet with two banknotes peeking out · (6) a person bust, head and shoulders, smooth and faceless · (7) a smartphone showing a simple profile card: a circle avatar and two short bars · (8) a chat bubble with a lightning bolt on its face
Row 3: (9) a closed parcel box with a small down-arrow on its front · (10) a phone handset · (11) a chunky lightning bolt · (12) a coffee cup with a curl of steam
Row 4: (13) three rising bars with an upward arrow · (14) a folder with a photo sticking out · (15) a desk calendar with two rings on top and a checkmark · (16) a pencil writing a short wavy line
```

### Sheet B: money, deals and system

```
Same style, colour families, discs, size and layout rules as the previous image: vivid glossy gradient objects, each on its own flat pale-tint disc, 16 in a strict 4 × 4 grid on one square 1:1 canvas, flat solid pure white #FFFFFF background, no shadows, no text, nothing touching, no pure white on the icons. Rotate the colour families so neighbours differ.

ICONS, row by row, left to right:
Row 1: (1) a safe with a round dial and a handle · (2) a stack of three coins, the top coin with a simple ₹ sign · (3) a bundle of banknotes held by a paper band · (4) a receipt with a zigzag bottom edge and three lines
Row 2: (5) a clipboard with a checklist of three ticks · (6) a document with a fountain pen and a signature squiggle · (7) a scalloped seal badge with a checkmark · (8) a magnifying glass
Row 3: (9) a megaphone · (10) an alarm clock with two bells · (11) a warning triangle with an exclamation mark · (12) a rosette award badge with a checkmark in the centre
Row 4: (13) a cut diamond gem · (14) a notification bell · (15) two interlocked chain links · (16) a rocket pointing up and to the right
```

---

## Style 8: Pop flat (`pop`) · ref `public/Screenshot 2026-12-02 220717.png`

### Sheet A: app and kit

```
Create a bold flat illustration icon set: 16 icons on one square 1:1 canvas at the highest resolution.

STYLE: playful, editorial flat vector spot art like a modern fintech brand. Flat solid fills only, no gradients, no shading, no texture. Depth only from a flat second shape offset behind (a stacked page, a back panel). Chunky, friendly shapes with softly rounded corners. Line details (text lines, ticks, eyes, small marks) are short rounded strokes in deep green. Two or three objects in the set get a cute minimal face (two dot eyes and a small smile). A few icons have short burst lines around them. Each icon mixes two or three of these colours, varying the dominant one across the set:
- acid lime #C8F53C
- bright green #22C55E
- bubblegum pink #F5A3E6
- sunflower yellow #FFC93C
- cream white #FFFDF5
- deep green #0B4A3D, for line details only
No other colours.

LAYOUT (strict): exactly 16 icons in a 4 × 4 grid (4 rows, 4 columns), equal invisible cells. Each icon is centred in its cell and fills about 60% of it, with wide empty space between icons. Burst lines stay close to their own icon. Nothing touches or overlaps a neighbour. Same size and visual weight for all.

BACKGROUND (strict): one flat solid near-black #111111 across the whole canvas. No gradient, no vignette, and no cards, tiles, circles or frames behind the icons. No grid lines.

NO TEXT: no letters, words, labels, numbers, captions, logos or watermarks anywhere, except the symbols named below. Lines of "text" are plain rounded strokes.

ICONS, row by row, left to right:
Row 1: (1) a small house with a pitched roof, a door and one round window · (2) an open inbox tray with an envelope dropping into it · (3) a briefcase with a handle · (4) a shopping bag with two handles
Row 2: (5) a wallet with two banknotes peeking out · (6) a person bust, head and shoulders, with a simple smiling face · (7) a smartphone showing a simple profile card: a circle avatar and two short bars · (8) two overlapping chat bubbles, one with a lightning bolt
Row 3: (9) a closed parcel box with a small down-arrow on its front · (10) a phone handset with two small sound waves · (11) a lightning bolt · (12) a coffee cup with a curl of steam
Row 4: (13) three rising bars with an upward arrow · (14) a folder with a photo sticking out · (15) a tear-off desk calendar with its top page curling up and a checkmark · (16) a pencil writing a short wavy line
```

### Sheet B: money, deals and system

```
Same style, palette, size and layout rules as the previous image: bold flat lime, green, pink, yellow and cream spot art with deep-green line details, 16 in a strict 4 × 4 grid on one square 1:1 canvas, flat solid near-black #111111 background, no gradients, no text, nothing touching.

ICONS, row by row, left to right:
Row 1: (1) a safe with a round dial and a handle · (2) a stack of three coins, the top coin with a simple ₹ sign · (3) a hand holding a bundle of banknotes, with burst lines · (4) a receipt with a zigzag bottom edge and three lines
Row 2: (5) a board with sticky notes, one with a checkmark · (6) a document with a fountain pen and a signature squiggle · (7) a shield with a checkmark · (8) a magnifying glass
Row 3: (9) a megaphone · (10) an alarm clock with two bells · (11) a warning triangle with an exclamation mark · (12) a rosette award badge with a checkmark in the centre
Row 4: (13) a cut diamond gem · (14) a notification bell with a small smiling face · (15) two interlocked chain links · (16) a rocket pointing up and to the right
```

---

## Glass (`glass`): Spring's set

White frosted porcelain on mid-grey, no tiles. One set serves both modes: light pages darken it to smoked graphite in
CSS (globals.css, `img.debit-obj[src*="/icons/glass/"]`). Its sheets have their own order in manifest.json (`glass-a`;
`glass-x` was a stray sheet we took four icons from), and the objects it doesn't have yet fall back to line icons
(`PARTIAL` in src/components/solo/debit-ui.tsx). Still to make: profile, deals, coins, escrow and a real digital-product
(it borrows the shopping bag).

```
A 4×4 grid of 16 standalone 3D icons on a flat, even mid-grey background (#808080), evenly spaced with generous gaps,
each centred in its cell. No tiles, no rounded squares, no plates or containers behind them: each icon is just the
object itself. Style: Apple iOS 26 "Liquid Glass". Each object is sculpted from thick, frosted, milky-white glass,
mostly opaque, with softly rounded bevelled edges, a crisp specular highlight along its top edges and a faint inner
glow where the glass is thickest. Neutral colours only (white to pale grey glass, no tint). Simple, bold silhouettes
like SF Symbols, made three-dimensional with real depth. Soft studio light from the top left, identical across all 16.
All objects face the camera straight on, the same slight top-down angle. No drop shadows, no cast shadows on the
background, no reflections, no text, no gradient behind. Square 1:1 image, high resolution. Icons, in reading order: …
```

Cut: `node scripts/icons/slice.mjs scripts/icons/in/glass-a.png glass glass-a --holes link,store,tips`. Gemini's
sparkle overlapped the bar chart on sheet A, so it was painted out by hand first (unmark.mjs also ate the chart's
grey shading).

## Gilt (`gilt` + `gilt-black`): porcelain with gold accents

Two-tone set: white porcelain for dark pages (`public/icons/gilt`), black for light pages (`public/icons/gilt-black`);
Obj3D draws both and CSS shows one (`.obj-on-dark` / `.obj-on-light`). Same shapes, so each black sheet is the white
sheet redrawn ("Redraw this exact sheet… deep black porcelain glass… the gold stays exactly as it is").

    node scripts/icons/slice.mjs scripts/icons/in/gilt-white-b.png gilt b --holes link
    node scripts/icons/slice.mjs scripts/icons/in/gilt-black-b.png gilt-black b --holes link

Done: sheet B (both tones). Pending: sheet A (both tones); until then `PARTIAL.gilt` in debit-ui.tsx lists what exists.

Glass black (`glass-black`, sheet glass-a): the black porcelain redraw of Glass sheet A, shown on light pages. Watermark was
merged into the analytics base: painted out by hand in `in/glass-black-a-clean2.png`.
Until Gilt sheet A exists, Gilt borrows its missing objects from Glass (`BORROW` in debit-ui.tsx), in both tones.
