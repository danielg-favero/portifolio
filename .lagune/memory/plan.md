# Portfolio Defense Plan

- **Scope:** All detect findings
- **Planned:** 2026-12-08

## Fixes

### Prismic access token stored under a browser-public variable name

- **Category:** Exposure of a hardcoded credential through source history (CWE-798, CWE-540)
- **CVSS:** CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:N/VI:N/VA:N/SC:L/SI:N/SA:N (6.9, Medium)
- **Priority:** Medium
- **Why this priority:** Anyone on the internet can take a working token from the public repository's history today, which is the most direct exposure in this plan. But the Prismic API is already public, so the token only adds access to whatever goes beyond published content, such as unpublished releases, in Prismic, a system next to the site. That access is limited, which keeps it at Medium. It goes first anyway, because it is the only finding where the harm is already done and still ongoing.
- **Upholds:** None directly
- **Fix:** Revoke the leaked token in the Prismic repository settings. Only revoking it closes the leak, because clones and forks already hold a copy, so rewriting or purging the history is not the fix.

  Remove the `accessToken` option from the shared Prismic client factory and stop reading `NEXT_PUBLIC_PRISMIC_API_KEY`, because the repository's API is public. Delete that variable from the hosting provider and from any local `.env.local`. If a feature later needs a token, give it a server-only name with no `NEXT_PUBLIC_` prefix, and read it only from server code.
- **References:** [CWE-798: Use of Hard-coded Credentials](https://cwe.mitre.org/data/definitions/798.html), [CWE-540: Inclusion of Sensitive Information in Source Code](https://cwe.mitre.org/data/definitions/540.html), [OWASP Secrets Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)

### Unauthenticated cache revalidation endpoint

- **Category:** Missing authentication for a critical function (CWE-306), leading to uncontrolled resource consumption (CWE-400)
- **CVSS:** CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:N/VI:N/VA:L/SC:N/SI:N/SA:L (6.9, Medium)
- **Priority:** Medium
- **Why this priority:** Anyone can call it over the internet with no account and no setup, but the damage is limited to a slower site and extra Prismic and hosting usage. No data is read or changed. With no charter, nothing adjusts for what is at stake, so this is the base rating.
- **Upholds:** None directly
- **Fix:** Require proof that the call came from Prismic. Configure a secret on the Prismic webhook and have the route read it from the request body. Compare it with a server-only environment variable using a constant-time comparison. If the secret is missing or wrong, reject the request with 401 before calling `revalidateTag`. Accept POST only.
- **References:** [CWE-306: Missing Authentication for Critical Function](https://cwe.mitre.org/data/definitions/306.html), [CWE-400: Uncontrolled Resource Consumption](https://cwe.mitre.org/data/definitions/400.html)

### Preview mode can be switched on by any visitor

- **Category:** Missing authorization before enabling a privileged mode (CWE-862)
- **CVSS:** CVSS:4.0/AV:N/AC:L/AT:P/PR:N/UI:N/VC:N/VI:N/VA:L/SC:N/SI:N/SA:L (6.3, Medium)
- **Priority:** Medium
- **Why this priority:** Anyone can open the route, but the cost-and-load impact only matters once enough requests run in draft mode. Today the homepage ignores previews, so no unpublished content is reachable. The rating covers the extra load, not data exposure.
- **Upholds:** None directly
- **Fix:** Enable draft mode only after the preview request is confirmed as a real Prismic preview. Require the `token` and `documentId` parameters, and resolve the preview URL through the Prismic client before calling `draftMode().enable()`. If they are missing or don't resolve, redirect to the homepage without setting draft mode or the preview cookie.

  If previews are not actually used on this site, remove the `/api/preview` and `/api/exit-preview` routes instead, which closes the finding completely.
- **References:** [CWE-862: Missing Authorization](https://cwe.mitre.org/data/definitions/862.html)

### Framework version banner in responses

- **Category:** Information exposure through a server banner (CWE-200)
- **CVSS:** CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:L/VI:N/VA:N/SC:N/SI:N/SA:N (6.9, Medium)
- **Priority:** Medium
- **Why this priority:** Every response sends the header to anyone, so it is easy to reach, which drives the base score. In practice it names only the framework, not its version, and the fix is a one-line config change. Do it alongside the other fixes rather than ahead of them.
- **Upholds:** None directly
- **Fix:** Set `poweredByHeader: false` in the Next.js config so responses no longer send `X-Powered-By`. Keep `next` patched regardless, because hiding the banner only delays a targeted attacker (see Open questions).
- **References:** [CWE-200: Exposure of Sensitive Information to an Unauthorized Actor](https://cwe.mitre.org/data/definitions/200.html), [OWASP Fingerprint Web Application Framework](https://owasp.org/www-project-web-security-testing-guide/latest/4-Web_Application_Security_Testing/01-Information_Gathering/08-Fingerprint_Web_Application_Framework)

### Third-party Font Awesome script loaded on every page

- **Category:** Inclusion of functionality from an untrusted control sphere (CWE-829)
- **CVSS:** CVSS:4.0/AV:N/AC:H/AT:P/PR:N/UI:P/VC:N/VI:H/VA:N/SC:L/SI:L/SA:N (6.0, Medium)
- **Priority:** Medium
- **Why this priority:** Exploiting it means compromising Font Awesome or the kit's account first, which is hard and outside the attacker's direct reach. But a successful attack controls every page and reaches every visitor's browser. The script appears unused, so removing it costs nothing.
- **Upholds:** None directly
- **Fix:** Remove the Font Awesome kit `Script` tag from the root layout, because no component uses Font Awesome icons. If icons are needed later, import them through `react-icons` or self-hosted SVGs bundled with the site, rather than a remotely loaded script.
- **References:** [CWE-829: Inclusion of Functionality from Untrusted Control Sphere](https://cwe.mitre.org/data/definitions/829.html), [OWASP Third Party JavaScript Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Third_Party_Javascript_Management_Cheat_Sheet.html)

## Open questions

- Known vulnerabilities in the npm dependencies are not covered by the detect map. No audit could run on Yarn 1, and `next` resolves to 14.2.13. Once an audit can run, for example by switching to npm or Yarn 4 for `npm audit` or `yarn npm audit`, rerun `/lagune-detect` so any advisory you can fix becomes a finding to plan.
