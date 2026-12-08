# Portfolio Detect Map

- **Scope:** Full project scan (a Next.js 14 portfolio site whose content comes from the Prismic CMS)
- **Mapped:** 2026-12-08

## Findings

### Unauthenticated cache revalidation endpoint

- **What it is:** The site has a public address that clears its whole cache of Prismic content. Anyone on the internet can call it. It asks for no secret, signature, or other proof that the request came from Prismic.
- **Why it matters:** A stranger can call it over and over to keep the cache empty. Every page visit then has to fetch content from Prismic again. That slows the site down, uses up Prismic API and hosting quota, and can push the project past its plan limits. The locale middleware also asks Prismic for the repository's language list on every request, so an empty cache means extra calls on every visit.
- **Evidence:** The POST handler of the `/api/revalidate` route calls `revalidateTag("prismic")` straight away. It reads nothing from the request. The production Prismic client tags every fetch with `prismic`, so this one call empties all cached content.

### Preview mode can be switched on by any visitor

- **What it is:** The preview address turns on Next.js "draft mode" for whoever visits it. It does this before it checks anything, and it also stores the `token` value from the link as a preview cookie.
- **Why it matters:** Draft mode turns off static and cached rendering for that browser. Anyone can make every one of their requests trigger fresh server work and Prismic calls, which is a cheap way to add load. It also sends a draft cookie to a visitor who never edits content. Today the homepage loads content with a separate client that ignores previews, so no unpublished content leaks. Wiring previews into that page later would make this route the way in, and it has no check.
- **Evidence:** The GET handler of the `/api/preview` route calls `draftMode().enable()` with no condition, then hands off to Prismic's `redirectToPreviewURL`. That helper copies the `token` query parameter into the preview cookie and redirects to a same-site path. The `/api/exit-preview` route turns draft mode off.

### Prismic access token stored under a browser-public variable name

- **What it is:** The site reads the Prismic API access token from `NEXT_PUBLIC_PRISMIC_API_KEY`. In Next.js, the `NEXT_PUBLIC_` prefix means "safe to put in the browser". The value gets inlined into any client-side code that references it. The token was also committed once in a `.env` file. A later commit deleted that file, but the token is still in the Git history.
- **Why it matters:** The token is already public. The GitHub repository is public, the token sits in its commit history, and it has never been rotated, so anyone on the internet can copy a working token today. It will stay usable until it is revoked in Prismic, because deleting the file or rewriting the history cannot recall copies that clones and forks already hold. The repository's API is public, so the site does not need a token to read published content. Whatever the token can reach beyond that, such as unpublished releases or drafts, is open to anyone who holds it. In the current code, only a naming convention keeps it out of the browser bundle as well.
- **Evidence:** The `createClient` factory in the shared Prismic module passes `process.env.NEXT_PUBLIC_PRISMIC_API_KEY` as `accessToken`. The middleware and the `/api/preview` route use that factory. The commit history shows a `.env` that held this variable being added and then removed. Before that, the code used a server-only name, `PRISMIC_API_KEY`.

### Third-party Font Awesome script loaded on every page

- **What it is:** The root layout loads a JavaScript "kit" from Font Awesome's servers on every page. Nothing pins or checks it, and the site does not appear to use any Font Awesome icon.
- **Why it matters:** That script runs with full access to every page. Whoever controls the kit, or anyone who compromises Font Awesome's delivery network or the kit's account, can change what the script does at any time. It could inject content, redirect visitors, or track them. Kit scripts change on the provider's side, so the usual integrity hash cannot be used. Code that loads but is never used is risk with no benefit.
- **Evidence:** The `RootLayout` component renders a `next/script` tag pointing at a `kit.fontawesome.com` kit with `afterInteractive` strategy. No component uses `fa-` icon classes. Icons come from `react-icons` and local SVGs.

### Framework version banner in responses

- **What it is:** The Next.js config is empty, so the framework keeps its default `X-Powered-By: Next.js` response header.
- **Why it matters:** The header tells anyone which framework runs the site, so an attacker can go straight to known Next.js weaknesses instead of probing. The severity is low on its own. The site is on an older 14.2.x release (see Not determined), which makes the hint more useful to an attacker.
- **Evidence:** The Next.js config exports an empty object, so `poweredByHeader` is not turned off and no custom headers are set.

## Applied specializations

- regex: the required checker scanned the whole project and found no unsafe patterns. No finding.
- secrets: the working-tree scan and the history scan found nothing. Reading the code and the history by hand surfaced "Prismic access token stored under a browser-public variable name".
- dependency: the checker found no lockfile or source risks. A known-vulnerability audit could not run (see Not determined).
- network: checked the preview redirect, which redirects to a same-site path, so it is not an open redirect. It also checked the revalidation route, which behaves like an inbound webhook. Contributed to "Unauthenticated cache revalidation endpoint" and "Preview mode can be switched on by any visitor".
- access-control: forced browsing of privileged functions. Surfaced "Unauthenticated cache revalidation endpoint" and "Preview mode can be switched on by any visitor".
- http-request: the state-changing POST takes no proof of where it came from. The CORS checker found no bypassable allowlist. Surfaced "Unauthenticated cache revalidation endpoint" and "Framework version banner in responses".
- interpreter: the checker found no dynamic-execution sinks. Code loaded from an origin nobody verifies surfaced "Third-party Font Awesome script loaded on every page".

## Not determined

- Revoke the Prismic content API access token that was committed in `.env` (commit 092247d, removed in acfe50a) in Prismic's settings. The user confirmed it has not been rotated, the GitHub repository is public, and the repository's API is public, so the token only adds exposure. Revoke it, and give the site a new token only if some feature turns out to need one.
- Known vulnerabilities in npm dependencies were not checked. The project uses Yarn 1, whose audit endpoint the npm registry has retired, so no audit could run. `next` resolves to 14.2.13, which is older than several later 14.2.x security releases. Check them against the current advisories.
