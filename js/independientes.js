/* Pantalla 1 · S1 Trabajadores independientes
   Funcionalidades: panel priorizado, alertas personalizadas, trámite con guardado automático
   Principios: visibilidad del estado, prevención de errores (no doble envío), reconocer antes que recordar */
document.addEventListener('DOMContentLoaded', () => {
  let diasAviso = 3;

  /* Pagar: resumen → confirmación → constancia */
  document.getElementById('btnPagar').addEventListener('click', () => {
    const hoja = abrirHoja(`
      <h3>Revisa antes de pagar</h3>
      <dl class="resumen">
        <div><dt>Concepto</dt><dd>Pago a cuenta 4.ª cat.</dd></div>
        <div><dt>Periodo</dt><dd>Noviembre 2026</dd></div>
        <div><dt>Monto</dt><dd>S/ 120.00</dd></div>
        <div><dt>Medio</dt><dd>Banca por internet</dd></div>
      </dl>
      <p class="nota"><i data-icono="shield" data-tam="16"></i>Tus datos viajan cifrados. Nada se cobra hasta que confirmes.</p>
      <button class="btn btn-primario" id="btnConfirmar">Confirmar pago de S/ 120.00</button>
      <button class="btn btn-secundario" data-cerrar>Corregir o cancelar</button>`, 'Confirmar pago');

    hoja.querySelector('#btnConfirmar').addEventListener('click', e => {
      const b = e.currentTarget;
      b.disabled = true;                     // evita el doble envío
      b.textContent = 'Procesando…';
      setTimeout(() => {
        hoja.innerHTML = `
          <span class="agarre" aria-hidden="true"></span>
          <div class="exito" role="status">
            <span class="check"><i data-icono="check" data-tam="34" data-grosor="2.5"></i></span>
            <h3>Pago registrado</h3>
            <p class="detalle">Ya no tienes que hacer nada más con este pago.</p>
            <span class="operacion">N.° de operación ${numOperacion()} · ${new Date().toLocaleDateString('es-PE')}</span>
          </div>
          <button class="btn btn-secundario" id="btnConstancia"><i data-icono="download"></i>Descargar constancia</button>
          <button class="btn btn-primario" data-cerrar>Listo</button>`;
        pintarIconos(hoja);
        hoja.querySelector('[data-cerrar]').addEventListener('click', cerrarHoja);
        hoja.querySelector('#btnConstancia').addEventListener('click', () => toast('Constancia guardada en tu historial.'));
        marcarPagado();
      }, 1400);
    });
  });

  function marcarPagado() {
    const pill = document.getElementById('pillUrgente');
    pill.className = 'pill ok';
    pill.textContent = 'Pagado';
    document.getElementById('accionesUrgente').innerHTML =
      '<button class="btn btn-secundario" id="verConst">Ver constancia</button>';
    document.getElementById('verConst').addEventListener('click', () => toast('Abriendo constancia del pago…'));
    document.getElementById('titular').textContent = 'Te queda 1 pago esta semana';
  }

  /* Luego: posponer sin perder el recordatorio */
  document.getElementById('btnLuego').addEventListener('click', () =>
    toast('Listo. Te lo recordamos el sábado 13 a las 9:00.'));

  /* Alertas personalizadas */
  document.getElementById('btnAlertas').addEventListener('click', () => {
    const hoja = abrirHoja(`
      <h3>Tus alertas</h3>
      <ul class="lista" style="background:var(--bg)">
        <li><div class="item"><span class="punto-estado bg-rojo" aria-hidden="true"></span>
          <span class="textos"><span class="t1">Pago a cuenta vence el lunes</span><span class="t2">Hace 2 horas</span></span></div></li>
        <li><div class="item"><span class="punto-estado bg-ambar" aria-hidden="true"></span>
          <span class="textos"><span class="t1">Emite tus recibos de noviembre</span><span class="t2">Ayer</span></span></div></li>
      </ul>
      <p class="etiqueta" id="lblAviso">¿Con cuántos días de anticipación te avisamos?</p>
      <div class="opciones-alerta" role="group" aria-labelledby="lblAviso">
        ${[1, 3, 7].map(d => `<button data-dias="${d}" aria-pressed="${d === diasAviso}">${d} ${d === 1 ? 'día' : 'días'}</button>`).join('')}
      </div>
      <button class="btn btn-primario" data-cerrar>Guardar</button>`, 'Alertas');
    hoja.querySelectorAll('[data-dias]').forEach(b => b.addEventListener('click', () => {
      diasAviso = Number(b.dataset.dias);
      hoja.querySelectorAll('[data-dias]').forEach(x => x.setAttribute('aria-pressed', x === b));
      document.getElementById('subAlertas').textContent =
        `Te avisamos ${diasAviso} ${diasAviso === 1 ? 'día' : 'días'} antes, como lo pediste.`;
    }));
    document.querySelector('.boton-redondo .punto')?.remove();
    document.getElementById('btnAlertas').setAttribute('aria-label', 'Alertas');
  });

  /* Detalle de cada pendiente */
  document.querySelectorAll('#listaPendientes .item').forEach(it =>
    it.addEventListener('click', () => toast(it.dataset.detalle)));

  /* Retomar borrador guardado */
  document.getElementById('avisoBorrador').addEventListener('click', () => {
    abrirHoja(`
      <h3>Declaración mensual · borrador</h3>
      <p class="detalle">Guardado ayer a las 18:42. Llevas 2 de 3 pasos.</p>
      <div style="height:8px;border-radius:4px;background:var(--azul-claro)"><div style="width:66%;height:8px;border-radius:4px;background:var(--azul)"></div></div>
      <button class="btn btn-primario" data-cerrar>Continuar en el paso 3</button>
      <button class="btn btn-secundario" data-cerrar>Ahora no</button>`, 'Borrador guardado');
  });
});
