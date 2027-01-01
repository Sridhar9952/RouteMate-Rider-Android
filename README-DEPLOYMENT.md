# RouteMate Rider deployment
- Source app: `source/RouteMate_Rider_Login_OTP.html`
- PWA assets: `public/`
- Cloudflare Worker: `worker/index.js`
- Deploy: GitHub Actions workflow `cloudflare-deploy.yml`.
- APK: GitHub Actions workflow `android-apk.yml`, artifact `routemate-rider-debug-apk`.
- Required GitHub Actions secrets: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`.
- Supabase project: `ydrtceperelrquvdnquq`; Edge Function `routemate-api`.
The original localStorage-based HTML workflow remains unchanged; cloud sync / production SMS OTP needs a separately tested integration.
