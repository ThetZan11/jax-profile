# Jax Profile — Portfolio & Full CMS Dashboard (100% Vercel-Ready)

An upgraded portfolio and full CMS dashboard for **Zayyar Ye Yint (Jax)** — built with **Next.js 16**, **NestJS 11**, **Neon PostgreSQL (Prisma)**, and **Vercel Blob** (no Docker required).

## Stack

- **Frontend (`frontend/`)**: Next.js 16 (App Router), React 19, Tailwind CSS v4, `next-themes` (Light & Dark modes for Portfolio + Dashboard), TanStack Query, Radix UI, React Hook Form + Zod, Recharts, Lucide Icons, Sonner, client-side WebP compression, and first-party `/api/v1/*` proxy rewrites.
- **Backend (`backend/`)**: NestJS 11 with Vercel Serverless adapter (`api/index.ts` + `vercel.json`), Prisma ORM (**Neon PostgreSQL**), JWT HTTP-only Cookie Auth, `bcryptjs`, `sharp`, `@vercel/blob` (with automatic local disk fallback), `qrcode`, `helmet`, `compression`, `@nestjs/throttler`, Swagger API Docs (`/api/docs`), optional `nodemailer` email alerts.

---

## Local Development (Using a Free Neon Postgres Branch)

### 1. Create a Neon PostgreSQL database
Create a free database at [neon.tech](https://neon.tech) (or via the Vercel Storage tab) and copy both:
- **Pooled connection string** → `DATABASE_URL`
- **Direct connection string** → `DIRECT_URL`

### 2. Configure environment variables
- Copy `backend/.env.example` → `backend/.env` and paste your Neon `DATABASE_URL` and `DIRECT_URL`.
  - Optional: add `BLOB_READ_WRITE_TOKEN` to test Vercel Blob locally; leave blank to store local dev uploads in `backend/uploads/custom/`.
- Copy `frontend/.env.example` → `frontend/.env.local` (already defaults to proxying `http://127.0.0.1:4001`).

### 3. Install, migrate & seed
```bash
cd jax-profile
npm run install:all
npm run db:setup
```

### 4. Start Backend + Frontend together
```bash
npm run dev
```

- **Portfolio**: `http://localhost:3001`
- **Admin Dashboard**: `http://localhost:3001/dashboard` (Login: `http://localhost:3001/dashboard/login`)
- **Backend API**: `http://localhost:4001/api/v1`
- **Swagger Docs**: `http://localhost:4001/api/docs`

---

## Deploying 100% on Vercel (Two Projects, One GitHub Repo)

### Step 1: Push `jax-profile` to GitHub
```bash
cd jax-profile
git init
git add .
git commit -m "Initial commit: Jax Portfolio (Neon Postgres + Vercel Blob)"
git branch -M main
git remote add origin https://github.com/<your-username>/jax-profile.git
git push -u origin main
```

### Step 2: Provision Storage in Vercel (or Neon)
1. **Neon PostgreSQL**: Vercel Dashboard → **Storage** → **Browse Marketplace** → **Neon** → Create database. Copy both `DATABASE_URL` (pooled) and `DIRECT_URL` (unpooled).
2. **Vercel Blob**: Vercel Dashboard → **Storage** → **Create Database** → **Blob** → Create store (`jax-media`). Copy `BLOB_READ_WRITE_TOKEN`.

### Step 3: Deploy Backend (`jax-profile-backend`) on Vercel
1. Vercel → **Add New → Project** → Import your GitHub repo.
2. **Root Directory**: `backend`
3. **Framework Preset**: Other
4. **Build Command**: `npm run prisma:generate && npx prisma migrate deploy && npm run build`
5. Add **Environment Variables**:
   - `NODE_ENV` = `production`
   - `DATABASE_URL` = *(Neon pooled URL with `?sslmode=require`)*
   - `DIRECT_URL` = *(Neon direct URL with `?sslmode=require`)*
   - `BLOB_READ_WRITE_TOKEN` = *(from Vercel Blob Store)*
   - `JWT_SECRET` = *(random 64-character hex string)*
   - `JWT_EXPIRES_IN` = `7d`
   - `COOKIE_SECURE` = `true`
   - `COOKIE_SAMESITE` = `lax`
   - `CORS_ORIGIN` = `https://<your-frontend-project>.vercel.app`
   - `ADMIN_EMAIL` = `yeyintzayyar2022@gmail.com`
   - `ADMIN_PASSWORD` = *(your strong production password)*
   - `ADMIN_NAME` = `Zayyar Ye Yint`
6. Deploy, then run the **one-time seed** against your Neon database from your terminal:
   ```bash
   cd backend
   DATABASE_URL="<neon-pooled-url>" DIRECT_URL="<neon-direct-url>" ADMIN_PASSWORD="<your-strong-password>" npm run prisma:seed
   ```
7. Verify `https://<your-backend-project>.vercel.app/api/v1/health` returns `{"status":"ok", ...}`.

### Step 4: Deploy Frontend (`jax-profile-frontend`) on Vercel
1. Vercel → **Add New → Project** → Import the **same** GitHub repo again.
2. **Root Directory**: `frontend`
3. **Framework Preset**: Next.js (auto-detected)
4. Add **Environment Variables**:
   - `BACKEND_URL` = `https://<your-backend-project>.vercel.app`
   - `API_INTERNAL_URL` = `https://<your-backend-project>.vercel.app`
   - `NEXT_PUBLIC_API_URL` = *(leave empty so browser uses same-origin `/api/v1/*` proxy)*
5. Click **Deploy**!
6. Update `CORS_ORIGIN` on the backend project to your final frontend URL if needed, and verify login by clicking your brand name in the portfolio navbar.


Git Tokern - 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L