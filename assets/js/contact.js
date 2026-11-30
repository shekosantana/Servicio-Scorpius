/* =====================================================================
 * contact.js — Formulario de contacto
 * ---------------------------------------------------------------------
 * Pone los cursos disponibles en el <select> del formulario y maneja
 * el envío.
 *
 * El envío usa el servicio Formspree (gratis, sin instalar nada).
 * Si el endpoint de Formspree todavía no está configurado, el botón
 * abre el cliente de correo del visitante con los datos pre-llenados
 * (fallback "mailto:").
 *
 * ¿Quieres cambiar el correo de destino o el endpoint de Formspree?
 *   → assets/data/site.json
 *
 * ¿Quieres cambiar qué cursos aparecen en el menú desplegable?
 *   → assets/data/courses.json (lo lee automáticamente)
 *
 * Para configurar Formspree por primera vez, lee el README.md.
 * ===================================================================== */

import { el } from './dom.js?v=1';

const COURSES_URL = 'assets/data/courses.json';
const SITE_URL = 'assets/data/site.json';

// Valores por defecto (se reemplazan al cargar site.json).
let formspreeEndpoint = '';
let fallbackEmail = 'cfphscorpius@gmail.com';

/**
 * Lee site.json para obtener el endpoint de Formspree y el correo
 * de respaldo.
 */
async function loadSite() {
  try {
    const res = await fetch(SITE_URL, { cache: 'no-cache' });
    if (!res.ok) return;
    const data = await res.json();
    if (data?.formspree?.endpoint) formspreeEndpoint = data.formspree.endpoint;
    if (data?.email) fallbackEmail = data.email;
  } catch (err) {
    console.error('[contact] no se pudo cargar site.json:', err);
  }
}

/**
 * Lee courses.json y rellena el <select> de "Curso de interés"
 * con las opciones reales.
 */
async function populateCourseSelect() {
  const select = document.getElementById('cf-course');
  if (!select) return;
  try {
    const res = await fetch(COURSES_URL, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const list = (Array.isArray(data.courses) ? data.courses : []).filter(c => !c._example);
    for (const c of list) {
      select.appendChild(el('option', { value: c.id }, [c.title]));
    }
    // Opción genérica al final del menú.
    select.appendChild(el('option', { value: 'otro' }, ['Otro / Información general']));
  } catch (err) {
    console.error('[contact] no se pudo cargar courses.json:', err);
  }
}

/** Muestra un mensaje arriba del botón (éxito, error, etc.). */
function setStatus(msg, kind = 'info') {
  const node = document.getElementById('cf-status');
  if (!node) return;
  node.textContent = msg;
  node.dataset.kind = kind;
}

/** Verifica si Formspree ya está configurado (no quedó como placeholder). */
function isEndpointConfigured() {
  return formspreeEndpoint && !formspreeEndpoint.includes('XXXXXXXX');
}

/**
 * Plan B: si Formspree aún no está configurado, abre el correo del
 * visitante con todos los datos pre-llenados.
 */
function fallbackToMailto(form) {
  const data = new FormData(form);
  const lines = [
    `Nombre: ${data.get('name') || ''}`,
    `Email: ${data.get('email') || ''}`,
    `Curso: ${data.get('course') || ''}`,
    '',
    String(data.get('message') || '')
  ].join('\n');
  const subject = encodeURIComponent('Consulta desde la web');
  const body = encodeURIComponent(lines);
  window.location.href = `mailto:${fallbackEmail}?subject=${subject}&body=${body}`;
}

/** Maneja el envío del formulario. */
async function handleSubmit(e) {
  e.preventDefault();
  const form = e.target;

  // Validación nativa del navegador: si falta algo, marca el campo.
  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  // Sin Formspree → abrimos cliente de correo.
  if (!isEndpointConfigured()) {
    fallbackToMailto(form);
    return;
  }

  // Mostramos al usuario que estamos enviando.
  const button = form.querySelector('button[type="submit"]');
  const originalLabel = button.textContent;
  button.disabled = true;
  button.textContent = 'Enviando…';
  setStatus('');

  try {
    const res = await fetch(formspreeEndpoint, {
      method: 'POST',
      headers: { 'Accept': 'application/json' },
      body: new FormData(form)
    });
    if (res.ok) {
      form.reset();
      setStatus('¡Mensaje enviado! Te responderemos pronto.', 'success');
    } else {
      const err = await res.json().catch(() => ({}));
      setStatus(err?.error || 'Hubo un problema al enviar. Intenta de nuevo o escríbenos directamente.', 'error');
    }
  } catch (err) {
    console.error('[contact] error al enviar:', err);
    setStatus('Sin conexión. Revisa tu red e intenta de nuevo.', 'error');
  } finally {
    button.disabled = false;
    button.textContent = originalLabel;
  }
}

// Arranque: si existe el formulario en la página, prepáralo.
const form = document.getElementById('contact-form');
if (form) {
  loadSite();
  populateCourseSelect();
  form.addEventListener('submit', handleSubmit);
}
