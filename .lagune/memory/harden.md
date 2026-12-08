# Portfolio Hardening Record

- **Scope:** All plan fixes
- **Hardened:** 2026-12-08

## Applied

### Prismic access token stored under a browser-public variable name

- **Status:** Partial
- **What changed:** The site no longer sends an access token to Prismic. It reads only published content, which is public, so it doesn't need one. The code no longer references the browser-public `NEXT_PUBLIC_PRISMIC_API_KEY` variable at all, so no client-side import can ship a token to visitors. The leaked token itself still has to be revoked in Prismic, which the code can't do (see Remaining).
- **Where:** The `createClient` factory in the shared Prismic module, which the middleware and the preview route use. The `accessToken` option was removed. No dependency was added.
- **Verdict:** Pending

### Unauthenticated cache revalidation endpoint

- **Status:** Applied
- **What changed:** The revalidation route now clears the cache only when the request body carries the shared webhook secret. It compares that secret, in constant time, with the server-only `PRISMIC_WEBHOOK_SECRET` environment variable. A missing, wrong, or non-string secret, an unreadable body, or an unset environment variable all get a 401, and the cache is left untouched. If the variable isn't configured, the route rejects every request.
- **Where:** The POST handler of the `/api/revalidate` route, with a new `isValidSecret` check that uses Node's built-in `crypto.timingSafeEqual`. No dependency was added.
- **Verdict:** Pending

### Preview mode can be switched on by any visitor

- **Status:** Applied
- **What changed:** The preview route no longer turns on draft mode unconditionally. It now requires both a `documentId` and a `token`, and the token must be a preview session URL on this project's own Prismic repository. Anything else is sent to the homepage without draft mode or a preview cookie. Prismic's `redirectToPreviewURL` then looks up the document using that token as the content version, and fails on an unknown one, before it turns on draft mode. Only a real preview session started from Prismic gets that far.
- **Where:** The GET handler of the `/api/preview` route. The explicit `draftMode().enable()` call was removed, and a check runs before the Prismic helper. No dependency was added.
- **Verdict:** Pending

### Framework version banner in responses

- **Status:** Applied
- **What changed:** Turned off the `X-Powered-By: Next.js` response header.
- **Where:** The Next.js config now sets `poweredByHeader: false`.
- **Verdict:** Pending

### Third-party Font Awesome script loaded on every page

- **Status:** Applied
- **What changed:** Removed the remotely loaded Font Awesome kit script and its now-unused import. Nothing in the source or the Prismic models used Font Awesome icons, so the pages look the same.
- **Where:** The `RootLayout` component. The `next/script` kit tag and its import were removed.
- **Verdict:** Pending

## Remaining

- Prismic access token stored under a browser-public variable name: revoke the leaked token in Prismic (Settings → API & Security). Only the repository owner can do this, and until it's done the copy in the public Git history still works. Also delete the `NEXT_PUBLIC_PRISMIC_API_KEY` variable from the hosting provider's environment settings.
- Unauthenticated cache revalidation endpoint: setting up the secret is a deployment step. Set a strong random secret on the Prismic webhook (Settings → Webhooks), and set the same value as `PRISMIC_WEBHOOK_SECRET` on the hosting provider. Until both are set, the route turns every call away, including Prismic's, so published changes won't clear the cache.
- All fixes: the project has no test setup, so no regression test guards these controls. None was scaffolded, because that is outside the scope of these fixes. `/lagune-verify` will have to judge them by reading the code.
