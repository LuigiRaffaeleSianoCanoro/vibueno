import { fingerprintPost } from './fingerprint.mjs';

export const STORAGE_KEY = 'vibueno.approval.demo.v1';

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

/** @type {SamplePost[]} */
export const POSTS = [
  {
    id: 'cb-ig-terraza',
    brandId: 'costa-blu',
    network: 'instagram',
    format: 'Reel',
    scheduledAt: '2026-11-21T19:00:00-03:00',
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
    scheduledAt: '2026-11-21T21:00:00-03:00',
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
    scheduledAt: '2026-11-22T10:00:00-03:00',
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
    scheduledAt: '2026-11-22T12:00:00-03:00',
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
    scheduledAt: '2026-11-20T20:30:00-03:00',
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
    scheduledAt: '2026-11-19T18:00:00-03:00',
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
    scheduledAt: '2026-11-23T11:00:00-03:00',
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
    scheduledAt: '2026-11-23T09:00:00-03:00',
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
    scheduledAt: '2026-11-18T16:00:00-03:00',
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
    scheduledAt: '2026-11-17T18:00:00-03:00',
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
    scheduledAt: '2026-11-16T10:00:00-03:00',
    status: 'rechazado',
    copy: 'Abrimos agenda 2027 para estudios de marca.',
    media: '/media/luma-estudio.svg',
    alert: '',
    details: 'Pieza rechazada: la agenda 2027 todavía no está cerrada.',
    prompt: '',
    internalNotes: 'Esperar confirmación de Nora.',
  },
];

function seedLog() {
  const generated = POSTS.filter((post) => post.id !== 'cb-ig-cena').map((post, index) => ({
    id: `log-${post.id}-gen`,
    postId: post.id,
    action: 'generó el post',
    author: 'Marcos Vidal',
    role: 'Community',
    at: `2026-11-15T${String(10 + (index % 8)).padStart(2, '0')}:1${index % 6}:00-03:00`,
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
      at: '2026-11-15T17:48:00-03:00',
      fingerprint: '',
      comment: '',
    },
    {
      id: 'log-cb-cena-2',
      postId: 'cb-ig-cena',
      action: 'lo mandó a Approval',
      author: 'Marcos Vidal',
      role: 'Community',
      at: '2026-11-15T18:02:00-03:00',
      fingerprint: '',
      comment: '',
    },
    {
      id: 'log-cb-cena-3',
      postId: 'cb-ig-cena',
      action: 'aprobar',
      author: 'Ana López',
      role: 'Aprobadora',
      at: '2026-11-16T10:14:00-03:00',
      fingerprint: '',
      comment: '',
    },
    {
      id: 'log-cb-brunch-1',
      postId: 'cb-ig-brunch',
      action: 'pedir cambios',
      author: 'Ana López',
      role: 'Aprobadora',
      at: '2026-11-16T11:20:00-03:00',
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

export function createSampleState() {
  const posts = POSTS.map(hydratePost);
  const byId = Object.fromEntries(posts.map((post) => [post.id, post]));
  const log = seedLog().map((entry) => ({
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
