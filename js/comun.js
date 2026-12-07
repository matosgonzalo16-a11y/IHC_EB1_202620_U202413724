/* Utilidades compartidas: íconos, barra de estado, toasts y hojas inferiores */
const ICONOS = {
  home: '<path d="M3 11l9-7 9 7M5 10v10h14V10"/>',
  bell: '<path d="M6 16V11a6 6 0 0112 0v5l2 2H4zM10 20a2 2 0 004 0"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
  list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  cal: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M8 3v4M16 3v4M4 11h16"/>',
  calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/>',
  hist: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
  spark: '<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  right: '<path d="M9 5l7 7-7 7"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M10 9.5a2 2 0 113 1.7c-.8.5-1 1-1 1.8M12 17h.01"/>',
  shield: '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  cloud: '<path d="M7 18h10a4 4 0 000-8 6 6 0 00-11.5 1.5A3.5 3.5 0 007 18z"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  store: '<path d="M4 9l1-5h14l1 5M4 9v11h16V9M4 9h16M9 20v-6h6v6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  send: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'
};

function svgIcono(nombre, tam = 20, grosor = 2) {
  return `<svg width="${tam}" height="${tam}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${grosor}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONOS[nombre] || ''}</svg>`;
}

/* Reemplaza <i data-icono="bell" data-tam="20"></i> por el SVG */
function pintarIconos(raiz = document) {
  raiz.querySelectorAll('i[data-icono]').forEach(i => {
    i.outerHTML = svgIcono(i.dataset.icono, Number(i.dataset.tam || 20), Number(i.dataset.grosor || 2));
  });
}

/* Barra de estado del iPhone (decorativa) */
function pintarStatusBar() {
  document.querySelectorAll('.status-bar').forEach(sb => {
    sb.setAttribute('aria-hidden', 'true');
    sb.innerHTML = `<span>9:41</span><span class="iconos">
      <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor"><rect y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" width="3" height="12" rx="1"/></svg>
      <svg width="16" height="12" viewBox="0 0 16 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M1.5 4.5a9.5 9.5 0 0113 0M4.2 7.3a5.5 5.5 0 017.6 0"/><circle cx="8" cy="10" r="1.2" fill="currentColor" stroke="none"/></svg>
      <svg width="27" height="13" viewBox="0 0 27 13"><rect x=".5" y=".5" width="22" height="12" rx="3.5" fill="none" stroke="currentColor" stroke-opacity=".45"/><rect x="2" y="2" width="16" height="9" rx="2" fill="currentColor"/><rect x="24" y="4" width="2" height="5" rx="1" fill="currentColor" fill-opacity=".45"/></svg>
    </span>`;
  });
}

/* Toast: retroalimentación breve (visibilidad del estado del sistema) */
let temporizadorToast;
function toast(mensaje) {
  const pantalla = document.querySelector('.pantalla');
  let t = pantalla.querySelector('.toast');
  if (!t) {
    t = document.createElement('div');
    t.className = 'toast';
    t.setAttribute('role', 'status');
    t.setAttribute('aria-live', 'polite');
    pantalla.appendChild(t);
  }
  t.textContent = mensaje;
  clearTimeout(temporizadorToast);
  temporizadorToast = setTimeout(() => t.remove(), 2800);
}

/* Hoja inferior accesible: cierra con Esc, con el velo o con el botón */
let ultimoFoco = null;
function abrirHoja(html, etiqueta) {
  cerrarHoja();
  ultimoFoco = document.activeElement;
  const velo = document.createElement('div');
  velo.className = 'velo';
  velo.innerHTML = `<div class="hoja" role="dialog" aria-modal="true" aria-label="${etiqueta}">
    <span class="agarre" aria-hidden="true"></span>${html}</div>`;
  velo.addEventListener('click', e => { if (e.target === velo) cerrarHoja(); });
  document.querySelector('.pantalla').appendChild(velo);
  pintarIconos(velo);
  velo.querySelectorAll('[data-cerrar]').forEach(b => b.addEventListener('click', cerrarHoja));
  const primero = velo.querySelector('button, a, input, select');
  if (primero) primero.focus();
  return velo.querySelector('.hoja');
}
function cerrarHoja() {
  const v = document.querySelector('.velo');
  if (v) { v.remove(); if (ultimoFoco) ultimoFoco.focus(); }
}
document.addEventListener('keydown', e => { if (e.key === 'Escape') cerrarHoja(); });

/* Formato de soles */
const soles = n => 'S/ ' + n.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/,/g, ' ');

/* Número de operación simulado */
const numOperacion = () => String(Math.floor(10000000 + Math.random() * 89999999)).replace(/(\d{4})(\d{4})/, '$1 $2');

document.addEventListener('DOMContentLoaded', () => {
  pintarStatusBar();
  pintarIconos();
  document.querySelectorAll('[data-pronto]').forEach(el =>
    el.addEventListener('click', e => { e.preventDefault(); toast('Esta sección no forma parte del prototipo.'); })
  );
});
