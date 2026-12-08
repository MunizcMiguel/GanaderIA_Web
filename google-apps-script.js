/**
 * GanaderIA · Recepción de cartas de apoyo (Google Apps Script).
 *
 * Copiar este archivo en un proyecto de Apps Script, rellenar la CONFIGURACIÓN y desplegarlo como
 * «Aplicación web» (Ejecutar como: yo · Quién tiene acceso: cualquier usuario). La URL /exec que da el despliegue
 * es la WEBHOOK_URL de web-pmv/app.js. Ver README_DESPLIEGUE.md.
 *
 * - doPost: recibe los datos y el PDF (Base64), guarda el PDF en Drive, añade una fila a la hoja y envía
 *   al firmante un acuse de recibo con su carta adjunta.
 * - doGet?accion=recuento: devuelve el número de cartas (y por sector) para la prueba social de la web.
 */

// ===== CONFIGURACIÓN =====
const ID_HOJA = ''; // ID de la hoja de cálculo (parte de la URL entre /d/ y /edit)
const ID_CARPETA = ''; // ID de la carpeta de Drive donde guardar los PDF
const NOMBRE_PROYECTO = 'GanaderIA';
const CORREO_RESPUESTA = ''; // opcional: dirección «responder a» de los acuses
// =========================

const CABECERA = ['Fecha (UTC)', 'Referencia', 'Nombre', 'Cargo / Rol', 'Explotación / Entidad / Empresa', 'Localidad / Provincia', 'Correo', 'Sector', 'PDF', 'Origen'];

function hoja_() {
  const h = SpreadsheetApp.openById(ID_HOJA).getSheets()[0];
  if (h.getLastRow() === 0) h.appendRow(CABECERA);
  return h;
}

/** Sector aproximado a partir del cargo (solo para el recuento). */
function sector_(cargo) {
  const c = String(cargo || '').toLowerCase();
  if (/veterin|t[eé]cnic/.test(c)) return 'Veterinarios y técnicos';
  if (/cooperat|\bads\b|agrupaci/.test(c)) return 'Cooperativas y ADS';
  if (/asociaci|criador|oca|administraci|consejer|oficina comarcal/.test(c)) return 'Asociaciones y administración';
  if (/empresa|gerente|comercial|director/.test(c)) return 'Empresas del sector';
  if (/ganader|titular|explotaci/.test(c)) return 'Ganaderos';
  return 'Otros';
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    const campos = ['nombre', 'cargo', 'entidad', 'localidad', 'correo', 'referencia', 'fechaUtc', 'pdfBase64'];
    for (const k of campos) if (!d[k] || String(d[k]).trim() === '') return json_({ ok: false, error: 'Falta ' + k });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.correo)) return json_({ ok: false, error: 'Correo no válido' });

    const bytes = Utilities.base64Decode(d.pdfBase64);
    const nombrePdf = 'carta-apoyo-' + NOMBRE_PROYECTO + '-' + d.referencia + '.pdf';
    const pdf = Utilities.newBlob(bytes, 'application/pdf', nombrePdf);
    const archivo = DriveApp.getFolderById(ID_CARPETA).createFile(pdf);

    hoja_().appendRow([d.fechaUtc, d.referencia, d.nombre, d.cargo, d.entidad, d.localidad, d.correo, sector_(d.cargo), archivo.getUrl(), d.origen || '']);

    const opciones = { name: NOMBRE_PROYECTO, attachments: [pdf] };
    if (CORREO_RESPUESTA) opciones.replyTo = CORREO_RESPUESTA;
    MailApp.sendEmail(
      d.correo,
      'Tu carta de apoyo a ' + NOMBRE_PROYECTO + ' (' + d.referencia + ')',
      'Hola, ' + d.nombre + ':\n\n' +
        'Gracias por apoyar la propuesta ' + NOMBRE_PROYECTO + '. Hemos registrado tu carta con la referencia ' + d.referencia +
        ' (' + d.fechaUtc + '). Te adjuntamos una copia en PDF.\n\n' +
        'Este apoyo no implica ningún compromiso económico. Si quieres retirarlo o ejercer tus derechos sobre tus datos, responde a este correo.\n\n' +
        'Un saludo,\nEquipo ' + NOMBRE_PROYECTO,
      opciones,
    );
    return json_({ ok: true, referencia: d.referencia });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}

function doGet(e) {
  if (!e || !e.parameter || e.parameter.accion !== 'recuento') return json_({ ok: true });
  const h = hoja_();
  const filas = Math.max(0, h.getLastRow() - 1);
  const sectores = {};
  if (filas > 0) {
    h.getRange(2, 8, filas, 1)
      .getValues()
      .forEach(function (f) {
        sectores[f[0]] = (sectores[f[0]] || 0) + 1;
      });
  }
  return json_({ ok: true, total: filas, sectores: sectores });
}
