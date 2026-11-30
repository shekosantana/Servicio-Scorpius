/* =====================================================================
 * site.js — Datos de contacto, WhatsApp, redes sociales
 * ---------------------------------------------------------------------
 * Este archivo carga assets/data/site.json y rellena automáticamente
 * todos los elementos del HTML que tengan un atributo data-site="...".
 *
 * Por ejemplo, en el HTML hay un enlace como:
 *
 *     <a href="#" data-site="whatsapp.url">…</a>
 *
 * Este script encuentra esos enlaces y les pone el href correcto.
 * Así no hay que editar el HTML para cambiar un número de teléfono o
 * una red social: basta con editar el JSON.
 *
 * ¿Quieres cambiar el WhatsApp, email, redes? → assets/data/site.json
 *   (NO toques este archivo)
 * ===================================================================== */

import { el } from './dom.js?v=1';

const DATA_URL = 'assets/data/site.json';

/**
 * Arma el link de WhatsApp con el formato oficial:
 *   https://wa.me/<número>?text=<mensaje>
 * El mensaje se pre-llena para que el visitante solo tenga que enviar.
 */
function buildWhatsAppUrl(site) {
  const num = site?.whatsapp?.number;
  if (!num) return '#';
  const msg = site.whatsapp.defaultMessage || '';
  const q = msg ? `?text=${encodeURIComponent(msg)}` : '';
  return `https://wa.me/${num}${q}`;
}

/** Pone el texto en todos los elementos que coincidan con el selector. */
function setText(selector, value) {
  if (value === null || value === undefined) return;
  document.querySelectorAll(selector).forEach(node => { node.textContent = value; });
}

/** Pone el href (link) en todos los elementos que coincidan con el selector. */
function setHref(selector, value) {
  if (!value) return;
  document.querySelectorAll(selector).forEach(node => { node.setAttribute('href', value); });
}

/**
 * Rellena en el HTML los datos del JSON.
 * Cada [data-site="..."] del HTML se llena con el dato correspondiente.
 */
function populate(site) {
  // WhatsApp: tanto los enlaces como el texto visible
  const waUrl = buildWhatsAppUrl(site);
  setHref('[data-site="whatsapp.url"]', waUrl);
  setText('[data-site="whatsapp.display"]', site?.whatsapp?.display);

  // Correo: el link mailto: y el texto que se ve
  if (site?.email) {
    setHref('[data-site="email.url"]', `mailto:${site.email}`);
    setText('[data-site="email.display"]', site.email);
  }

  // Dirección física (footer, sección de contacto)
  setText('[data-site="address.display"]', site?.address?.display);

  // Redes sociales (Facebook e Instagram en el footer)
  setHref('[data-site="social.facebook"]', site?.social?.facebook);
  setHref('[data-site="social.instagram"]', site?.social?.instagram);
}

/** Carga el JSON y rellena la página. Si falla, lo registra en consola. */
async function init() {
  try {
    const res = await fetch(DATA_URL, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    populate(data);
  } catch (err) {
    console.error('[site] no se pudo cargar site.json:', err);
  }
}

init();
