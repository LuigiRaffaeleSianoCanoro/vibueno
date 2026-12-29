const ACTION_LABELS = {
  aprobar: 'aprobó',
  rechazar: 'rechazó',
  editar: 'editó el copy',
  'pedir cambios': 'pidió cambios',
  restaurar: 'restauró el original',
  'restaurar original': 'restauró el original',
  'aprobación invalidada: el copy cambió': 'La aprobación se anuló porque cambió el copy',
  'generó el post': 'generó el post',
  'lo mandó a Approval': 'lo envió a revisión',
  'lo envió a revisión': 'lo envió a revisión',
};

/**
 * @param {string} action
 */
export function actionLabel(action) {
  return ACTION_LABELS[action] || String(action || '');
}

/**
 * @param {{ versions?: Array<{ fingerprint?: string }> } | null | undefined} post
 * @param {Array<{ postId?: string, fingerprint?: string }>} log
 * @param {string} postId
 */
export function versionIndexForPost(post, log, postId) {
  const order = [];
  const seen = new Set();
  for (const version of post?.versions || []) {
    const fingerprint = version?.fingerprint;
    if (!fingerprint || seen.has(fingerprint)) continue;
    seen.add(fingerprint);
    order.push(fingerprint);
  }
  for (const entry of log || []) {
    if (entry.postId !== postId) continue;
    const fingerprint = entry.fingerprint;
    if (!fingerprint || seen.has(fingerprint)) continue;
    seen.add(fingerprint);
    order.push(fingerprint);
  }
  return Object.fromEntries(order.map((fingerprint, index) => [fingerprint, index + 1]));
}

/**
 * @param {Record<string, number>} index
 * @param {string} fingerprint
 */
export function versionLabel(index, fingerprint) {
  const n = index?.[fingerprint];
  return n ? `Versión ${n}` : '';
}
