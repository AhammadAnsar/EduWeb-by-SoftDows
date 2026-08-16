# SoftDows EduWeb — Production Deployment Guide

This guide documents the automated production deployment architecture for **SoftDows EduWeb** using **GitHub**, **Vercel**, and **Firebase**.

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
                      │          VERCEL BUILD           │
                      │     (Command: npm run build)    │
                      │      (Output Dir: dist)         │
                      └────────────────┬────────────────┘
                                       │
                              Deploy Static SPA
                                       │
                                       ▼
                      ┌─────────────────────────────────┐
                      │      VERCEL EDGE NETWORK        │
                      │   (Global CDN, Auto HTTPS)      │
                      └────────────────┬────────────────┘
                                       │
             ┌─────────────────────────┼─────────────────────────┐
             ▼                         ▼                         ▼
  ┌─────────────────────┐   ┌─────────────────────┐   ┌─────────────────────┐
  │    FIREBASE AUTH    │   │ FIREBASE FIRESTORE  │   │  FIREBASE STORAGE   │
  │  (JWT Session Mgmt) │   │ (NoSQL Collections) │   │  (eduweb_assets)    │
  └─────────────────────┘   └─────────────────────┘   └─────────────────────┘
```

---

## 2. Vercel Deployment Setup (One-Time)

1. **Log in to Vercel Dashboard**: Navigate to **Add New...** > **Project**.
2. **Select Repository**: Import the `softdows-eduweb` repository from your GitHub account.
3. **Configure Build Settings**:
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. **Configure Environment Variables** in Vercel settings (**Settings** > **Environment variables**):
   - `VITE_FIREBASE_API_KEY`: `<your-api-key>`
   - `VITE_FIREBASE_AUTH_DOMAIN`: `<your-auth-domain>`
   - `VITE_FIREBASE_PROJECT_ID`: `<your-project-id>`
   - `VITE_FIREBASE_STORAGE_BUCKET`: `<your-storage-bucket>`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`: `<your-sender-id>`
   - `VITE_FIREBASE_APP_ID`: `<your-app-id>`
5. **Click Deploy**.

---

## 3. Environment Variables Specification

| Variable Name | Exposure Scope | Purpose |
|---|---|---|
| `VITE_FIREBASE_API_KEY` | Public (Client) | Firebase project API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Public (Client) | Firebase Auth Domain |
| `VITE_FIREBASE_PROJECT_ID` | Public (Client) | Firebase Project ID |
| `VITE_FIREBASE_STORAGE_BUCKET`| Public (Client) | Firebase Storage Bucket |
| `VITE_FIREBASE_MESSAGING_SENDER_ID`| Public (Client) | Firebase Messaging ID |
| `VITE_FIREBASE_APP_ID` | Public (Client) | Firebase App ID |

### ⚠️ Security Rules: What NEVER to Put in Frontend Code
- **NEVER** expose Firebase Admin SDK keys (service account credentials).
- **NEVER** commit `.env` or `.env.local` files containing secrets to Git.

---

## 4. SPA Routing Handling

Vercel automatically uses the `vercel.json` file located in the root of the project to handle SPA (Single Page Application) fallback routing:

```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```
This ensures deep URL direct visits (e.g., `/teachers`, `/notices`, `/admin`) resolve to the `index.html` without triggering Vercel 404 errors.

---

## 5. Automated CI/CD & Future Updates

- **Production Deployments**: Every commit or merge pushed to the `main` branch automatically triggers a Vercel build and deploys to production instantly.
- **Preview Deployments**: Pull requests or non-`main` branch pushes automatically generate isolated preview URLs for testing before merging.
- **Zero Manual Uploads**: No manual artifact dragging or FTP/SFTP uploads are required.

---

## 6. Troubleshooting

- **Direct Route Returns 404**: Verify that `vercel.json` exists in the root directory.
- **Firebase Auth / Firestore Failure**: Check that all `VITE_FIREBASE_*` environment variables are correctly configured in Vercel.
