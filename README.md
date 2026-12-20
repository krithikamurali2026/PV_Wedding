# Padhu & Venkat — Tamil Wedding Website

A mobile-first, cinematic South Indian wedding website celebrating **Padhu & Venkat** on **Wednesday, 20 January 2027** in **Srirangam, Tamil Nadu** (uniting Trichy & Bangalore families). Crafted with love by **Krithika**.

**Live URL:** https://padhu-venkat-wedding.krithika-bit22.workers.dev/

---

## Single Source of Truth (`app/wedding.json`)

Edit **`app/wedding.json`** to update names, wedding date, optional `muhurthamTime`, optional `venue` details (`name`, `address`, `mapsUrl`), cities, event tags, blessings, fortunes, trivia, bingo, and thank-you note. Empty optional fields automatically hide their UI elements.

Both the React app and `vite.config.js` read `app/wedding.json` directly so the page title, Open Graph tags, and UI always stay in sync.

---

## Highlights

- **Cinematic Varmala Opening:** Tamil `வணக்கம்` title card with 6 language chips (`தமிழ்`, `English`, `ಕನ್ನಡ`, `తెలుగు`, `हिन्दी`, `മലയാളം`), one large `Tap to begin` button (with idle hand cue), always-visible `Skip / தவிர்`, dawn mandapam backdrop, Nadaswaram & Thavil audio, self-drawing rice-flour **Sikku Kolam**, jointed Bride & Groom walk-in (traditional maroon Kanjeevaram saree & ivory silk veshti + gold-bordered angavastram), and **14-point Verlet physics flower garlands** for Maalai Maatral.
- **Procedural Sikku Kolam Engine (`app/src/utils/sikkuEngine.js`):** Mirror-curve / gate-model generator with Union-Find spanning tree guaranteeing `loops === 1` across `diamond5`, `diamond7`, `square5`, `square7`, `star`, and continuous `border:N` strips. Verified with 500-seed unit test (`node app/tests/sikku.test.mjs`). Dev inspection grid at `/kolam-lab`.
- **Ambient Ritual Vignettes:** Oonjal sway on RSVP, kuthuvilakku lighting when a wish is pinned, Saptapadi footsteps loader, kettimelam swell on wedding-day check-in, and Arundhati star twinkle on Thank-You mode.
- **RSVP & Live Map Wall:** Team Padhu vs. Team Venkat, searchable cities, dynamic-imported emerald & gold Leaflet map with real guests only, and wedding-day `"I've reached!"` check-in.
- **Wedding Album & 5-Template Builder:** Public or private photo/video uploads (chunked for Apps Script), Polaroid chain (max 12 visible + Load more, zero garlands around photos), Family Album flip view, reception Slideshow, and a 4-step **Wedding Album Builder** (*Kanjeevaram Heirloom*, *Gopuram Arch*, *Mallipoo Morning*, *Modern Silk Editorial*, *Polaroid Memories*).
- **Wishes Wall:** Warm bulletin board for real guest blessings (supports Tamil, Kannada, Telugu, Hindi, Malayalam & English).
- **Digital Thamboolam (Take-Home):** Photoreal engraved brass thattu with silk-cloth unwrap, 6 interactive blessings, unique name-seeded Sikku Kolam blessing card, Digi Polaroid with corner jasmine sprig, 2 couple lock-screen wallpapers, sealed thank-you letter, and full `.zip` bundle download.
- **Zero Fake Data:** No demo/dummy/placeholder records anywhere in the app. When the Apps Script URL is not yet configured, guests see a friendly `"Gallery is warming up"` state.

---

## Project Structure

```
/app          Vite + React + Tailwind + Framer Motion frontend
  wedding.json  Single source of truth for event details
  tests/        Sikku Kolam 500-seed mathematical verification
/backend
  Code.gs       Google Apps Script serverless backend (Sheets + Drive + JSON Log + daily backup)
wrangler.jsonc  Cloudflare Workers with static assets configuration
package.json    Root build & deploy scripts
```

---

## Environment Variables (`app/.env`)

Copy `app/.env.example` to `app/.env` (never commit `app/.env`):

```env
VITE_APPS_SCRIPT_URL=https://script.google.com/macros/s/YOUR_DEPLOY_ID/exec
VITE_INVITE_VIDEO_DRIVE_ID=YOUR_INVITE_VIDEO_FILE_ID
VITE_PUBLIC_ALBUM_FOLDER_URL=https://drive.google.com/drive/folders/YOUR_PUBLIC_FOLDER_ID
VITE_THANKYOU_VIDEO_DRIVE_ID=
VITE_THANK_YOU_MODE=false
```

For **Cloudflare Workers Builds**, add the exact same `VITE_*` variables in your Worker's Build Environment Settings. They are baked in at build time.

**Never** place `PRIVATE_FOLDER_ID` or `FAMILY_PIN` in the frontend.

---

## Backend Setup (Google Apps Script — Free)

1. Open your Google Sheet and go to **Extensions → Apps Script**.
2. Paste `backend/Code.gs` and save.
3. Open **Project Settings → Script Properties** and add:
   - `PUBLIC_FOLDER_ID`
   - `PRIVATE_FOLDER_ID`
   - `WISHES_FOLDER_ID`
   - `SHEET_ID`
   - `FAMILY_PIN` (4-digit PIN for private family viewing)
4. Click **Deploy → New deployment → Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Copy the `/exec` Web App URL into `VITE_APPS_SCRIPT_URL`.
6. Optional daily backup: go to **Triggers → Add Trigger → `backupAllTabsToDrive` → Time-driven → Day timer**. It exports all tabs to JSON inside a Drive folder named `Wedding_Backups`.

The `Log` sheet tab automatically logs JSON payloads for RSVPs, wishes, uploads, and backups.

---

## Build & Deploy (Cloudflare Workers)

```bash
# Run unit tests
node app/tests/sikku.test.mjs

# Build locally
npm run build

# Deploy to Cloudflare Workers (first time requires: npx wrangler login)
npm run deploy
```

---

## Translations Note

UI text lives in `app/src/i18n/{en,ta,kn,te,hi,ml}.json`. Please have a native speaker proofread Tamil, Kannada, Telugu, Hindi, and Malayalam phrasing before sharing widely.

---

## Release Check

Release check: `grep -ri 'demo\|dummy\|lorem\|placeholder\|Aaradhya\|Karthik' src` returns nothing (excluding HTML `placeholder=` attributes).

---

## Optional Inputs You Can Still Add

- `muhurthamTime` in `app/wedding.json` (e.g., `"09:00"` for exact IST countdown to the minute)
- `venue.name`, `venue.address`, `venue.mapsUrl` in `app/wedding.json`
- Deployed Google Apps Script `/exec` URL in `VITE_APPS_SCRIPT_URL`
- Optional `trivia` / `bingo` arrays in `app/wedding.json` (hidden cleanly while empty)
- Optional edits to `thankYouNote` in `app/wedding.json`
- Optional `VITE_THANKYOU_VIDEO_DRIVE_ID` after the wedding
