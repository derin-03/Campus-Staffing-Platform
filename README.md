# CampusShift

**Short campus gigs. Instant student pay.**  
Built by **Team Xception**.

CampusShift connects verified university students with local businesses and event organizers who need extra hands for a few hours.

## How it works

1. **Businesses pay upfront:** Before a job goes live, the business funds the worker pool via Novac so students never get ghosted on payday.
2. **Students book a spot:** Verified students browse open gigs, see exact pay and hours, and book a spot in one tap.
3. **Two 4-digit codes, instant pay:** Students enter the business's 4-digit start code when they arrive and the 4-digit finish code when the job ends. Their share is immediately added to their wallet.

## Stack

- **Frontend & API:** Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Database:** Neon Serverless PostgreSQL (`@neondatabase/serverless`)
- **Payments:** Novac Checkout + instant wallet credit

## Getting started

```bash
npm install
node db/init.mjs
npm run dev
```
