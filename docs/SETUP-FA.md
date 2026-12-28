# راهنمای نصب و راه‌اندازی فارسی

## ۱) پیش‌نیازها

- Windows 10/11 یا Linux
- Node.js نسخه ۲۰ یا جدیدتر
- n8n (محلی یا سرور)
- حساب Telegram و یک ربات تلگرام برای ارسال گزارش
- دسترسی مرورگر به سایت دیوار

## ۲) راه‌اندازی سرویس مرورگر

۱. پوشه `server` را در مسیر دلخواه استخراج کنید.
۲. ترمینال را در همین پوشه باز کنید.
۳. فایل `.env.example` را به `.env` کپی کنید.
۴. مقدار `DIVAR_API_KEY` را با یک کلید تصادفی طولانی و محرمانه (حداقل ۲۴ کاراکتر) عوض کنید.
۵. در صورت اجرای n8n داخل Docker روی همان کامپیوتر، `HOST=0.0.0.0` را حفظ کنید. پورت پیش‌فرض `3003` است.
۶. دستورهای زیر را اجرا کنید:

```powershell
npm install
npx playwright install chromium
npm run check
npm start
```

برای اجرای بدون پنجره مرورگر و مناسب زمان‌بندی، در `.env` مقدار `HEADLESS=true` بگذارید. اگر می‌خواهید مرورگر قابل مشاهده باشد، `HEADLESS=false` باشد.

آزمایش سلامت سرویس:

```powershell
Invoke-RestMethod http://localhost:3003/health
```

آزمایش endpoint اسکن (کلید را با مقدار `.env` جایگزین کنید):

```powershell
Invoke-RestMethod -Headers @{'x-api-key'='YOUR_SECRET_KEY'} http://localhost:3003/divar
```

اسکن ممکن است طولانی باشد؛ تا پایان اجرا پنجره ترمینال را نبندید.

## ۳) وارد کردن Workflow در n8n

۱. در n8n از منوی Workflows گزینه Import from File را انتخاب کنید.
۲. فایل `n8n/Divar-AI-Real-Estate-Monitor.template.json` را وارد کنید.
۳. Workflow عمداً غیرفعال (Inactive) وارد می‌شود تا پیش از تکمیل تنظیمات، زمان‌بندی اجرا نشود.

## ۴) تنظیم Data Table

در n8n یک Data Table با نام پیشنهادی `divar_property_memory` بسازید. ستون‌های زیر را ایجاد کنید:

- `ad_id` (Text)
- `title` (Text)
- `district` (Number)
- `neighborhood` (Text)
- `area` (Number)
- `price` (Number)
- `previous_price` (Number)
- `price_per_meter` (Number)
- `url` (Text)
- `description` (Text)
- `detail_status` (Text)
- `first_seen` (Date)
- `last_checked` (Date)
- `sent_at` (Date)
- `last_sent_price` (Number)

سه ستون سیستمی `id`، `createdAt` و `updatedAt` را دستی ایجاد نکنید؛ n8n آن‌ها را خودش مدیریت می‌کند. فایل `n8n/divar_property_memory-template.csv` فقط سرستون‌های ۱۵ فیلد پروژه را دارد و هیچ آگهی واقعی در آن نیست.

سپس در هر سه نود `Read Property Memory`، `Save Property Memory` و `Mark Properties as Sent`، Data Table تازه‌ساخته‌شده را انتخاب کنید.

## ۵) تنظیم نود HTTP Request2

در نود `HTTP Request2`:

- Method: `GET`
- URL: `http://host.docker.internal:3003/divar` اگر n8n داخل Docker در ویندوز/مک است.
- اگر n8n روی همان سیستم و خارج از Docker اجرا می‌شود، URL را به `http://localhost:3003/divar` تغییر دهید.
- Header: نام `x-api-key` و مقدار دقیقاً همان `DIVAR_API_KEY` از فایل `.env` سرویس Node.js.
- Timeout: حداقل `1800000` میلی‌ثانیه (۳۰ دقیقه).

اگر n8n روی یک سرور دیگر است، به‌جای `host.docker.internal` از آدرس شبکه‌ای امن و قابل دسترس سرور استفاده کنید و دسترسی پورت را با فایروال محدود کنید. API را بدون کلید روی اینترنت منتشر نکنید.

## ۶) تنظیم Telegram

۱. در n8n یک Telegram credential متعلق به خودتان بسازید و در نود `Send a document` انتخاب کنید.
۲. مقدار Chat ID را با شناسه چت/گروه خودتان جایگزین کنید.
۳. ربات باید عضو گروه یا چت مقصد باشد و اجازه ارسال فایل داشته باشد.

## ۷) آزمایش و فعال‌سازی

۱. ابتدا سرویس Node.js را اجرا کنید.
۲. در n8n فقط اجرای دستی (Execute Workflow) را آزمایش کنید.
۳. خروجی نودها و دریافت فایل HTML تلگرام را بررسی کنید.
۴. اگر همه چیز درست بود، زمان‌بندی `Schedule Trigger` را بررسی کنید (در قالب فعلی ساعت ۹ بر اساس timezone تنظیم‌شده در n8n است).
۵. سپس Workflow را Active کنید.

## ۸) شخصی‌سازی

- نشانی جست‌وجو: `DIVAR_URL` در `.env`
- پورت سرویس: `PORT` در `.env` و URL نود HTTP Request2 در n8n باید با هم هماهنگ باشند.
- زمان‌بندی: نود `Schedule Trigger` در n8n
- مناطق و محله‌ها: نود `Filter Tehran Districts`
- تعداد اسکرول و مکث‌ها: `MAX_ROUNDS`، `UNCHANGED_LIMIT`، `INITIAL_WAIT_MS` و `SCROLL_WAIT_MS`

## نکات امنیتی و عملیاتی

- فایل `.env` را برای دیگران ارسال نکنید.
- پوشه `node_modules` و پروفایل مرورگر را داخل ZIP قرار ندهید.
- هر دریافت‌کننده باید Credentialهای خودش را در n8n بسازد.
- ساختار صفحات دیوار ممکن است تغییر کند و تعداد آگهی‌های جمع‌آوری‌شده تضمین‌شده نیست.
- با فاصله زمانی منطقی اجرا کنید و قوانین و شرایط استفاده دیوار را رعایت کنید. از دور زدن CAPTCHA، محدودیت دسترسی یا کنترل‌های فنی خودداری کنید.
