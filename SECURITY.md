# Security Policy

## Reporting a vulnerability

Please do not open a public issue containing credentials, API keys, personal information, or a working exploit. Contact the repository maintainer privately through the contact method listed on the maintainer's GitHub profile. Include a clear description, impact, and reproduction steps where safe.

## Deployment guidance

- Keep `DIVAR_API_KEY` in a local `.env` file and never commit it.
- Do not expose port 3003 directly to the public internet. Restrict access with a firewall and use a private network.
- Do not commit browser profiles, n8n credential exports, Telegram tokens, chat IDs, or real listing exports.
- Rotate any credential that has been accidentally published. Deleting it in a later commit does not remove it from Git history.
