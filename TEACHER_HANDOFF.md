# Sajid Academy — Private Teacher Handoff

Offline preview remix built on **ZEELA — The Signature Edition** (`c7fb45e` baseline + Stage 2/3 handoff updates). Uses synthetic demo fixtures (`Demo · Sample data`) only—production accounts, uploads, live classrooms, and payments remain **off**.

---

## یہاں سے شروع کریں / Start Here

<div dir="rtl" lang="ur">

**یہ ساجد اکیڈمی کا آف لائن ڈیمو پیش نظارہ ہے۔** اس میں صرف نمونہ چارٹ اور فرضی ڈیٹا شامل ہے—کوئی حقیقی طالب علم ڈیٹا، ویڈیو اپ لوڈ، ادائیگی یا لائیو کلاس لنک منسلک نہیں ہے۔

1. **Student Home** پر **`Start teacher demo`** بٹن دبائیں اور 6 مراحل مکمل کریں: **Home → Lesson & Replay → Bar 48 Blind Practice → Urdu Board Tutor → Live Classroom → Teacher Studio → Preview as Student**۔
2. **`http://localhost:3000` قابلِ اشتراک لنک نہیں ہے** (یہ صرف اسی کمپیوٹر پر چلتا ہے جہاں سرور چل رہا ہو)۔
3. **ڈیمو رول سوئچ (`Student / Teacher / Admin`) حقیقی اجازتیں نہیں ہیں**—یہ صرف سکرین دیکھنے کے لیے ہے، اصل سیکیورٹی یا سرور کنٹرول نہیں۔
4. **تمام ڈیمو ڈیٹا صرف اسی براؤزر میں محفوظ رہتا ہے** (`localStorage`)، دوسرے آلات یا صارفین کے ساتھ شیئر نہیں ہوتا۔

</div>

- **English Quick Note:** Click **`Start teacher demo`** on **Student Home** (append `?autostart=1` to skip the intro splash). **`localhost` is not a shareable link**, the **demo role switch is not real permissions/RBAC**, and all **demo progress, drafts, and notes stay strictly in that browser** (`sajid.academy.state.v1` separate from `zeela.signature.*`).
- **Stage 5 Invite-Only Pilot (Server-Backed):** Switch the header mode pill from **`Demo · Sample data`** to **`Pilot`**. By default, with no auth provider configured in `.env`, Pilot **fails closed** (HTTP `503` on auth, `401` on all `/api/pilot/*` routes) and never falls back to the Demo role switch. To test Pilot locally or in staging, configure `FIREBASE_PROJECT_ID` (plus `FIREBASE_AUTH_EMULATOR_HOST` if using Firebase Emulator) or set `PILOT_AUTH_MODE=local-staging-emulator` in non-production `.env` for synthetic test accounts and single-use invites.

---

## Private Sharing Options (Do Not Publish Publicly)

### Option A — Private AI Studio Remix (Fastest Desktop & Phone Review)
1. Workspace owner (**Umar**, `umarzia975@gmail.com`) duplicates/keeps this workspace as a **private** AI Studio remix—never click public Publish/Deploy.
2. Open the AI Studio **Share** dialog, restrict access to **invited Google accounts only**, and add Sajid’s Google email (do **not** enable public link sharing).
3. Sajid signs into AI Studio with his Google account on **desktop or phone** and opens the private preview URL. His session starts with empty browser storage (none of Umar’s local notes or drafts carry over).

### Option B — Private Git Repository Copy (Run Locally on Sajid’s Machine)
1. Create a **private** Git repository from this verified workspace (`c7fb45e` + Stage 2/3 handoff updates), keeping `.gitignore` excluding `node_modules/`, `dist/`, and `.env*`.
2. Add Sajid as a **private collaborator** (never store real student data, raw recordings, or API keys in Git).
3. Sajid clones the private repository locally and starts the preview:
   ```bash
   npm ci
   npm run dev   # Runs locally at http://localhost:3000 (add ?autostart=1 to skip splash)
   ```
4. Remote fonts are removed, so after startup the preview runs offline from `localhost:3000`. Because `localhost` is machine-local, do not send `localhost:3000` to students or other devices.

---

## Pilot Decision Table (Required Before Building Production)

Sajid teaches from **South Africa (`Africa/Johannesburg`)**. Plan cohort enrollment for **200+ enrolled students worldwide**, while recording **expected simultaneous live attendance** as a separate capacity target.

| Decision Area | What Umar & Sajid Must Decide | Current Preview Status |
| :--- | :--- | :--- |
| **1. Academy Account Ownership** | Who owns the root admin account, domain, billing, and workspace recovery (Sajid, Umar, or joint entity)? | Off (no auth/accounts) |
| **2. Who Can Enroll or Publish** | Who can invite/enroll students, edit rules, approve drafts, and publish lessons live (`Student` / `Teacher` / `Admin` RBAC)? | UI-only role switch (not real permissions) |
| **3. Curriculum, Chart & Voice Permissions** | Sajid’s written sign-off on final rules, licensed chart data source, and recorded audio vs captions policy (no voice cloning). | `Sample · Not approved` + captions-only unless `ur` browser voice exists |
| **4. Private Media Storage** | Private object storage + short-lived signed URLs for teacher video, audio, and charts. | Uploads disabled (`Preview`) |
| **5. Live-Class Provider & Attendance** | Provider choice (Google Meet, Zoom, or LiveKit), South Africa broadcast slot + UTC student localization, recording, and attendance sync. | `Not configured` (`Preview Join` is offline room) |
| **6. Payments by Supported Country** | Exact supported student countries, currencies (ZAR/USD/PKR/GBP/AED), tax rules, and payout provider (worldwide checkout not assumed). | Off (no payments wired) |
| **7. Concurrent Load Testing** | Cohort target: **200+ enrolled students worldwide**. Define **expected simultaneous attendees** separately (e.g., 40 vs 150 vs 200 live) and load-test video + chart sync for that peak. | Not tested |

---

## Recommended Smallest First Pilot

Run a zero-payment rehearsal before wiring billing or scaling to 200+ seats:
- **Participants:** Sajid (instructor in South Africa) + **3–5 invited testers** (including Umar).
- **Content:** **1 approved lesson** (signed-off rules + verified chart source) with a blind-marking exercise.
- **Live Session:** **1 live-class rehearsal** testing `Africa/Johannesburg` vs international tester timezones and attendance flow.
- **Payments:** **None** (invite-only free test cohort).
