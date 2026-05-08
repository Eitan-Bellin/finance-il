# Changelog

All notable changes to FinanceIL will be documented here.

---

## [0.1.0] — 2026-05-08

### Added
- Initial project setup — Next.js 14 App Router + Supabase + shadcn/ui
- Auth: login and registration pages with Zod validation
- Dashboard overview: animated net worth card, 4 summary cards, recent transactions
- Accounts page: add bank/credit/broker/asset accounts, sync button, CSV upload for Meitav
- Transactions page: search, filter by type, category assignment
- Analysis page: expense pie chart, 6-month bar chart, category breakdown table
- Goals page: create financial goals, track progress with confetti on completion
- AES-256-GCM encryption for bank credentials
- israeli-bank-scrapers integration for Hapoalim, Leumi, Visa Cal, and more
- CSV importer for Meitav Trade (Handy Trader)
- Supabase RLS on all tables — user sees only their own data
- Middleware protecting all dashboard routes
- Rate limiting on sync endpoint (5 min per account)
- Full RTL Hebrew layout with Heebo font
- Dark mode support
- Command palette (Ctrl+K) for quick navigation
- Skeleton loaders on all async operations
- Framer Motion animations throughout
- Canvas confetti on goal achievement
- GitHub CI/CD workflows
- Vitest testing setup
- ARCHITECTURE.md documentation
