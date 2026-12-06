# KAAM-SETU — Making Every Skill Visible. Connecting Every Worker to Opportunity.

Web-based digital professional identity, work portfolio, QR identity card, AI workforce toolkit, customer authentication & appointment booking platform built for India's skilled and semi-skilled workforce.

## Highlights
- **132+ Verified Worker Profiles across 6 Cities** (**22+ workers in every city**: Pune, Mumbai, Nagpur, Jaipur, Surat, Bengaluru) with authentic photography for profiles and completed/before-after works.
- **Persistent JSON Database & Auth API (`server.mjs` + `data/db.json`)**: Customer registration & login (`scrypt` hashed passwords), customer database, and live worker appointment bookings.
- **12 Dedicated Pages**:
  - `index.html` — Platform gateway, city coverage, trade directory, live spotlight & Before/After slider
  - `discover.html` — Worker discovery with filters, pagination, side-by-side comparison (up to 3 workers) & direct slot booking
  - `worker-profile.html?id=<WORKER_ID>` — Dedicated individual worker dossier, Before/After gallery, work history, ratings, QR code & booking
  - `auth.html` — Customer login, new customer registration & live Registered Customer Database preview
  - `customer-dashboard.html` — Booked worker appointments, posted jobs, applicant hiring workflow, shortlist & Customer Database table
  - `ai-tools.html` — AI Workforce Studio (smart recommendations, trade skill assessment & badges, fair wage benchmark, bilingual work agreement generator, read-aloud accessibility)
  - `create-profile.html` — Voice-assisted multilingual onboarding (EN / हिन्दी / मराठी) & AI portfolio categoriser
  - `jobs.html` — Job board with smart Skill & Location Match % scoring and portfolio-attached applications
  - `post-job.html` — Work requirement posting with live worker recommendations
  - `id-card.html?id=<WORKER_ID>` — Front & back printable PVC-ready QR Worker Identity Card
  - `verify.html` — 3-layer trust architecture & interactive Worker ID / QR badge scanner
  - `worker-dashboard.html` — Availability & rate controls, Before/After portfolio uploader, applications & enquiries

## Run Locally
```bash
cd kaam-setu
node server.mjs
```
Then open `http://127.0.0.1:4173/`.
