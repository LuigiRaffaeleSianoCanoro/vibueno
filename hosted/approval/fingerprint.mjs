export const X_CHAR_LIMIT = 280;
export const X_URL_WEIGHT = 23;

const URL_RE = /https?:\/\/[^\s]+/gi;

/**
 * @param {string} text
 * @returns {number}
 */
function codePointLength(text) {
  return [...text].length;
}

/**
 * X counts every URL as 23 characters.
 * @param {string} text
 * @returns {number}
 */
export function countXCharacters(text) {
  const source = String(text ?? '');
  let count = 0;
  let lastIndex = 0;
  for (const match of source.matchAll(URL_RE)) {
    const index = match.index ?? 0;
    count += codePointLength(source.slice(lastIndex, index));
    count += X_URL_WEIGHT;
    lastIndex = index + match[0].length;
  }
  count += codePointLength(source.slice(lastIndex));
  return count;
}

/**
 * @param {string} input
 * @returns {string}
 */
function fnv1a64(input) {
  let hash = 0xcbf29ce484222325n;
  const prime = 0x100000001b3n;
  for (const char of input) {
    hash ^= BigInt(char.codePointAt(0) ?? 0);
    hash = (hash * prime) & 0xffffffffffffffffn;
  }
  return hash.toString(16).padStart(16, '0');
}

/**
 * Hash of copy, network and proposed date. A decision is valid only for this fingerprint.
 * @param {{ copy?: unknown, network?: unknown, scheduledAt?: unknown }} post
 * @returns {string}
 */
export function fingerprintPost(post) {
  const copy = String(post?.copy ?? '');
  const network = String(post?.network ?? '');
  const scheduledAt = String(post?.scheduledAt ?? '');
  return fnv1a64(`${network}\u0000${scheduledAt}\u0000${copy}`);
}
