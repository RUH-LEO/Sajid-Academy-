# Sajid Academy — Teacher Handoff (One-Page Guide)

Offline preview remix built on **ZEELA — The Signature Edition**. Uses synthetic demo data (`Demo · Sample data`) and local browser storage only—nothing is live, uploaded, or published.

---

## 1. How to Hand Sajid a Private Copy

- **Option A — Private AI Studio Remix:** Duplicate/remix this project into a **private** workspace and invite Sajid directly without publishing it publicly.
- **Option B — Private Repository Copy:** Create a **private** Git repository, copy this workspace (keeping `.gitignore` excluding `node_modules/`, `dist/`, `.env*`), and grant Sajid read/collab access:
  ```bash
  npm ci
  npm run dev   # Opens locally at http://localhost:3000 (add ?autostart=1 to skip splash)
  ```
- **Offline Ready After Startup:** Remote Google Fonts have been removed; UI, charts, system/Urdu-fallback typography, and synthetic lessons load locally from `localhost:3000` with zero external requests.

---

## 2. How Sajid Runs the Demo (3–5 Minutes)

1. On **Student Home**, click **`Start teacher demo`** (top hero) for the 6-step Urdu + English walkthrough (`Skip`, `Next`, `Exit`, or `Resume` anytime):
   - **Student Home → Lesson & Replay (`SAJ-L01`)**: Step through P1/P2/P3, compare Source vs Confirmation candle, and toggle **1H** to see partial forming bars.
   - **Bar 48 Blind Practice**: Confirm future bars and keys stay locked until submission.
   - **Urdu Board Tutor**: Play/repeat Urdu RTL captions (captions-only unless an Urdu browser voice exists; no voice cloning). Ask an unscripted question to confirm it replies **"Ask the teacher."**
   - **Live Classroom**: Inspect UTC → `Africa/Johannesburg (SAST)` + student local time. Joining is **preview-only**.
   - **Teacher Studio**: Use the **Usable First-Class Checklist** to edit a draft, click **`Preview as Student`**, and click **`Run Date Rollover Test`** (`22:30 UTC` → next day in South Africa vs same day in Toronto/London). Publishing and invitations are **preview-only**.

---

## 3. What Stays Browser-Local vs Safe Reset

- **Academy Demo State (`sajid.academy.state.v1`):** Role switch (`Student` / `Teacher` / `Admin` — UI-only), walkthrough progress, practice attempts, RSVPs, local drafts, and approval log live only in your browser.
- **ZEELA Research Data (`zeela.signature.*`):** Your personal ZEELA journal notes, chart drawings, bookmarks, and themes are kept separate. Clicking **`Reset Academy Demo`** resets **only** `sajid.academy.state.v1` and leaves ZEELA notes and drawings intact.

---

## 4. Decisions Needed Before a Real Pilot (None Set Up Yet)

Planned for **200+ enrolled students worldwide** (tested concurrent attendance capacity and worldwide checkout are **not** claimed or wired here). Decide these 6 items with Sajid before building production infrastructure:

1. **Owner / Admin Access:** Who owns the workspace, admin accounts, and real role-based permissions (`Student` / `Teacher` / `Admin`).
2. **Teaching-Material & Voice Permission:** Formal sign-off from Sajid on curriculum rules (currently `Sample · Not approved`), chart data rights, and any recorded or synthesized voice use.
3. **Private Media Storage:** Private bucket + signed expiring URLs for video lessons, charts, and audio (uploads are disabled in this preview).
4. **Live-Class Provider:** Choosing and wiring Google Meet, Zoom, or LiveKit for real room links, recordings, and attendance (`Not configured` today).
5. **Supported Payment Countries:** Confirming eligible student countries, currencies (ZAR/USD/PKR/GBP/AED), and tax/checkout compliance.
6. **Simultaneous Attendance Capacity:** Defining expected peak concurrent live attendees (distinct from 200+ total enrolled) and running load testing before cohort launch.
