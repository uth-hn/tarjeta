# Tarjeta de cumpleaños para Juan

Tarjeta digital interactiva hecha con HTML, CSS y JavaScript puro. No requiere instalación, compilación, servidor ni conexión a internet.

## Cómo abrirla en su computadora

Haga doble clic en `index.html`. Se abrirá en su navegador (Chrome, Edge, Firefox o Safari actualizados). Suba el volumen y presione **Abrir mi sorpresa**.

## Archivos

| Archivo | Contenido |
|---|---|
| `index.html` | Estructura y textos |
| `style.css` | Diseño, colores y adaptación a móviles |
| `script.js` | Animaciones, música y botones |
| `juan.png` | Fotografía original |
| `Rey.mp3` | Canción original |
| `fuente-titulos.woff2`, `fuente-textos.woff2` | Tipografías Chonburi y Bricolage Grotesque |
| `README.md` | Este documento |

Todos los archivos deben permanecer juntos en la misma carpeta y conservar su nombre exacto. GitHub distingue mayúsculas de minúsculas: `Rey.mp3` y `rey.mp3` son archivos distintos.

## Antes de publicar

Un sitio en GitHub Pages es público: cualquier persona con el enlace puede ver la fotografía y descargar la canción. Confirme lo siguiente:

- [ ] Juan autoriza que su fotografía esté en internet.
- [ ] Se cuenta con los derechos o permisos para distribuir públicamente `Rey.mp3`.

Si no dispone de permiso para la canción, sustituya `Rey.mp3` por un audio de uso libre con el mismo nombre.

## Publicación en GitHub Pages

1. Inicie sesión en <https://github.com> (o cree una cuenta gratuita).
2. Presione **+** y luego **New repository**. Escriba un nombre, por ejemplo `tarjeta-juan`, seleccione **Public** y presione **Create repository**.
3. En la página del repositorio vacío, elija **uploading an existing file**. Arrastre **los archivos que están dentro de la carpeta**, no la carpeta misma.
4. Verifique que en la lista aparezcan `index.html`, `style.css`, `script.js`, `juan.png`, `Rey.mp3` y las dos fuentes. Presione **Commit changes**.
5. Abra **Settings** y, en el menú lateral, **Pages**.
6. En **Build and deployment**, seleccione **Deploy from a branch**. Elija la rama **main** y la carpeta **/ (root)**. Presione **Save**.
7. Espere uno o dos minutos y actualice la página. Aparecerá el enlace, con esta forma:
   `https://SU-USUARIO.github.io/tarjeta-juan/`
8. Abra el enlace en una computadora y en un teléfono. Compruebe la fotografía, la música y las animaciones.
9. Comparta el enlace. El botón **Compartir tarjeta** funcionará a partir de este momento.

Para retirar la tarjeta, elimine el repositorio o desactive Pages en **Settings → Pages**.

## Personalización

- **Textos:** edítelos en `index.html`.
- **Colores:** están al inicio de `style.css`, en la sección `:root`.
- **Fotografía:** reemplace `juan.png` por otra con el mismo nombre. La original mide 231 × 283 píxeles; una versión más grande se verá más nítida. Si cambia la proporción, actualice `width` y `height` en la etiqueta `<img>` de `index.html`.
- **Buscadores:** la página solicita no aparecer en Google ni en otros buscadores (`noindex`). Esto no la hace privada.

## Si algo no funciona

| Situación | Solución |
|---|---|
| La música no inicia | Presione **Reproducir**; algunos navegadores bloquean el sonido automático. En iPhone, revise el interruptor de silencio. |
| «Música no disponible» | Verifique que `Rey.mp3` esté junto a `index.html`, con ese nombre exacto. |
| No hay animaciones | El dispositivo tiene activada la opción «Reducir movimiento»; la tarjeta la respeta y muestra una versión estática. |
| El enlace muestra error 404 | Espere unos minutos y confirme que `index.html` esté en la raíz del repositorio, no dentro de una subcarpeta. |

## Licencias

Las tipografías Chonburi (© 2015 Cadson Demak) y Bricolage Grotesque (© 2022 The Bricolage Grotesque Project Authors) se distribuyen bajo la SIL Open Font License 1.1: <https://openfontlicense.org>.
