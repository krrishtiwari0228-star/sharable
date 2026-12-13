# SupplyDesk

A B2B wholesale ordering prototype for homeware distributors and their retail dealers. SupplyDesk gives each distributor a catalogue and workspace, while dealers browse products and prepare carton-based orders.

> Portfolio project built with Next.js, TypeScript, and Supabase.

## The problem

Small distributors often share product catalogues as PDFs and manage dealer orders across spreadsheets and messages. SupplyDesk explores a clearer workflow: maintain a product catalogue, give dealers a dedicated ordering space, and let the distributor manage products and incoming orders from one place.

## What works today

- Supabase authentication for dealer signup and login.
- Role-based routing using the profile stored in Supabase.
- Distributor product and category management, including SKU, pack size, minimum quantity, price, stock, and product images.
- Separate dealer and distributor areas.
- A responsive Next.js app with a PWA shell.

The PDF catalogue import is being developed in [PR #2](https://github.com/krrishtiwari0228-star/sharable/pull/2). It extracts likely product details and photos from a catalogue, lets the distributor review uncertain fields, and imports approved rows in batches.

## Project status

This is a prototype, not production ordering software. Product management is connected to Supabase, but orders, order status changes, sales exports, and notifications are still demo flows. The app needs Supabase configuration and administrator/distributor provisioning before those connected screens can be explored.

Before real business use, the project still needs tested tenant isolation and row-level security, server-side order and inventory transactions, and automated coverage for authorization and stock races. See the setup notes below and the SQL files in `supabase/`.

## Stack

- Next.js App Router and React
- TypeScript
- Supabase Auth and PostgreSQL
- Vitest and ESLint
- Vercel deployment target

## Run locally

1. Install Node.js LTS.
2. Install dependencies with `npm install`.
3. Copy `.env.example` to `.env.local` and set the Supabase project URL and anon key.
4. Configure the Supabase schema and provision a distributor administrator using the relevant SQL in `supabase/`.
5. Start the app with `npm run dev`.

Use `npm run lint`, `npm test`, and `npm run build` for local checks.

## Project structure

- `app/` — routes, screens, and shared UI
- `lib/` — Supabase clients and application helpers
- `supabase/` — schema, setup, and database scripts
- `tests/` — automated tests

## Security notes

- Never put a Supabase service-role key in browser code.
- Review database policies and migrations before applying them to an existing project.
- Do not use this prototype with real dealer or order data until tenant access rules and transactional order handling have been implemented and tested.
