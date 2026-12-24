---
name: verify-vibueno
description: Verify Vibueno (Cloudflare Pages): shell, /api/version, smoke markers. Use before claiming "listo".
---

# verify-vibueno

## Feature map (FAB-190 baseline)

| Feature | Route / API | Marker | Status |
|---------|-------------|--------|--------|
| Shell | `/` | `vibueno-shell` | **Yes** |
| Login | `/login` | `vibueno-login` | No |
| Approval | `/approval` | `vibueno-approval` | No |
| Planning | `/planning` | `vibueno-planning` | No |
| Buffer wizard | `/settings/buffer` | `vibueno-buffer-wizard` | No |
| Credits (Rebill sandbox) | `/settings/credits` | `vibueno-credits` | No |
| Version API | `/api/version` | (JSON `sha`) | **Yes** |

Canonical list: `vibueno-feature-map.yaml`.

## Launch (local)

```bash
npm ci && npm ci --prefix hosted
npm run build
cd hosted && npx wrangler pages dev public --port 8788
```

Ready when log shows `Ready on http://localhost:8788`.

No auth in foundation PR — smoke is read-only.

## Doctor (read-only smoke)

```bash
node scripts/smoke-vibueno.mjs \
  --base http://127.0.0.1:8788 \
  --sha "$(git rev-parse HEAD)"
```

Production/preview (after deploy exists):

```bash
node scripts/smoke-vibueno.mjs --base https://<pages-host> --sha "<merge-sha>"
```

## UI Unslop QA gate (10 rules)

Mandatory for every UI change (baseline: **ui-unslop-rules**). Confirm each rule against the changed screens before claiming "listo".

| # | Rule | Shell (current) |
|---|------|-----------------|
| 1 | No colored left borders on cards or list rows | N/A |
| 2 | Delete extra explanatory text under titles/fields | Pass |
| 3 | Never nest modals (one modal layer max) | N/A |
| 4 | Write plain, direct functional copy (no internal IDs, dev jargon, or poetic filler) | Pass — enforced by `tests/shell_unslop.test.mjs` |
| 5 | Critique it, then delete decorative clutter/noise | Pass |
| 6 | Badges are for exceptions only | Pass (decorative `.pill` removed) |
| 7 | No layout shift (pickers/popovers float over content) | N/A |
| 8 | Make the full row clickable (hover + quiet chevron instead of View buttons) | N/A |
| 9 | Study real apps (follow established spatial conventions) | N/A |
| 10 | Use one skeleton faithful to the real layout | N/A |

When a rule applies to new UI, it must pass review; add or extend tests when a violation can regress automatically.

## Drive (manual / Playwright)

1. Open `/` — expect `data-testid="vibueno-shell"` and title **Vibueno**.
2. `curl -sS "$BASE/api/version" | jq` — `ok: true`, `sha` matches merge (or CI `GITHUB_SHA` on preview).

Do **not** exercise login, approval, Buffer, or credits until those features exist.

## Evidence

Store under `evidence/verify-vibueno/` (gitignored): desktop + mobile screenshot, `smoke.log`.

## Cleanup

Stop `wrangler pages dev`; keep evidence unless instructed.