# Girls Can't Play! — Tactical Idol Raising Simulator

A 5v5 futsal tactical management simulator and visual novel built with **React 19**, **TypeScript**, **Vite**, and **Tailwind CSS v4**.

## Features
- **Real-Time 2D 5v5 Futsal Visualizer**: Four formations (`1-1-2-1`, `1-2-2`, `1-2-1-1`, `1-1-1-2`), fluid action-reaction rotations, synchronized defensive *vasculación*, and halftime tactical counterplay.
- **5 Playable Captain Story Routes**: Full 10-scene routes (4 Key Chapters + 6 Short Skits) for **Giovanna**, **Nara**, **Sofia**, **Mara**, and **Nastya**, plus an opening prologue and interactive midweek training micro-skits.
- **Replayable 12-Week Campaigns**: Per-run shuffled league fixtures, weekly court conditions, stamina/stress management, and club facilities.
- **Original Soundtrack & Jukebox**: 5 instrumental & vocal captain themes with scene-aware audio switching, story dialogue ducking, and an unlockable title-screen Jukebox.
- **Local Saves + JSON Backup**: Auto-save, 3 manual browser save slots, and JSON export/import.

## Scripts
```bash
npm install        # Install dependencies
npm run dev        # Start local dev server
npm run build      # Typecheck and build production bundle to dist/
npm run preview    # Preview the built production bundle locally
npm test           # Run Vitest unit, rule, balance, and pitch telemetry tests
```

## Static Deployment
`vite.config.ts` is configured with `base: './'`, so the contents of `dist/` can be deployed directly to **itch.io** (ZIP upload), **Cloudflare Pages**, **Vercel**, or **Netlify**.
