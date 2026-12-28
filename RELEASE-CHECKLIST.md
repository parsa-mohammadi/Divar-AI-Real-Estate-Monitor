# Release checklist

- [x] No `.env` file or live API key included.
- [x] `.env.example` contains placeholders only.
- [x] n8n HTTP header uses a placeholder API key.
- [x] Telegram chat ID is a placeholder; no Telegram credential is embedded.
- [x] n8n Data Table references are blank and must be selected by each installer.
- [x] Browser profile, `node_modules`, logs, and local cache are excluded.
- [x] Data Table CSV contains headers only; no real property records.
- [ ] Confirm copyright holder/year and decide whether to finalize MIT license.
- [ ] Create the GitHub repository and review the final file list before first public push.

This checklist is a static package review, not a guarantee that every possible secret in future edits is detected.
