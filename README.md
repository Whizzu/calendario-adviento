# Calendario de Adviento

Una web interactiva con 24 sorpresas de adviento. Cada puerta permanece bloqueada hasta su día de diciembre y una cuenta atrás indica cuánto falta para el siguiente regalo.

**Web publicada:** [https://whizzu.github.io/calendario-adviento/](https://whizzu.github.io/calendario-adviento/)

## Características

- Pantalla de inicio con la carta original: hay que pulsar «Ya leí el mensaje» para poder abrir cualquier puerta (se recuerda por año en `localStorage`).
- 24 puertas con desbloqueo diario a medianoche (hora local del dispositivo).
- Los regalos de días pasados se pueden volver a abrir.
- Cuenta atrás en días, horas, minutos y segundos hasta el siguiente regalo.
- Los regalos abiertos se guardan en `localStorage`, por lo que se recuerdan al recargar.
- Día 2: álbum «Caza de colores» en forma de libro abierto (lomo, marcador y dos páginas) con las 14 fotos de la carpeta del escritorio, botón «La gran sorpresa» y un sonido de pedo sintetizado al revelar el `jeje.jpeg`. Tocar una foto la abre en grande y revuelve todos los colores y las fotos entre las dos páginas.
- Diseño responsive, animaciones suaves, nieve y confeti.
- Accesible con teclado, etiquetas `aria` y soporte para `prefers-reduced-motion`.
- El regalo 1 es una carta nueva («Querida Ale…») con diseño de papel, cinta, sello y firma; la carta original se muestra en la pantalla de inicio.
- El regalo 3 incluye **LabLira 8-Bit**, un juego de lógica bioquímica jugable dentro del modal.
- El regalo 4 es un cupón personal para canjear una prenda en Lefties.
- Lógica de fechas separada y cubierta por tests.
- Diseño «El laboratorio de invierno de la tortuga»: guirnalda navideña, retícula molecular, burbujas de reactivo y tortugas marinas animadas que nadan por el fondo.

## Diseño

La estética mezcla tres ideas sin usar imágenes externas:

- **Navidad:** verde pino, dorado, guirnalda de luces, copos y tortugas marinas que cruzan la pantalla.
- **Química:** retícula de enlaces en el fondo, matraz en la cuenta atrás, marcos hexagonales en las puertas y burbujas en la barra de progreso.
- **Tortugas:** varias tortugas marinas dibujadas en SVG nadan en bucle por el fondo, con las aletas en movimiento y distintos tonos de caparazón.
- **Regalos:** cada puerta muestra un paquete envuelto diferente: ocho combinaciones de papel y lazo, doce tamaños y una leve inclinación que cambia con el día. Los abiertos llevan una marca de verificación.

Todo se dibuja con HTML, CSS y SVG en línea, así que sigue sin haber dependencias de imágenes ni recursos externos.

## Puesta en marcha

Requiere Node.js 20.19+ o 22.12+.

```bash
npm install
npm run https     # crea los certificados locales (solo la primera vez)
npm run dev
```

Abre `https://localhost:5173`.

> No abras `index.html` con doble clic: el proyecto usa módulos ES y necesita un servidor local. `npm run dev` o la extensión Live Server de VS Code funcionan correctamente.

### HTTPS y seguridad

El servidor de desarrollo y el de producción sirven por HTTPS con cifrado TLS 1.3. Los certificados se generan en `certs/` con una autoridad local propia y HTTPS está activo automáticamente si esa carpeta existe.

La primera vez, el navegador avisará de que el certificado no es de confianza. Para quitar el aviso, importa la autoridad local en tu usuario de Windows (no requiere permisos de administrador):

```powershell
Import-Certificate -FilePath ".\certs\local-ca.cer" -CertStoreLocation "Cert:\CurrentUser\Root"
```

Cierra y vuelve a abrir el navegador. Para dejar de confiar en ella:

```powershell
Get-ChildItem "Cert:\CurrentUser\Root" | Where-Object { $_.Subject -like "*Calendario de Adviento*" } | Remove-Item
```

Regenerar los certificados (por ejemplo, si caducan en 13 meses):

```bash
npm run https:force
```

Además, cada respuesta incluye cabeceras de seguridad:

| Cabecera | Valor | Para qué |
|---|---|---|
| `Content-Security-Policy` | solo recursos propios, fuentes de Google | evita inyectar scripts o estilos externos |
| `X-Content-Type-Options` | `nosniff` | impide adivinar tipos MIME |
| `X-Frame-Options` / `frame-ancestors` | `SAMEORIGIN` / `'self'` | impide embeber la página desde otros sitios, pero permite el juego del día 3 en un iframe propio |
| `Referrer-Policy` | `no-referrer` | no filtra la URL a terceros |
| `Permissions-Policy` | cámara, micro, ubicación, pago y USB bloqueados | limita APIs sensibles |
| `Cross-Origin-Opener-Policy` | `same-origin` | aísla la página de otras ventanas |

La web no tiene servidor ni base de datos: no envía datos a ninguna parte, no usa cookies y no carga analítica. Lo único que guarda es el progreso del calendario en `localStorage` del propio navegador.

### Otros comandos

```bash
npm run build    # genera la versión de producción en dist/
npm run preview  # sirve la versión compilada por HTTPS en https://localhost:4173
npm test         # ejecuta los tests de la lógica de fechas
npm run https    # crea o reutiliza los certificados locales
```

## Cómo funciona

- **Antes de diciembre:** todas las puertas están bloqueadas y la cuenta atrás apunta al 1 de diciembre.
- **Del 1 al 24 de diciembre:** se desbloquea un regalo por día. El día actual se resalta y la cuenta atrás apunta a la siguiente puerta.
- **Después del 24:** los 24 regalos quedan disponibles y la cuenta atrás apunta al 1 de diciembre del año siguiente.
- **En enero:** el calendario vuelve a empezar y todas las puertas se bloquean hasta el próximo diciembre.

La fecha se calcula con la hora local del navegador.

### Dónde se guarda el progreso

Cada regalo abierto se anota en `localStorage` bajo la clave `advent-opened-<año>`, como una lista de días:

```js
localStorage.getItem("advent-opened-2026"); // "[4,5]"
```

- Se guarda solo el número de día, porque los regalos son fijos en el código.
- Al recargar, al cerrar el navegador o al volver días después, las puertas abiertas siguen marcadas con su regalo.
- El progreso es por año: en enero el calendario arranca vacío para la temporada nueva.
- Se sincroniza entre pestañas abiertas a la vez.
- Es local a ese navegador y ese perfil: no viaja al móvil ni a otro equipo, y se pierde si borras los datos del sitio. Si quieres progreso compartido entre dispositivos haría falta un servidor y una cuenta.

## Estructura

```text
calendario-adviento/
├─ index.html               # Estructura de la página
├─ css/
│  └─ styles.css            # Diseño, animaciones y responsive
├─ js/
│  ├─ advent-logic.js       # Reglas de fechas y desbloqueo
│  └─ app.js                # Interfaz, cuenta atrás y modal
├─ tests/
│  └─ advent-logic.test.js  # Tests con node:test
├─ scripts/
│  └─ setup-https.mjs       # Genera la autoridad local y el certificado
├─ certs/                   # Certificados locales (no se versionan)
├─ assets/
│  └─ favicon.svg
├─ public/
│  └─ games/
│     └─ lablira/            # LabLira 8-Bit (HTML/CSS/JS, sin dependencias)
│        ├─ index.html
│        ├─ style.css
│        ├─ game.js
│        └─ README.md
├─ vite.config.js           # HTTPS y cabeceras de seguridad
└─ package.json
```

## Personalización

### Cambiar los regalos

Edita el array `GIFTS` al principio de `js/app.js`. Cada regalo tiene:

```js
{
  icon: "☕",
  title: "Chocolate a fuego lento",
  text: "Prepara una taza de chocolate caliente..."
}
```

Campos opcionales:

- `dayLabel`: sustituye el rótulo `Regalo NN · fecha` (usado por la carta del día 1).
- `html`: contenido HTML propio; se muestra en vez del texto por defecto.
- `game: true`: abre el modal en modo juego, con más espacio y sin la cinta decorativa.
- `coupon: true`: da al HTML forma de cupón, con la nueva variante visual del día 4.

Para añadir otro juego, copia sus archivos en `public/games/<nombre>/` y usa un iframe con `src="games/<nombre>/index.html"` en el campo `html`. Las cabeceras permiten marcos del mismo origen.

### Cambiar los colores

La paleta está tomada de una fotografía: el cacao del cabello, la avellana de los ojos, la arena de la piel, el rubor de los labios y el marfil del vestido. Las variables están en `:root`, al inicio de `css/styles.css`:

```css
--cocoa: #241a17;      /* cabello, fondo profundo */
--hair: #433730;
--hazel: #6b5348;      /* ojos */
--rosewood: #98635a;   /* labios */
--skin: #c5a18b;       /* piel */
--skin-light: #e8c4b6;
--ivory: #f7ece4;      /* vestido */
--ivory-cloth: #f0f1ee;
```

Las puertas disponibles usan un degradado de marfil a piel, el día actual se ilumina en tono rubor y la cinta superior del regalo recorre toda la paleta. Los últimos cinco puntos del pie muestran esos mismos tonos.

El rediseño añade `--pine`, `--gold`, `--gold-soft`, `--mint` y `--mint-glow` para el laboratorio de invierno; se suman a la paleta original sin sustituirla.

### Cambiar las reglas de desbloqueo

Toda la lógica de fechas está en `js/advent-logic.js` y tiene tests en `tests/advent-logic.test.js`. Si modificas las reglas, ejecuta `npm test` para comprobar los casos principales.
