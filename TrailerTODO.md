# Trailer Remake — `TrailerTODO.md`

## Diagnosis of v1 (`trailer.mp4`) Issues
1. **Blurred / Unreadable Lower-Left Third:** Scaling a 1080p `<Video>` up to `1.28x–1.56x` with `perspective(1200px) rotateX(...)` and `transformOrigin: '76% 42%'` stretched the bottom-left portrait/dialogue box and softened text edges.
2. **Choppy Gameplay & Slow `1x` Pace:**
   - Headless Chrome CDP `Page.startScreencast` captures frames at irregular paint intervals, causing micro-stutter when resampled to 60fps.
   - `Futsal2DPitch` was captured at `1x` speed, making ball movement look floaty/slow for a 29s hype trailer.

---

## Direction Options for v2

### Option 1 — Hybrid Three.js 3D Court + Side Sprites + Crisp Dialogue Capture *(Recommended)*
Build a **deterministic, frame-exact 60fps Three.js (or React Three Fiber / Three.js Canvas) Futsal Court** directly inside Remotion (`GirlsCantPlayTrailer`), driven by `useCurrentFrame()` at **2x–2.5x match tempo**, paired with real captured VN dialogue.

- **Court & Match Action (100% Procedural at 60fps):**
  - Recreate the dark-emerald hardwood futsal court in **Three.js** with crisp glowing court markings, 3D ball with subtle shadow + motion trail, and the 5 squad chibi tokens (`1` Nastya, `4` Sofia, `5` Mara, `10` Nara, `9` Giovanna) vs. 5 rival tokens.
  - Script **two choreographed 2x-speed sequences** (zero jitter, exact beat sync):
    1. **Hook (`0:00–0:03.5`):** Crisp 1-2 touch passing triangle (`4 → 10 → 9`) synced to *"Pass it quick / One-two bounce"* with a dynamic low-angle Three.js camera glide.
    2. **Climax (`0:15.3–0:21.0`):** `1-2-2 → 1-1-2-1` diamond rotation breaking the press, diagonal cut by Giovanna (`9`), wind-up slow-mo ramp (`0.35x`) on *"Come on and take a shot—"*, and top-corner goal + net ripple on *"Hey! Hey!"*.
- **Side Character Stage (Razor-Sharp Native Assets):**
  - Instead of recording the compressed side panel, place the **full-res character sprites/mugshots** (`public/` / `src/characters/`) cleanly on the left/right rail with crisp vector HUD callouts (no `scale()` blur).
- **Real Gameplay Captures (Dialogue & Prep Only):**
  - Re-capture **only** `02_dialogue_clash` and `03_match_prep` as **lossless PNG frame sequences** (or 1440p/4K viewport) with `scale <= 1.0` in Remotion so every line of UI text is razor-sharp.

### Option 2 — Pure 2D Vector/SVG Remotion Pitch + Real Dialogue
Same deterministic `useCurrentFrame()` 2x-speed choreography as Option 1, but using a **native 1920×1080 SVG court** inside Remotion (matching `Futsal2DPitch.tsx` 1:1 with CSS 3D tilt) instead of Three.js.
- **Pros:** Fastest to build, matches the exact in-game 2D aesthetic, zero WebGL headless quirks.
- **Cons:** Flatter camera angles than a true Three.js 3D court.

### Option 3 — Fix Real-Engine Capture (No Procedural Pitch)
Keep using the actual `Futsal2DPitch.tsx` engine, but fix the capture pipeline:
- Click **`2x` Speed** in `Futsal2DPitch` during `capture-clips.mjs`.
- Add a deterministic frame-stepped capture hook (or capture at `3840×2160` 4K + lossless PNGs) and crop **only** the right-hand court canvas in Remotion without `perspective()` stretching the left panel.
- **Pros:** 100% authentic engine footage.
- **Cons:** Less control over exact ball/goal timing on the beat (*"take a shot!"*).

---

## Concrete Action Checklist (Option 1 Path)

- [ ] **1. Install / Verify Three.js in `Sofia_Video/`**
  - Add `three` + `@types/three` (and optionally `@remotion/three`) or drive a `<canvas>` ref with `useCurrentFrame()` directly inside `Sofia_Video/`.
- [ ] **2. Build `ThreeFutsalCourt.tsx` (Deterministic 60fps)**
  - Model court floor, glowing lines, goals, 10 player tokens (chibi textures), ball + pass-trail ribbon, and animated Three.js camera (`FOV`, pan, orbit/tilt).
  - Choreograph **Clip A (Hook):** 2x-speed 1-2 touch triangle + flank cut (`0:00–0:03.5`).
  - Choreograph **Clip B (Tactics → Goal):** `1-2-2 → 1-1-2-1` shift + breakaway goal + net/camera shake (`0:15.3–0:21.0`).
- [ ] **3. Build Clean Side-Sprite / Mugshot HUD Component**
  - Render crisp native-resolution sprites/mugshots beside the 3D court (never upscaled from a 1080p video).
  - Keep **solid plain numbers** (`1`, `4`, `5`, `10`, `9`) and **mugshots** for the roll-call & anime cut-in bar.
- [ ] **4. Upgrade Dialogue & Prep Capture (`scripts/capture-clips.mjs`)**
  - Capture `02_dialogue_clash` and `03_match_prep` at native `1920×1080` (or `2560×1440` with `deviceScaleFactor: 1`) and composite at `scale(1.0)` (no blur, no cropped lower-left third).
- [ ] **5. Re-render & Verify**
  - Render 6 stills (`still_90`, `still_260`, `still_685`, `still_890`, `still_1185`, `still_1660`) and verify text sharpness + court fluidity.
  - Run `npm run render:trailer` and inspect the final `trailer.mp4`.
