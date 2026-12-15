# Product integration API

## Purpose

This is a narrow server-to-server intake endpoint for creating **new draft products**:
`POST /api/integrations/products`.

It is not a general database API. It does not expose SQL, arbitrary Prisma models, product reads, updates, deletes, price changes, or product activation.

## Required server secret

Set `PRODUCTS_INTEGRATION_SECRET` in the production runtime environment. Use a randomly generated value with at least 32 characters (for example, 48 random bytes encoded as base64url). Keep it in the server secret store or the protected production environment file; never commit it, put it in a URL, or send it in chat.

The endpoint accepts only `Authorization: Bearer <secret>`. Missing/short configuration fails closed with 503. Credentials in query parameters are explicitly rejected. Comparison uses the existing constant-time `safeCompare` helper.

## Request

- Method: POST
- Content-Type: application/json
- Body limit: 32 KB
- Authentication-attempt limit: 30 attempts per IP per 60 seconds, applied before token validation to limit brute-force attempts.
- Authenticated intake limit: 10 requests per IP per 60 seconds, applied only after a valid bearer token; invalid credentials cannot consume this quota.
- Both limits fail closed when the database-backed limiter is unavailable.
- Category must already exist and be active.
- Product slug must be new; duplicates return 409 and are never overwritten.
- Variant SKUs must be unique.
- Image URLs are limited to same-site `/assets/` paths or HTTPS URLs on `ahanagrin.ir`.
- Unknown fields are rejected.

The request supports product description/specifications, up to 8 gallery images and up to 30 variants. It does not accept price or availability values.

## Safety defaults

Every created product is stored as inactive `DRAFT`, with `availability=UNKNOWN`, `priceMode=QUOTE`, no amount, and unpublished price. An administrator must review and activate it from the existing admin panel. Product creation and its nested images/variants are one Prisma nested write. A hashed-IP audit event is recorded.

## Example request

```http
POST /api/integrations/products
Authorization: Bearer <PRODUCTS_INTEGRATION_SECRET>
Content-Type: application/json
```

```json
{
  "name": "نمونه محصول",
  "slug": "sample-product",
  "categorySlug": "ورق-گالوانیزه",
  "description": "توضیحات کامل و فنی محصول که حداقل سی نویسه داشته باشد.",
  "images": [],
  "variants": []
}
```

## Rollout checklist

1. Review the branch and pass CI/typecheck/tests/build.
2. Merge only after explicit owner approval.
3. Add `PRODUCTS_INTEGRATION_SECRET` to the production secret store.
4. Deploy through the approved pipeline.
5. Verify unauthorized, malformed, duplicate, rate-limited and valid requests on staging first.
6. Only then consider a production request. This endpoint creates drafts only; activation remains a separate admin action.
