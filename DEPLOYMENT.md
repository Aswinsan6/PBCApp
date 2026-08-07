# 🏀 PBC App — 100% Free Deployment Guide

## Free Stack (No Credit Card Required)
| Service | Purpose | Free Limit |
|---|---|---|
| **Neon** | PostgreSQL database | Free forever, 500MB |
| **Render.com** | .NET 10 backend API | 750hrs/month free |
| **Netlify** | Angular frontend | 100GB/month free |

---

## Step 1 — Free PostgreSQL on Neon

1. Go to **https://neon.tech** → Sign up with GitHub (free)
2. Click **Create Project** → name it `pbc-db` → choose region nearest to you
3. Neon gives you a connection string like:
   ```
   postgresql://user:pass@ep-xxx.region.aws.neon.tech/neondb?sslmode=require
   ```
4. **Copy this connection string** — you need it for Render

---

## Step 2 — Deploy Backend to Render.com

1. Go to **https://render.com** → Sign up with GitHub (free)
2. Click **New + → Web Service**
3. Connect your GitHub repo: **aswindev6/PBCApp**
4. Set:
   - **Name**: `pbcapp-backend`
   - **Runtime**: `Docker` or `Node` → actually select **`Other`**
   - **Build Command**: `dotnet publish -c Release -o out`
   - **Start Command**: `dotnet out/PBCApp.dll`
   - **Plan**: Free
5. Go to **Environment** tab → add these variables:

   | Variable | Value |
   |---|---|
   | `DATABASE_PROVIDER` | `PostgreSQL` |
   | `DATABASE_URL` | *(paste your Neon connection string)* |
   | `ASPNETCORE_ENVIRONMENT` | `Production` |
   | `ASPNETCORE_URLS` | `http://0.0.0.0:10000` |
   | `JwtSettings__SecretKey` | *(64+ char random key from https://generate-secret.vercel.app/64)* |
   | `JwtSettings__Issuer` | `PBCApp` |
   | `JwtSettings__Audience` | `PBCApp` |
   | `JwtSettings__ExpiryMinutes` | `60` |
   | `AllowedOrigins` | *(fill after Netlify step)* |

6. Click **Create Web Service** → Render builds and gives you:
   `https://pbcapp-backend.onrender.com`
7. **Copy this URL**

---

## Step 3 — Update Frontend API URL

Edit `pbc-ui/src/environments/environment.prod.ts`:
```ts
export const environment = {
  production: true,
  apiUrl: 'https://pbcapp-backend.onrender.com/api'
};
```
Then push:
```powershell
git add -A
git commit -m "Set Render production API URL"
git push
```

---

## Step 4 — Deploy Frontend to Netlify

1. Go to **https://netlify.com** → Sign up with GitHub (free)
2. **Add new site → Import from GitHub → aswindev6/PBCApp**
3. Set:
   - **Base directory**: `pbc-ui`
   - **Build command**: `npm run build`
   - **Publish directory**: `dist/pbc-ui/browser`
4. Click **Deploy** → Netlify gives you:
   `https://your-pbc-app.netlify.app`
5. Go back to **Render** → update `AllowedOrigins` = your Netlify URL

---

## Step 5 — Open on Any Device

1. Open `https://your-pbc-app.netlify.app` in browser or phone
2. Log in:
   - **Email**: `admin@pbc.com`
   - **Password**: `Admin@1234`

Share the Netlify URL — works on **any device, anywhere, for free**.

---

## To Appear on Google Search

1. Go to https://search.google.com/search-console
2. Add your Netlify URL as a property
3. Click **Request Indexing** — Google indexes it within 1–3 days

---

## Local Development

```powershell
# Backend
dotnet run

# Frontend (new terminal)
cd pbc-ui
ng serve
# Open http://localhost:4200
```

---

## Free Tier Notes
| Service | Limit | Notes |
|---|---|---|
| Neon | 500MB storage | Free forever, never expires |
| Render | 750hrs/month | App sleeps after 15min idle, wakes on first request (~30s) |
| Netlify | 100GB bandwidth/month | Never sleeps, instant load |


## Architecture
- **Frontend (Angular)** → Netlify (free, global CDN, custom domain)
- **Backend (.NET 10)** → Railway (free tier, PostgreSQL included)
- **Database** → Railway PostgreSQL (free 500MB)

---

## Step 1 — Deploy Backend to Railway

1. Go to **https://railway.app** → Sign up with GitHub (free)
2. Click **New Project → Deploy from GitHub repo**
3. Select your `PBCApp` repository
4. Add a **PostgreSQL database**: click **+ New → Database → Add PostgreSQL**
5. Railway auto-links the DB and sets `DATABASE_URL` automatically
6. Go to your app service → **Variables** tab → add these:

   | Variable | Value |
   |---|---|
   | `DATABASE_PROVIDER` | `PostgreSQL` |
   | `ASPNETCORE_ENVIRONMENT` | `Production` |
   | `JwtSettings__SecretKey` | *(any 64+ char random string)* |
   | `JwtSettings__Issuer` | `PBCApp` |
   | `JwtSettings__Audience` | `PBCApp` |
   | `JwtSettings__ExpiryMinutes` | `60` |
   | `AllowedOrigins` | `https://your-pbc-app.netlify.app` |

   > **Tip**: Generate a JWT secret at https://generate-secret.vercel.app/64

7. Railway deploys and gives you a URL like `https://pbcapp.up.railway.app`
8. **Copy that URL** — you need it for Step 2

---

## Step 2 — Update Frontend API URL

Edit `pbc-ui/src/environments/environment.prod.ts` with your Railway URL:
```ts
export const environment = {
  production: true,
  apiUrl: 'https://YOUR-RAILWAY-URL.up.railway.app/api'
};
```

---

## Step 3 — Deploy Frontend to Netlify

1. Go to **https://netlify.com** → Sign up with GitHub (free)
2. Click **Add new site → Import an existing project → GitHub**
3. Select your `PBCApp` repo and set:
   - **Base directory**: `pbc-ui`
   - **Build command**: `npm run build`
   - **Publish directory**: `dist/pbc-ui/browser`
4. Click **Deploy** — Netlify gives you a free URL like `https://your-pbc-app.netlify.app`
5. Go back to **Railway** → update `AllowedOrigins` with your Netlify URL

---

## Step 4 — Open in Browser & Phone

1. Open your **Netlify URL** in any browser (desktop or phone)
2. Log in with the default admin account:
   - Email: `admin@pbc.com`
   - Password: `Admin@1234`
3. Share the Netlify URL — works on **any device, anywhere**

---

## How to Get on Google Search

Google indexes public URLs automatically within days. To speed it up:
1. Go to **https://search.google.com/search-console**
2. Add your Netlify URL as a property
3. Submit your sitemap or request indexing

---

## Local Development

```powershell
# Backend
cd PBCApp
dotnet run

# Frontend (new terminal)
cd pbc-ui
ng serve
# Open http://localhost:4200
```

---

## Free Tier Limits
| Service | Free Limit |
|---|---|
| Netlify | 100GB bandwidth/month, unlimited deploys |
| Railway | $5 free credit/month (~500hrs runtime) |
| Railway PostgreSQL | 500MB storage |

> **Zero-cost alternative for backend**: Use **Render.com** (free 750hrs/month) instead of Railway.
