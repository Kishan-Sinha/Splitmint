# Deployment Guide: Splitmint

This guide will walk you through deploying your **Splitmint** app for free using **Vercel** (Frontend) and **Neon** (Database).

## Prerequisites

1.  **GitHub Account**: To host your code.
2.  **Vercel Account**: Use your GitHub account to sign up at [vercel.com](https://vercel.com).
3.  **Neon Account**: Sign up at [neon.tech](https://neon.tech).

---

## Phase 1: Set up the Database (Neon)

1.  Log in to **Neon Console**.
2.  Click **"Create Project"**.
    *   **Name**: `splitmint-db` (or whatever you like).
    *   **Region**: Choose one close to you (e.g., US East, Europe).
    *   **Postgres Version**: 16 (default is fine).
3.  Once created, you will see a **Connection String** popup.
    *   It looks like: `postgres://neondb_owner:AbC123...@ep-cool-frog-123456.us-east-2.aws.neon.tech/neondb?sslmode=require`
    *   **COPY THIS STRING.** You will need it in two places.

---

## Phase 2: Push Code to GitHub

1.  Go to [GitHub.com](https://github.com) and create a **New Repository**.
    *   **Name**: `splitmint`
    *   **Public/Private**: Private is recommended for personal apps.
2.  In your VS Code terminal (where the app is running), run these commands:

```bash
# Initialize git if you haven't (VS Code often does this automatically, but good to be safe)
git init

# Add all files
git add .

# Commit
git commit -m "Ready for deployment"

# Link to your new GitHub repo (Replace YOUR_USERNAME with your actual GitHub username)
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/splitmint.git

# Push
git push -u origin main
```

---

## Phase 3: Push Schema to Production Database

Before deploying the app, we need to create the tables (Groups, Users, Expenses) in your new Neon database.

1.  In your VS Code terminal, run this command using your **Neon Connection String**:

```powershell
# Windows PowerShell
$env:DATABASE_URL="YOUR_NEON_CONNECTION_STRING"; npm run db:push
```

*   **Note**: Replace `YOUR_NEON_CONNECTION_STRING` with the actual URL starting with `postgres://...`
*   If it asks to accept data loss (it might, since it's a new DB), say **Yes**.
*   You should see `Apply changes...` followed by `Done`.

---

## Phase 4: Deploy to Vercel

1.  Go to your **Vercel Dashboard** and click **"Add New..." -> "Project"**.
2.  **Import Git Repository**: You should see your `splitmint` repo there. Click **Import**.
3.  **Configure Project**:
    *   **Framework Preset**: Next.js (Default is perfect).
    *   **Root Directory**: `./` (Default is perfect).
4.  **Environment Variables** (CRITICAL Step):
    *   Click to expand the **Environment Variables** section.
    *   **Key**: `DATABASE_URL`
    *   **Value**: Paste your **Neon Connection String** here.
    *   Click **Add**.
5.  Click **Deploy**.

---

## Phase 5: Success!

Vercel will take about a minute to build your site. Once done, you will get a live URL (e.g., `https://splitmint.vercel.app`).

**That's it!**
*   Your app handles traffic instantly (Vercel).
*   Your database wakes up instantly (Neon).
*   No more sleeping instances or "waking up" delays!
