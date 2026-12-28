# Smart Pantry Tracker
A compact kitchen inventory POC that tracks quantities and highlights items at or below a restocking threshold.

## Architecture
Browser dashboard (HTML, CSS, JavaScript) → same-origin JSON API (Cloudflare Worker) → SQLite-compatible Cloudflare D1 database. A random browser session token identifies a separate demo pantry; only its hash is stored on the server. No login, external AI API or real personal data is required. Item photos are generated illustrative sample images.

## Run locally
Requires Node.js 24+ (uses built-in SQLite).
```powershell
npm.cmd run build
npm.cmd test
npm.cmd run dev
```
Open http://127.0.0.1:8080. The local server uses pantry.sqlite; hosted D1 uses the schema in drizzle/0000_pantry.sql. Local records are not synced to production. Database and secrets are excluded from Git.

## Acceptance test
Add a new item with quantity 2 and restock level 1, decrease to 1, then refresh the same browser. The quantity and restocking flag should persist. Verify the shopping list and totals update. Opening a new private browser session should start with sample data, not another visitor's inventory.

## Limitations
This is a synthetic classroom POC, not a multi-user production service. The browser keeps an unguessable pantry token. Clearing browser storage loses the ability to access that pantry. No account recovery, cross-device synchronization UI, or automatic purchasing. New items can use an example category photo or a generic illustration.

## Live demo
https://smart-pantry-tracker-samuel.fastash27.chatgpt.site/
