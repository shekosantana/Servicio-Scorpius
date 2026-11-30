/* =====================================================================
 * courses.js — Catálogo de cursos y ventana de detalle
 * ---------------------------------------------------------------------
 * Este archivo:
 *   1. Carga assets/data/courses.json
 *   2. Pinta cada curso como una tarjeta dentro del carrusel
 *   3. Cuando el visitante hace click en una tarjeta, abre una ventana
 *      emergente (modal) con el detalle completo
 *   4. El botón final "Inscribirme en Moodle" del modal lleva a la
 *      página específica del curso en cfphs.com
 *
 * ¿Quieres editar el contenido de los cursos? → assets/data/courses.json
 * ¿Quieres cambiar el diseño visual? → assets/css/styles.css
 *   (NO toques este archivo)
 * ===================================================================== */

import { el, clear, svg } from './dom.js?v=1';

const DATA_URL = 'assets/data/courses.json';
const DEFAULT_MOODLE_BASE = 'https://cfphs.com';

// Memoria de los cursos cargados, para no leer el JSON dos veces.
let coursesCache = [];

// URL base de Moodle. Se sobrescribe si courses.json trae moodleBaseUrl.
let moodleBaseUrl = DEFAULT_MOODLE_BASE;

// Da formato de moneda mexicana: 1200 → "$1,200"
const fmtMoney = (amount, currency = 'MXN') =>
  new Intl.NumberFormat('es-MX', {
    style: 'currency', currency, maximumFractionDigits: 0
  }).format(amount);

/* =====================================================================
 * MODELO DE PRECIO
 * Soporta dos esquemas en el JSON:
 *
 *   A) Pago en partes:
 *      "price": { "currency": "MXN", "enrollment": 299, "monthly": 499, "months": 4 }
 *
 *   B) Pago único (legado):
 *      "price": { "amount": 1200, "currency": "MXN" }
 *
 * Cualquier campo que falte simplemente NO se muestra. Si no hay nada,
 * la sección de precios desaparece tanto de la card como del modal.
 * ===================================================================== */

function isPositiveNumber(n) {
  return typeof n === 'number' && Number.isFinite(n) && n > 0;
}

/**
 * Devuelve un objeto normalizado con todos los datos derivados de
 * `price`, o null si no hay nada que mostrar.
 */
function buildPriceModel(price) {
  if (!price) return null;

  const currency = price.currency || 'MXN';
  const hasEnrollment   = isPositiveNumber(price.enrollment);
  const hasMonthlyAmt   = isPositiveNumber(price.monthly);
  const hasMonths       = isPositiveNumber(price.months);
  const hasInstallments = hasMonthlyAmt && hasMonths;
  const hasFlatAmount   = isPositiveNumber(price.amount);

  if (!hasEnrollment && !hasInstallments && !hasFlatAmount) return null;

  // Calcula el total solo cuando los datos lo permiten
  let total = null;
  if (hasInstallments && hasEnrollment) {
    total = price.enrollment + (price.monthly * price.months);
  } else if (hasInstallments) {
    total = price.monthly * price.months;
  } else if (hasFlatAmount && hasEnrollment) {
    total = price.amount + price.enrollment;
  } else if (hasFlatAmount) {
    total = price.amount;
  } else if (hasEnrollment) {
    total = price.enrollment;
  }

  return {
    currency,
    hasEnrollment, hasInstallments, hasFlatAmount,
    enrollment: hasEnrollment ? price.enrollment : null,
    monthly:    hasInstallments ? price.monthly  : null,
    months:     hasInstallments ? price.months   : null,
    flatAmount: hasFlatAmount ? price.amount     : null,
    installmentsTotal: hasInstallments ? price.monthly * price.months : null,
    total
  };
}

/**
 * Construye el bloque de precio para la CARD (espacio reducido):
 *
 *   [ línea principal grande ]
 *   [ línea pequeña con detalle ]
 *
 * Reglas:
 * - Si hay mensualidades:   "$499 / mes"     + "4 pagos [+ inscripción $299]"
 * - Si hay pago único:       "$1,200"         + "acceso completo"
 * - Si solo hay inscripción: "Inscripción $299"  (sin subtítulo)
 * - Si no hay nada:          retorna null (no se renderiza)
 */
function buildCardPrice(pm) {
  if (!pm) return null;

  const wrap = el('div', { class: 'course-card-price' });

  if (pm.hasInstallments) {
    wrap.appendChild(document.createTextNode(fmtMoney(pm.monthly, pm.currency)));
    wrap.appendChild(el('span', { class: 'period' }, [' / mes']));
    const subParts = [`${pm.months} pagos`];
    if (pm.hasEnrollment) {
      subParts.push(`+ inscripción ${fmtMoney(pm.enrollment, pm.currency)}`);
    }
    wrap.appendChild(el('small', {}, [subParts.join(' ')]));

if (pm.hasEnrollment) {
  wrap.appendChild(el('small', {
    style: 'display:block;color:#0f3d91;font-weight:700;margin-top:4px;'
  }, [
    `O pago único ${fmtMoney(pm.installmentsTotal, pm.currency)}`
  ]));

  wrap.appendChild(el('small', {
    style: 'display:block;color:#d97706;font-weight:700;'
  }, [
    `Ahorra ${fmtMoney(pm.enrollment, pm.currency)} 🎉`
  ]));
}
  } else if (pm.hasFlatAmount) {
    wrap.appendChild(document.createTextNode(fmtMoney(pm.flatAmount, pm.currency)));
    wrap.appendChild(el('small', {}, ['acceso completo']));
  } else if (pm.hasEnrollment) {
    wrap.appendChild(document.createTextNode(`Inscripción ${fmtMoney(pm.enrollment, pm.currency)}`));
  }

  return wrap;
}

/**
 * Decide a qué URL mandar al visitante cuando da click en
 * "Inscribirme en Moodle". Orden de prioridad:
 *
 *   1. course.moodleUrl       → si está, se usa tal cual.
 *   2. course.moodleCourseId  → arma <base>/course/view.php?id=<id>.
 *   3. <base>/index.php       → fallback al inicio de Moodle.
 *
 * Así, mientras los cursos no tengan ID en Moodle todavía, el sitio
 * sigue funcionando enviando al inicio de la plataforma.
 */
function resolveCourseUrl(course) {
  if (course.moodleUrl && typeof course.moodleUrl === 'string' && course.moodleUrl.length > 0) {
    return course.moodleUrl;
  }
  if (course.moodleCourseId !== null && course.moodleCourseId !== undefined && course.moodleCourseId !== '') {
    return `${moodleBaseUrl}/course/view.php?id=${encodeURIComponent(course.moodleCourseId)}`;
  }
  return `${moodleBaseUrl}/index.php`;
}

/* =====================================================================
 * TARJETA DE CURSO
 * Construye la tarjeta que aparece en el carrusel.
 * ===================================================================== */
function buildCard(course) {
  // Media block
  const media = el('div', { class: 'course-card-media' });
  if (course.image) {
    media.appendChild(el('img', {
      src: course.image,
      alt: course.title,
      loading: 'lazy'
    }));
  }
  media.appendChild(el('span', { class: 'course-card-cat' }, [course.category]));

  // Meta items
  const metaChildren = [
    el('span', { class: 'course-card-meta-item' }, ['⏱ ', el('strong', {}, [course.duration])]),
    el('span', { class: 'course-card-meta-item' }, ['💻 ', el('strong', {}, [course.modality])])
  ];
  if (course.certificate) {
    metaChildren.push(el('span', { class: 'course-card-meta-item' }, ['🎓 ', el('strong', {}, ['Cert.'])]));
  }
  const meta = el('div', { class: 'course-card-meta' }, metaChildren);

  // Footer: precio (si hay datos) + CTA
  const priceWrap = buildCardPrice(buildPriceModel(course.price));
  const ctaSpan = el('span', { class: 'btn-navy', 'aria-hidden': 'true' }, ['Ver detalle →']);
  // Si no hay precio configurado, el footer queda solo con el botón a la derecha.
  const footerChildren = priceWrap ? [priceWrap, ctaSpan] : [el('span'), ctaSpan];
  const footer = el('div', { class: 'course-card-footer' }, footerChildren);

  // Body
  const body = el('div', { class: 'course-card-body' }, [
    el('h3', { class: 'course-card-title' }, [course.title]),
    el('p', { class: 'course-card-desc' }, [course.shortDescription]),
    meta,
    footer
  ]);

  // Article
  return el('article', {
    class: 'course-card',
    dataset: { courseId: course.id },
    tabindex: '0',
    role: 'button',
    'aria-label': `${course.title} — ver detalle`
  }, [media, body]);
}

/* =====================================================================
 * CARRUSEL
 * Coloca todas las tarjetas en la pista horizontal y conecta las
 * flechas izquierda/derecha (visibles en escritorio).
 * ===================================================================== */

/** Pinta el carrusel desde cero con la lista de cursos. */
function renderCarousel(courses, trackEl) {
  clear(trackEl);
  for (const c of courses) trackEl.appendChild(buildCard(c));
}

/**
 * Conecta las flechas del carrusel para que muevan el scroll de una
 * tarjeta a la vez, y deshabilita las flechas cuando ya no hay más
 * por mover en esa dirección.
 */
function setupArrows(trackEl) {
  const prev = document.querySelector('.courses-arrow-prev');
  const next = document.querySelector('.courses-arrow-next');
  if (!prev || !next) return;

  // Mueve el scroll horizontal una tarjeta a la izquierda (-1) o derecha (+1).
  const scrollByCard = (dir) => {
    const card = trackEl.querySelector('.course-card');
    if (!card) return;
    const step = card.getBoundingClientRect().width + 20;
    trackEl.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  // Pinta las flechas como activas o deshabilitadas según el scroll.
  const update = () => {
    const maxScroll = trackEl.scrollWidth - trackEl.clientWidth - 4;
    prev.disabled = trackEl.scrollLeft <= 4;
    next.disabled = trackEl.scrollLeft >= maxScroll;
  };

  prev.addEventListener('click', () => scrollByCard(-1));
  next.addEventListener('click', () => scrollByCard(1));
  trackEl.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
}

/**
 * Actualiza el "4+ cursos activos" del hero con la cantidad real
 * de cursos del JSON.
 */
function updateTrustCount(courses) {
  const node = document.querySelector('[data-trust="course-count"]');
  if (node) node.textContent = `${courses.length}+`;
}

/* =====================================================================
 * VENTANA DE DETALLE (MODAL)
 * Se construye una sola vez y se reutiliza cada vez que el visitante
 * abre un curso. Es más eficiente que crear un modal por curso.
 * ===================================================================== */
function buildModal() {
  const heroImg = el('img', { class: 'cm-hero-img', alt: '' });
  const catSpan = el('span', { class: 'cm-cat tag-pill' });
  const titleH = el('h2', { class: 'cm-title', id: 'courseModalTitle' });

  const closeBtn = el('button', {
    type: 'button',
    class: 'cm-close',
    'data-bs-dismiss': 'modal',
    'aria-label': 'Cerrar'
  }, ['×']);

  const heroDiv = el('div', { class: 'cm-hero' }, [
    heroImg,
    el('div', { class: 'cm-hero-overlay' }, [catSpan, titleH]),
    closeBtn
  ]);

  const longP = el('p', { class: 'cm-long-desc' });

  const objBlockTitle = el('h3', { class: 'cm-block-title' }, ['¿Qué aprenderás?']);
  const objUl = el('ul', { class: 'cm-objectives' });
  const objBlock = el('section', { class: 'cm-block' }, [objBlockTitle, objUl]);

  const progBlockTitle = el('h3', { class: 'cm-block-title' }, ['Programa']);
  const progOl = el('ol', { class: 'cm-program' });
  const progBlock = el('section', { class: 'cm-block' }, [progBlockTitle, progOl]);

  const instructorPhoto = el('img', { class: 'cm-instructor-photo', alt: '' });
  const instructorName = el('p', { class: 'cm-instructor-name' });
  const instructorTitle = el('p', { class: 'cm-instructor-title' });
  const instructorBio = el('p', { class: 'cm-instructor-bio' });
  const instructorBlock = el('section', { class: 'cm-block cm-instructor' }, [
    el('h3', { class: 'cm-block-title' }, ['Instructor']),
    el('div', { class: 'cm-instructor-row' }, [
      instructorPhoto,
      el('div', {}, [instructorName, instructorTitle, instructorBio])
    ])
  ]);

  // Plan de pagos (se rellena dinámicamente; si no hay datos, queda oculto)
  const planRows = el('div', { class: 'cm-plan-rows' });
  const planTotalRow = el('div', { class: 'cm-plan-total' });
  const planBlock = el('section', { class: 'cm-block cm-plan' }, [
    el('h3', { class: 'cm-block-title' }, ['Plan de pagos']),
    planRows,
    planTotalRow
  ]);

  const body = el('div', { class: 'modal-body' }, [longP, objBlock, progBlock, instructorBlock, planBlock]);

  // Footer
  const durStrong = el('strong');
  const modStrong = el('strong');
  const metaCertSpan = el('span', {}, ['🎓 ', el('strong', {}, ['Certificación'])]);
  const metaDiv = el('div', { class: 'cm-meta' }, [
    el('span', {}, ['⏱ ', durStrong]),
    el('span', {}, ['💻 ', modStrong]),
    metaCertSpan
  ]);

  const priceDiv = el('div', { class: 'cm-price' });
  const ctaLink = el('a', {
    class: 'btn-primary-amber cm-cta',
    target: '_blank',
    rel: 'noopener'
  }, ['Inscribirme en Moodle →']);

  const paymentLink = el('a', {
  class: 'btn-primary-amber cm-cta',
  target: '_blank',
  rel: 'noopener'
}, ['💳 Pagar con Mercado Pago →']);

  const ctaRow = el('div', { class: 'cm-cta-row' }, [priceDiv, ctaLink, paymentLink]);
  const footer = el('div', { class: 'modal-footer cm-footer' }, [metaDiv, ctaRow]);

  const content = el('div', { class: 'modal-content' }, [heroDiv, body, footer]);
  const dialog = el('div', { class: 'modal-dialog modal-dialog-centered modal-dialog-scrollable modal-lg' }, [content]);
  const modal = el('div', {
    class: 'modal fade course-modal',
    id: 'courseModal',
    tabindex: '-1',
    'aria-labelledby': 'courseModalTitle',
    'aria-hidden': 'true'
  }, [dialog]);

  // Guardamos los nodos en el propio modal. Así al abrirlo solo
  // hay que cambiar textos y src, no reconstruir el DOM cada vez.
  modal._refs = {
    heroImg, catSpan, titleH, longP,
    objUl, progOl,
    instructorBlock, instructorPhoto, instructorName, instructorTitle, instructorBio,
    planBlock, planRows, planTotalRow,
    durStrong, modStrong, metaCertSpan,
    priceDiv, ctaLink, paymentLink
};
  return modal;
}

/**
 * Pinta el bloque "Plan de pagos" del modal a partir del modelo de precio.
 * Si no hay datos suficientes, oculta el bloque entero.
 *
 * Cada renglón se agrega solo si el dato correspondiente existe.
 */
function populatePlanBlock(refs, pm) {
  // Sin datos → oculta la sección completa
  if (!pm) {
    refs.planBlock.style.display = 'none';
    return;
  }
  refs.planBlock.style.display = '';

  // Renglones individuales según lo que haya
  clear(refs.planRows);
  let rowCount = 0;

  if (pm.hasEnrollment) {
    refs.planRows.appendChild(el('div', { class: 'cm-plan-row' }, [
      el('span', {}, ['Inscripción inicial']),
      el('strong', {}, [fmtMoney(pm.enrollment, pm.currency)])
    ]));
    rowCount++;
  }

  if (pm.hasInstallments) {
    refs.planRows.appendChild(el('div', { class: 'cm-plan-row' }, [
      el('span', {}, [`${pm.months} mensualidades de ${fmtMoney(pm.monthly, pm.currency)}`]),
      el('strong', {}, [fmtMoney(pm.installmentsTotal, pm.currency)])
    ]));
    rowCount++;
  }

// Separador visual
if (pm.hasEnrollment && pm.hasInstallments) {

  refs.planRows.appendChild(el('hr'));

  refs.planRows.appendChild(el('div', {
    class: 'cm-plan-row'
  }, [
    el('strong', {}, ['OPCIÓN 2 · PAGO ÚNICO PROMOCIONAL']),
    el('span')
  ]));

  refs.planRows.appendChild(el('div', {
    class: 'cm-plan-row'
  }, [
    el('span', {}, [
      'Diplomado completo (sin inscripción)'
    ]),
    el('strong', {}, [
      fmtMoney(pm.installmentsTotal, pm.currency)
    ])
  ]));

  refs.planRows.appendChild(el('div', {
    class: 'cm-plan-row'
  }, [
    el('span', {}, [
      `Ahorra ${fmtMoney(pm.enrollment, pm.currency)}`
    ]),
    el('strong', {}, ['🎉'])
  ]));
}

  if (pm.hasFlatAmount && !pm.hasInstallments) {
    refs.planRows.appendChild(el('div', { class: 'cm-plan-row' }, [
      el('span', {}, ['Pago único']),
      el('strong', {}, [fmtMoney(pm.flatAmount, pm.currency)])
    ]));
    rowCount++;
  }

  // El renglón "Total del programa" se omite por decisión de diseño:
  // mostramos solo la inscripción y las mensualidades en el desglose.
  clear(refs.planTotalRow);
  refs.planTotalRow.style.display = 'none';
}

/**
 * Toma un curso del JSON y rellena cada parte visible del modal:
 * imagen, título, descripción larga, lista de objetivos, programa,
 * instructor, datos meta, precio y la URL final del botón "Inscribirme".
 */
function populateModal(modal, course) {
  const r = modal._refs;
  console.log("CURSO:", course);
  console.log("MERCADO PAGO:", course.mercadoPagoUrl);

  // Hero image
  if (course.image) {
    r.heroImg.src = course.image;
    r.heroImg.alt = course.title;
    r.heroImg.style.display = '';
  } else {
    r.heroImg.removeAttribute('src');
    r.heroImg.style.display = 'none';
  }

  r.catSpan.textContent = course.category;
  r.titleH.textContent = course.title;
  r.longP.textContent = course.longDescription || course.shortDescription;

  // Objectives
  clear(r.objUl);
  for (const o of (course.objectives || [])) {
    r.objUl.appendChild(el('li', {}, [o]));
  }

  // Program
  clear(r.progOl);
  for (const p of (course.program || [])) {
    r.progOl.appendChild(el('li', {}, [p.title]));
  }

  // Instructor
  const ins = course.instructor;
  if (ins && ins.name) {
    r.instructorBlock.style.display = '';
    r.instructorName.textContent = ins.name;
    r.instructorTitle.textContent = ins.title || '';
    r.instructorBio.textContent = ins.bio || '';
    if (ins.photo) {
      r.instructorPhoto.src = ins.photo;
      r.instructorPhoto.alt = ins.name;
      r.instructorPhoto.style.display = '';
    } else {
      r.instructorPhoto.removeAttribute('src');
      r.instructorPhoto.style.display = 'none';
    }
  } else {
    r.instructorBlock.style.display = 'none';
  }

  // Meta
  r.durStrong.textContent = course.duration;
  r.modStrong.textContent = course.modality;
  r.metaCertSpan.style.display = course.certificate ? '' : 'none';

  // Plan de pagos (cuerpo del modal).
  // El total no se muestra: el footer queda solo con el botón "Inscribirme".
  const pm = buildPriceModel(course.price);
  populatePlanBlock(r, pm);
  r.priceDiv.style.display = 'none';
  r.priceDiv.textContent = '';

  r.ctaLink.href = resolveCourseUrl(course);
  r.paymentLink.href = course.mercadoPagoUrl || '#';
  console.log("MERCADO PAGO:", course.mercadoPagoUrl);
  console.log("Link Mercado Pago:", r.paymentLink.href);
}

function ensureModal() {
  // Si el modal ya está en la página, reutilízalo.
  let modal = document.getElementById('courseModal');
  if (modal) return modal;
  // Si no, créalo una sola vez y mételo al placeholder del HTML.
  modal = buildModal();
  const slot = document.getElementById('course-modal-placeholder') || document.body;
  slot.appendChild(modal);
  return modal;
}

/**
 * Busca el curso por su id en el cache, rellena el modal y lo abre
 * usando la librería Bootstrap (que cuida foco, animación y backdrop).
 */
function openCourseModal(courseId) {
  const course = coursesCache.find(c => c.id === courseId);
  if (!course) return;
  const modal = ensureModal();
  populateModal(modal, course);
  const inst = window.bootstrap?.Modal.getOrCreateInstance(modal);
  inst?.show();
}

/**
 * Hace que cada tarjeta del carrusel responda tanto al click del mouse
 * como a Enter o Espacio del teclado (para accesibilidad).
 */
function wireCards(trackEl) {
  // Click del mouse o táctil.
  trackEl.addEventListener('click', (e) => {
    const card = e.target.closest('.course-card');
    if (!card) return;
    openCourseModal(card.dataset.courseId);
  });
  // Teclado: usuarios que navegan con Tab + Enter/Espacio.
  trackEl.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const card = e.target.closest('.course-card');
    if (!card) return;
    e.preventDefault();
    openCourseModal(card.dataset.courseId);
  });
}

/* =====================================================================
 * SEO — datos estructurados para buscadores (JSON-LD)
 * Inyecta un bloque oculto que ayuda a Google a entender que esta
 * página tiene una lista de cursos con precios y URLs.
 * ===================================================================== */
function injectCourseJsonLd(courses) {
  const items = courses.map((c, i) => {
    const pm = buildPriceModel(c.price);
    const item = {
      "@type": "Course",
      "name": c.title,
      "description": c.shortDescription,
      "provider": {
        "@type": "Organization",
        "name": "Centro de Formación Profesional y Humana Scorpius"
      }
    };
    // Solo agregamos la oferta si tenemos un total que reportar a Google.
    if (pm && pm.total !== null) {
      item.offers = {
        "@type": "Offer",
        "price": pm.total,
        "priceCurrency": pm.currency,
        "url": resolveCourseUrl(c)
      };
    }
    return { "@type": "ListItem", "position": i + 1, "item": item };
  });
  const ld = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "itemListElement": items
  };
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(ld);
  document.head.appendChild(script);
}

/* =====================================================================
 * ARRANQUE
 * Carga el JSON, pinta el carrusel, conecta el modal y arregla la cuenta
 * "X+ cursos activos" del hero. Si algo falla, muestra una caja amarilla
 * explicando el problema.
 * ===================================================================== */
async function init() {
  const trackEl = document.getElementById('courses-track');
  if (!trackEl) return;

  try {
    const res = await fetch(DATA_URL, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    // Si el JSON define un dominio de Moodle propio, úsalo en vez del default.
    if (typeof data.moodleBaseUrl === 'string' && data.moodleBaseUrl.length > 0) {
      moodleBaseUrl = data.moodleBaseUrl.replace(/\/+$/, '');
    }
    // Guarda en memoria los cursos reales (sin las plantillas _example).
    coursesCache = (Array.isArray(data.courses) ? data.courses : []).filter(c => !c._example);
  } catch (err) {
    console.error('[courses] error al cargar courses.json:', err);
    clear(trackEl);
    trackEl.appendChild(el('div', { class: 'data-fallback' }, [
      el('p', { class: 'fallback-title' }, ['⚠ El catálogo no pudo cargarse.']),
      el('p', {}, [
        'Si abriste este archivo con doble-click, los módulos del navegador no funcionan. Necesitas servir esta carpeta con un servidor HTTP. Desde una terminal en la raíz del proyecto ejecuta:'
      ]),
      el('pre', {}, [el('code', {}, ['python -m http.server 8000'])]),
      el('p', {}, [
        'y abre ',
        el('a', { href: 'http://localhost:8000' }, ['http://localhost:8000']),
        '.'
      ])
    ]));
    return;
  }

  renderCarousel(coursesCache, trackEl);
  setupArrows(trackEl);
  wireCards(trackEl);
  updateTrustCount(coursesCache);
  injectCourseJsonLd(coursesCache);
}

init();
