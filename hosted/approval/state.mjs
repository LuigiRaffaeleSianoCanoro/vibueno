import { countXCharacters, fingerprintPost, X_CHAR_LIMIT } from './fingerprint.mjs';

const QUEUE_STATUSES = new Set(['pendiente', 'cambios_pedidos']);

/**
 * @param {object} state
 */
function cloneState(state) {
  return structuredClone(state);
}

/**
 * @param {object} state
 * @param {string} postId
 */
function findPost(state, postId) {
  const post = state.posts.find((item) => item.id === postId);
  if (!post) throw new Error('Post no encontrado');
  return post;
}

/**
 * @param {object} post
 */
function refreshFingerprint(post) {
  post.fingerprint = fingerprintPost(post);
  return post.fingerprint;
}

/**
 * @param {object} state
 * @param {object} entry
 */
function appendLog(state, entry) {
  state.log.push({
    id: `log-${state.log.length + 1}-${entry.postId}-${entry.action}`,
    comment: '',
    ...entry,
  });
}

/**
 * @param {string} comment
 */
function requireComment(comment) {
  const text = String(comment ?? '').trim();
  if (!text) throw new Error('El comentario es obligatorio');
  return text;
}

/**
 * @param {object} post
 * @param {string} copy
 */
function assertCopyAllowed(post, copy) {
  if (post.network === 'x' && countXCharacters(copy) > X_CHAR_LIMIT) {
    throw new Error('El copy supera el límite de 280 caracteres');
  }
}

/**
 * @param {object} state
 * @param {string} brandId
 */
export function queueForBrand(state, brandId) {
  return state.posts.filter((post) => post.brandId === brandId && QUEUE_STATUSES.has(post.status));
}

/**
 * @param {object} state
 * @param {string} brandId
 */
export function decidedForBrand(state, brandId) {
  return state.posts.filter((post) => post.brandId === brandId && !QUEUE_STATUSES.has(post.status));
}

/**
 * @param {object} post
 */
export function clientVisiblePost(post) {
  const visible = { ...post };
  delete visible.internalNotes;
  delete visible.prompt;
  return visible;
}

/**
 * @param {object} state
 * @param {{ postId: string, actor: { name: string, role: string }, at: string }} input
 */
export function approvePost(state, input) {
  const next = cloneState(state);
  const post = findPost(next, input.postId);
  refreshFingerprint(post);
  if (post.status === 'aprobado' && post.approvedFingerprint === post.fingerprint) {
    return next;
  }
  post.status = 'aprobado';
  post.approvedFingerprint = post.fingerprint;
  post.invalidated = false;
  appendLog(next, {
    postId: post.id,
    action: 'aprobar',
    author: input.actor.name,
    role: input.actor.role,
    at: input.at,
    fingerprint: post.fingerprint,
  });
  return next;
}

/**
 * @param {object} state
 * @param {{ postId: string, comment: string, actor: { name: string, role: string }, at: string }} input
 */
export function rejectPost(state, input) {
  const comment = requireComment(input.comment);
  const next = cloneState(state);
  const post = findPost(next, input.postId);
  refreshFingerprint(post);
  if (post.status === 'rechazado') {
    const last = [...next.log].reverse().find((entry) => entry.postId === post.id && entry.action === 'rechazar');
    if (last && last.fingerprint === post.fingerprint && last.comment === comment) {
      return next;
    }
  }
  post.status = 'rechazado';
  post.approvedFingerprint = null;
  post.invalidated = false;
  appendLog(next, {
    postId: post.id,
    action: 'rechazar',
    author: input.actor.name,
    role: input.actor.role,
    at: input.at,
    fingerprint: post.fingerprint,
    comment,
  });
  return next;
}

/**
 * @param {object} state
 * @param {{ postId: string, comment: string, actor: { name: string, role: string }, at: string }} input
 */
export function requestChanges(state, input) {
  const comment = requireComment(input.comment);
  const next = cloneState(state);
  const post = findPost(next, input.postId);
  refreshFingerprint(post);
  if (post.status === 'cambios_pedidos') {
    const last = [...next.log].reverse().find((entry) => entry.postId === post.id && entry.action === 'pedir cambios');
    if (last && last.fingerprint === post.fingerprint && last.comment === comment) {
      return next;
    }
  }
  post.status = 'cambios_pedidos';
  post.approvedFingerprint = null;
  appendLog(next, {
    postId: post.id,
    action: 'pedir cambios',
    author: input.actor.name,
    role: input.actor.role,
    at: input.at,
    fingerprint: post.fingerprint,
    comment,
  });
  return next;
}

/**
 * @param {object} post
 * @param {string} copy
 * @param {string} at
 */
function applyCopy(post, copy, at) {
  const nextCopy = String(copy ?? '');
  if (nextCopy === post.copy) return false;
  assertCopyAllowed(post, nextCopy);
  post.copy = nextCopy;
  refreshFingerprint(post);
  post.versions = [...(post.versions || []), { copy: nextCopy, fingerprint: post.fingerprint, at }];
  return true;
}

/**
 * @param {object} state
 * @param {object} post
 * @param {{ name: string, role: string }} actor
 * @param {string} at
 * @param {boolean} copyChanged
 */
function invalidateIfNeeded(state, post, actor, at, copyChanged) {
  if (!copyChanged) return;
  if (post.status !== 'aprobado') return;
  post.status = 'pendiente';
  post.invalidated = true;
  post.approvedFingerprint = null;
  appendLog(state, {
    postId: post.id,
    action: 'aprobación invalidada: el copy cambió',
    author: actor.name,
    role: actor.role,
    at,
    fingerprint: post.fingerprint,
  });
}

/**
 * @param {object} state
 * @param {{ postId: string, copy: string, actor: { name: string, role: string }, at: string }} input
 */
export function saveCopy(state, input) {
  const next = cloneState(state);
  const post = findPost(next, input.postId);
  const wasApproved = post.status === 'aprobado';
  assertCopyAllowed(post, input.copy);
  const changed = applyCopy(post, input.copy, input.at);
  if (!changed) return next;
  appendLog(next, {
    postId: post.id,
    action: 'editar',
    author: input.actor.name,
    role: input.actor.role,
    at: input.at,
    fingerprint: post.fingerprint,
  });
  if (wasApproved) {
    post.status = 'aprobado';
    invalidateIfNeeded(next, post, input.actor, input.at, true);
  }
  return next;
}

/**
 * @param {object} state
 * @param {{ postId: string, copy: string, actor: { name: string, role: string }, at: string }} input
 */
export function saveAndApprove(state, input) {
  const saved = saveCopy(state, input);
  return approvePost(saved, input);
}

/**
 * @param {object} state
 * @param {{ postId: string, copy?: string, actor: { name: string, role: string }, at: string }} input
 */
export function restoreVersion(state, input) {
  const next = cloneState(state);
  const post = findPost(next, input.postId);
  const target = input.copy ?? post.originalCopy;
  const wasApproved = post.status === 'aprobado';
  const changed = applyCopy(post, target, input.at);
  if (!changed) return next;
  appendLog(next, {
    postId: post.id,
    action: 'restaurar',
    author: input.actor.name,
    role: input.actor.role,
    at: input.at,
    fingerprint: post.fingerprint,
  });
  if (wasApproved) {
    post.status = 'aprobado';
    invalidateIfNeeded(next, post, input.actor, input.at, true);
  }
  return next;
}

/**
 * @param {object} state
 * @param {{ postId: string, actor: { name: string, role: string }, at: string }} input
 */
export function restoreOriginal(state, input) {
  return restoreVersion(state, input);
}
