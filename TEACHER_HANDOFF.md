# Sajid Academy — Teacher Handoff Guide

This preview builds on **ZEELA — The Signature Edition** (`RUH-LEO/Sajid-Academy-main` baseline) using synthetic fixtures only. Nothing in this app represents Sajid's confirmed curriculum, live student records, or production infrastructure.

---

## 1. How to Remix or Run Locally

1. Clone or remix the workspace repository.
2. Install packages and start the offline preview (no `.env` secrets or API keys required):
   ```bash
   npm ci
   npm run dev
   ```
3. Open `http://localhost:3000` (append `?autostart=1` to skip the 1.9s splash screen).

---

## 2. Scripted Walkthrough (5 Minutes)

### A. Student Journey
1. Start on **Student Home** (`Demo · Sample data` badge visible in top bar).
2. Open **Course Library** and launch **SAJ-L01** (`Lesson & Replay`).
3. Step through `INTRO → P1 → P2 → P3 → PRACTICE`:
   - Inspect **Source candle**, **Confirmation candle**, **Timeframe**, and **Why this mark?** separately in the Structure Inspector.
   - Switch chart timeframe between `15m` and `1H` to see an unfinished 1H bar labeled `H1 forming (partial)`.
   - Use **Urdu Board Tutor** (Play/Pause, Repeat, Urdu RTL captions, English + Roman Urdu fallback). Ask a question without chart evidence (e.g., *"Can I enter early?"*) to confirm it responds **"Ask the teacher"** rather than inventing a rule.
4. Click **Start Blind Practice**:
   - Confirm the replay slider stops at **Bar 48** (`Cutoff enforced`) and P3/outcomes remain hidden.
   - Enter a blind P3 price estimate, answer all 3 checks, and submit to unlock the demo explanation key and Bar 50+ replay.
5. Open **Progress** and **Live Classroom** to inspect saved attempts and verify UTC → `Africa/Johannesburg (SAST)` + student local timezone conversion (`Preview Join` opens an offline demo waiting room).

### B. Teacher Draft-to-Preview Journey
1. Open **Teacher Studio** (via sidebar or **Admin → Role: Teacher**).
2. Edit the draft title, summary, language, cutoff bar, UTC schedule, or answer key.
3. Confirm upload controls are visibly **disabled** (offline safeguard).
4. Advance `Draft → Review` (tick all 3 permission checks: Media, Chart Data, Voice) → `Approved` → `Publish Local Preview`.
5. Open **Course Library** to see the locally preview-published draft card, and open **Admin** to inspect the logged approval history.

---

## 3. How to Reset Demo Data Safely

- **Reset Academy Demo Only** (**Admin → Reset Academy Demo Data** or **Preferences → Reset Academy Demo**): Clears only `sajid.academy.state.v1` (role, tutor progress, practice attempts, RSVPs, drafts, approval log) while **preserving all existing ZEELA journal notes, drawings, bookmarks, and themes**.
- **Full Local Reset** (**Preferences → Reset Local Preferences & Notes**): Clears `zeela.signature.*` keys as well.

---

## 4. Moving to a Private Repository

Before adding any proprietary lessons, recordings, real student emails, or custom rulebooks:
1. Create a **private** Git repository and push this preview branch only after verifying `.gitignore` excludes `.env*` and local build artifacts (`dist/`).
2. Keep real teacher audio/video/chart files **outside Git**—store them in private object storage (e.g., S3 / GCS / Firebase Storage with short-lived signed URLs) once production auth is wired.
3. Remove or replace synthetic client-side answer keys (`src/data/academyFixtures.ts`) with authenticated server endpoints before launching to students.

---

## 5. Production Gates (Must Be Decided & Built Separately Before Launch)

None of the following are provisioned in this offline preview:

1. **Verified Enrollment & Role Permissions**: Real authentication, paid/approved cohort roster lookup, and server-side RBAC + server-gated practice answer keys (the preview role switch is UI-only).
2. **Private Media Storage**: Signed, expiring URLs for recorded video lessons, private charts, and downloadable assets instead of client-bundled files.
3. **Teacher Rights, Data & Voice Consent**: Sajid's formal sign-off on curriculum rules (`Sample · Not approved` today), chart data licensing, and any recorded or synthesized voice usage.
4. **Live Classroom Provider Integration**: Wiring Google Meet / Zoom / LiveKit room links, automated recording archival, and attendance tracking (`Not configured` today).
5. **Country Eligibility & Payment Checkout**: Verifying supported countries, tax/payout compliance, and currency checkout (ZAR / PKR / GBP / AED / USD); worldwide checkout is not guaranteed.
6. **Concurrency & Capacity Testing**: Distinguishing **200 enrolled students** from **200 simultaneous live attendees** and running load tests on video + chart sync before launch.
