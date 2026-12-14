---
name: character-card-designer
description: Designs and renders high-impact, vertical promotional character introduction cards (dossier/showcase style) for original characters. Use when asked to create a character profile card, reveal graphic, cast poster, or character introduction sheet combining full-body art, expression crops, quotes, faction metadata, and lore blurbs.
---

# Character Introduction Card Designer

## Core Philosophy

Your goal is to produce polished, promotional-grade character introduction cards inspired by modern anime/game character reveal graphics—**without copying any single game's exact template**.

Every card must balance two forces:
1. **Immediate Character Pitch**: Within 3 seconds, a viewer should understand the character's name, silhouette, personality, faction/role, emotional range, and narrative hook.
2. **Original Visual Identity**: Do NOT default to the exact same rigid layout (e.g., always left-aligned stacked squares + slanted blue tag + centered bottom text). Adapt the geometry, typography, container shapes, and framing to match the *user's* universe and the specific character's personality.

---

## 1. Required Inputs & Asset Gathering

Before designing, collect or confirm the following inputs from the user. If optional assets are missing, gracefully adapt the layout rather than leaving awkward empty gaps.

### Required
- **Hero Artwork**: Full-body or 3/4-body character illustration (ideally transparent PNG).
- **Character Name**: Primary display name (plus optional surname, alias, or secondary script like JP/KR/runic text for stylistic accent).
- **Signature Quote**: 1–2 short sentences capturing their voice.
- **Bio / Lore Blurb**: 2–5 concise sentences covering role, vibe, and a memorable quirk.

### Recommended (High Impact)
- **Expression Crops (2–4 images)**: Close-ups of different facial expressions (e.g., happy, serious, flustered, smug). *Fallback: If unavailable, substitute with 2–3 detail crops (weapon, eyes, emblem) or omit the gallery and expand the typography/graphic backdrop.*
- **Affiliation / Metadata**: Faction, organization, class, rank, or title (1–2 short lines).
- **Faction Emblem / Project Logo**: Monochrome or vector icons. *Fallback: Generate a clean minimal geometric SVG motif inspired by their faction.*
- **Theme / Mood Keywords**: 3–5 words (e.g., "noir detective, rain, amber", "pastel chaotic artist, stickers", "royal celestial, gold filigree").

---

## 2. Information Architecture (The 7 Core Elements)

Every card should thoughtfully integrate these components in a clear visual hierarchy:

| Priority | Element | Function | Guidelines |
| :--- | :--- | :--- | :--- |
| **1** | **Hero Character Art** | Primary focal point | Occupy 65–85% of canvas height. Offset slightly from center to create negative space for typography and UI. Allow hair, capes, weapons, or props to subtly overlap frames for depth. |
| **2** | **Display Name** | Instant identity | Largest text element on the card. Use strong contrast, custom tracking, or a subtle typographic accent (outline shadow, dual-weight font, or small subtitle). |
| **3** | **Thematic Backdrop** | World-building | Custom-built to fit the character's palette and story. Combine: base gradient/texture + faint environmental silhouette or symbolic watermark + focal graphic behind the character (ring, arch, diagonal slash, grid). |
| **4** | **Signature Quote** | Voice & attitude | Styled with oversized decorative quotation marks, speech-tag accents, or editorial callout styling. Keep lines short and punchy. |
| **5** | **Expression Gallery** | Personality depth | 3–4 facial close-ups showing emotional contrast. Frame consistently with a distinct shape tailored to the universe (see Section 4). |
| **6** | **Faction & Role Badge** | Lore context | Compact metadata block pairing a small emblem/icon with affiliation, rank, or archetype. |
| **7** | **Bio & Framing Details** | Story & polish | Clean, highly legible body copy over a soft gradient scrim, anchored by a subtle project logo, thin decorative border, and rotated edge micro-text (e.g., serial code, character ID, or project mark). |

---

## 3. Originality & Anti-Cloning Rules

To ensure cards feel fresh and original rather than derivative templates, apply the following variation rules:

- **NEVER reuse the exact same container grammar**: Avoid defaulting to plain 1:1 white-bordered squares stacked vertically on the left with a slanted blue trapezoid tag.
- **Vary Expression Containers** based on genre/vibe:
  - *Editorial / Magazine*: Tall vertical slices, filmstrip perforations, or overlapping Polaroid frames with slight rotations (`-2deg` to `+3deg`).
  - *Sci-Fi / Tactical*: Chamfered (cut-corner) octagons, HUD viewfinders, or horizontal bottom-strip thumbnails with technical index numbers (`01`, `02`, `03`).
  - *Fantasy / Elegant*: Arched cathedral windows, circular medallions, or diamond/rhombus frames with thin metallic borders.
  - *Playful / Streetwear*: Rounded pill/squircle cards, sticker cutouts, or staggered zigzag placements.
- **Vary Typography Pairings**: Match the font to the character rather than using one generic sans-serif everywhere:
  - *Elegant / Historical / Aristocratic*: High-contrast Serif display + clean humanist Sans body.
  - *Tactical / Urban / Modern*: Condensed Geometric or Grotesque display + Monospace metadata + clean Sans body.
  - *Playful / Pop / Indie*: Rounded Display or Heavy Italic display + friendly geometric Sans body.
- **Vary Layout Archetypes**: Choose one of the 4 blueprints below (or invent a custom hybrid) to match the character's pose and energy.

---

## 4. Layout Archetypes (9:16 Vertical — Target `1080×1920px`)

### Archetype A: Editorial Magazine Cover
- **Best for**: Stylish, mysterious, dramatic, or aristocratic characters.
- **Composition**: Giant character name spanning behind the character's head/shoulders (subtle overlap for magazine depth). Faction emblem and vertical metadata rail along the top-right. Expression frames arranged as a sleek horizontal filmstrip or staggered cluster above a left-aligned bio column.
- **Signature Detail**: Thin editorial rules, serif pull-quote with an accent vertical bar, issue/character number in the corner (e.g., `FILE // NO. 04`).

### Archetype B: Asymmetric Split-Canvas
- **Best for**: Energetic, modern, upbeat, or contrasting-personality characters.
- **Composition**: Strong diagonal or vertical color-block split (e.g., 30% bold accent column, 70% textured backdrop). Hero stands along the seam, breaking across both zones. Quote floats boldly in the open negative space; expressions run along the opposite edge as rounded cards or angled tiles.
- **Signature Detail**: Halftone dots, dynamic motion lines, or geometric pattern accents inside the accent zone.

### Archetype C: Dossier / Field Profile
- **Best for**: Fighters, agents, sci-fi, or faction-heavy settings.
- **Composition**: Crisp structural grid with corner reticles and hairline dividers. Top header bar holds Name + Role + Faction Emblem. Hero positioned right-center with a circular or hexagonal focal graphic behind their torso. Left column houses chamfered expression viewfinders with subtle mood labels (e.g., `SMILE`, `ALERT`, `ANNOYED`). Bio sits inside a translucent frosted panel at the bottom.
- **Signature Detail**: Micro-typography, barcode/tick marks, rotated 90° vertical edge stamp.

### Archetype D: Atmospheric Poster
- **Best for**: Fantasy, melancholic, dreamy, or ethereal characters.
- **Composition**: Centered or gently off-center hero framed by an ornate arch, celestial halo, or painterly frame. Name and quote balanced symmetrically or diagonally around the upper half. Expressions styled as circular/oval medallions tucked neatly along one flank or along the lower margin. Soft vignette fades the character's lower silhouette smoothly into centered bottom lore text.
- **Signature Detail**: Floating foreground & background particles (petals, sparks, notes, dust) at varying blur levels for atmospheric depth.

---

## 5. Visual Design & Composition Standards

### Color System
Derive a disciplined 4-role palette directly from the character's outfit, eyes, and hair:
1. **Canvas Dominant (60%)**: A toned-down, rich background value (deep muted shade or soft pastel) that makes the character silhouette pop cleanly. Never fight the character's skin tone or outfit edges.
2. **Surface / Secondary (25%)**: Slightly lighter or darker tone for gradients, silhouettes, watermarks, and panel backgrounds.
3. **Signature Accent (10%)**: Pulled from the character's eyes, tie, hair accessory, or aura. Used for quotation marks, faction tags, active borders, and name highlights.
4. **High-Contrast Text (5%)**: Near-white (`#F8F9FA`) on dark cards or deep ink (`#14161A`) on light cards. Maintain WCAG AA+ contrast (`>= 4.5:1`) for all readable text.

### Depth & Layering Stack (Bottom to Top)
1. `z-1` **Base Canvas**: Gradient + subtle grain/paper/noise texture (2–5% opacity prevents flat digital banding).
2. `z-2` **Environmental & Symbolic Layer**: Low-opacity architecture, ink wash, clouds, halftone, or geometric focal ring positioned behind the character's head/chest.
3. `z-3` **Background UI**: Large watermark typography, outer hairline borders, or panel shapes.
4. `z-4` **Hero Character Sprite**: Positioned cleanly with a soft ambient drop shadow or subtle rim glow so they separate from the background. Apply a smooth bottom alpha-fade mask if their legs overlap the bio area.
5. `z-5` **Foreground UI & Framing**: Expression frames, faction badge, quote, bio text (over a soft dark/light legibility scrim), project logo, and vertical edge metadata. *(Pro tip: Allow a non-essential part of the hero—like a coat hem, weapon tip, or wing—to sit at `z-6` slightly overlapping an expression box edge or outer border for 3D depth.)*
6. `z-6` **Foreground Atmosphere**: Sparse, delicate floating particles or foreground bokeh elements near the margins (never covering the face or text).

### Spacing & Safe Margins
- Maintain an outer frame padding of **40–60px** (on a `1080×1920` canvas).
- Keep all critical text at least **70px** from canvas edges.
- Never let text overlap the character's face, eyes, or key identifying accessories.
- Limit bio line width to **45–65 characters per line** with comfortable line-height (`1.45`–`1.6`).

---

## 6. Execution Workflow

Follow these steps whenever generating a card:

1. **Character Audit**: Inspect the supplied character art. Extract dominant colors, accent colors, pose direction (facing left vs. right—place UI opposite the character's gaze/open side), and thematic keywords.
2. **Design Plan**: Select an Archetype (A–D or custom), typography pairing, expression frame shape, and background motif. Briefly state your creative choices before building.
3. **Implementation (Preferred Method: HTML/CSS/SVG -> Headless Render)**:
   - Build the card at exact `1080px × 1920px` (or requested aspect ratio) using HTML5, modern CSS (Grid, Flexbox, `clip-path`, `mask-image`, `backdrop-filter`), and inline SVGs for crisp borders, emblems, quotation marks, and decorative ticks.
   - Load appropriate Google Fonts (or local font files) matching the character's vibe.
   - Use CSS `mask-image: linear-gradient(to bottom, black 70%, transparent 100%)` on the hero sprite when transitioning into bottom text.
   - Render to a crisp PNG (`deviceScaleFactor: 1` or `2`) using Playwright, Puppeteer, or an equivalent headless browser tool.
   - *(Alternative: If generating via Python/Pillow, Cairo, or SVG-to-PNG, follow the exact same layering stack and coordinate discipline.)*
4. **Visual Inspection**: Open/inspect the rendered image before presenting it to the user. Verify against the QA checklist below and iterate if anything is clipped, crowded, or low-contrast.

---

## 7. Quality Assurance Checklist

Before finalizing any character card, verify every item:

- [ ] **Originality Check**: Does the layout have its own distinct structure, typography, and framing rather than looking like a 1:1 clone of a specific game's card?
- [ ] **Face & Focal Protection**: Is the character's face completely unobstructed, and is their silhouette clearly separated from the background?
- [ ] **Text Legibility**: Are the name, quote, faction tag, and bio effortlessly readable at thumbnail size and full size? Is there a subtle scrim behind the bio?
- [ ] **Expression Alignment**: Are all expression crops consistently scaled (matching head size/eye level) and cleanly framed?
- [ ] **Visual Balance**: Is the negative space balanced? Does the card avoid awkward empty voids or cramped edges?
- [ ] **Cohesive Polish**: Do the border micro-details, rotated edge text, quotation marks, and background motifs feel unified in color and style?