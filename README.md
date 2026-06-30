# TrackMe — Personal Productivity & Progress Tracker

TrackMe is a premium, full-featured productivity web application designed to help individuals streamline their daily tasks, set ambitious goals, outline weekly schedules, track active work sessions, record milestone progress, and celebrate achievements with built-in gamification. 

Built with a modern full-stack architecture, TrackMe features a premium dark-mode interface with a highly polished design system, responsive layouts, and responsive data charts.

---

## Features

### 1. Dashboard & Progress Insights
* At-a-glance circular progress ring showcasing daily task completion rate.
* Daily motivation updates featuring handpicked productivity quotes.
* Integrated status summaries displaying current level, XP, streak history, active goals, and upcoming milestones.

### 2. Task Management
* Advanced daily checklist with title, detailed descriptions, due dates, and times.
* Color-coded tags mapped to Work, Personal, Health, Learning, Finance, Creative, Social, and General categories.
* Priority levels (Low, Medium, High, Urgent) to align focal efforts.
* Nested subtask checklists to track detailed sub-progress on complex tasks.

### 3. Goal & Key Results Tracker
* Ambitious target configurations with category mappings.
* Integrated key results tracking nested within each target.
* Linear progress bars with quick increments (+10%, +25%) and celebratory status indicators.

### 4. Weekly Planner
* A 7-day grid view summarizing planned tasks.
* Week-over-week comparisons with quick navigation controls (Prev, Today, Next).
* Live completion rate trackers for the current week's targets.

### 5. Activity Time Tracker
* Built-in session timer with interactive pause, stop, and reset controllers.
* Categorized time logs highlighting historical sessions.
* Analytics showing today's total tracked time vs all-time records.

### 6. Milestones Vertical Timeline
* Vertical timeline view illustrating progression goals.
* Automated calculations tracking days remaining, countdown milestones, and overdue indicators.

### 7. Gamification & Achievements
* XP/Level progression system (rewards granted for tasks, timer logs, and goal completion).
* Unlocked badge displays showcasing achievements (Task milestones, Streaks, Focus milestones, Level landmarks).

### 8. Systems, Analytics & Utilities
* High-performance charting engines powered by Recharts (Task completion areas, Time-tracked bar charts, Category breakdowns).
* Appearance customizations supporting premium Dark and Light theme presets.
* Complete data portability featuring instant JSON exports and structural resets.

---

## Tech Stack

* **Frontend Framework:** Next.js 14 (App Router, React server/client components)
* **Design System & Styling:** CSS variables, responsive design, custom glassmorphism layers, and Framer Motion spring interactions.
* **Database ORM:** Prisma
* **Database Engine:** SQLite (Local development) / PostgreSQL (Production)
* **Data Visualization:** Recharts
* **Utility Libraries:** date-fns

---

## Getting Started

### Prerequisites

Ensure you have Node.js (version 18.x or later) installed on your system.

### Installation & Local Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/FawadAliKhan1896/trackme.git
   cd trackme
   ```

2. **Install project dependencies:**
   ```bash
   npm install
   ```

3. **Initialize the local database:**
   Synchronize your models and generate the Prisma Client using:
   ```bash
   npx prisma generate
   npx prisma db push
   ```

4. **Launch the development server:**
   ```bash
   npm run dev
   ```

5. **Open the application:**
   Open [http://localhost:3000](http://localhost:3000) in your web browser.

---

## Database Configuration

By default, the application is pre-configured to run on a local SQLite database (`dev.db` located inside the `prisma` folder) for simple local development. 

To configure a production database:
1. Open `prisma/schema.prisma`.
2. Update the `datasource` block:
   ```prisma
   datasource db {
     provider  = "postgresql"
     url       = env("DATABASE_URL")
     directUrl = env("DIRECT_URL")
   }
   ```
3. Set your production database URL (e.g., from Neon or Supabase) in your environment variables.

---

## Deployment

The application is fully configured for hosting on **Vercel** with hosted PostgreSQL providers like **Neon**:

1. Push your code repository to GitHub.
2. Sign up on [Vercel](https://vercel.com/) and import the repository.
3. Configure the `DATABASE_URL` and `DIRECT_URL` environment variables in your Vercel project settings.
4. Click **Deploy**.
