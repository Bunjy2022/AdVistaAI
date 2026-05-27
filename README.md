# AdVista AI

AdVista AI is a production-oriented SaaS scaffold for turning Meta Ads spreadsheets, PDFs, documents, and dashboard screenshots into executive-ready visualization dashboards for schools, colleges, universities, and education marketing agencies.

## Stack

- Next.js 15 App Router, TypeScript, Tailwind CSS
- shadcn-style UI primitives, Framer Motion, Recharts, Zustand
- Prisma ORM with PostgreSQL
- API routes for uploads, normalization, insights, exports, and share links
- Python analytics microservice using pandas-oriented parser, normalizer, analyzer, OCR/PDF/DOC extension points

## Run Locally

1. Install dependencies:

```bash
npm install
```

2. Configure environment:

```bash
cp .env.example .env
```

3. Generate Prisma client:

```bash
npm run prisma:generate
```

4. Start the web app:

```bash
npm run dev
```

5. Optional Python service:

```bash
cd server
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

## Architecture

The app standardizes campaign, ad set, and ad records into a universal schema, then powers three dashboard modes:

- Simple: CEO/principal view with plain-English business meaning
- Moderate: marketer view with funnel, trend, and efficiency analysis
- Extreme: analyst view with correlation, scatter, heatmap, and advanced comparisons

Production integration points are already separated for Clerk/Auth.js, UploadThing/S3, OCR, PDF/DOC parsing, Google Sheets import, export services, and future ad channels.
