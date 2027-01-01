# Prop 22 Tracker

**Built by a delivery driver, for delivery drivers.**

An independent, free, open-source tool for tracking delivery earnings and estimating compensation payments. The project starts in California and aims to support other US jurisdictions with applicable gig-worker compensation rules.

## Why this matters

I work as a delivery driver in California. Drivers often work across multiple platforms, with different settlement periods and payment schedules. Compensation adjustments can arrive one or two weeks after work is completed, and later corrections can make earnings difficult to reconcile. This uncertainty makes it harder to budget for rent, groceries, utilities and vehicle expenses.

Prop 22 Tracker helps drivers estimate earnings using recorded work data and statutory compensation formulas, compare estimated and actual payments, and plan their household budgets. For example, an estimated $700 adjustment due in two weeks can help a driver anticipate future cash flow. Estimates are not guaranteed payments.

The application does not require delivery-platform credentials or direct access to platform accounts.

## Current version: 7.4.0

- Multi-platform earnings, base pay and tips tracking.
- Prop 22 adjustment estimates, work calendar and financial goals.
- Work and active time, mileage records and earnings statistics.
- Local browser storage, backup import/export and offline PWA support.
- Optional encrypted exchange of correction packages through a server.

The current interface is in Russian. The app is a browser-based PWA, not yet a native iOS or Android application.

## Quick start

From the repository root, with Python 3 installed:

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory app
```

Open http://localhost:8080/. Do not open the HTML via `file://`. The static server supports local features but not the remote correction exchange endpoint.

For optional local server development, use Node.js 22+ and npm:

```sh
npm install
npm run check
npm run dev
```

Open http://localhost:8788/. The local Cloudflare Pages development configuration uses a local D1 binding named `MAIL`. Never use production credentials or real user data for testing. See [the original technical documentation](README.ru.md) for detailed setup, storage and deployment notes.

## Status and limitations

The source snapshot excludes personal records and production configuration. Local Chromium tests and a local SQLite-backed encrypted exchange test were reported successful. Real iPhone Safari and hosted Cloudflare D1 have not been verified. The bundled rates are from 2026 and must be updated for applicable 2027 calculations. Server request rate limiting is not implemented; address this before broad public deployment. The current deployed instance has not been independently matched to this source snapshot.

Estimates depend on accurate inputs, applicable rates and settlement rules. This is not an official platform application, legal or tax advice, or a guarantee of compensation. No claim of platform endorsement is made.

## Roadmap

See [ROADMAP.md](ROADMAP.md). The planned features are not claims about current functionality.

## License

MIT. See [LICENSE](LICENSE). Third-party rights, where applicable, remain with their respective owners.
