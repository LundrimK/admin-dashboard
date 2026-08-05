# Northline — Admin Dashboard

A complete, production-quality SaaS admin dashboard built with React 19, TypeScript, Vite, and Tailwind CSS. Every page runs on realistic mock data — no backend required.

## Tech stack

- **React 19** + **TypeScript** (strict mode)
- **Vite** (Rolldown-powered build)
- **Tailwind CSS v4** with a full custom design token system (light/dark)
- **React Router v7** with lazy-loaded, code-split routes
- **Zustand** for auth, theme, UI, and notification state
- **TanStack Table** for sorting, filtering, pagination, column visibility, row selection
- **React Hook Form** + **Zod** for all forms and validation
- **Framer Motion** for page transitions
- **Recharts** for all data visualization
- **shadcn/ui**-style components built on **Radix UI** primitives
- **Lucide React** for icons
- **Sonner** for toasts

## Getting started

```bash
npm install
npm run dev
```

Then open `http://localhost:5173`. Log in with any valid-looking email and a password of 6+ characters — auth is fully mocked, so any input works.

## Available scripts

- `npm run dev` — start the dev server
- `npm run build` — type-check and build for production
- `npm run preview` — preview the production build locally
- `npm run lint` — run Oxlint

## Project structure

```
src/
  components/    Reusable UI, split by feature (ui, layout, tables, forms, charts, dashboard, users, products, orders, customers, employees, settings)
  data/          Deterministic mock data generators (users, products, orders, invoices, tickets, finance, etc.)
  hooks/         Shared React hooks (debounce, media query, keyboard shortcuts, local storage)
  layouts/       Top-level layout shells (dashboard, auth)
  lib/           Utility functions (cn, formatting helpers)
  pages/         One folder per route/feature area
  router/        React Router configuration, route guards
  store/         Zustand stores (auth, theme, UI, notifications)
  types/         Shared TypeScript domain types
  utils/         CSV/Excel export utilities
```

## Features

- Full CRUD on Users, Customers, Employees, Products, Categories with create/edit dialogs, search, bulk delete, and CSV/Excel export
- Order management with a live status-progression tracker
- Invoice viewer with print support
- Payments and Finance dashboards with charts and a transaction ledger
- Support ticket management, a working messaging inbox, and a notification center synced across the topbar and the full Notifications page
- Role management with granular permission toggles
- Settings (general/appearance/notifications/billing tabs), Profile editing, and a Security page with a full 2FA setup flow and session management
- Audit log viewer and a searchable Help Center with FAQ accordion
- Command palette (⌘K) that searches real data (customers, orders, products, tickets, invoices) and runs quick actions, plus a `?` keyboard-shortcuts reference
- **Drag-and-drop dashboard customization** — reorder or hide dashboard widgets via native HTML5 drag-and-drop; layout persists per-browser
- **Installable PWA with offline support** — installable to desktop/home screen, app shell cached via a service worker (Workbox), offline banner when connectivity drops
- **Automations builder** — a visual trigger/condition/action rule engine that actually evaluates against the mock dataset, with a live run log
- **Live activity simulator** — periodically injects realistic notifications so the app feels like it has a real backend; toggleable
- **AI-style Insights panel** — auto-generated observations computed from real trends in the mock data
- **Achievements system** — unlockable achievements tied to genuine usage (search, export, sort, undo, automations, shortcuts), visible on the Profile page
- **Global undo** — toast-based undo with real restore for delete actions across Users, Customers, Employees, and Products
- Onboarding tour for first-time visitors, restartable from Help Center
- Light/dark/system theme with persistence
- Fully responsive: collapsible desktop sidebar, mobile drawer navigation
- Route-level code splitting — heavy dependencies (charts, Excel export) only load on the pages that need them

## Security note: xlsx package

This project uses `xlsx` (SheetJS) purely to **write** Excel files from data
already generated inside the app (table exports). The npm-published `xlsx`
package has known advisories (prototype pollution, ReDoS) that apply to
**parsing untrusted spreadsheet files** — a code path this project does not
use. If you plan to add spreadsheet **import/upload** functionality, either:

1. Install the patched version directly from SheetJS's CDN instead of npm:
   `npm install https://cdn.sheetjs.com/xlsx-latest/xlsx-latest.tgz`, or
2. Keep using this npm version only for export/write operations, and
   sanitize/validate any file before parsing it if you add import support.
