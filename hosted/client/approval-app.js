import '@ui-sdk/web/dialog';
import '@ui-sdk/web/popover';
import '@ui-sdk/web/menu';
import '@ui-sdk/web/field';
import '@ui-sdk/web/textarea';

import { countXCharacters, X_CHAR_LIMIT } from '../approval/fingerprint.mjs';
import {
  AGENCY_ACTOR,
  BRANDS,
  STORAGE_KEY,
  createSampleState,
} from '../approval/sample-data.mjs';
import {
  approvePost,
  decidedForBrand,
  queueForBrand,
  rejectPost,
  requestChanges,
  restoreOriginal,
  restoreVersion,
  saveAndApprove,
  saveCopy,
} from '../approval/state.mjs';
import { REVIEW_TOKENS, reviewPayloadForToken } from '../approval/review.mjs';
import { actionLabel, versionIndexForPost, versionLabel } from '../approval/log-copy.mjs';

const NETWORK_LABEL = { instagram: 'Instagram', x: 'X', linkedin: 'LinkedIn' };

const root = document.querySelector('[data-view]');
const view = root?.getAttribute('data-view') || 'agency';
const isClient = view === 'client';

let state = loadState();
let brandId = 'costa-blu';
let selectedId = null;
let editing = false;
let showVersions = false;
let mobilePane = 'canvas';
let lastDecisionAt = 0;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* ignore broken storage */
  }
  return createSampleState();
}

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function nowIso() {
  return new Date().toISOString();
}

function brandById(id) {
  return (state.brands || BRANDS).find((brand) => brand.id === id);
}

function actor() {
  if (!isClient) return AGENCY_ACTOR;
  const brand = brandById(brandId);
  return { name: brand?.clientName || 'Cliente', role: 'Cliente' };
}

function reviewTokenFromPath() {
  const parts = location.pathname.split('/').filter(Boolean);
  return parts[0] === 'review' ? parts[1] || '' : '';
}

function visiblePosts() {
  if (!isClient) return state.posts.filter((post) => post.brandId === brandId);
  const payload = reviewPayloadForToken(state, reviewTokenFromPath());
  return payload.ok ? payload.posts : [];
}

function queuePosts() {
  return queueForBrand({ posts: visiblePosts() }, brandId);
}

function decidedPosts() {
  return decidedForBrand({ posts: visiblePosts() }, brandId);
}

function currentPost() {
  const posts = visiblePosts();
  return posts.find((post) => post.id === selectedId) || queuePosts()[0] || decidedPosts()[0] || null;
}

function formatWhen(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const tz = 'America/Argentina/Buenos_Aires';
  const day = date.toLocaleString('es-AR', { day: 'numeric', month: 'short', timeZone: tz }).replace('.', '');
  const time = date.toLocaleString('es-AR', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: tz,
  });
  return `${day} ${time}`;
}

function initials(name) {
  return String(name || '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

function setText(node, value) {
  if (node) node.textContent = value;
}

function openDialog(id) {
  const dialog = document.getElementById(id);
  if (dialog?.api?.open) dialog.api.open();
  else if (dialog) dialog.open = true;
}

function closeDialog(id) {
  const dialog = document.getElementById(id);
  if (dialog?.api?.close) dialog.api.close();
  else if (dialog) dialog.open = false;
}

function renderBrandList() {
  const list = document.querySelector('[data-brand-list]');
  if (!list) return;
  list.replaceChildren();
  for (const brand of state.brands) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.brandId = brand.id;
    button.textContent = brand.name;
    button.addEventListener('click', () => {
      brandId = brand.id;
      selectedId = null;
      editing = false;
      const popover = document.querySelector('ui-popover');
      if (popover?.api?.close) popover.api.close();
      render();
    });
    list.append(button);
  }
}

function copyLead(copy) {
  const text = String(copy || '').replace(/\s+/g, ' ').trim();
  return text.length > 52 ? `${text.slice(0, 51)}…` : text;
}

function rowButton(post) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `queue-row${post.id === selectedId ? ' is-active' : ''}`;
  button.dataset.postId = post.id;
  button.dataset.testid = 'queue-row';
  const thumb = document.createElement('img');
  thumb.className = 'queue-thumb';
  thumb.src = post.media;
  thumb.alt = '';
  const meta = document.createElement('span');
  meta.className = 'queue-meta';
  const lead = document.createElement('strong');
  lead.textContent = copyLead(post.copy);
  const when = document.createElement('span');
  when.textContent = `${NETWORK_LABEL[post.network] || post.network} · ${formatWhen(post.scheduledAt)}`;
  meta.append(lead, when);
  const chevron = document.createElement('span');
  chevron.setAttribute('aria-hidden', 'true');
  chevron.textContent = '›';
  button.append(thumb, meta, chevron);
  button.addEventListener('click', () => {
    selectedId = post.id;
    editing = false;
    showVersions = false;
    mobilePane = 'canvas';
    render();
  });
  return button;
}

function renderQueue() {
  const queueEl = document.querySelector('[data-queue]');
  const decidedEl = document.querySelector('[data-decided]');
  const countEl = document.querySelector('[data-testid="queue-count"]');
  const queue = queuePosts();
  setText(countEl, String(queue.length));
  if (queueEl) {
    queueEl.replaceChildren();
    if (!queue.length) {
      const empty = document.createElement('p');
      empty.className = 'empty';
      empty.dataset.testid = 'empty-queue';
      empty.textContent = 'Nada para revisar';
      queueEl.append(empty);
    } else {
      for (const post of queue) queueEl.append(rowButton(post));
    }
  }
  if (decidedEl) {
    decidedEl.replaceChildren();
    for (const post of decidedPosts()) decidedEl.append(rowButton(post));
  }
}

function mediaImg(post) {
  const img = document.createElement('img');
  img.src = post.media;
  img.alt = '';
  return img;
}

function renderPhone(post, _brand) {
  const phone = document.createElement('div');
  phone.className = 'phone';
  phone.dataset.testid = 'phone-preview';
  const screen = document.createElement('div');
  screen.className = 'phone-screen';
  const top = document.createElement('div');
  top.className = 'phone-top';
  top.textContent = post.format || NETWORK_LABEL[post.network];
  const copy = document.createElement('div');
  copy.className = 'phone-copy';
  copy.dataset.testid = 'post-copy';
  copy.textContent = post.copy;
  if (!isClient) {
    copy.style.cursor = 'pointer';
    copy.addEventListener('click', (event) => {
      event.stopPropagation();
      editing = true;
      render();
    });
  }
  screen.append(top, mediaImg(post), copy);
  phone.append(screen);
  bindSwipe(phone);
  const wrap = document.createElement('div');
  wrap.append(phone, metaRow(post));
  wrap.append(canvasTools());
  return wrap;
}

function viewPostsButton() {
  const back = document.createElement('button');
  back.type = 'button';
  back.className = 'btn mobile-only';
  back.dataset.testid = 'back-to-queue';
  back.textContent = `Ver posts (${queuePosts().length})`;
  back.addEventListener('click', () => {
    mobilePane = 'queue';
    editing = false;
    render();
  });
  return back;
}

function metaRow(post) {
  const row = document.createElement('div');
  row.className = 'canvas-meta';
  const caption = document.createElement('p');
  caption.className = 'queue-meta';
  caption.textContent = `${NETWORK_LABEL[post.network] || post.network} · ${formatWhen(post.scheduledAt)}`;
  row.append(caption, viewPostsButton());
  return row;
}

function canvasTools() {
  const tools = document.createElement('div');
  tools.className = 'canvas-tools';
  if (!isClient) {
    const edit = document.createElement('button');
    edit.type = 'button';
    edit.className = 'btn';
    edit.dataset.testid = 'edit-copy';
    edit.textContent = 'Editar copy';
    edit.addEventListener('click', () => {
      editing = true;
      render();
    });
    tools.append(edit);
  }
  if (!tools.childElementCount) tools.hidden = true;
  return tools;
}

function renderCard(post, brand) {
  const card = document.createElement('article');
  card.className = 'post-card';
  const head = document.createElement('div');
  head.className = 'card-head';
  const avatar = document.createElement('span');
  avatar.className = 'avatar';
  avatar.textContent = initials(brand?.name);
  const meta = document.createElement('div');
  const name = document.createElement('p');
  name.textContent = brand?.name || '';
  const handle = document.createElement('p');
  handle.className = 'queue-meta';
  handle.textContent = `${NETWORK_LABEL[post.network]} · ${formatWhen(post.scheduledAt)}`;
  meta.append(name, handle);
  head.append(avatar, meta, viewPostsButton());
  const copy = document.createElement('p');
  copy.className = 'card-copy';
  copy.dataset.testid = 'post-copy';
  copy.textContent = post.copy;
  if (!isClient) {
    copy.style.cursor = 'pointer';
    copy.addEventListener('click', () => {
      editing = true;
      render();
    });
  }
  const media = document.createElement('div');
  media.className = 'card-media';
  media.append(mediaImg(post));
  card.append(head, copy, media, canvasTools());
  return card;
}

function renderEditor(post, brand) {
  const card = document.createElement('article');
  card.className = 'editor-card';
  card.dataset.testid = 'copy-editor';
  const head = document.createElement('div');
  head.className = 'editor-head';
  const avatar = document.createElement('span');
  avatar.className = 'avatar';
  avatar.textContent = initials(brand?.name);
  const meta = document.createElement('div');
  const name = document.createElement('p');
  name.textContent = brand?.name || '';
  const handle = document.createElement('p');
  handle.className = 'queue-meta';
  handle.textContent = `${NETWORK_LABEL[post.network] || post.network} · ${formatWhen(post.scheduledAt)}`;
  meta.append(name, handle);
  head.append(avatar, meta, viewPostsButton());

  const area = document.createElement('textarea');
  area.rows = 5;
  area.dataset.testid = 'copy-input';
  area.value = post.copy;

  const media = document.createElement('div');
  media.className = 'card-media';
  media.append(mediaImg(post));

  const tools = document.createElement('div');
  tools.className = 'editor-tools';
  const counter = document.createElement('span');
  counter.dataset.testid = 'x-counter';
  const historyBtn = document.createElement('button');
  historyBtn.type = 'button';
  historyBtn.className = 'btn';
  historyBtn.textContent = 'Historial';
  historyBtn.addEventListener('click', () => {
    showVersions = !showVersions;
    render();
  });
  const restoreBtn = document.createElement('button');
  restoreBtn.type = 'button';
  restoreBtn.className = 'btn';
  restoreBtn.dataset.testid = 'restore-original';
  restoreBtn.textContent = 'Restaurar original';
  restoreBtn.addEventListener('click', () => {
    state = restoreOriginal(state, { postId: post.id, actor: actor(), at: nowIso() });
    persist();
    editing = true;
    render();
  });
  tools.append(counter, historyBtn, restoreBtn);

  const actions = document.createElement('div');
  actions.className = 'edit-actions';
  actions.style.padding = '0 0.95rem 0.95rem';
  const saveBtn = document.createElement('button');
  saveBtn.type = 'button';
  saveBtn.className = 'btn';
  saveBtn.dataset.testid = 'save-copy';
  saveBtn.textContent = 'Guardar';
  const saveApproveBtn = document.createElement('button');
  saveApproveBtn.type = 'button';
  saveApproveBtn.className = 'btn btn-approve';
  saveApproveBtn.dataset.testid = 'save-and-approve';
  saveApproveBtn.textContent = 'Guardar y aprobar';

  function syncLimit() {
    if (post.network !== 'x') {
      counter.textContent = '';
      saveBtn.disabled = false;
      saveApproveBtn.disabled = false;
      return;
    }
    const count = countXCharacters(area.value);
    counter.textContent = `${count} / ${X_CHAR_LIMIT}`;
    const over = count > X_CHAR_LIMIT;
    counter.classList.toggle('over', over);
    saveBtn.disabled = over;
    saveApproveBtn.disabled = over;
  }

  area.addEventListener('input', syncLimit);
  saveBtn.addEventListener('click', () => {
    state = saveCopy(state, { postId: post.id, copy: area.value, actor: actor(), at: nowIso() });
    persist();
    editing = false;
    selectedId = post.id;
    render();
  });
  saveApproveBtn.addEventListener('click', () => {
    state = saveAndApprove(state, { postId: post.id, copy: area.value, actor: actor(), at: nowIso() });
    persist();
    editing = false;
    selectedId = post.id;
    render();
  });

  actions.append(saveBtn, saveApproveBtn);
  card.append(head, area, media, tools, actions);

  if (showVersions) {
    const list = document.createElement('ul');
    list.className = 'versions';
    list.dataset.testid = 'copy-history';
    for (const version of post.versions || []) {
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = version.copy;
      button.addEventListener('click', () => {
        state = restoreVersion(state, {
          postId: post.id,
          copy: version.copy,
          actor: actor(),
          at: nowIso(),
        });
        persist();
        render();
      });
      item.append(button);
      list.append(item);
    }
    card.append(list);
  }

  syncLimit();
  return card;
}

function renderCanvas() {
  const canvas = document.querySelector('[data-canvas]');
  const banner = document.querySelector('[data-invalidated]');
  const actions = document.querySelector('[data-actions]');
  const post = currentPost();
  if (!canvas) return;
  canvas.replaceChildren();
  if (!post) {
    const empty = document.createElement('p');
    empty.className = 'empty';
    empty.textContent = 'Nada para revisar';
    canvas.append(empty);
    if (actions) actions.hidden = true;
    if (banner) banner.hidden = true;
    return;
  }
  selectedId = post.id;
  if (actions) actions.hidden = post.status === 'rechazado' || editing;
  if (banner) banner.hidden = !post.invalidated;
  const brand = brandById(post.brandId);
  if (editing && !isClient) canvas.append(renderEditor(post, brand));
  else if (post.network === 'instagram') canvas.append(renderPhone(post, brand));
  else canvas.append(renderCard(post, brand));

  const noteCount = document.querySelector('[data-note-count]');
  if (noteCount) noteCount.hidden = !(post.internalNotes || post.alert);
}

function renderHistory() {
  const list = document.querySelector('[data-history]');
  const identity = document.querySelector('[data-history-post]');
  if (!list) return;
  list.replaceChildren();
  const post = currentPost();
  if (identity) {
    identity.replaceChildren();
    if (post) {
      identity.hidden = false;
      const thumb = document.createElement('img');
      thumb.src = post.media;
      thumb.alt = '';
      const meta = document.createElement('div');
      const title = document.createElement('strong');
      title.textContent = copyLead(post.copy);
      const when = document.createElement('p');
      when.className = 'queue-meta';
      when.textContent = `${NETWORK_LABEL[post.network] || post.network} · ${formatWhen(post.scheduledAt)}`;
      meta.append(title, when);
      identity.append(thumb, meta);
    } else {
      identity.hidden = true;
    }
  }
  const sourcePost = post ? state.posts.find((item) => item.id === post.id) || post : null;
  const versions = versionIndexForPost(sourcePost, state.log, post?.id || '');
  const entries = state.log
    .filter((entry) => (post ? entry.postId === post.id : visiblePosts().some((item) => item.id === entry.postId)))
    .slice()
    .reverse();
  for (const entry of entries) {
    const item = document.createElement('li');
    const time = document.createElement('time');
    time.textContent = formatWhen(entry.at);
    const title = document.createElement('strong');
    title.textContent = `${entry.author} · ${entry.role}`;
    const action = document.createElement('div');
    const label = actionLabel(entry.action);
    action.textContent = entry.comment ? `${label}: ${entry.comment}` : label;
    item.append(time, title, action);
    const version = !isClient && entry.fingerprint ? versionLabel(versions, entry.fingerprint) : '';
    if (version) {
      const fingerprint = document.createElement('div');
      fingerprint.className = 'queue-meta';
      fingerprint.dataset.testid = 'log-fingerprint';
      fingerprint.textContent = version;
      item.append(fingerprint);
    }
    list.append(item);
  }
}

function renderNotes() {
  const body = document.querySelector('[data-notes-body]');
  const post = currentPost();
  if (!body || !post) return;
  body.replaceChildren();
  const source = isClient
    ? post
    : state.posts.find((item) => item.id === post.id) || post;
  const blocks = [
    ['Alerta', source.alert || 'Sin alerta'],
    ['Detalles', source.details || ''],
    ['Copy', source.copy || ''],
  ];
  if (!isClient) {
    blocks.push(['Prompt', source.prompt ? source.prompt : 'Sin prompt guardado']);
    blocks.push(['Notas internas · no se publica', source.internalNotes || 'Sin notas internas']);
  }
  for (const [label, value] of blocks) {
    const section = document.createElement('section');
    const heading = document.createElement('h3');
    heading.textContent = label;
    const text = document.createElement('p');
    text.textContent = value;
    section.append(heading, text);
    body.append(section);
  }
}

function renderChrome() {
  const brand = brandById(brandId);
  setText(document.querySelector('[data-brand-name]'), brand?.name || '');
  if (isClient) {
    const payload = reviewPayloadForToken(state, reviewTokenFromPath());
    const invalid = document.querySelector('[data-invalid]');
    const main = document.querySelector('[data-review-main]');
    const tabs = document.querySelector('[data-mobile-tabs]');
    if (!payload.ok) {
      if (invalid) invalid.hidden = false;
      if (main) main.hidden = true;
      if (tabs) tabs.hidden = true;
      setText(document.querySelector('[data-agency-name]'), 'Vibueno');
      setText(document.querySelector('[data-brand-name]'), '');
      return false;
    }
    brandId = payload.brand.id;
    if (invalid) invalid.hidden = true;
    if (main) main.hidden = false;
    setText(document.querySelector('[data-agency-name]'), payload.agency.name);
    setText(document.querySelector('[data-brand-name]'), payload.brand.name);
    document.documentElement.style.setProperty('--vb-sage', payload.agency.color || '#1F5C4A');
  }
  root?.setAttribute('data-mobile-pane', mobilePane);
  document.querySelectorAll('[data-mobile-tab]').forEach((tab) => {
    tab.classList.toggle('is-active', tab.getAttribute('data-mobile-tab') === mobilePane || (mobilePane === 'canvas' && tab.getAttribute('data-mobile-tab') === 'queue'));
  });
  return true;
}

function render() {
  if (!renderChrome()) {
    if (root) root.hidden = false;
    return;
  }
  const post = currentPost();
  selectedId = post?.id || null;
  renderBrandList();
  renderQueue();
  renderCanvas();
  renderHistory();
  if (root) root.hidden = false;
}

function isRepeatDecision() {
  const now = Date.now();
  if (now - lastDecisionAt < 700) return true;
  lastDecisionAt = now;
  return false;
}

function applyApprove() {
  const post = currentPost();
  if (!post) return;
  if (isRepeatDecision()) return;
  state = approvePost(state, { postId: post.id, actor: actor(), at: nowIso() });
  persist();
  selectedId = queuePosts()[0]?.id || post.id;
  editing = false;
  render();
}

function bindSwipe(node) {
  let startX = 0;
  let dx = 0;
  node.addEventListener('pointerdown', (event) => {
    startX = event.clientX;
    dx = 0;
    node.setPointerCapture(event.pointerId);
  });
  node.addEventListener('pointermove', (event) => {
    if (!startX) return;
    dx = event.clientX - startX;
    node.style.transform = `translateX(${dx}px)`;
  });
  node.addEventListener('pointerup', () => {
    node.style.transform = '';
    if (dx > 80) applyApprove();
    else if (dx < -80) openReject();
    startX = 0;
    dx = 0;
  });
}

function openReject() {
  const field = document.querySelector('[data-testid="reject-comment"]');
  const confirm = document.querySelector('[data-confirm-reject]');
  if (field) field.value = '';
  if (confirm) confirm.disabled = true;
  openDialog('reject-dialog');
}

function bindUi() {
  document.querySelector('[data-action="approve"]')?.addEventListener('click', applyApprove);
  document.querySelector('[data-action="reject"]')?.addEventListener('click', openReject);
  document.querySelector('[data-action="notes"]')?.addEventListener('click', () => {
    renderNotes();
    const comment = document.querySelector('[data-testid="notes-comment"]');
    if (comment) comment.value = '';
    openDialog('notes-dialog');
  });

  const rejectField = document.querySelector('[data-testid="reject-comment"]');
  const confirm = document.querySelector('[data-confirm-reject]');
  rejectField?.addEventListener('input', () => {
    if (confirm) confirm.disabled = !rejectField.value.trim();
  });
  confirm?.addEventListener('click', () => {
    const post = currentPost();
    if (!post || !rejectField?.value.trim()) return;
    if (isRepeatDecision()) return;
    state = rejectPost(state, {
      postId: post.id,
      comment: rejectField.value,
      actor: actor(),
      at: nowIso(),
    });
    persist();
    closeDialog('reject-dialog');
    selectedId = queuePosts()[0]?.id || null;
    render();
  });

  document.querySelector('[data-request-changes]')?.addEventListener('click', () => {
    const post = currentPost();
    const comment = document.querySelector('[data-testid="notes-comment"]');
    if (!post || !comment?.value.trim()) return;
    state = requestChanges(state, {
      postId: post.id,
      comment: comment.value,
      actor: actor(),
      at: nowIso(),
    });
    persist();
    closeDialog('notes-dialog');
    selectedId = post.id;
    render();
  });

  document.querySelectorAll('[data-mobile-tab]').forEach((tab) => {
    tab.addEventListener('click', () => {
      mobilePane = tab.getAttribute('data-mobile-tab') === 'history' ? 'history' : 'queue';
      render();
    });
  });

  document.querySelector('ui-menu')?.addEventListener('action', async (event) => {
    const value = event.detail?.value;
    if (value === 'reset') {
      localStorage.removeItem(STORAGE_KEY);
      state = createSampleState();
      persist();
      selectedId = null;
      editing = false;
      brandId = 'costa-blu';
      render();
    }
    if (value === 'copy-link') {
      const token = Object.entries(REVIEW_TOKENS).find(([, id]) => id === brandId)?.[0];
      if (!token) return;
      const url = `${location.origin}/review/${token}`;
      try {
        await navigator.clipboard.writeText(url);
      } catch {
        window.prompt('Link de revisión', url);
      }
    }
  });
}

if (isClient) {
  const payload = reviewPayloadForToken(state, reviewTokenFromPath());
  if (payload.ok) brandId = payload.brand.id;
}

bindUi();
render();
