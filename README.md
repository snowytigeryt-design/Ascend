# Ascend setup (all free)

## 1. Try it
Double-click `index.html`. It works without any server.

## 2. Backend (Cloudflare)
1. Make a free account at dash.cloudflare.com.
2. Storage & databases > D1 > Create database, name it `ascend`.
3. Workers & Pages > Create > Worker (Hello World), name it `ascend-api`, Deploy.
4. Edit code, replace everything with `worker.js`, Deploy.
5. Worker > Bindings > Add > D1 database. Variable name `DB`, database `ascend`.
6. Copy the Worker address (ends in `workers.dev`) into `const API = ''` at the top of `app.js`.
Menu names may differ slightly. The table is created automatically.

## 3. Host the app (GitHub Pages)
1. New public repository; upload `index.html`, `style.css`, `app.js`, `icon.png`.
2. Settings > Pages > Deploy from a branch > main > Save.

## 4. iPhone
1. Open your Pages link in Safari > Share > Add to Home Screen.
2. Open it from the icon, go to You > Make a new key > Connect. Keep the key private.
