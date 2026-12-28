require('dotenv').config();

const express = require('express');
const { chromium } = require('playwright');
const crypto = require('crypto');

const app = express();
let busy = false;

const PORT = Number(process.env.PORT || 3003);
const HOST = process.env.HOST || '0.0.0.0';
const API_KEY = process.env.DIVAR_API_KEY || '';
const HEADLESS = String(process.env.HEADLESS || 'false').toLowerCase() === 'true';
const BROWSER_CHANNEL = process.env.BROWSER_CHANNEL || '';
const TARGET_URL = process.env.DIVAR_URL || 'https://divar.ir/s/tehran/buy-old-house';
const MAX_ROUNDS = Math.max(1, Number(process.env.MAX_ROUNDS || 500));
const UNCHANGED_LIMIT = Math.max(1, Number(process.env.UNCHANGED_LIMIT || 8));
const INITIAL_WAIT_MS = Math.max(0, Number(process.env.INITIAL_WAIT_MS || 5000));
const SCROLL_WAIT_MS = Math.max(0, Number(process.env.SCROLL_WAIT_MS || 3000));

if (!API_KEY || API_KEY.length < 24) {
  console.error('Configuration error: set DIVAR_API_KEY in .env (at least 24 characters).');
  process.exit(1);
}

function safeEqual(a, b) {
  const aBuf = Buffer.from(String(a));
  const bBuf = Buffer.from(String(b));
  return aBuf.length === bBuf.length && crypto.timingSafeEqual(aBuf, bBuf);
}

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'Divar AI Real Estate Monitor' });
});

app.get('/divar', async (req, res) => {
  const suppliedKey = req.get('x-api-key') || '';
  if (!safeEqual(suppliedKey, API_KEY)) {
    return res.status(401).json({ error: 'Unauthorized: missing or invalid x-api-key' });
  }

  if (busy) {
    return res.status(409).json({ error: 'Scan running' });
  }

  busy = true;
  let browser;

  try {
    const launchOptions = { headless: HEADLESS };
    if (BROWSER_CHANNEL) launchOptions.channel = BROWSER_CHANNEL;

    browser = await chromium.launch(launchOptions);

    const page = await browser.newPage({
      viewport: { width: 1440, height: 1000 }
    });

    await page.goto(TARGET_URL, {
      waitUntil: 'domcontentloaded',
      timeout: 60000
    });

    await page.waitForTimeout(INITIAL_WAIT_MS);

    const ads = new Map();
    let unchanged = 0;
    let rounds = 0;

    while (unchanged < UNCHANGED_LIMIT && rounds < MAX_ROUNDS) {
      rounds++;
      const before = ads.size;

      const items = await page.evaluate(() => {
        return Array.from(document.querySelectorAll('a[href*="/v/"]'))
          .map(a => {
            const url = new URL(a.href);
            const id = url.pathname.split('/').filter(Boolean).pop();
            const text = a.innerText.trim();
            const title = a.querySelector('h2, h3')?.innerText || text.split('\n')[0] || '';

            return {
              id,
              title,
              url: url.origin + url.pathname,
              raw_text: text,
              image: a.querySelector('img')?.src || null
            };
          })
          .filter(a => a.id && a.title);
      });

      for (const ad of items) ads.set(ad.id, ad);

      unchanged = ads.size === before ? unchanged + 1 : 0;
      console.log(`Scroll ${rounds} | Ads: ${ads.size}`);

      const scroll = await page.evaluate(() => {
        const ad = document.querySelector('a[href*="/v/"]');
        let el = ad?.parentElement;

        while (el) {
          const style = getComputedStyle(el);
          if (/auto|scroll/.test(style.overflowY) && el.scrollHeight > el.clientHeight) {
            const before = el.scrollTop;
            el.scrollTop += Math.max(300, Math.floor(el.clientHeight * 0.8));
            if (el.scrollTop !== before) {
              return { target: 'listing_container', position: el.scrollTop };
            }
          }
          el = el.parentElement;
        }

        window.scrollBy(0, Math.floor(window.innerHeight * 0.8));
        return { target: 'page', position: window.scrollY };
      });

      console.log(`Target: ${scroll.target} | Position: ${scroll.position}`);
      await page.waitForTimeout(SCROLL_WAIT_MS);
    }

    return res.json({
      total: ads.size,
      scrolls: rounds,
      stop_reason: unchanged >= UNCHANGED_LIMIT ? 'no_new_ads' : 'scroll_limit',
      ads: [...ads.values()]
    });
  } catch (error) {
    console.error('Scan failed:', error);
    return res.status(500).json({ error: error.message || 'Scan failed' });
  } finally {
    if (browser) await browser.close().catch(() => {});
    busy = false;
  }
});

app.listen(PORT, HOST, () => {
  console.log(`Divar Agent Ready - http://${HOST}:${PORT}`);
  console.log(`Target: ${TARGET_URL}`);
  console.log(`Browser headless: ${HEADLESS}`);
});
