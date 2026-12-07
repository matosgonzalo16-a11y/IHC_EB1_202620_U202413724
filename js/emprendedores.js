/* Pantalla 2 · S2 Emprendedores y comerciantes en formalización
   Funcionalidades: asistente de orientación con IA (simulado), checklist de requisitos, ayuda contextual
   Principios: lenguaje del usuario, control y libertad (la IA sugiere, el usuario decide),
   una pregunta a la vez (divulgación progresiva), ofrecer opciones (escribir, dictar, asesor) */
document.addEventListener('DOMContentLoaded', () => {
  const chat = document.getElementById('chat');
  const paso = document.getElementById('pasoActual');
  let respuestas = {};

  const PREGUNTAS = [
    { clave: 'tipo', texto: '¿Qué tipo de negocio tienes?',
      opciones: [['bodega', 'Bodega o tienda'], ['servicios', 'Ofrezco servicios'], ['online', 'Vendo por internet']] },
    { clave: 'ventas', texto: '¿Cuánto vendes al mes, más o menos?',
      opciones: [['menos8', 'Menos de S/ 8 000'], ['8a40', 'Entre S/ 8 000 y S/ 40 000'], ['mas40', 'Más de S/ 40 000']] },
    { clave: 'locales', texto: '¿Cuántos locales tienes?',
      opciones: [['1', 'Uno (o en mi casa)'], ['2', 'Dos o más']] }
  ];

  const REGIMENES = {
    NRUS: { nombre: 'Nuevo RUS (NRUS)',
      que: 'Pagas una cuota fija al mes y no llevas libros contables.',
      glosario: 'El Nuevo RUS es un régimen simple para pequeños negocios que venden al público. Pagas una cuota mensual fija según tus ventas y solo emites boletas o tickets.' },
    RER: { nombre: 'Régimen Especial (RER)',
      que: 'Pagas un porcentaje pequeño de tus ingresos cada mes y llevas solo los registros de compras y ventas.',
      glosario: 'El RER está pensado para negocios en crecimiento. Puedes emitir facturas y la contabilidad es más simple que en los regímenes generales.' },
    RMT: { nombre: 'Régimen MYPE Tributario',
      que: 'Pagas impuesto según lo que realmente ganas, con tasas reducidas para micro y pequeñas empresas.',
      glosario: 'El Régimen MYPE Tributario es para micro y pequeñas empresas que venden más. Pagas impuesto sobre tu utilidad y puedes emitir facturas.' }
  };

  const esperar = ms => new Promise(r => setTimeout(r, ms));
  const bajar = () => chat.scrollTo({ top: chat.scrollHeight, behavior: 'smooth' });

  function msg(quien, texto) {
    const b = document.createElement('div');
    b.className = 'burbuja ' + quien;
    b.textContent = texto;
    chat.appendChild(b); bajar();
    return b;
  }

  async function bot(texto) {
    const t = document.createElement('div');
    t.className = 'burbuja bot';
    t.innerHTML = '<span class="escribiendo" aria-label="El asistente está escribiendo"><span></span><span></span><span></span></span>';
    chat.appendChild(t); bajar();
    await esperar(700);
    t.textContent = texto;
    bajar();
  }

  function chips(opciones, alElegir) {
    quitarChips();
    const c = document.createElement('div');
    c.className = 'chips';
    c.setAttribute('role', 'group');
    c.setAttribute('aria-label', 'Respuestas rápidas');
    opciones.forEach(([valor, texto, principal]) => {
      const b = document.createElement('button');
      b.className = 'chip' + (principal ? ' principal' : '');
      b.textContent = texto;
      b.addEventListener('click', () => { quitarChips(); msg('yo', texto); alElegir(valor); });
      c.appendChild(b);
    });
    chat.appendChild(c); bajar();
  }
  const quitarChips = () => chat.querySelectorAll('.chips').forEach(c => c.remove());

  async function preguntar(i) {
    if (i >= PREGUNTAS.length) return recomendar();
    const p = PREGUNTAS[i];
    paso.textContent = `Pregunta ${i + 1} de ${PREGUNTAS.length}`;
    await bot(p.texto);
    chips(p.opciones, v => { respuestas[p.clave] = v; preguntar(i + 1); });
  }

  function elegirRegimen() {
    if (respuestas.ventas === 'menos8' && respuestas.locales === '1' && respuestas.tipo !== 'online') return 'NRUS';
    if (respuestas.ventas === 'mas40') return 'RMT';
    return 'RER';
  }

  function motivos(cod) {
    const v = { menos8: 'vendes menos de S/ 8 000 al mes', '8a40': 'vendes entre S/ 8 000 y S/ 40 000 al mes', mas40: 'vendes más de S/ 40 000 al mes' }[respuestas.ventas];
    const l = respuestas.locales === '1' ? 'tienes un solo local' : 'tienes más de un local';
    const t = { bodega: 'vendes al público', servicios: 'ofreces servicios', online: 'vendes por internet' }[respuestas.tipo];
    return `Encaja porque ${t}, ${v} y ${l}.`;
  }

  async function recomendar() {
    paso.textContent = 'Resultado · la decisión es tuya';
    const cod = elegirRegimen();
    const r = REGIMENES[cod];
    await bot('Gracias. Con lo que me contaste, esto es lo que te corresponde:');
    const card = document.createElement('article');
    card.className = 'tarjeta recomendacion';
    card.innerHTML = `
      <span class="etiqueta" style="display:flex;gap:6px;align-items:center"><i data-icono="spark" data-tam="14"></i>Sugerencia del asistente</span>
      <p class="regimen">${r.nombre}</p>
      <p>${r.que} ${motivos(cod)}</p>
      <div style="display:flex;gap:14px;flex-wrap:wrap;margin-top:4px">
        <button class="enlace" style="display:flex;gap:5px;align-items:center;min-height:32px" id="btnGlosario"><i data-icono="help" data-tam="15"></i>¿Qué es el ${cod === 'RMT' ? 'RMT' : cod}?</button>
        <span class="detalle" style="display:flex;gap:5px;align-items:center;font-size:12px"><i data-icono="shield" data-tam="15"></i>Fuente: sunat.gob.pe</span>
      </div>`;
    chat.appendChild(card);
    pintarIconos(card);
    card.querySelector('#btnGlosario').addEventListener('click', () =>
      abrirHoja(`<h3>${r.nombre}</h3><p class="detalle" style="font-size:15px">${r.glosario}</p>
        <p class="nota"><i data-icono="info" data-tam="16"></i>Información referencial. Puedes confirmarla en sunat.gob.pe o con un asesor.</p>
        <button class="btn btn-primario" data-cerrar>Entendido</button>`, 'Glosario'));
    bajar();
    chips([['si', 'Sí, me sirve', true], ['cambiar', 'Cambiar mis respuestas'], ['asesor', 'Hablar con un asesor']], decidir);
  }

  async function decidir(v) {
    if (v === 'cambiar') { respuestas = {}; await bot('Claro, empecemos de nuevo. No se guardó nada todavía.'); return preguntar(0); }
    if (v === 'asesor') { await bot('Te conecto con un asesor. Atención de lunes a sábado, de 8:00 a 20:00. Tiempo de espera aprox.: 4 min.'); return chips([['volver', 'Seguir con el asistente']], () => recomendar()); }
    // Checklist de requisitos antes de iniciar (prevención de errores)
    await bot('Perfecto. Antes de empezar, ten esto a la mano. Te tomará unos 10 minutos:');
    const lista = document.createElement('article');
    lista.className = 'tarjeta recomendacion';
    lista.innerHTML = `<strong style="font-size:15px">Requisitos</strong>
      ${['DNI vigente', 'Dirección de tu negocio', 'Un recibo de luz o agua del local', 'Correo y celular activos']
        .map((x, i) => `<label style="display:flex;gap:10px;align-items:center;min-height:36px;font-size:14px">
          <input type="checkbox" ${i < 2 ? 'checked' : ''} style="width:20px;height:20px;accent-color:var(--azul)">${x}</label>`).join('')}`;
    chat.appendChild(lista); bajar();
    chips([['listo', 'Ya tengo todo', true], ['falta', 'Me falta algo']], async x => {
      if (x === 'listo') { await bot('¡Bien! Abrimos tu inscripción al RUC con los datos que ya me diste. Podrás revisarlos antes de enviar.'); toast('Inscripción iniciada · paso 1 de 3'); }
      else { await bot('No pasa nada. Guardé tu avance y te recordaré mañana a las 10:00 para que sigas donde te quedaste.'); toast('Avance guardado'); }
    });
  }

  /* Preguntas libres: respuestas simuladas por palabras clave */
  const LIBRES = [
    [/multa|sanci/i, 'Si te inscribes a tiempo no tienes multa. Si ya vendes sin RUC, igual conviene formalizarte: muchas multas tienen descuentos por subsanar.'],
    [/ruc/i, 'El RUC es tu número de contribuyente. Lo sacas gratis desde esta app con tu DNI.'],
    [/boleta|factura|comprobante/i, 'En el NRUS emites boletas o tickets. Si necesitas emitir facturas, te conviene el RER o el Régimen MYPE.'],
    [/cu[aá]nto|cuota|pago/i, 'La cuota depende de cuánto vendes. En la simulación del NRUS empieza en S/ 20 al mes para ventas bajas.']
  ];
  document.getElementById('formDuda').addEventListener('submit', async e => {
    e.preventDefault();
    const input = document.getElementById('duda');
    const q = input.value.trim();
    if (!q) { toast('Escribe tu duda primero.'); input.focus(); return; }
    input.value = '';
    msg('yo', q);
    const r = LIBRES.find(([re]) => re.test(q));
    await bot(r ? r[1] : 'No estoy seguro de eso. Prefiero no inventar: ¿quieres que te comunique con un asesor?');
    if (!r) chips([['asesor', 'Sí, con un asesor', true], ['no', 'No, gracias']], v => v === 'asesor' ? decidir('asesor') : bot('Perfecto. Aquí sigo si necesitas algo más.'));
  });

  /* Dictado por voz (simulado) */
  document.getElementById('btnMic').addEventListener('click', e => {
    const b = e.currentTarget;
    b.classList.add('escuchando');
    b.setAttribute('aria-label', 'Escuchando…');
    toast('Escuchando… (simulación)');
    setTimeout(() => {
      b.classList.remove('escuchando');
      b.setAttribute('aria-label', 'Dictar por voz');
      document.getElementById('duda').value = '¿Cuánto pago al mes en el NRUS?';
      document.getElementById('duda').focus();
    }, 1600);
  });

  document.getElementById('btnReiniciar').addEventListener('click', () => {
    chat.querySelectorAll(':scope > :not(.marca-ia)').forEach(n => n.remove());
    respuestas = {};
    iniciar();
  });

  async function iniciar() {
    await bot('Hola, soy tu asistente. Te hago 3 preguntas cortas y te digo qué régimen te conviene. Tú decides al final.');
    preguntar(0);
  }
  iniciar();
});
