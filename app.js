/*
 * GanaderIA · web del PMV: configuración, carta de apoyo, PDF y envío.
 * Con WEBHOOK_URL vacía la carta funciona en modo demo: se genera el PDF en el navegador y no se envía nada.
 */
(function () {
  'use strict';

  /* ======== CONFIGURACIÓN (rellenar antes de publicar; ver README_DESPLIEGUE.md) ======== */
  const CONFIG = {
    /** URL de la aplicación web de Google Apps Script (termina en /exec). Vacía = modo demo. */
    WEBHOOK_URL: '',
    /** Correo de contacto del proyecto (aparece en el pie y en el PDF). */
    CONTACT_EMAIL: 'munizcmiguel@uniovi.es',
    /** Nombre de la convocatoria a la que se presenta la propuesta. */
    CONVOCATORIA: 'la convocatoria «IA en el Territorio» de la Cátedra Caja Rural',
    /** Responsable del tratamiento de los datos (lo revisa el delegado de protección de datos). */
    RESPONSABLE: 'Grupo DyMaSt de la Universidad de Oviedo',
    /** Título del proyecto tal como figura en la propuesta. */
    PROYECTO: 'GanaderIA — Gestión ganadera y trámites sin papeleo',
  };
  /* ===================================================================================== */

  const $ = (s) => document.querySelector(s);
  const esc = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  document.querySelectorAll('[data-convocatoria]').forEach((el) => (el.textContent = `Propuesta presentada a ${CONFIG.CONVOCATORIA}`));
  $('#contacto-pie').innerHTML = CONFIG.CONTACT_EMAIL
    ? `Contacto: <a class="font-semibold text-ia underline" href="mailto:${esc(CONFIG.CONTACT_EMAIL)}">${esc(CONFIG.CONTACT_EMAIL)}</a>`
    : '';

  /* ---------- Texto de la carta (el mismo en la web y en el PDF) ---------- */
  function parrafosCarta(d) {
    const v = (x, marcador) => (x && x.trim() ? x.trim() : marcador);
    return [
      `${v(d.nombre, '[Nombre y apellidos]')}, en calidad de ${v(d.cargo, '[cargo o rol]')} de ${v(d.entidad, '[explotación, entidad o empresa]')}, con sede en ${v(d.localidad, '[localidad y provincia]')},`,
      `MANIFIESTA su interés y apoyo a la propuesta «${CONFIG.PROYECTO}», presentada a ${CONFIG.CONVOCATORIA}.`,
      'GanaderIA quiere reducir el papeleo diario de las explotaciones ganaderas: que lo ocurrido en la cuadra se apunte una sola vez y la herramienta prepare los trámites de RemoWeb, avise de los plazos legales (comunicación de nacimientos y bajas, colocación de crotales) y lleve el cuaderno de explotación sin volver a teclear los datos.',
      'Consideramos que esta iniciativa responde a una necesidad real del sector y que sus resultados serían de utilidad para nuestra actividad.',
      'Este apoyo no implica compromiso económico alguno. Autorizo que esta carta se incluya en la solicitud de financiación de la propuesta.',
    ];
  }

  const form = $('#form-apoyo');
  const datos = () => Object.fromEntries(['nombre', 'cargo', 'entidad', 'localidad', 'correo'].map((k) => [k, form.elements[k].value]));
  const pintarCarta = () => {
    $('#texto-carta').innerHTML = parrafosCarta(datos())
      .map((p) => `<p>${esc(p)}</p>`)
      .join('') + `<p class="text-gris">Firmado electrónicamente por ${esc(datos().nombre.trim() || '[Nombre y apellidos]')} mediante formulario web.</p>`;
  };
  form.addEventListener('input', pintarCarta);
  pintarCarta();

  $('#rgpd').textContent =
    `Responsable: ${CONFIG.RESPONSABLE}. Finalidad: registrar tu carta de apoyo e incluirla en la solicitud de financiación de la propuesta, y enviarte una copia. ` +
    'Base jurídica: tu consentimiento, que puedes retirar en cualquier momento. Conservación: hasta que se resuelva la convocatoria y termine su justificación; después se borran. ' +
    'No se cederán a terceros salvo al organismo de la convocatoria como parte de la solicitud. ' +
    `Derechos: acceso, rectificación, supresión, oposición, limitación y portabilidad${CONFIG.CONTACT_EMAIL ? ` escribiendo a ${CONFIG.CONTACT_EMAIL}` : ' ante el responsable'}; y reclamación ante la Agencia Española de Protección de Datos.`;

  /* ---------- Validación ---------- */
  function validar() {
    let ok = true;
    for (const k of ['nombre', 'cargo', 'entidad', 'localidad', 'correo']) {
      const el = form.elements[k];
      const valido = el.value.trim() !== '' && (k !== 'correo' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim()));
      el.setAttribute('aria-invalid', String(!valido));
      if (!valido) ok = false;
    }
    const err = $('#error-form');
    if (!ok) {
      err.textContent = 'Revisa los campos marcados: todos son necesarios y el correo debe ser válido.';
    } else if (!form.elements.consentimiento.checked) {
      err.textContent = 'Marca la casilla para confirmar tu apoyo.';
      ok = false;
    }
    err.classList.toggle('hidden', ok);
    return ok;
  }

  /* ---------- PDF de la carta (jsPDF) ---------- */
  const referencia = () => {
    const f = new Date();
    const fecha = f.toISOString().slice(0, 10).replace(/-/g, '');
    const azar = Math.random().toString(36).slice(2, 7).toUpperCase();
    return `GIA-${fecha}-${azar}`;
  };

  function generarPdf(d, ref, fechaUtc) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const ancho = 210;
    const margen = 22;
    const util = ancho - margen * 2;

    // Membrete
    doc.setFillColor(15, 61, 46);
    doc.rect(0, 0, ancho, 30, 'F');
    doc.setTextColor(250, 204, 21);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.text('GanaderIA', margen, 17);
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.text('Gestión ganadera y trámites sin papeleo', margen, 23.5);
    doc.text(`Propuesta presentada a ${CONFIG.CONVOCATORIA}`, ancho - margen, 23.5, { align: 'right' });

    // Título
    doc.setTextColor(20, 32, 27);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(15);
    doc.text('CARTA DE APOYO', margen, 48);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(91, 107, 100);
    doc.text(`Referencia: ${ref}`, margen, 54);

    // Cuerpo
    doc.setTextColor(20, 32, 27);
    doc.setFontSize(11.5);
    let y = 66;
    for (const p of parrafosCarta(d)) {
      const lineas = doc.splitTextToSize(p, util);
      doc.text(lineas, margen, y, { lineHeightFactor: 1.45 });
      y += lineas.length * 11.5 * 0.3528 * 1.45 + 4.5;
    }

    // Firma tipográfica
    y += 6;
    doc.setDrawColor(217, 226, 221);
    doc.line(margen, y, margen + 90, y);
    y += 7;
    doc.setFont('helvetica', 'bolditalic');
    doc.setFontSize(13);
    doc.setTextColor(15, 61, 46);
    doc.text(`Firmado electrónicamente por ${d.nombre.trim()}`, margen, y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(20, 32, 27);
    y += 6;
    doc.text(doc.splitTextToSize(`${d.cargo.trim()} · ${d.entidad.trim()} · ${d.localidad.trim()}`, util), margen, y);

    // Pie de auditoría
    const pie = 270;
    doc.setDrawColor(217, 226, 221);
    doc.line(margen, pie - 6, ancho - margen, pie - 6);
    doc.setFontSize(8.5);
    doc.setTextColor(91, 107, 100);
    const auditoria = [
      `Firma electrónica simple mediante formulario web. ID de referencia: ${ref}`,
      `Fecha y hora (UTC): ${fechaUtc}   ·   Correo del firmante: ${d.correo.trim()}`,
      CONFIG.CONTACT_EMAIL ? `Contacto del proyecto: ${CONFIG.CONTACT_EMAIL}` : 'Documento generado por la web de la propuesta GanaderIA.',
    ];
    doc.text(auditoria, margen, pie, { lineHeightFactor: 1.5 });
    return doc;
  }

  /* ---------- Envío ---------- */
  let ultimoPdf = null;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validar()) return;
    const boton = $('#boton-apoyar');
    boton.disabled = true;
    boton.textContent = 'Generando tu carta…';
    const d = datos();
    const ref = referencia();
    const fechaUtc = new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
    let enviado = false;
    let error = '';
    try {
      const doc = generarPdf(d, ref, fechaUtc);
      ultimoPdf = { doc, nombre: `carta-apoyo-GanaderIA-${ref}.pdf` };
      if (CONFIG.WEBHOOK_URL) {
        const pdfBase64 = doc.output('datauristring').split(',')[1];
        // text/plain evita la comprobación previa CORS que Apps Script no responde.
        const r = await fetch(CONFIG.WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ ...d, referencia: ref, fechaUtc, pdfBase64, origen: location.href }),
        });
        const j = await r.json().catch(() => ({}));
        enviado = r.ok && j.ok !== false;
        if (!enviado) error = j.error || 'No se pudo registrar.';
      }
    } catch (err) {
      error = err && err.message ? err.message : 'Error inesperado';
    }
    mostrarConfirmacion(d, ref, enviado, error);
    if (enviado) cargarRecuento();
  });

  function mostrarConfirmacion(d, ref, enviado, error) {
    const caja = $('#confirmacion');
    const modoDemo = !CONFIG.WEBHOOK_URL;
    caja.innerHTML = `
      <div class="aparece flex flex-col gap-4">
        <div class="flex h-14 w-14 items-center justify-center rounded-full ${enviado ? 'bg-ia' : 'bg-amarillo'} text-2xl font-extrabold ${enviado ? 'text-white' : 'text-marca'}">✓</div>
        <h3 class="text-2xl font-extrabold">${enviado ? '¡Gracias por tu apoyo!' : 'Tu carta está lista'}</h3>
        <p>Código de referencia: <b class="font-mono text-ia">${esc(ref)}</b></p>
        ${
          enviado
            ? `<p class="text-gris">Hemos registrado tu carta y te enviaremos una copia a <b>${esc(d.correo)}</b>.</p>`
            : modoDemo
              ? '<p class="rounded-xl bg-amarillo/30 p-3 text-sm"><b>Modo demostración:</b> la carta se ha generado en tu navegador pero <b>no se ha enviado</b> a ningún sitio. Puedes descargarla para comprobar cómo queda.</p>'
              : `<p class="rounded-xl bg-red-50 p-3 text-sm text-alerta"><b>No se ha podido enviar</b> (${esc(error)}). Descarga tu carta y vuelve a intentarlo más tarde.</p>`
        }
        <button type="button" id="descargar-carta" class="flex min-h-12 items-center justify-center rounded-2xl ${enviado ? 'border border-linea' : 'bg-marca text-amarillo'} px-5 font-bold">Descargar mi carta (PDF)</button>
        <button type="button" id="otra-carta" class="self-start text-sm font-semibold text-ia underline">Firmar otra carta</button>
      </div>`;
    form.classList.add('hidden');
    caja.classList.remove('hidden');
    $('#descargar-carta').addEventListener('click', () => ultimoPdf && ultimoPdf.doc.save(ultimoPdf.nombre));
    $('#otra-carta').addEventListener('click', () => {
      form.reset();
      pintarCarta();
      const boton = $('#boton-apoyar');
      boton.disabled = false;
      boton.textContent = 'Apoyar Solicitud';
      caja.classList.add('hidden');
      form.classList.remove('hidden');
    });
    caja.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  /* ---------- Prueba social: solo con datos reales del webhook ---------- */
  async function cargarRecuento() {
    if (!CONFIG.WEBHOOK_URL) return;
    try {
      const r = await fetch(`${CONFIG.WEBHOOK_URL}?accion=recuento`);
      const j = await r.json();
      if (!j || typeof j.total !== 'number' || j.total < 1) return;
      const caja = $('#prueba-social');
      const sectores = j.sectores && typeof j.sectores === 'object' ? Object.entries(j.sectores).filter(([, n]) => n > 0) : [];
      caja.innerHTML = `<p class="text-3xl font-extrabold text-amarillo">${j.total}</p>
        <p class="text-white/85">${j.total === 1 ? 'carta de apoyo firmada' : 'cartas de apoyo firmadas'}</p>
        ${sectores.length ? `<p class="mt-2 text-sm text-white/70">${sectores.map(([s, n]) => `${esc(s)}: ${n}`).join(' · ')}</p>` : ''}`;
      caja.classList.remove('hidden');
    } catch {
      /* sin recuento: no se muestra nada */
    }
  }
  cargarRecuento();
})();
