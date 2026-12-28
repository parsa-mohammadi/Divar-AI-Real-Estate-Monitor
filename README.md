# Divar AI – Real Estate Monitor

**English** | [فارسی](docs/README-FA.md)

A self-hosted starter project that combines a Node.js + Playwright browser service with an n8n workflow to collect visible Divar real-estate listing cards, maintain a property-memory table, detect price changes, and send reports through your own Telegram bot.

> This is community software, not an official Divar product. It is a starter template, not a hosted service or guaranteed exhaustive data feed.

## Features

- Browser-based collection of listing cards rendered on the configured Divar search page.
- Configurable scan URL, port, wait intervals, and scroll limits.
- API-key protection for the scan endpoint.
- n8n workflow template for parsing listings, storing property memory, and reporting through Telegram.
- Header-only Data Table CSV template and schema reference; no real listing records are included.
- Installation instructions in Persian and English.

## Repository layout

- `server/` – Node.js service, `.env.example`, and Windows start helper.
- `n8n/` – importable workflow and Data Table templates.
- `docs/SETUP-FA.md` – Persian setup guide.
- `docs/SETUP-EN.md` – English setup guide.
- `docs/README-FA.md` – Persian project overview.
- `SECURITY.md` – security guidance.
- `CONTRIBUTING.md` – contribution guidelines.

## Quick start

1. Install Node.js 20+ and Git.
2. Open a terminal in `server/`.
3. Copy `.env.example` to `.env` and set a private random `DIVAR_API_KEY` of at least 24 characters.
4. Run `npm install`.
5. Run `npx playwright install chromium`.
6. Run `npm start`.
7. Import `n8n/Divar-AI-Real-Estate-Monitor.template.json` into your n8n instance and follow the setup guide to configure your own Data Table and Telegram credentials.

See [English installation guide](docs/SETUP-EN.md) or [راهنمای نصب فارسی](docs/SETUP-FA.md).

## Security

Never commit `.env`, API keys, Telegram tokens, n8n credentials, browser profiles, or real listing exports. Review `.gitignore` and `SECURITY.md` before pushing. Do not expose port 3003 directly to the public internet.

## Responsible use and limitations

This tool reads listing cards rendered in a browser. Divar may change its page structure, access requirements, availability, or policies; complete collection is not guaranteed. Use conservative scan frequency, respect Divar's terms and applicable law, and do not bypass access controls, CAPTCHAs, or technical restrictions. Users are responsible for ensuring they have a lawful basis to collect, store, and process any personal data.

## License

The project is being prepared for open-source release. The proposed MIT license is in `LICENSE-MIT-DRAFT.txt` and is **not yet final**. The maintainer must confirm the copyright holder and year, then rename the file to `LICENSE` before public release. Until a license is added, default copyright rules apply; public visibility alone does not grant reuse rights.
