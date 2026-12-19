# WoWRadio — World of Warcraft Ambient Experience

An immersive World of Warcraft ambient music web application recreating the nostalgic dark-fantasy atmosphere of **Classic (Vanilla)**, **The Burning Crusade**, and **Wrath of the Lich King**.

## Tech Stack & Libraries

- **Frontend:** Vue 3, TypeScript, Vite, Tailwind CSS v4, Pinia, Vue Router, `@vueuse/core`, `lucide-vue-next`, `@tsparticles/vue3` + `@tsparticles/slim`
- **Backend:** Node.js, TypeScript, Express 5, `zod`, `helmet`, `cors`, `compression`, `tsx`
- **Shared:** `@wowradio/shared` TypeScript interfaces shared across API and UI
- **Playback:** Official YouTube IFrame Player API mounted globally in `App.vue` (playback persists across all route navigation)

## Quick Start

```bash
# Install dependencies (already installed if built locally)
npm install

# Run both Express API (:3001) and Vite frontend (:5173) together
npm run dev
```

Then open **http://localhost:5173** in your browser.

### Production Build

```bash
npm run build
```

## Content Architecture (Structured JSON)

All expansions, categories, locations, and YouTube track IDs live in `backend/data/` and are validated on startup via `zod`:

- `backend/data/expansions.json` — Expansion metadata (Classic, TBC, WotLK)
- `backend/data/categories.json` — Categories (`Zones & Landscapes`, `Cities`, `Dungeons`, `Raids`, `Special Ambience`)
- `backend/data/locations/classic.json` — Classic zones, cities, dungeons, raids & special ambience
- `backend/data/locations/tbc.json` — Burning Crusade locations & tracks
- `backend/data/locations/wotlk.json` — Wrath of the Lich King locations & tracks

To add new zones, expansions, or YouTube video IDs, simply add entries to the JSON files and place any artwork in `frontend/public/artwork/`—no Vue component edits required.
