/* =====================================================================
 * navbar.js — Comportamiento de la barra superior
 * ---------------------------------------------------------------------
 * La barra superior arranca TRANSPARENTE sobre el hero (que es navy)
 * y se pone SÓLIDA (con fondo navy semi-transparente y blur) en cuanto
 * el hero se sale de la vista.
 *
 * ¿Por qué? Si la barra siempre fuera transparente, al hacer scroll
 * sobre secciones blancas, el texto blanco quedaría ilegible.
 *
 * Usa IntersectionObserver para detectar cuándo el hero sale. Si el
 * navegador no soporta esa función (muy raro hoy), usa un fallback
 * simple basado en cantidad de scroll.
 *
 * Si solo editas contenido, NO necesitas tocar este archivo.
 * ===================================================================== */

const navbar = document.querySelector('#site-header .navbar');
const hero = document.getElementById('hero');

if (navbar) {
  // Cambia el atributo data-state, que el CSS usa para alternar estilos.
  const setState = (overHero) => {
    navbar.setAttribute('data-state', overHero ? 'transparent' : 'scrolled');
  };

  if (hero && 'IntersectionObserver' in window) {
    // Método preferido: observa al hero. Cuando deja de ser visible
    // (rootMargin -72px deja un margen igual al alto del navbar),
    // marcamos la barra como "scrolled".
    const obs = new IntersectionObserver(
      (entries) => setState(entries[0].isIntersecting),
      { rootMargin: '-72px 0px 0px 0px', threshold: 0 }
    );
    obs.observe(hero);
  } else {
    // Plan B (navegadores muy viejos): activa por cantidad de scroll.
    const THRESHOLD = 80;
    const onScroll = () => setState(window.scrollY <= THRESHOLD);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }
}
