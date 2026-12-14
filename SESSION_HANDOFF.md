# Northstar Futsal 5 — Session Handoff Document

> **Last Updated:** November 23, 2026
> **Workspace:** `d:\Documentos\idol-manager-sim`

---

## 1. Current State & Completed Features

### A. Core Gameplay Loop: 3 Mandatory Training Slots per Week
- **State Machine (`src/types.ts`, `src/GameStateContext.tsx`)**:
  - `WEEKLY_TRAINING_SLOTS = 3` (`WEEKLY_SLOT_LABELS = ['Mon–Tue', 'Wed–Thu', 'Fri Prep']`).
  - `GameState` tracks `trainingSlotsUsedThisWeek: number` (`0..3`), `completedCampsThisWeek: SquadCampId[]`, `usedSpotlightCampIdsThisWeek: SquadCampId[]`, and derives `hasRunCampThisWeek = trainingSlotsUsedThisWeek >= 3`.
  - **Fixed Weekly Overhead Separation**: `squadWages` (`1300 + week * 125`), `facilityUpkeep`, and `- sponsorStipend` are settled **once per week on Slot 1** (`slotsUsed === 0`). Slots 2 & 3 charge only the selected session's `monetaryCost`.
  - **Single-Use Spotlights per Week**: Each Monday rolls 2 spotlights (`rollWeeklyCampSpotlights`); once a spotlighted camp is run in a slot, its `campId` is added to `usedSpotlightCampIdsThisWeek` so it cannot be farmed 3× in the same week.
  - **Persistent Fresh Bounce**: Running `camp_recovery` in any of the 3 slots arms `freshBounceActive = true` for Sunday kickoff (`+4% Pace, +2% ATK/DEF`), cleared on `ADVANCE_WEEK`.
  - **Auto-Resolution**: `completeRemainingTrainingSlots(state)` resolves any unplayed slots if `START_HALFTIME_MATCH`, `RUN_PERFORMANCE`, `COMPLETE_WEEK_TURN`, or `ADVANCE_WEEK` is triggered early.

### B. Rebalanced Stamina, Stat Gains & Asymmetric Opponent Curve
- **Per-Session Camp Costs (`src/mockData.ts`, `src/simulationEngine.ts`)**:
  - `camp_attack`: `-10 NRG`, `+5 Stress`, `¥450`, `3%` base risk (`+2 Cap Confidence`).
  - `camp_defense`: `-10 NRG`, `+5 Stress`, `¥450`, `3%` base risk (`+2 Cap Passion`).
  - `camp_possession_gk`: `-8 NRG`, `+4 Stress`, `¥400`, `2%` base risk (`+2 Cap Charisma`).
  - `camp_scrimmage`: `-12 NRG`, `+7 Stress`, `¥550`, `5%` base risk (`+1 Conf/Pas/Cha`).
  - `camp_recovery`: `+24 NRG` (`+28` with Rehab Center, up to `+34` with Miracle Spa spotlight), `-18 Stress`, `¥200`, `0%` fail risk, `+5 Form`, heals `1–2` injury weeks, and arms `Fresh Bounce`.
  - Weekend reset (`ADVANCE_WEEK`): `+8 Stamina`, `-5 Stress`.
- **0.1-Precision Session Stat Gains (`calculateSessionStatGain` in `src/simulationEngine.ts`)**:
  - Uses `baseGain = 1.18` and rounds to `0.1` instead of clamping every small gain up to `+1`, preventing off-role (`0.6x`) stat inflation across 36 seasonal slots.
- **Asymmetric 12-Week Fixture Curve (`SEASON_FIXTURE_CALENDAR` in `src/mockData.ts`)**:
  - Scales from `28 OVR` (Week 1 Harbor Five) to `57 OVR` (Week 12 Real Crown) with specialized zone spikes (e.g., Ironworks `41 ATK`, Metro `43 MID`, Velocity `49 MID / 47 DEF`, Solaria `53 DEF`, Olympian `56 ATK`, Royal Vanguards `58 MID`, Real Crown `58 ATK / 61 PAC`) so spamming a single drill type (`one_trick_spam`) sacrifices other zones and underperforms tactical adaptation (`optimal_counter`: `85%` Champion / `29.8` avg pts vs. `one_trick_spam`: `58%` Champion / `25.3` avg pts over 300 Monte Carlo runs).

### C. Title / Home Screen, Save Slots & Game Settings
- **Full-Bleed Asymmetric Home Screen (`src/components/HomeScreen.tsx`)**:
  - Full-viewport court backdrop (`scene_gym_court.jpg`) with directional scrim, large animated 2.5D character standee on the right (with top-right cast selector pills for `Giovanna`, `Nara`, `Mara`, `Sofia`, `Nastya`, `Amelia`), and unboxed **NORTHSTAR FUTSAL 5** title lockup + left-bordered vertical menu (**Continue**, **New Game**, **Save / Load**, **Settings**).
- **3 Manual Save Slots + Auto-Save (`src/GameStateContext.tsx`, `SaveLoadModal`)**:
  - `futsal_manager_save_v1` auto-saves live progress.
  - `northstar_save_slots_v1` provides 3 manual browser save slots (`Slot 1–3`) accessible from both the Home Screen and the in-game `TopHeader` (`Save`, `Settings`, and `Home` icon buttons).
- **Game Settings (`src/GameSettingsContext.tsx`, `SettingsModal`)**:
  - **Dialogue Text Speed**: `Slow` / `Normal` / `Fast` / `Instant` (wired to `StoryConversationCanvas.tsx` and `CharacterStage.tsx`).
  - **Match Playback**: `2D Live Court` / `Quick Sim` (synced with `UmaCommandStage.tsx` and `futsal_instant_skip_v1`).
  - **Character Portraits**: `Animated 2.5D` / `Static Portraits` (toggles `.webm` vs. static `.png` in `CharacterStage.tsx` and `HomeScreen.tsx`).
  - **Coach Tips & Hints**: `ON` / `OFF` + `Reset Tips` (wired to `CoachTipsContext.tsx`).

### D. Detective-Style Manila Dossier Captain Selection
- **Literal Opening Manila Folder (`src/components/CaptainSelectScreen.tsx`, `src/index.css`)**:
  - Drops onto a dark wooden desk (`animate-folder-drop`) and swings its stamped front cover open (`animate-folder-cover-flap`) to reveal a two-page spread.
  - **Left Page**: Static full-body scouting photo (`336 × 430` px desktop canvas, `object-contain`) pinned by a metallic paperclip SVG (`MetallicPaperclipSvg`) with subtle sway (`animate-clip-sway`).
  - **Right Page**: Personnel bio, coach's scouting note, Captaincy Aura, full technical/physical attribute bars with letter grades, `CLEARED` / `CLASSIFIED` stamp, and the **Appoint Captain** button.
  - **Right-Edge Side Index Notches**: Staggered manila divider tabs (`#10 Nara`, `#09 Giovanna`, `#05 Mara`, `#04 Sofia`, `#01 Nastya`) sticking out along the right edge of the folder (plus `←` / `→` keyboard and arrow buttons).

### E. Story Routes & Character Art
- **4 Playable 10-Scene Captain Routes (`src/story/routeRegistry.ts`)**:
  1. **Nara Giannini (`player_02`, #10 MID)** — `src/story/naraStory.ts`
  2. **Giovanna Soares (`player_01`, #9 FWD)** — `src/story/giovannaStory.ts`
  3. **Mara Laurent (`player_04`, #5 FWD)** — `src/story/maraStory.ts`
  4. **Sofia Varga (`player_03`, #4 DEF)** — `src/story/sofiaStory.ts` (and updated HTML script in `rutas/sofia_story_draft.html` + `rutas/sofia_route_review.md`).
  - Shared pre-selection opening prologue in `src/story/prologueStory.ts`.
- **Character Art & 2.5D Sprites (`src/components/CharacterStage.tsx`)**:
  - Animated 2.5D WebMs wired for **Giovanna**, **Nara**, **Mara**, **Sofia**, and **Nastya's idle** (`nastyaidle_transparent.webm`).
  - Static PNGs wired for **Nastya's 5 extra emotions** (`happy`, `sad`, `tired`, `confused`, `surprised`) and **Amelia's idle** (`ameliaidlehd.png`).
  - 8 VN scene backgrounds in `src/assets/scenes/` + anime NPC silhouettes for non-squad supporting characters.

---

## 2. Project Rules & Workflow Preferences to Keep in Mind

1. **Mandatory Project Rules (`GEMINI.md`)**:
   - **Coach is `Míster`**: Every squad member and staff character (including Amelia) addresses the coach as **`Míster`** in spoken dialogue. Keep internal metadata (`speakerName: 'Coach'`, `speakerName: 'Coach (Narrator)'`) unchanged.
   - **First Names Only Among Girls**: Squad girls always address and refer to each other by first names (`Giovanna`/`Gio`, `Nara`/`Na`, `Sofia`, `Mara`, `Nastya`)—never surnames (`Soares`, `Giannini`, `Varga`, `Laurent`, `Abramovic`).
   - **Blunt, Natural 12-Year-Old Dialogue**: Keep lines short, direct, and un-padded; show feelings through deflection, action, or silence rather than self-analyzing psychology out loud.
   - **No Clash With the 2D Match Visualizer**: Never script fixed official Sunday match scores or claim a starter failed in a Sunday league match; anchor tactical turning points in midweek drills, scrimmages, film review, or off-court scenes.
   - **2.5D Animation Rules**: Uniform `1.0` vertical breathing across chest/neck/head (no facial squash), hip pivot (`y ≈ 950–960`, no neck-cut shearing), and exclude skin pixels from secondary hair masks.
   - **2D Pitch Tactics (`Futsal2DPitch.tsx`)**: 5v5 indoor geometry (`4+1`), action-reaction rotations, synchronized *vasculación*, 180° home/away symmetry.
2. **Test Verification Discipline**:
   - **Do NOT run `futsalPitchTelemetry.test.ts` or `balanceMonteCarlo.test.ts` on UI, sprite, or story prompts.**
   - For UI / sprite / story edits: run `npx tsc --noEmit` and `npx vite build` (plus `npx vitest run src/__tests__/gameStateRules.test.ts` when state/story rules change).
   - Only run `balanceMonteCarlo.test.ts` when economy/training/opponent numbers change, and only run `futsalPitchTelemetry.test.ts` when `Futsal2DPitch.tsx` match movement/simulation logic changes.

---

## 3. Next Session Roadmap (Priority Order)

1. **Between-Training Interactive Micro-Skits (3-Slot Week Hook)**
   - Author short **2–4 beat interactive micro-skits** that trigger between training slots (`Slot 1 -> Slot 2` or `Slot 2 -> Slot 3`, hooked at the comment in `applyWeeklyCampToState` in `src/GameStateContext.tsx`).
   - Each micro-skit presents a quick decision that can result in **stat rewards** (increasing player attributes / morale / stamina) or **stat punishments** (decreasing attributes / stamina or adding stress).
2. **Nastya Abramovic (`player_05`, #1 GK) Captain Story Route**
   - Draft and review `nastya_story_draft.html` (4 Key Chapters + 6 Short Skits), convert to `src/story/nastyaStory.ts`, and unlock Nastya's `#01` dossier folder in `CaptainSelectScreen.tsx` & `routeRegistry.ts` so all 5 starters have full routes.
3. **Character Emotion Sprites & 2.5D WebM Animations (`TODO.md` Part D)**
   - Create matching emotion PNGs (`confused`, `surprised`, `sad`, `happy`, `serious`, `fired_up`) for the remaining girls (`Mara`, `Nara`, `Giovanna`, `Sofia`) to match Nastya's emotion set.
   - Animate Nastya's 5 static emotion PNGs (`nastyahappy`, `nastyasad`, `nastyatired`, `nastyaconfused`, `nastyasurprised`) and Amelia's sprites into 2.5D WebMs following the hip-pivot & uniform-head rules.
