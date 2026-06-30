# How to Deploy TrackMe for Free

Since this is a full-stack Next.js app, you can deploy both the frontend and backend api routes for **100% free** using **Vercel**. 

Because Vercel uses serverless functions, the local SQLite database (`dev.db`) will not persist data (it resets every time the app goes idle). For production, we will use a free hosted PostgreSQL database.

Follow these 4 simple steps to deploy your application to production:

---

## Step 1: Create a Free PostgreSQL Database

You can get a free, high-performance PostgreSQL database from **Neon** or **Vercel Postgres**. We recommend **Neon** because it takes 10 seconds to set up and has a generous free tier.

1. Go to [Neon.tech](https://neon.tech/) and sign up for a free account.
2. Create a new project named `trackme`.
3. Copy the **Connection String** from the dashboard. It will look like this:
   ```env
   postgresql://alex:AbCdEf123456@ep-cool-flower-a5abcde.us-east-2.aws.neon.tech/neondb?sslmode=require
   ```
4. Save this string; we will use it as your `DATABASE_URL`.

---

## Step 2: Configure Prisma for PostgreSQL

To tell your application to use PostgreSQL instead of SQLite in production:

1. Open [prisma/schema.prisma](prisma/schema.prisma) in your editor.
2. Change the `datasource` block from `sqlite` to `postgresql`:

```prisma
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL") // Used for migrations
}
```

3. (Optional) In your local `.env` file, you can set `DATABASE_URL` and `DIRECT_URL` to your Neon connection string to test it locally, or keep using SQLite for local development by keeping a backup of your schema.

---

## Step 3: Push Your Project to GitHub

1. Initialize a Git repository in your project folder (if not done already):
   ```bash
   git init
   git add .
   git commit -m "Initialize TrackMe"
   ```
2. Create a new repository on [GitHub](https://github.com/) (keep it public or private).
3. Link your local project to GitHub and push:
   ```bash
   git remote add origin https://github.com/your-username/trackme.git
   git branch -M main
   git push -u origin main
   ```

---

## Step 4: Deploy to Vercel

1. Go to [Vercel](https://vercel.com/) and sign up using your GitHub account.
2. Click **Add New** > **Project**.
3. Select your `trackme` repository and click **Import**.
4. Expand the **Environment Variables** section and add:
   * **`DATABASE_URL`**: *[Paste your Neon connection string here]*
   * **`DIRECT_URL`**: *[Paste the same Neon connection string here]*
5. Click **Deploy**.

Vercel will automatically build the project, run Prisma migrations to build your database tables, and deploy your site to a free `*.vercel.app` URL in under 2 minutes.

---

## How to update the database schema in production

If you make changes to the `schema.prisma` file in the future, run this command in your local terminal:
```bash
npx prisma db push
```
This will instantly update your live Neon database structure without losing any user data.
