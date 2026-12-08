# GanaderIA · Web del PMV y cartas de apoyo

Web estática (HTML + Tailwind por CDN + JavaScript sin frameworks) que presenta la propuesta GanaderIA, deja probar
el producto y recoge cartas de apoyo firmadas electrónicamente. No necesita servidor: se abre `index.html`.

| Archivo | Qué es |
|---|---|
| `index.html`, `styles.css` | La página: portada, reto y objetivos, vídeo + demo, equipo promotor y carta de apoyo |
| `app.js` | Configuración (`CONFIG`), texto de la carta, PDF con jsPDF y envío al webhook |
| `google-apps-script.js` | Código para Google Apps Script (Drive + Sheets + correo de acuse) |
| `assets/logos/` | Marcadores con siglas (sin logos reales) |

## PMV elegido y decisiones

**PMV: la propia aplicación GanaderIA Lite publicada**, sin copias. La sección «Demo» la muestra en vivo dentro de un
marco de móvil (pantallas anchas) y con el botón «Abrir GanaderIA Lite en pantalla completa» (en el móvil). Así solo hay
una versión de la app y la demo siempre es la última.

- **Única versión de GanaderIA Lite**: el código está en `GanaderIA_Lite/` de este repositorio (versión de
  desarrollo) y la versión publicada es <https://munizcmiguel.github.io/GanaderIA_Lite/>. Esta web solo la enlaza.
- La app ya viene con una ganadería de ejemplo cargada (vacas, crotales libres, ventas y bajas en curso, cuaderno de
  explotación), que el visitante puede cambiar: los datos se quedan en su navegador.
- La web propone tres pruebas: dictar «Ha parido la 4521 una ternera frisona» con el micrófono, ver una venta en
  Movimientos y anotar un abonado en el Cuaderno de explotación.

**Cartas de apoyo («cero fricción»)**

- 5 campos, botón único **«Apoyar Solicitud»**, una sola casilla (apoyo + uso en la solicitud + tratamiento de datos)
  y el texto exacto de la carta en un desplegable que se rellena mientras se escribe.
- Dos llamadas a la acción en la portada y otra al final de la demo, justo cuando el visitante ha visto la utilidad.
- Sin descargas, sin firma dibujada: el PDF (membrete, texto, «Firmado electrónicamente por…» y pie de auditoría con
  referencia, fecha y hora UTC y correo) se genera en el navegador.
- Se presenta como **firma electrónica simple mediante formulario web**; la carta indica que el apoyo no implica
  compromiso económico.
- La prueba social (número de cartas y sectores) **solo** aparece con datos reales del webhook (`doGet?accion=recuento`).
- **Modo demo**: con `WEBHOOK_URL` vacía no se envía nada; se genera el PDF, se avisa de que no se ha enviado y se
  ofrece descargarlo.

## Conectar el webhook (Google Apps Script) en 3 pasos

1. Crea una **hoja de cálculo** y una **carpeta de Drive**. En [script.google.com](https://script.google.com) crea un
   proyecto, pega `google-apps-script.js` y rellena `ID_HOJA` e `ID_CARPETA` (y, si quieres, `CORREO_RESPUESTA`).
2. **Implementar → Nueva implementación → Aplicación web**: *Ejecutar como: yo*; *Quién tiene acceso: cualquier
   usuario*. Autoriza los permisos (Drive, Hojas, Gmail) y copia la URL que termina en `/exec`.
3. En `app.js` pon esa URL en `CONFIG.WEBHOOK_URL` y rellena `CONTACT_EMAIL`. Firma una carta de prueba y comprueba
   la fila, el PDF en Drive y el correo de acuse.

## Publicar y completar

- **Publicar**: sube la carpeta `web-pmv/` tal cual a GitHub Pages, Cloudflare Pages o Vercel (sitio estático, sin
  compilación). Debe servirse por **https**.
- **Vídeo**: en `index.html`, dentro de `#video-pitch`, sustituye el marcador por
  `<video src="assets/video-pitch.mp4" controls playsinline class="h-full w-full"></video>` o por el `<iframe>` de
  YouTube/Vimeo (hay un ejemplo comentado). En el repositorio hay un vídeo de la versión anterior de la herramienta
  (`presentacion/GanaderIA_Presentacion.mp4`) que podría servir de base, pero no muestra GanaderIA Lite.
- **Tailwind por CDN**: el script de `cdn.tailwindcss.com` es cómodo pero avisa en la consola de que no es para
  producción; para la versión final se puede generar un CSS con Tailwind CLI y quitar el script.
- **Probar en local**: `python -m http.server 5190 -d web-pmv` y abrir `http://localhost:5190` (también funciona
  abriendo `index.html` con doble clic).
- **Logos**: guarda los definitivos en `assets/logos/` (ver `LEEME.md` allí) y añade una tarjeta por entidad en `#equipo`.

## Pendiente antes de publicar

- [ ] **Convocatoria y organismo financiador**: no figuran en la documentación del proyecto. Rellenar
      `CONFIG.CONVOCATORIA` (se muestra como «Propuesta presentada a …»; sin logos ni emblemas del financiador).
- [ ] **Equipo promotor**: la documentación no recoge entidades ni sus papeles. Añadir solo las que hayan confirmado su
      participación; ahora la sección muestra «Entidades por confirmar».
- [ ] **Responsable del tratamiento** (`CONFIG.RESPONSABLE`) y la cláusula de protección de datos: **que los revise el
      delegado de protección de datos** de la entidad coordinadora.
- [ ] `WEBHOOK_URL` y `CONTACT_EMAIL` (vacías ahora: la web está en modo demo).
- [ ] Vídeo pitch y logos definitivos.
- [ ] Revisar el título del proyecto en `CONFIG.PROYECTO` (se usa en la carta).
