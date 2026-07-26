# SolidStack Engineering

A small, focused engineering team that ships production-quality software end-to-end — architecture, backend, frontend, and tests — without the overhead of a larger org.

**Live site:** [site-topaz-theta-61.vercel.app](https://site-topaz-theta-61.vercel.app)

## Tech Stack

- **Framework:** [TanStack Start](https://tanstack.com/start) (React + Vite)
- **Styling:** Tailwind CSS v4
- **Database:** [Neon](https://neon.tech) (serverless Postgres)
- **Runtime:** Bun
- **Testing:** `bun test` (built-in Jest-compatible runner)

## Project Structure

```
src/
  routes/
    __root.tsx       # HTML shell, meta tags, global layout
    index.tsx        # Landing page (/) — Hero, Services, Workflow, Contact
    leads.tsx        # Leads dashboard (/leads) — view contact form submissions
  db/
    index.ts         # Database helper (Neon serverless)
    schema.sql       # Contacts table DDL
  styles/
    app.css          # Tailwind entrypoint + base styles
  __tests__/         # Test files
```

## Getting Started

### Prerequisites

- [Bun](https://bun.sh) installed
- A Neon Postgres database (free tier works)

### Setup

```bash
# Clone the repo
git clone https://github.com/zee-cpu/Solid-Stack-Engineering-.git
cd Solid-Stack-Engineering-

# Install dependencies
bun install

# Set up the database
cp .env.example .env
# Edit .env with your DATABASE_URL from Neon

# Run the dev server
bun run dev
```

### Publishing

```bash
# Build and serve on port 3000
bun run publish

# Deploy to Vercel (requires VERCEL_TOKEN)
bun run go-live
```

### Testing

```bash
bun test
# 41 tests across 3 files — server function validation, SSR structure, leads page
```

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | Yes | Neon Postgres connection string |
| `VERCEL_TOKEN` | For deploy | Vercel personal access token |

`.env` is gitignored — never commit credentials.
