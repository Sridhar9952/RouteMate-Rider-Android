# RouteMate Rider – Delivery Work Logbook

## Exact source preservation

The uploaded HTML source is preserved byte-for-byte as `source/RouteMate_Rider_Login_OTP.html`. The installable copy `public/index.html` is the same document with only the PWA manifest/mobile metadata and service-worker registration added. Existing page CSS, visible UI, and application feature code are not refactored.

## Stack

- GitHub: source control and release history.
- Cloudflare Workers Static Assets: HTTPS hosting and API routing.
- Supabase: project database and phone OTP endpoints.
- PWA: add-to-home-screen installation and cached app shell.

## Known gaps in the supplied original HTML

The provided HTML is currently a browser-local application. User accounts, admin account state, riders, trip logs, profile settings and other records rely on `localStorage`. No `fetch()` call connects the original UI to a backend. Its first-login OTP is DEMO MODE: the OTP is generated in browser JavaScript and displayed on-screen. Merely hosting it or wrapping it as an app will preserve that exact behavior, but does not create real SMS verification, server-side user isolation or multi-device synchronization.

The `/api/auth/otp` and `/api/auth/verify` Worker routes are a backend foundation. Real SMS OTP requires enabling phone authentication in Supabase and configuring a supported SMS provider. These endpoints are not wired into the HTML yet, because doing so would change the login flow and requires agreement on the migration behavior. The existing hard-coded local Admin hash is not safe for a publicly exposed multi-user production app; it must be replaced by server-verified roles before production use.

## Cloudflare configuration

The deployment config is `wrangler.jsonc`, using Workers Static Assets and a Worker API entrypoint. Set these as Worker secrets/variables (never put secrets in the public folder):

- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`
- `ALLOWED_ORIGINS` (optional; comma-separated exact origins)

Do not put a Supabase service-role key, SMS provider secret, or Cloudflare API token in client-side HTML/JS.

## Deploy

Use the Cloudflare CLI appropriate to the account/project or GitHub Actions with a configured deployment secret. Wrangler commands are only for this Wrangler-configured project:

```bash
npx wrangler deploy
```

After deployment, open the `*.workers.dev` HTTPS URL in Android Chrome and select **Install app** or **Add to Home screen**. GPS requires a secure context and Android location permission.

## Android APK

This source currently produces an installable PWA. A native APK still needs an Android wrapper (for example, Trusted Web Activity / Bubblewrap) after the app has a stable HTTPS domain. The APK packaging should be a separate release step and must not change the HTML UI.

## Data migration gate

Before switching from local-only storage to Supabase, create explicit per-user data tables and RLS policies, migrate existing device-local records with an export/import flow, and test Admin/Rider authorization. No existing local data is silently uploaded or deleted by this scaffold.
