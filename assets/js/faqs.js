/* =====================================================================
 * faqs.js — Sección de Preguntas Frecuentes
 * ---------------------------------------------------------------------
 * Carga assets/data/faqs.json y pinta cada pregunta como un acordeón
 * que se abre y cierra al hacer click.
 *
 * Las entradas marcadas con "_example": true se ignoran (son plantillas
 * para que se vea la estructura en el JSON).
 *
 * ¿Quieres agregar/quitar/editar preguntas? → assets/data/faqs.json
 *   (NO toques este archivo)
 * ===================================================================== */

import { el, clear } from './dom.js?v=1';

const DATA_URL = 'assets/data/faqs.json';

/**
 * Crea el bloque HTML de una pregunta y respuesta, usando la etiqueta
 * <details> nativa del navegador (acordeón sin necesidad de JS extra).
 */
function buildItem(faq) {
  return el('details', { class: 'faq-item' }, [
    el('summary', {}, [faq.question]),
    el('div', { class: 'faq-body' }, [
      el('p', {}, [faq.answer])
    ])
  ]);
}

async function init() {
  const container = document.getElementById('faq-list');
  if (!container) return;

  try {
    const res = await fetch(DATA_URL, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    // Toma solo las preguntas reales (descarta plantillas _example).
    const list = (Array.isArray(data.faqs) ? data.faqs : []).filter(f => !f._example);

    // Si no quedan preguntas reales, oculta la sección entera.
    if (list.length === 0) {
      const section = container.closest('section');
      if (section) section.style.display = 'none';
      return;
    }

    // Pinta una por una.
    clear(container);
    for (const f of list) container.appendChild(buildItem(f));
  } catch (err) {
    console.error('[faqs] no se pudo cargar faqs.json:', err);
  }
}

init();
