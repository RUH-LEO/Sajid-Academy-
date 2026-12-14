# Sajid Academy — Offline Teacher Preview (ZEELA Replay Remix)

**Sajid Academy** is an offline, teacher-ready interactive preview built on **ZEELA — The Signature Edition**. It preserves ZEELA's midnight navy & gold palette, 4 themes, non-spoiler candlestick replay (`15m` / `1H`), drawings, structure inspector, sample rulebook, and journal while adding a complete **Student → Live Classroom → Urdu Board Tutor → Teacher Studio → Admin** preview walkthrough.

> **Demo & Offline Guarantee**: No API keys, no external network calls, no account creation, no file uploads, no voice cloning, no payment collection, and no live broker execution are wired in this preview. All lessons, student records, rules (`Sample · Not approved`), and chart histories are synthetic fixtures stored locally in your browser.

---

## Quick Start (Offline Preview)

- **Tested Runtime**: Node.js `v22+` (requires Node `>= 20.0.0`)
- **Required Env Vars**: **None** (zero API keys needed — see `.env.example`)

```bash
# 1. Install dependencies
npm ci

# 2. Start the offline preview server on port 3000
npm run dev

# 3. Run unit tests (node:test via tsx)
npm test

# 4. Run TypeScript type-check
npm run lint

# 5. Build production bundle into dist/
npm run build
```

For the full teacher review & launch checklist, see [`TEACHER_HANDOFF.md`](./TEACHER_HANDOFF.md).

---

## Key Capabilities & Safeguards

1. **Student Flow**: `Student Home` → `Course Library` → `Lesson & Replay` → `Blind Practice` → `Progress`.
   - Reuses `src/data/studies.ts` (`ZLA-01`) and `src/utils/replayEngine.ts`.
   - Separates **Source candle**, **Confirmation candle**, **Timeframe**, and **"Why this mark?"** inside the Structure Inspector.
   - Visually distinguishes **Scenario** (hypothetical), **Touch** (unconfirmed probe), **Confirmed event**, and **Simulated fill** (study example).
   - Unfinished `1H` bars render with a dashed gold outline labeled `H1 forming (partial)` and are never treated as confirmed closes.
   - Blind-marking practice locks replay & answer keys at Bar 48 until submission (demo keys are synthetic; production apps must gate answer keys server-side).
2. **Live Classroom**: Stores class times in UTC and displays **Africa/Johannesburg (SAST)** alongside the viewer's local timezone. Plans for **200 enrolled seats** (explicitly distinct from 200 simultaneous live attendees). Meet link, recording, and attendance show `Not configured`.
3. **Urdu Board Tutor**: Visual SVG board with animated pointer, **Urdu RTL** captions, English + Roman Urdu text fallback, Play/Pause/Repeat controls, optional browser speech preview toggle (default OFF, zero mic/voice cloning), and scripted Q&A returning `"Ask the teacher"` when chart evidence is missing or pre-cutoff.
4. **Teacher Studio**: Local draft authoring with visibly disabled media/chart/voice upload controls, 3 required permission checkboxes, `Draft → Review → Approved → Preview Published` workflow, and an embedded `"How to run your first class"` guide.
5. **Admin & Storage Isolation**: Clearly marked UI-only role switch (`Student` / `Teacher` / `Admin`), fictional sample cohort roster, invite-preview screen, approval log, and production-readiness checklist. Academy state is stored under `sajid.academy.state.v1`, keeping existing `zeela.signature.*.v1` journal notes and drawings preserved during an Academy demo reset.
