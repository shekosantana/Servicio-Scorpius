/* =====================================================================
 * dom.js — Ayudante interno para construir HTML de forma segura
 * ---------------------------------------------------------------------
 * Los otros archivos JS de la app usan estas funciones para crear
 * elementos en la página. NO se usa innerHTML (por seguridad: evita
 * que texto malicioso se interprete como código).
 *
 * Si solo vas a editar contenido del sitio, NO necesitas tocar este
 * archivo.
 * ===================================================================== */

/**
 * Crea un elemento HTML.
 *
 *   el('p', { class: 'rojo' }, ['Hola'])
 *   → <p class="rojo">Hola</p>
 *
 * @param {string} tag      Nombre de la etiqueta ('div', 'p', 'a', etc.)
 * @param {Object} attrs    Atributos (clase, href, id, etc.) y manejadores
 *                          de eventos (onClick: fn).
 * @param {Array}  children Lista de contenidos: pueden ser textos o
 *                          nodos creados con esta misma función.
 */
export function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === false || v === null || v === undefined) continue;
    if (k === 'class') node.className = String(v);
    else if (k === 'dataset' && typeof v === 'object') {
      for (const [dk, dv] of Object.entries(v)) node.dataset[dk] = String(dv);
    } else if (k.startsWith('on') && typeof v === 'function') {
      node.addEventListener(k.slice(2).toLowerCase(), v);
    } else {
      node.setAttribute(k, String(v));
    }
  }
  for (const c of children) {
    if (c === null || c === undefined || c === false) continue;
    node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
  }
  return node;
}

/**
 * Vacía un elemento (le quita todos sus hijos).
 * Útil cuando vamos a re-pintar algo desde cero.
 */
export function clear(node) {
  while (node && node.firstChild) node.removeChild(node.firstChild);
}

/**
 * Crea un ícono SVG inline.
 * Se exporta para uso futuro; hoy la mayoría de íconos van directos
 * en index.html.
 */
export function svg(attrs, paths) {
  const ns = 'http://www.w3.org/2000/svg';
  const root = document.createElementNS(ns, 'svg');
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    root.setAttribute(k, String(v));
  }
  for (const p of paths) {
    const path = document.createElementNS(ns, 'path');
    for (const [k, v] of Object.entries(p)) {
      if (v === null || v === undefined || v === false) continue;
      path.setAttribute(k, String(v));
    }
    root.appendChild(path);
  }
  return root;
}
