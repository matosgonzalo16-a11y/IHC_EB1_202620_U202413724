/* Pantalla 3 · S3 Pequeños empresarios (MYPE)
   Funcionalidades: simulador de impacto económico, calendario/recordatorio, historial y constancias
   Principios: prevención de errores, control del usuario (nada se paga sin confirmar),
   divulgación progresiva (un escenario a la vez), proximidad (desglose agrupado) */
document.addEventListener('DOMContentLoaded', () => {
  const TRIBUTO = 1850;
  const TIM_DIARIA = 0.009 / 30;      // tasa de interés moratorio referencial (0.9 % mensual)
  const INT_FRACC_MENSUAL = 0.0072;   // interés referencial del fraccionamiento
  let escenario = 'tiempo';
  const historial = [];

  const $ = id => document.getElementById(id);
  const tabs = document.querySelectorAll('[data-esc]');

  function calcular() {
    const dias = Number($('dias').value);
    const cuotas = Number($('cuotas').value);
    $('diasVal').textContent = dias;
    $('cuotasVal').textContent = cuotas;

    let interes = 0, total = TRIBUTO, cuota = 0;
    if (escenario === 'tarde') { interes = TRIBUTO * TIM_DIARIA * dias; total = TRIBUTO + interes; }
    if (escenario === 'fracc') { interes = TRIBUTO * INT_FRACC_MENSUAL * cuotas; total = TRIBUTO + interes; cuota = total / cuotas; }

    $('vTributo').textContent = soles(TRIBUTO);
    $('lInteres').textContent = escenario === 'fracc' ? 'Interés del fraccionamiento' : 'Intereses';
    $('vInteres').textContent = soles(interes);
    $('lMulta').textContent = escenario === 'fracc' ? 'Cuota mensual' : 'Multa';
    $('vMulta').textContent = escenario === 'fracc' ? soles(cuota) : soles(0);
    $('vTotal').textContent = soles(total);

    $('ctrlTarde').hidden = escenario !== 'tarde';
    $('ctrlFracc').hidden = escenario !== 'fracc';

    const intTarde = TRIBUTO * TIM_DIARIA * 10;
    const cuotaRef = (TRIBUTO * (1 + INT_FRACC_MENSUAL * 6)) / 6;
    const textos = {
      tiempo: `Con 10 días de atraso pagarías unos ${soles(intTarde)} más de interés. Si fraccionas, serían 6 cuotas de aprox. ${soles(cuotaRef)}.`,
      tarde: `Cada día de atraso suma interés. Con ${dias} días pagarías ${soles(interes)} más que pagando a tiempo.`,
      fracc: `Pagarías ${cuotas} cuotas de ${soles(cuota)}. En total, ${soles(interes)} más que pagando a tiempo, pero sin descapitalizar tu negocio.`
    };
    $('txtComparacion').textContent = textos[escenario];
    $('avisoComparacion').querySelector('strong').textContent =
      escenario === 'tiempo' ? 'Si lo dejas para después' : 'Comparado con pagar a tiempo';

    $('btnAccion').textContent = {
      tiempo: 'Pagar a tiempo',
      tarde: `Programar pago (${dias} días después)`,
      fracc: `Solicitar fraccionamiento en ${cuotas} cuotas`
    }[escenario];
    return { total, interes, cuota, dias, cuotas };
  }

  tabs.forEach(t => t.addEventListener('click', () => {
    escenario = t.dataset.esc;
    tabs.forEach(x => x.setAttribute('aria-selected', x === t));
    calcular();
  }));
  $('dias').addEventListener('input', calcular);
  $('cuotas').addEventListener('input', calcular);

  /* Confirmación antes de comprometerse */
  $('btnAccion').addEventListener('click', () => {
    const r = calcular();
    const titulo = { tiempo: 'Confirma tu pago', tarde: 'Confirma la programación', fracc: 'Confirma tu solicitud' }[escenario];
    const hoja = abrirHoja(`
      <h3>${titulo}</h3>
      <dl class="resumen">
        <div><dt>Concepto</dt><dd>IGV + Renta nov 2026</dd></div>
        <div><dt>Escenario</dt><dd>${{ tiempo: 'Pago a tiempo', tarde: r.dias + ' días de atraso', fracc: r.cuotas + ' cuotas' }[escenario]}</dd></div>
        ${escenario === 'fracc' ? `<div><dt>Cuota mensual</dt><dd>${soles(r.cuota)}</dd></div>` : ''}
        <div><dt>Total</dt><dd>${soles(r.total)}</dd></div>
      </dl>
      <button class="btn btn-primario" id="btnOk">Confirmar</button>
      <button class="btn btn-secundario" data-cerrar>Volver a comparar</button>`, titulo);
    hoja.querySelector('#btnOk').addEventListener('click', e => {
      e.currentTarget.disabled = true;
      e.currentTarget.textContent = 'Procesando…';
      setTimeout(() => {
        const op = numOperacion();
        historial.unshift({ op, total: r.total, esc: escenario });
        hoja.innerHTML = `<span class="agarre" aria-hidden="true"></span>
          <div class="exito" role="status">
            <span class="check"><i data-icono="check" data-tam="34" data-grosor="2.5"></i></span>
            <h3>${escenario === 'fracc' ? 'Solicitud enviada' : escenario === 'tarde' ? 'Pago programado' : 'Pago registrado'}</h3>
            <span class="operacion">N.° de operación ${op} · ${soles(r.total)}</span>
          </div>
          <button class="btn btn-secundario" id="btnConst"><i data-icono="download"></i>Descargar constancia</button>
          <button class="btn btn-primario" data-cerrar>Listo</button>`;
        pintarIconos(hoja);
        hoja.querySelector('[data-cerrar]').addEventListener('click', cerrarHoja);
        hoja.querySelector('#btnConst').addEventListener('click', () => toast('Constancia guardada en tu historial.'));
      }, 1300);
    });
  });

  $('btnRecordar').addEventListener('click', () =>
    toast('Recordatorio creado: martes 16 de diciembre, 9:00.'));

  /* Historial de operaciones y constancias */
  $('tabHistorial').addEventListener('click', e => {
    e.preventDefault();
    const filas = historial.length
      ? historial.map(h => `<li><div class="item"><span class="punto-estado bg-verde" aria-hidden="true"></span>
          <span class="textos"><span class="t1">IGV + Renta nov 2026</span><span class="t2">Op. ${h.op}</span></span>
          <span class="estado verde">${soles(h.total)}</span></div></li>`).join('')
      : '';
    abrirHoja(`<h3>Historial</h3>
      <ul class="lista" style="background:var(--bg)">${filas}
        <li><div class="item"><span class="punto-estado bg-verde" aria-hidden="true"></span>
          <span class="textos"><span class="t1">IGV + Renta oct 2026</span><span class="t2">Op. 4821 1937</span></span>
          <span class="estado verde">S/ 1 720.00</span></div></li>
      </ul>
      <button class="btn btn-primario" data-cerrar>Cerrar</button>`, 'Historial');
  });

  calcular();
});
