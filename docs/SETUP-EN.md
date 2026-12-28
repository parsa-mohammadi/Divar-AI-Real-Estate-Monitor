# Setup guide (English)

## Prerequisites
- Windows 10/11 or Linux
- Node.js 20+
- An n8n instance
- A Telegram bot and your own Telegram credential in n8n

## Start the browser service
1. Extract the `server` folder.
2. Copy `.env.example` to `.env`.
3. Set `DIVAR_API_KEY` to a private random value of at least 24 characters.
4. Keep `HOST=0.0.0.0` if n8n runs in Docker on the same host. Default port: `3003`.
5. Run:

```bash
npm install
npx playwright install chromium
npm run check
npm start
```

Set `HEADLESS=true` for unattended scheduled scans. Keep `HEADLESS=false` to see the browser window.

Test health:
```bash
curl http://localhost:3003/health
```

Test scan:
```bash
curl -H "x-api-key: YOUR_SECRET_KEY" http://localhost:3003/divar
```

## Import and configure n8n
1. Import `n8n/Divar-AI-Real-Estate-Monitor.template.json`.
2. The workflow is intentionally inactive.
3. Create a Data Table named `divar_property_memory` with columns: `ad_id` (text), `title` (text), `district` (number), `neighborhood` (text), `area` (number), `price` (number), `previous_price` (number), `price_per_meter` (number), `url` (text), `description` (text), `detail_status` (text), `first_seen` (date), `last_checked` (date), `sent_at` (date), `last_sent_price` (number).
4. Do not manually add `id`, `createdAt`, or `updatedAt`; n8n manages these system columns. The included `n8n/divar_property_memory-template.csv` contains only the 15 project columns and no real listing data.
5. Select that table in `Read Property Memory`, `Save Property Memory`, and `Mark Properties as Sent`.
6. In `HTTP Request2`, use GET `http://host.docker.internal:3003/divar` for Docker Desktop on Windows/macOS, or `http://localhost:3003/divar` when n8n runs directly on the same machine. Set header `x-api-key` to the exact `DIVAR_API_KEY` value from the server `.env`.
7. Set timeout to at least 1,800,000 ms.
8. Create/select your own Telegram credential in `Send a document` and replace the Chat ID with your own destination.
9. Test manually. Only activate the schedule after a successful test.

## Notes
The default schedule is 09:00 in the n8n instance timezone. The default Divar URL searches old houses in Tehran. Adjust the URL and schedule to your needs. Never publish `.env` or credentials. The scraper only collects cards rendered in the browser; results are not guaranteed complete. Respect Divar's terms, rate limits, and technical restrictions.
