/* =====================================================================
 * testimonials.js — Sección de testimonios de alumnos
 * ---------------------------------------------------------------------
 * Carga assets/data/testimonials.json y pinta una tarjeta por cada
 * testimonio real.
 *
 * Si NO hay testimonios reales (lista vacía o todas las entradas son
 * plantillas marcadas con "_example": true), la sección entera
 * desaparece del sitio.
 *
 * ¿Quieres agregar testimonios? → assets/data/testimonials.json
 *   (NO toques este archivo)
 * ===================================================================== */

import { el, clear } from './dom.js?v=1';

const DATA_URL = 'assets/data/testimonials.json';

/**
 * Crea la tarjeta de un testimonio.
 * Si no hay foto, muestra la primera letra del nombre sobre fondo navy.
 */
function buildCard(t) {
  let photoNode;
  if (t.photo) {
    photoNode = el('img', { class: 't-photo', src: t.photo, alt: t.name, loading: 'lazy' });
  } else {
    const initial = (t.name || '?').trim().charAt(0).toUpperCase();
    photoNode = el('span', { class: 't-photo t-photo-fallback', 'aria-hidden': 'true' }, [initial]);
  }

  return el('article', { class: 'testimonial' }, [
    el('p', { class: 't-quote' }, ['“' + (t.quote || '') + '”']),
    el('footer', { class: 't-meta' }, [
      photoNode,
      el('div', {}, [
        el('p', { class: 't-name' }, [t.name || '']),
        el('p', { class: 't-course' }, [t.course || ''])
      ])
    ])
  ]);
}

async function init() {
  const container = document.getElementById('testimonials-grid');
  if (!container) return;

  try {
    const res = await fetch(DATA_URL, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    // Filtra las plantillas: solo cuentan los testimonios reales.
    const list = (Array.isArray(data.testimonials) ? data.testimonials : []).filter(t => !t._example);

    // Sin testimonios reales → oculta la sección entera.
    if (list.length === 0) {
      const section = container.closest('section');
      if (section) section.style.display = 'none';
      return;
    }

    clear(container);
    for (const t of list) container.appendChild(buildCard(t));
  } catch (err) {
    console.error('[testimonials] no se pudo cargar testimonials.json:', err);
    // Si falla la carga también ocultamos la sección.
    const section = container.closest('section');
    if (section) section.style.display = 'none';
  }
}

init();
