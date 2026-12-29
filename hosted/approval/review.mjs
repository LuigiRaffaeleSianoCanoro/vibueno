import { AGENCY, BRANDS } from './sample-data.mjs';
import { clientVisiblePost } from './state.mjs';

export const REVIEW_TOKENS = {
  'costa-blu-demo': 'costa-blu',
  'hotel-arena-demo': 'hotel-arena',
  'estudio-luma-demo': 'estudio-luma',
};

/**
 * @param {string} token
 * @returns {string | null}
 */
export function brandIdForReviewToken(token) {
  const key = String(token || '').trim();
  return REVIEW_TOKENS[key] ?? null;
}

/**
 * @param {ReturnType<import('./sample-data.mjs').createSampleState>} state
 * @param {string} token
 */
export function reviewPayloadForToken(state, token) {
  const brandId = brandIdForReviewToken(token);
  if (!brandId) {
    return { ok: false, error: 'invalid_token', posts: [], log: [], brand: null, agency: null };
  }
  const brand = (state.brands || BRANDS).find((item) => item.id === brandId) || null;
  const posts = state.posts.filter((post) => post.brandId === brandId).map(clientVisiblePost);
  const ids = new Set(posts.map((post) => post.id));
  const log = state.log
    .filter((entry) => ids.has(entry.postId))
    .map((entry) => {
      const visible = { ...entry };
      delete visible.fingerprint;
      return visible;
    });
  return {
    ok: true,
    agency: { ...(state.agency || AGENCY) },
    brand,
    posts,
    log,
  };
}
