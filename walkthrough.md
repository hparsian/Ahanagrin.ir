# Security Summary

**Reviewed Files**: 26
**Issues Resolved**: 8

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Production In-Memory DB Fallback | `src/lib/db.ts`, `src/lib/mock-prisma.ts` | 10-89 | Database connection errors or missing `DATABASE_URL` could silently fall back to an in-memory mock dataset outside dev mode, and `GET /api/health` exposed `dbMode`. | High | Fixed | Restricted `isMockModeAllowed()` and `createMockPrisma()` strictly to non-production (`NODE_ENV !== "production"`), enforced real SQL ping in `pingDatabase()`, and updated `/api/health` (`src/app/api/health/route.ts`) to return HTTP `503` without `dbMode`. |
| Hardcoded Admin Seed Password | `prisma/seed.ts` | 19-30 | Admin seeding fell back to a default hardcoded password literal if `ADMIN_PASSWORD` was omitted. | Medium | Fixed | Removed static password fallback in production and required an explicit strong `ADMIN_PASSWORD` environment variable. |
| Fail-Open Rate Limiting | `src/lib/rate-limit.ts`, `src/app/api/errors/route.ts` | 14-60 | Rate limiter allowed requests through when Prisma queries threw database errors, letting attackers bypass brute-force and flood protections during DB degradation. | High | Fixed | Switched `consumeRateLimit` to fail closed by default (`allowed: false`, bounded `retryAfterSeconds`) and updated `/api/errors` to return HTTP `503` with `Retry-After`. |
| Client IP Header Spoofing | `src/lib/auth/session.ts` | 19-53 | `x-forwarded-for` parsing trusted leftmost client-supplied IP values, allowing rate-limit and audit IP spoofing. | High | Fixed | Added `resolveClientIpFromHeaders()` to prioritize Nginx `x-real-ip` (`$remote_addr`) and otherwise select the rightmost valid IP from `x-forwarded-for` after stripping port suffixes. |
| Same-Origin / CSRF Edge Case | `src/lib/security.ts` | 11-36 | Mutating requests omitting `Origin` with `sec-fetch-site: none` could bypass origin enforcement checks. | Medium | Fixed | Tightened `verifySameOriginHeaders()` so requests missing `Origin` are accepted only when `sec-fetch-site === "same-origin"`. |
| Path Traversal Hardening | `src/lib/security.ts`, `src/app/admin/(panel)/inquiries/[id]/attachment/route.ts`, `src/app/actions/admin.ts` | 49-63 | `resolvePathInsideRoot()` relied solely on `path.basename` without explicitly rejecting `..` segments or null bytes prior to resolution. | Medium | Fixed | Updated `resolvePathInsideRoot()` to reject empty inputs, `..`, and `\0` with `PATH_TRAVERSAL_BLOCKED` before verifying root prefix containment, and routed media/attachment paths through it. |
| Clickjacking Frame Policy | `next.config.ts` | 8-27 | Frame protection headers were disabled broadly to accommodate iframe previewing. | Medium | Fixed | Enabled `X-Frame-Options: SAMEORIGIN` and CSP `frame-ancestors 'self'` in production builds while preserving preview framing in non-production environments. |
| Cron Endpoint & Price Bot Controls | `src/app/api/cron/price-bot/route.ts`, `src/lib/price-bot.ts` | 19-66, 768-920 | Needed strict rejection of query-string tokens, GET requests, concurrent runs, SSRF/DNS rebinding vectors, and sub-consensus or destructive queue updates. | High | Fixed | Rejected `?token=` (`400`) and `GET` (`405`), enforced constant-time header auth (`safeCompare`), added DB run lock (`409`), hardened SSRF DNS+redirect validation, required 3 independent sources for auto-publish, and preserved prior `PENDING` quotes on upstream fetch errors. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Session Cookies & Tokens | `src/lib/auth/session.ts` | Generates 32-byte random tokens (`crypto.randomBytes`), stores only SHA-256 hashes in PostgreSQL, sets `httpOnly` and `sameSite=lax` (with `secure` in production/HTTPS), and prunes expired sessions. |
| Role-Based Authorization | `src/lib/permissions.ts`, `src/app/actions/admin.ts`, `src/app/actions/price-bot.ts` | Every admin page and mutating server action enforces permission checks (`guard(...)` / `can(role, permission)`) on the server before querying or mutating records. |
| File Upload Validation | `src/lib/security.ts`, `src/app/actions/inquiry.ts`, `src/app/actions/admin.ts` | Verifies real file magic bytes (`hasValidFileSignature`), enforces strict size/extension limits, and writes uploads under `UPLOAD_DIR` outside `public/`. |
| Outbound HTTP / SSRF | `src/lib/price-bot.ts` | Normalizes URLs to `http`/`https` ports `80`/`443`, blocks loopback/private/link-local/metadata IPs, resolves DNS via `assertSafePublicUrl` before fetching and across max 3 redirects, and caps responses at 5 MB / 15s. |
| Automated Verification | `src/lib/security-hardening.test.ts`, `src/lib/price-bot.test.ts`, `src/lib/price-consensus.test.ts` | Dedicated Vitest suite (172 tests across 15 files) verifies fail-closed DB & rate-limit behavior, header IP resolution, path confinement, origin checks, SSRF protections, Cron guards, and 3-source consensus rules. |

---

## PoC Verification

### 1. Production Mock-DB Fallback Prevention
#### Summary
| Field | Value |
|---|---|
| Issue Type | Production Mock Fallback & Health Information Disclosure |
| Impact | High |
| Affected File | `src/lib/db.ts:10-117`, `src/app/api/health/route.ts:5-34` |
| Test Scenario | Call `isMockModeAllowed()`, `createMockPrisma()`, `pingDatabase()`, and `GET /api/health` with `NODE_ENV=production` and unavailable `DATABASE_URL`. |

#### How It Was Fixed
`isMockModeAllowed()` and `createMockPrisma()` reject mock execution whenever `NODE_ENV === "production"`, `pingDatabase()` executes a direct `SELECT 1` query against PostgreSQL without fallback, and `GET /api/health` catches failures with HTTP `503` without `dbMode`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `NODE_ENV="production"` is active when `GET /api/health` invokes `pingDatabase()` (`src/app/api/health/route.ts:7`). | Enters strict production branch in `src/lib/db.ts:96`. |
| 2 | `pingDatabase()` checks `DATABASE_URL` and runs `client.$queryRaw\`SELECT 1\`` (`src/lib/db.ts:97-105`), throwing on missing URL or connection error instead of calling `getMockPrisma()`. | Error propagates out of `pingDatabase()`. |
| 3 | `requireDatabaseClient()` and `createMockPrisma()` both guard on `isMockModeAllowed()` (`src/lib/db.ts:15-16, 80-88`) and throw `MOCK_PRISMA_FORBIDDEN_IN_PRODUCTION` / `DATABASE_UNAVAILABLE_IN_PRODUCTION`. | Mock store is unreachable in production. |
| 4 | `GET /api/health` catches the error (`src/app/api/health/route.ts:20-33`). | Returns HTTP `503` with `{ ok: false, status: "unhealthy" }` and no `dbMode` field. |

#### Conclusion
**Fix Verified** - Verified by `src/lib/security-hardening.test.ts` (`Production database fail-closed guarantees`), ensuring production instances never serve or accept in-memory mock records when PostgreSQL is unavailable.

---

### 2. Fail-Closed Rate Limiting Under Database Degradation
#### Summary
| Field | Value |
|---|---|
| Issue Type | Rate Limit Bypass on Backend Error |
| Impact | High |
| Affected File | `src/lib/rate-limit.ts:14-60`, `src/app/api/errors/route.ts` |
| Test Scenario | Trigger `consumeRateLimit("login:test", 10, 60)` and `POST /api/errors` while `prisma.rateLimit.upsert` throws `DB_DOWN`. |

#### How It Was Fixed
`consumeRateLimit` catches backend errors and returns `{ allowed: false, remaining: 0, retryAfterSeconds, backendUnavailable: true }` by default, and callers reject blocked/unavailable requests cleanly.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Caller invokes `consumeRateLimit(key, limit, windowSeconds)` (`src/lib/rate-limit.ts:14`). | Computes fixed-window bucket key. |
| 2 | `prisma.rateLimit.upsert(...)` rejects with a database connectivity error (`src/lib/rate-limit.ts:30-35`). | Execution enters `catch (error)` at line 49. |
| 3 | Unless `options?.failClosed === false` is explicitly opted in, returns `{ allowed: false, remaining: 0, backendUnavailable: true }` (`src/lib/rate-limit.ts:54-59`). | Caller receives denial state. |
| 4 | `POST /api/errors` observes `!limit.allowed` and `limit.backendUnavailable`. | Responds with HTTP `503` and `Retry-After` header. |

#### Conclusion
**Fix Verified** - Verified by `src/lib/security-hardening.test.ts` (`Rate limiting fail-closed enforcement`), preventing brute-force or flood attacks during temporary database outages.

---

### 3. Client IP Resolution Against `X-Forwarded-For` Spoofing
#### Summary
| Field | Value |
|---|---|
| Issue Type | Rate-Limit & Audit IP Spoofing |
| Impact | High |
| Affected File | `src/lib/auth/session.ts:19-53` |
| Test Scenario | Incoming request carries `x-real-ip: 203.0.113.45` and spoofed `x-forwarded-for: 127.0.0.1, 10.0.0.1, 203.0.113.45`, or `x-forwarded-for: 1.1.1.1, not-an-ip, 198.51.100.22:8443` without `x-real-ip`. |

#### How It Was Fixed
`resolveClientIpFromHeaders()` trusts `x-real-ip` first (injected from `$remote_addr` by Nginx) and falls back to scanning `x-forwarded-for` from right to left for the last syntactically valid IP.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `getClientContext()` passes request headers to `resolveClientIpFromHeaders(h)` (`src/lib/auth/session.ts:40`). | Inspection begins. |
| 2 | `normalizeIpCandidate(h.get("x-real-ip"))` validates IPv4/IPv6 using `node:net` `isIP` (`src/lib/auth/session.ts:31, 41-42`). | Returns `203.0.113.45`, ignoring spoofed leftmost `127.0.0.1`. |
| 3 | When `x-real-ip` is absent, loop iterates `parts.length - 1` down to `0` (`src/lib/auth/session.ts:47-50`), stripping port suffix (`198.51.100.22:8443` → `198.51.100.22`). | Selects rightmost valid proxy-appended IP `198.51.100.22`. |

#### Conclusion
**Fix Verified** - Verified by `src/lib/security-hardening.test.ts` (`Client IP resolution against header spoofing`), ensuring attackers cannot rotate client-supplied headers to evade rate limits.

---

### 4. SSRF & DNS Rebinding Guard in Price Bot Fetcher
#### Summary
| Field | Value |
|---|---|
| Issue Type | Server-Side Request Forgery (SSRF) |
| Impact | High |
| Affected File | `src/lib/price-bot.ts:768-920` |
| Test Scenario | Attempt to fetch `http://127.0.0.1/prices`, `http://169.254.169.254/latest/meta-data/`, `http://internal.localhost/admin`, or a public domain resolving via DNS to `10.0.0.5` or redirecting to a private IP. |

#### How It Was Fixed
`normalizeSourceUrl`, `assertSafePublicUrl`, and `fetchSourceHtml` validate URL protocol/port/hostname, check resolved A/AAAA DNS records against private/reserved CIDR ranges before every request and redirect hop, and block non-public targets.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | URL enters `assertSafePublicUrl(url)` (`src/lib/price-bot.ts:838-862`). | Calls `normalizeSourceUrl(url)` (`src/lib/price-bot.ts:804-832`). |
| 2 | `http://127.0.0.1/prices` fails `isPrivateOrReservedIp("127.0.0.1")` (`src/lib/price-bot.ts:784, 818`) and throws `SSRF_BLOCKED_INVALID_URL`. | Request never leaves the process. |
| 3 | Hostnames resolving to `10.0.0.5` or `169.254.169.254` fail `isPrivateOrReservedIp(record.address)` inside `assertSafePublicUrl` (`src/lib/price-bot.ts:856-859`). | Throws `SSRF_BLOCKED_DNS_PRIVATE_IP`. |
| 4 | HTTP 3xx responses trigger `assertSafePublicUrl(nextUrl)` again for each hop up to `MAX_REDIRECTS` (3) (`src/lib/price-bot.ts:871-905`). | Open redirects into internal networks are blocked. |

#### Conclusion
**Fix Verified** - Verified by `src/lib/price-bot.test.ts` and `src/lib/security-hardening.test.ts`, keeping outbound bot fetches confined to validated public steel market endpoints.

---

### 5. Cron Endpoint Authentication, Method Enforcement & Lock Handling
#### Summary
| Field | Value |
|---|---|
| Issue Type | Cron Secret Exposure & Concurrent Execution |
| Impact | High |
| Affected File | `src/app/api/cron/price-bot/route.ts:19-66` |
| Test Scenario | Send `GET /api/cron/price-bot`, `POST /api/cron/price-bot?token=...`, `POST` with invalid header secret, and concurrent `POST` during an active run. |

#### How It Was Fixed
Restricted the route to `POST`, explicitly rejected `?token=` query parameters (`400`), validated secrets from `x-price-bot-secret` or `Authorization: Bearer` using `safeCompare`, added `Cache-Control: no-store`, and mapped lock contention to `409`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `GET` arrives at `GET()` handler (`src/app/api/cron/price-bot/route.ts:61-66`). | Returns HTTP `405` with `Allow: POST`. |
| 2 | `POST ...?token=secret` hits `url.searchParams.has("token")` check (`src/app/api/cron/price-bot/route.ts:21-26`). | Returns HTTP `400` (`query_token_forbidden`) before secret comparison. |
| 3 | Wrong secret hits `safeCompare(supplied, secret)` (`src/app/api/cron/price-bot/route.ts:39-41`). | Constant-time rejection with HTTP `401`. |
| 4 | Valid concurrent `POST` hits active execution lock throwing `PRICE_BOT_ALREADY_RUNNING` (`src/app/api/cron/price-bot/route.ts:47-51`). | Returns HTTP `409` cleanly without corrupting state. |

#### Conclusion
**Fix Verified** - Verified by `src/lib/security-hardening.test.ts` (`Cron endpoint security & lock handling`), eliminating query-string secret logging and overlapping cron runs.

---

### 6. Path Traversal Confinement in Attachment Download & Media Deletion
#### Summary
| Field | Value |
|---|---|
| Issue Type | Path Traversal on File Read/Delete |
| Impact | Medium |
| Affected File | `src/lib/security.ts:49-63`, `src/app/admin/(panel)/inquiries/[id]/attachment/route.ts:21-25`, `src/app/actions/admin.ts:1366` |
| Test Scenario | Pass `../../etc/passwd`, `../.env`, or `file\0.pdf` to `resolvePathInsideRoot("/var/lib/ahanagrin/uploads", input)`. |

#### How It Was Fixed
`resolvePathInsideRoot()` explicitly rejects empty strings, `..`, and null bytes (`\0`) before resolving the file basename strictly inside the canonical root directory prefix.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Attachment route or `deleteMediaAction` calls `resolvePathInsideRoot(root, untrustedPath)` (`src/lib/security.ts:49`). | Enters traversal pre-check. |
| 2 | `untrustedPath.includes("..") || untrustedPath.includes("\0")` matches `../../etc/passwd` and `file\0.pdf` (`src/lib/security.ts:50-52`). | Throws `PATH_TRAVERSAL_BLOCKED`. |
| 3 | Valid path `/media/sample-123.jpg` strips directory via `path.basename` and checks `target.startsWith(base + path.sep)` (`src/lib/security.ts:54-62`). | Returns `/var/lib/ahanagrin/uploads/sample-123.jpg`. |

#### Conclusion
**Fix Verified** - Verified by `src/lib/security-hardening.test.ts` (`blocks traversal paths and confines legitimate names inside root`), preventing unauthorized reads or deletions outside upload directories.

---

### 7. Strict Same-Origin Check Blocking `sec-fetch-site: none` Without `Origin`
#### Summary
| Field | Value |
|---|---|
| Issue Type | Cross-Origin / Same-Origin Guard Edge Case |
| Impact | Medium |
| Affected File | `src/lib/security.ts:11-36` |
| Test Scenario | Call `verifySameOriginHeaders` with `host: ahanagrin.ir`, no `origin`, and `sec-fetch-site: none`, vs `origin: https://evil.example`. |

#### How It Was Fixed
When `Origin` is omitted, `verifySameOriginHeaders` only permits `sec-fetch-site: same-origin` and throws `ORIGIN_MISMATCH` for `none`, `cross-site`, or missing headers.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Server action calls `assertSameOrigin()` -> `verifySameOriginHeaders(h)` (`src/lib/security.ts:11, 41-44`). | Inspects `origin` and `sec-fetch-site`. |
| 2 | `origin: https://evil.example` mismatches `host: ahanagrin.ir` (`src/lib/security.ts:23-26`). | Throws `ORIGIN_MISMATCH`. |
| 3 | Absent `origin` with `sec-fetch-site: none` fails `if (site === "same-origin") return;` (`src/lib/security.ts:33-35`). | Throws `ORIGIN_MISMATCH`. |

#### Conclusion
**Fix Verified** - Verified by `src/lib/security-hardening.test.ts` (`blocks mismatched Origin and missing Origin with sec-fetch-site: none`), closing edge-case same-origin bypasses on mutating actions.
