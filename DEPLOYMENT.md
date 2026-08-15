# SoftDows EduWeb — Production Deployment Guide

This guide documents the automated production deployment architecture for **SoftDows EduWeb** using **GitHub**, **Cloudflare Pages**, and **Supabase**.

---

## 1. Architecture Overview

```
                      ┌─────────────────────────────────┐
                      │        GITHUB REPOSITORY        │
                      │         (branch: main)          │
                      └────────────────┬────────────────┘
                                       │
                               Push / Webhook
                                       │
                                       ▼
                      ┌─────────────────────────────────┐
                      │     CLOUDFLARE PAGES BUILD      │
                      │     (Command: npm run build)    │
                      │      (Output Dir: dist)         │
                      └────────────────┬────────────────┘
                                       │
                              Deploy Static SPA
                                       │
                                       ▼
                      ┌─────────────────────────────────┐
                      │    CLOUDFLARE GLOBAL NETWORK    │
                      │   (Edge SSL, HSTS, WAF, CDN)    │
                      └────────────────┬────────────────┘
                                       │
             ┌─────────────────────────┼─────────────────────────┐
             ▼                         ▼                         ▼
  ┌─────────────────────┐   ┌─────────────────────┐   ┌─────────────────────┐
  │    SUPABASE AUTH    │   │ SUPABASE POSTGRESQL │   │  SUPABASE STORAGE   │
  │  (JWT Session Mgmt) │   │ (17 Tables + RLS)   │   │  (eduweb_assets)    │
  └─────────────────────┘   └─────────────────────┘   └─────────────────────┘
```

---

## 2. Cloudflare Pages Setup (One-Time)

1. **Log in to Cloudflare Dashboard**: Navigate to **Workers & Pages** > **Create application** > **Pages** > **Connect to Git**.
2. **Select Repository**: Authorize GitHub and select the `softdows-eduweb` repository.
3. **Configure Build Settings**:
   - **Project Name**: `softdows-eduweb`
   - **Framework Preset**: `Vite` (or `None`)
   - **Production Branch**: `main`
   - **Build Command**: `npm run build`
   - **Build Output Directory**: `dist`
   - **Node.js Version** (Optional env): `NODE_VERSION=20`
4. **Configure Environment Variables** in Cloudflare Pages settings (**Settings** > **Environment variables**):
   - `VITE_SUPABASE_URL`: `https://<your-project-ref>.supabase.co`
   - `VITE_SUPABASE_ANON_KEY`: `<your-supabase-anon-public-key>`
5. **Click Save and Deploy**.

---

## 3. Environment Variables Specification

| Variable Name | Exposure Scope | Purpose | Example |
|---|---|---|---|
| `VITE_SUPABASE_URL` | Public (Client) | Supabase project API gateway | `https://xyzcompany.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | Public (Client) | Supabase anonymous client key | `eyJhbGciOiJIUzI1NiIsInR5cCI6...` |

### ⚠️ Security Rules: What NEVER to Put in Frontend Code
- **NEVER** expose `SUPABASE_SERVICE_ROLE_KEY` in frontend code, `.env.example`, or client bundles.
- **NEVER** expose `CLOUDFLARE_API_TOKEN` or `CLOUDFLARE_ACCOUNT_ID` in client-side code.
- **NEVER** commit `.env` or `.env.local` files containing secrets to Git.

---

## 4. Automated CI/CD & Future Updates

- **Production Deployments**: Every commit or merge pushed to the `main` branch automatically triggers a Cloudflare Pages build and deploys to production instantly.
- **Preview Deployments**: Pull requests or non-`main` branch pushes automatically generate isolated preview URLs (e.g. `https://<branch-name>.softdows-eduweb.pages.dev`) for testing before merging.
- **Zero Manual Uploads**: No manual artifact dragging or FTP/SFTP uploads are required.

---

## 5. Security & SPA Routing Headers

Cloudflare Pages automatically reads the configuration files located in the `public/` folder:

1. **`public/_redirects`**:
   ```
   /*    /index.html   200
   ```
   Ensures deep URL direct visits (e.g., `/teachers`, `/notices`, `/admin`) resolve to the single-page application without 404 errors.

2. **`public/_headers`**:
   - Implements `Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, and `Referrer-Policy: strict-origin-when-cross-origin`.
   - Caches immutable assets under `/assets/*` for 1 year (`max-age=31536000, immutable`).

---

## 6. Rollback Procedures

### Instant Cloudflare Rollback
1. Open **Cloudflare Dashboard** > **Workers & Pages** > `softdows-eduweb` > **Deployments**.
2. Find the last known healthy deployment in the deployment list.
3. Click the three dots `...` next to the deployment and select **Rollback to this deployment**.

### Firebase Backend Rollback (Zero Downtime)
If you ever need to temporarily fall back to Firebase Firestore:
1. In `src/lib/services/serviceRegistry.ts`, switch `activeProvider` to `'firebase'`.
2. Commit and push to `main`.
3. Firebase Firestore data, Auth, and Storage remain 100% intact and untouched.

---

## 7. Troubleshooting

- **Direct Route Returns 404**: Verify that `public/_redirects` is present and contains `/* /index.html 200`.
- **Supabase Network / Auth Failure**: Check that `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are configured in Cloudflare Pages environment variables without leading/trailing whitespace.
- **Build Timeout or Node Version Error**: Add the environment variable `NODE_VERSION=20` in the Cloudflare Pages build configuration.
