# Footprint 👣

Footprint is a **privacy-first web analytics platform** that shows you exactly how your website is used, without needing to know *who* your visitors are. It is designed to be fully GDPR and CCPA compliant by requiring explicit consent before any data collection begins.

## Architecture Overview

This project is structured as an npm workspace monorepo. It consists of four main components:

### 1. `apps/web` (The Dashboard & Demo)
A **Next.js (App Router)** application that serves two purposes:
- **Demo Site:** The homepage (`/`) acts as a mock marketing site where you can test the consent banner and generate live tracking events.
- **Publisher Dashboard:** The authenticated area (`/dashboard`) where publishers log in, configure their websites, manage their privacy settings, and view real-time and historical analytics charts.

### 2. `apps/api` (The Analytics Engine)
A high-throughput **Fastify** Node.js backend.
- **Event Ingestion:** Receives events from the tracking SDK (`/api/v1/events`), validates them, and securely drops any PII before inserting them into PostgreSQL.
- **Data Aggregation:** Contains a background `node-cron` worker (`src/worker.ts`) that rolls up raw events into daily aggregates, ensuring the dashboard loads instantly even with millions of rows.
- **Authentication:** Handles secure signup and login, issuing HTTP-Only JWT cookies.

### 3. `packages/db` (The Database Layer)
The central **PostgreSQL** schema managed via **Prisma ORM**.
- Contains tables for Users, Sites, Events, Sessions, Visitors, and DailySiteStats.
- Exports the strongly-typed Prisma client for both the `web` and `api` packages.

### 4. `packages/sdk` (The Tracking Script)
A tiny, zero-dependency **vanilla TypeScript** script bundled with Rollup.
- **Consent Manager:** Injects a customizable cookie banner and strictly prevents tracking until consent is granted.
- **SPA Routing:** Automatically intercepts `pushState` and `popstate` to track client-side navigation in modern web apps (like React, Next.js, Vue).
- **Event Batching:** Queues and sends events via `navigator.sendBeacon`.

---

## How to Run Locally

### 1. Requirements
- Node.js (v18+)
- Docker Desktop (for the local database)

### 2. Start the Database
Spin up the local PostgreSQL database using Docker Compose:
```bash
docker-compose up -d db
```

### 3. Initialize the Schema
Push the Prisma schema to the newly created database:
```bash
cd packages/db
npx prisma db push
```

### 4. Install Dependencies & Start
Install all workspace dependencies and run both the API and Web apps simultaneously:
```bash
npm install
npm run dev --workspaces
```

### 5. Test the Flow
1. Go to **http://localhost:3000** and create a publisher account.
2. In the Dashboard Settings, register a new website (e.g., "My Awesome Blog").
3. Go back to the main homepage (`/`), and you will see the Privacy Consent Banner.
4. Click **Accept analytics**.
5. The SDK will automatically generate a secure anonymous ID and send a `page_view` event.
6. Check your Dashboard (`/dashboard/realtime`) to see the traffic appear instantly!

---

## Deployment (Production Guide)

Because the API uses a background worker, you should deploy the components separately:

1. **Database:** Create a managed PostgreSQL database on **Supabase**. Get the Prisma connection string and add `?pgbouncer=true`.
2. **Backend API (`apps/api`):** Deploy to **Render** or **Railway** to keep the background aggregation worker alive 24/7.
3. **Frontend (`apps/web`):** Deploy seamlessly to **Vercel**. Ensure you set the `NEXT_PUBLIC_API_URL` environment variable to point to your deployed Render API.

> **Note on SDK:** The SDK compiles to `dist/footprint.js`. You can host this file inside the `public` folder of your Next.js app, which will automatically serve it globally via Vercel's CDN.


<a href="https://www.buymeacoffee.com/azlanabdulla" target="_blank">
  <img src="https://img.shields.io/badge/%20Buy%20Me%20a%20Coffee-111827?style=for-the-badge&logo=buymeacoffee&logoColor=white" alt="Buy Me a Coffee">
</a>
