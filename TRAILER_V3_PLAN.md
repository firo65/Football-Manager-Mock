# Trailer v3 Plan — Zero-Recording Native React/SVG + `test.mp4`-Tier Motion Graphics (`TRAILER_V3_PLAN.md`)

> **Core Architecture:** **Zero screen-recorded `.mp4` gameplay clips (no double compression or capture blur), zero fake MS-Paint rectangles, and zero 2.5D/3D Three.js pitch (`ThreeFutsalPitch.tsx` is retired).**
> Render the **actual game UI & top-down 2D `Futsal2DPitch` SVG court natively inside Remotion**, wrapped in `test.mp4`-grade motion graphics and verified act-by-act.

---

## 1. Why Previous Trailers Missed the Mark

1. **v1 (`trailer.mp4`):** Screen-recorded gameplay via CDP `Page.startScreencast` (`1x` speed) and upscaled/tilted a `1080p` `<Video>` up to `1.56x` with CSS `perspective()`, causing capture micro-stutter and blurry lower-left UI text.
2. **v2 (`trailer_v2.mp4`):** Built custom `Impact`-font neon boxes and a Three.js 2.5D court that don't exist in the game, omitted the Weekly Training Hub (`UmaCommandStage` Phase A), used `Math.sin` wiggling instead of real digital glitching, and left clipped header/badge overlaps.

---

## 2. Target Architecture: Native Game Components + Real VFX Primitives

Because **both the game and Remotion are React + SVG + CSS**, Remotion renders every pixel directly in headless Chrome at native `1920×1080` (or `4K`) vector sharpness — **no video-in-video blur, ever**.

### A. Reusable VFX & Motion Primitives (Build First, Before Any Scene)
Match the sophistication of `test.mp4` (`media_1796117831757_68ab6f21.mp4`) using dedicated, reusable components in `Sofia_Video/src/trailer/vfx/`:
- **`GlitchSliceBurst`:** True stepped digital glitching (zero `Math.sin` squirming!). Holds clean ~75% of the time, then fires `1–3` frame deterministic bursts of horizontal `clip-path: inset(...)` slice tears, rectangular corruption cutouts, `mix-blend-mode: difference` flashes, and red/cyan RGB fringe splits.
- **`MotionWrap` (`@remotion/motion-blur`):** Real directional motion blur on `2–4` frame whip-pans and beat-locked slams.
- **`HairlineTelemetryGrid`:** `1px` technical rules, diagonal hazard stripes, live monospace frame/BPM counters, and clean negative-space contrast — **never** `4px` neon borders, `8px` offset Paint boxes, or `Impact` font.
- **`SvgChalkTrace`:** Animated `stroke-dashoffset` tactical chalk arcs, passing arrows, and circle highlights over the court and chalkboard.
- **`TickerBand`:** Smooth opposing-direction scrolling marquee bands for act transitions.

### B. Real Game Assets, Fonts & Palette (100% Authentic)
- **Fonts:** Load the game's actual Google/local fonts (`Archivo` ExtraBold/Black Italic, `IBM Plex Mono`, `Plus Jakarta Sans`) in `Sofia_Video/`.
- **Palette:** Warm Manila paper (`#f5f0e6`, `#e6decb`), Dark Chalkboard (`#36302b`, `#1e1b18`), Navy Ink (`#161e29`), Sticky-Note Amber (`#fde68a`), Crimson (`#e11d48`), Court Emerald (`#064e3b` / `#065f46`), and Title Lime (`#d9f99d`).
- **Real `TitleLogo` ([src/components/TitleLogo.tsx](src/components/TitleLogo.tsx)):** Render the exact `TitleLogo` styling (white italic `'Archivo'` with `#0d0d10` outline/shadow, slanted `#d9f99d` `CANT` plate, and full-width pink→gold→lime→gold→pink gradient beam) — never place inline text next to it.
- **Animated `.webm` Loops (`src/characters/`):** Use the newly downscaled `960px` alpha `.webm` character loops (or high-res `.webp` sprites via `<Img>`) so characters breathe/react instead of standing frozen like static cutouts.

### C. Native Frame-Driven `Futsal2DPitch` (`2x–2.5x` Speed, Vector Sharp)
- Drive the **actual top-down `520×260` SVG court** from [src/components/Futsal2DPitch.tsx](src/components/Futsal2DPitch.tsx) (alternating `#065f46`/`#047857` turf stripes, `#d1fae5` markings, chibi tokens with captain dashed gold ring + active carrier ring, yellow pass trajectory line, live possession bar, 4-box stats, and 3-row commentary feed) directly from `useCurrentFrame()` via deterministic keyframed/stepped simulation ticks at **`2x–2.5x` match tempo**.
- Rendered natively as live SVG in Remotion = **razor-sharp at any zoom level** with **locked `60.00 fps`** and **zero compression artifacts**.

---

## 3. Beat-Synced Shot List (`mara_strobos_cut.wav`, `29.0s` / `1,740` frames @ `60fps`)

| Act / Time | Frames | Native Game Screen | Motion & VFX Treatment |
| :--- | :--- | :--- | :--- |
| **1. Title Glitch & Mugshot Spread** (`0:00.0 – 0:04.2`) | `0–247` | Real `TitleLogo` + 5-Girl Mugshot Spread (`4, 5, 9, 10, 1`) | Clean `GlitchSliceBurst` on real `TitleLogo` (no sine wiggle!) → whip-pan / `clip-path` slice open into unobstructed 5-mugshot spread with continuous subtle parallax drift. |
| **2. Weekly Training Hub** (`0:04.2 – 0:08.8`) | `247–528` | `UmaCommandStage` **Phase A** + `CharacterStage` | Real `MON-TUE / WED-THU / FRI-SAT` strip, `★ Amelia's Pick` camp card, clicking `Run Attack`, floating `^^` / `C → B` grade-up, and `✨ Breakthrough!` on Giovanna (`gio_firedup`). |
| **3. Story Skits & Rivals** (`0:08.8 – 0:12.6`) | `528–756` | `StoryConversationCanvas` + `CharacterStage` | Real 5/7 split Manila VN window (typewriter line + `Coach Response` choices) + crisp directional wipe to Rival **Chloé Moré** / **Greta Fliek** in the real `CharacterStage` arena tunnel frame. |
| **4. Chalkboard & Live 2D Court** (`0:12.6 – 0:21.2`) | `756–1272` | `UmaCommandStage` **Phase B** + Native `Futsal2DPitch` SVG | Real formation switch (`1-2-2 → 1-1-2-1` mini-pitch + `Edge` badge + `Video Review`) → `SvgChalkTrace` lead-in → **live top-down 2D `Futsal2DPitch` SVG at `2.5x` 60fps** (`⚡ 3-LANE FAST BREAK!`, `⚽ GOAL!!`, scoreboard flip `1 - 0`, `gio_happy` reaction). |
| **5. Triumph & End Card** (`0:21.2 – 0:29.0`) | `1272–1740` | Post-match joy + `Coverwide.jpg` + `TitleLogo` | Beat-synced celebration cuts → `Coverwide.jpg` with slow push-in, real `TitleLogo`, `ENGLISH & ESPAÑOL` hairline tag, and `PLAY FREE ON ITCH.IO` CTA. |

---

## 4. Mandatory Quality & Render Pipeline Rules

1. **Act-by-Act Still Approval Gate:** Build VFX primitives first, then render and inspect stills for **each act individually** (`Act 1`, `Act 2`, `Act 3`, `Act 4`, `Act 5`) before assembling the full render. Reject any clipped name, overlapping badge, or static "Paint box" frame immediately.
2. **Sequence + System FFmpeg Encode:** Render via `npx remotion render ... --sequence --image-format=png --muted` (lossless PNG frames — avoids Remotion's crashing bundled `ffprobe.exe`/`ffmpeg.exe` in sandbox and avoids JPEG compression blur) and encode/mux `mara_strobos_cut.wav` with system `ffmpeg` (`libx264` CRF `16–18`, `yuv420p`, `60fps`, AAC `192k`).
3. **Final Contact-Sheet Audit:** Stitch a 16-tile `3840×2160` contact sheet and verify every tile visually before final delivery.
