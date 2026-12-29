import { fingerprintPost } from './fingerprint.mjs';

export const STORAGE_KEY = 'vibueno.approval.demo.v2';

export const AGENCY = {
  id: 'agencia-norte',
  name: 'Agencia Norte',
  color: '#1F5C4A',
};

export const BRANDS = [
  {
    id: 'costa-blu',
    name: 'Costa Blu',
    handle: '@costablu',
    clientName: 'Lucía Ferrer',
  },
  {
    id: 'hotel-arena',
    name: 'Hotel Arena',
    handle: '@hotelarena',
    clientName: 'Diego Salvat',
  },
  {
    id: 'estudio-luma',
    name: 'Estudio Luma',
    handle: '@estudioluma',
    clientName: 'Nora Vidal',
  },
];

export const AGENCY_ACTOR = { name: 'Ana López', role: 'Aprobadora' };

/**
 * @typedef {{
 *   id: string,
 *   brandId: string,
 *   network: string,
 *   format: string,
 *   scheduledAt: string,
 *   status: string,
 *   copy: string,
 *   media: string,
 *   alert: string,
 *   details: string,
 *   prompt: string,
 *   internalNotes: string,
 * }} SamplePost
 */

/**
 * @param {Date} now
 * @param {number} days
 * @param {number} hour
 * @param {number} minute
 */
function shiftIso(now, days, hour, minute) {
  return new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + days, hour + 3, minute, 0, 0),
  ).toISOString();
}

/**
 * @param {Date} [now]
 * @returns {SamplePost[]}
 */
export function samplePosts(now = new Date()) {
  return [
    {
      id: 'cb-ig-terraza',
      brandId: 'costa-blu',
      network: 'instagram',
      format: 'Reel',
      scheduledAt: shiftIso(now, 1, 19, 0),
      status: 'pendiente',
      copy: 'Este viernes abrimos la terraza. Reservá tu mesa.',
      media: '/media/costa-terraza.svg',
      alert: 'La terraza se muestra de noche; confirmá que el montaje ya esté listo.',
      details: 'Reel 9:16 para Instagram. Llamado a reserva de mesa.',
      prompt: 'Reel de terraza al atardecer, tono cálido, sin precios.',
      internalNotes: 'No mencionar la obra del piso inferior.',
    },
    {
      id: 'cb-x-terraza',
      brandId: 'costa-blu',
      network: 'x',
      format: 'Post',
      scheduledAt: shiftIso(now, 1, 21, 0),
      status: 'pendiente',
      copy: 'Este viernes abrimos la terraza al atardecer. Reservá tu mesa. https://costablu.example/reservas',
      media: '/media/costa-atardecer.svg',
      alert: '',
      details: 'Post de X con enlace de reservas. El enlace cuenta 23 caracteres.',
      prompt: '',
      internalNotes: 'El community pidió no usar emojis.',
    },
    {
      id: 'cb-in-carta',
      brandId: 'costa-blu',
      network: 'linkedin',
      format: 'Post',
      scheduledAt: shiftIso(now, 2, 10, 0),
      status: 'pendiente',
      copy: 'Nueva carta de temporada: producto de estación y mesa larga frente al mar.',
      media: '/media/costa-carta.svg',
      alert: '',
      details: 'Pieza LinkedIn para audiencia corporativa y eventos.',
      prompt: 'Post LinkedIn sobrio sobre la carta de temporada.',
      internalNotes: '',
    },
    {
      id: 'cb-ig-brunch',
      brandId: 'costa-blu',
      network: 'instagram',
      format: 'Post',
      scheduledAt: shiftIso(now, 2, 12, 0),
      status: 'cambios_pedidos',
      copy: 'Brunch de domingo con vista al agua. Mesas desde las 11.',
      media: '/media/costa-brunch.svg',
      alert: 'El horario publicado no coincide con la cocina.',
      details: 'Feed 4:5. Pedido de cambio: corregir el horario.',
      prompt: 'Foto de brunch, luz de mañana.',
      internalNotes: 'Cocina confirmó apertura 11:30, no 11:00.',
    },
    {
      id: 'cb-ig-cena',
      brandId: 'costa-blu',
      network: 'instagram',
      format: 'Reel',
      scheduledAt: shiftIso(now, 3, 20, 30),
      status: 'aprobado',
      copy: 'Cena frente al mar. Quedan pocas mesas para el sábado.',
      media: '/media/costa-cena.svg',
      alert: '',
      details: 'Reel ya aprobado. Si cambia el copy, vuelve a revisión.',
      prompt: 'Reel nocturno de cena en terraza.',
      internalNotes: 'Sala confirmó el menú del sábado.',
    },
    {
      id: 'cb-x-cierre',
      brandId: 'costa-blu',
      network: 'x',
      format: 'Post',
      scheduledAt: shiftIso(now, 3, 18, 0),
      status: 'rechazado',
      copy: 'Cerramos por lluvia este jueves.',
      media: '/media/costa-lluvia.svg',
      alert: '',
      details: 'Aviso de cierre rechazado: el pronóstico cambió.',
      prompt: '',
      internalNotes: 'No reabrir salvo pedido de sala.',
    },
    {
      id: 'ha-ig-pileta',
      brandId: 'hotel-arena',
      network: 'instagram',
      format: 'Reel',
      scheduledAt: shiftIso(now, 4, 11, 0),
      status: 'pendiente',
      copy: 'La pileta climatizada abre todo el día. Toallas en recepción.',
      media: '/media/hotel-pileta.svg',
      alert: '',
      details: 'Reel de pileta para Instagram.',
      prompt: 'Reel de pileta al mediodía, agua quieta.',
      internalNotes: 'No mostrar habitaciones en obra.',
    },
    {
      id: 'ha-in-evento',
      brandId: 'hotel-arena',
      network: 'linkedin',
      format: 'Post',
      scheduledAt: shiftIso(now, 4, 9, 0),
      status: 'pendiente',
      copy: 'Salón Arena disponible para encuentros de equipo frente a la costa.',
      media: '/media/hotel-salon.svg',
      alert: '',
      details: 'Pieza LinkedIn para eventos corporativos.',
      prompt: '',
      internalNotes: '',
    },
    {
      id: 'ha-x-checkin',
      brandId: 'hotel-arena',
      network: 'x',
      format: 'Post',
      scheduledAt: shiftIso(now, 5, 16, 0),
      status: 'aprobado',
      copy: 'Check-in desde las 15. Late check-out sujeto a disponibilidad.',
      media: '/media/hotel-lobby.svg',
      alert: '',
      details: 'Post de X ya aprobado.',
      prompt: 'Aviso breve de horarios.',
      internalNotes: 'Recepción pidió no prometer late check-out.',
    },
    {
      id: 'el-ig-taller',
      brandId: 'estudio-luma',
      network: 'instagram',
      format: 'Post',
      scheduledAt: shiftIso(now, 5, 18, 0),
      status: 'aprobado',
      copy: 'Taller de cerámica el sábado. Quedan dos lugares.',
      media: '/media/luma-taller.svg',
      alert: '',
      details: 'Feed de Estudio Luma, ya aprobado.',
      prompt: 'Mesa de taller con piezas húmedas.',
      internalNotes: 'Cupo real: dos lugares.',
    },
    {
      id: 'el-in-estudio',
      brandId: 'estudio-luma',
      network: 'linkedin',
      format: 'Post',
      scheduledAt: shiftIso(now, 6, 10, 0),
      status: 'rechazado',
      copy: 'Abrimos agenda 2027 para estudios de marca.',
      media: '/media/luma-estudio.svg',
      alert: '',
      details: 'Pieza rechazada: la agenda 2027 todavía no está cerrada.',
      prompt: '',
      internalNotes: 'Esperar confirmación de Nora.',
    },
  ];
}

/** @type {SamplePost[]} */
export const POSTS = samplePosts();

/**
 * @param {Date} now
 */
function seedLog(now) {
  const posts = samplePosts(now);
  const generated = posts
    .filter((post) => post.id !== 'cb-ig-cena')
    .map((post, index) => ({
      id: `log-${post.id}-gen`,
      postId: post.id,
      action: 'generó el post',
      author: 'Marcos Vidal',
      role: 'Community',
      at: shiftIso(now, -3, 10 + (index % 8), 10 + (index % 6)),
      fingerprint: '',
      comment: '',
    }));
  return [
    ...generated,
    {
      id: 'log-cb-cena-1',
      postId: 'cb-ig-cena',
      action: 'generó el post',
      author: 'Marcos Vidal',
      role: 'Community',
      at: shiftIso(now, -3, 17, 48),
      fingerprint: '',
      comment: '',
    },
    {
      id: 'log-cb-cena-2',
      postId: 'cb-ig-cena',
      action: 'lo mandó a Approval',
      author: 'Marcos Vidal',
      role: 'Community',
      at: shiftIso(now, -3, 18, 2),
      fingerprint: '',
      comment: '',
    },
    {
      id: 'log-cb-cena-3',
      postId: 'cb-ig-cena',
      action: 'aprobar',
      author: 'Ana López',
      role: 'Aprobadora',
      at: shiftIso(now, -2, 10, 14),
      fingerprint: '',
      comment: '',
    },
    {
      id: 'log-cb-brunch-1',
      postId: 'cb-ig-brunch',
      action: 'pedir cambios',
      author: 'Ana López',
      role: 'Aprobadora',
      at: shiftIso(now, -2, 11, 20),
      fingerprint: '',
      comment: 'Corregí el horario de apertura.',
    },
  ];
}

/** @param {SamplePost} post */
function hydratePost(post) {
  const originalCopy = String(post.copy);
  const fingerprint = fingerprintPost(post);
  return {
    ...post,
    originalCopy,
    fingerprint,
    approvedFingerprint: post.status === 'aprobado' ? fingerprint : null,
    invalidated: false,
    versions: [{ copy: originalCopy, fingerprint, at: post.scheduledAt }],
  };
}

/**
 * @param {Date} [now]
 */
export function createSampleState(now = new Date()) {
  const posts = samplePosts(now).map(hydratePost);
  const byId = Object.fromEntries(posts.map((post) => [post.id, post]));
  const log = seedLog(now).map((entry) => ({
    ...entry,
    fingerprint: entry.fingerprint || byId[entry.postId]?.fingerprint || '',
  }));
  return {
    agency: { ...AGENCY },
    brands: BRANDS.map((brand) => ({ ...brand })),
    posts,
    log,
  };
}
