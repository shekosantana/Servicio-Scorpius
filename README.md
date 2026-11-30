# Scorpius — Sitio web

Página web del **Centro de Formación Profesional y Humana Scorpius (CFPH)**. Sirve como vitrina de los cursos y manda al visitante a la plataforma de Moodle (`cfphs.com`) para inscribirse.

Esta guía está pensada para que cualquier persona, aunque no sea programadora, pueda editar el contenido sin romper el sitio.

---

## Tabla de contenidos

1. [Cómo ver el sitio en tu computadora](#cómo-ver-el-sitio-en-tu-computadora)
2. [Cómo está organizado el proyecto](#cómo-está-organizado-el-proyecto)
3. [Editar contenido (lo que harás siempre)](#editar-contenido-lo-que-harás-siempre)
   - [Datos de contacto y redes (site.json)](#datos-de-contacto-y-redes-sitejson)
   - [Cursos del catálogo (courses.json)](#cursos-del-catálogo-coursesjson)
   - [Preguntas frecuentes (faqs.json)](#preguntas-frecuentes-faqsjson)
   - [Testimonios (testimonials.json)](#testimonios-testimonialsjson)
   - [Imágenes](#imágenes)
4. [Tareas comunes paso a paso](#tareas-comunes-paso-a-paso)
5. [Cómo publicar el sitio en internet](#cómo-publicar-el-sitio-en-internet)
6. [Si algo sale mal](#si-algo-sale-mal)
7. [Guardar tus cambios con Git](#guardar-tus-cambios-con-git)

---

## Cómo ver el sitio en tu computadora

⚠ **Importante**: este sitio **no funciona si abres `index.html` con doble click**. Aparece un cuadro amarillo explicando el problema. Para verlo correctamente necesitas servirlo con un pequeño programa que simule un servidor web.

### Opción A — Con Python (recomendado, viene en muchas computadoras)

1. Abre la terminal (PowerShell en Windows, Terminal en Mac/Linux).
2. Entra a la carpeta del proyecto. Por ejemplo:
   ```
   cd C:\Users\leon3\Documents\leonardo\Proyectos\Scorpius-LandingPage-main
   ```
3. Escribe esto y dale Enter:
   ```
   python -m http.server 8000
   ```
4. Abre tu navegador en: **http://localhost:8000**
5. Para detener el servidor cuando termines, vuelve a la terminal y presiona `Ctrl + C`.

### Opción B — Con VS Code (si usas el editor Visual Studio Code)

1. Instala la extensión gratuita **"Live Server"** desde el panel de Extensiones.
2. Haz click derecho sobre `index.html` en el explorador de archivos de VS Code.
3. Selecciona **"Open with Live Server"**.
4. Se abrirá tu navegador automáticamente.

### Opción C — Con Node.js

Si tienes Node.js instalado:

```
npx serve
```

y abre la dirección que te muestre.

---

## Cómo está organizado el proyecto

```
Scorpius-LandingPage-main/
├── index.html              ← La página principal del sitio
├── privacy.html            ← Aviso de privacidad
├── README.md               ← Esta guía
├── CLAUDE.md               ← Notas técnicas (no es necesario tocarlo)
│
└── assets/
    ├── css/                ← Estilos visuales (colores, tamaños)
    │   ├── theme.css       ← Colores principales y tipografía
    │   └── styles.css      ← El resto de los estilos
    │
    ├── js/                 ← Comportamiento (carrusel, modal, etc.)
    │   ├── dom.js          ← Ayudante interno (no editar)
    │   ├── site.js         ← Carga datos de contacto
    │   ├── navbar.js       ← Cambia el menú al hacer scroll
    │   ├── courses.js      ← Pinta el catálogo y la ventana de detalle
    │   ├── faqs.js         ← Pinta las preguntas frecuentes
    │   ├── testimonials.js ← Pinta los testimonios
    │   └── contact.js      ← Envío del formulario de contacto
    │
    ├── data/               ← ⭐ AQUÍ VIVE EL CONTENIDO EDITABLE
    │   ├── site.json       ← WhatsApp, email, redes
    │   ├── courses.json    ← Cursos del catálogo
    │   ├── faqs.json       ← Preguntas frecuentes
    │   └── testimonials.json ← Testimonios
    │
    ├── img/                ← Imágenes del sitio
    │   ├── courses/        ← Imágenes de cada curso
    │   ├── testimonials/   ← Fotos de testimonios
    │   ├── instructors/    ← Fotos de instructores
    │   └── LogoMain*.png   ← Logos
    │
    └── video/              ← Videos
        └── Invitación Scorpius.mp4
```

**La carpeta más importante para ti es `assets/data/`**. Ahí vive todo el contenido que puedes editar sin tocar código.

---

## Editar contenido (lo que harás siempre)

Todos los archivos en `assets/data/` son archivos **JSON**. Se abren con cualquier editor de texto plano (Bloc de notas, VS Code, Sublime, etc.).

### Reglas básicas para editar JSON sin romperlo

- Cada campo va entre comillas dobles: `"nombre"`
- Cada valor también, salvo números y `true`/`false`/`null`:
  - Texto: `"Hola mundo"`
  - Número: `1200`
  - Verdadero/falso: `true` o `false`
  - Vacío: `null`
- Entre campos siempre va una coma, **excepto en el último**
- Si necesitas usar comillas dentro de un texto, escríbelas como `\"`. Ejemplo:
  ```
  "quote": "Como dijo el profesor: \"Aprender es transformarse\"."
  ```

> **Tip**: si tu editor tiene resaltado de sintaxis, los errores se ven en rojo. Antes de guardar, revisa que no haya nada subrayado en rojo.

---

### Datos de contacto y redes (`site.json`)

Aquí vive **todo lo que aparece varias veces en el sitio**: WhatsApp, email, dirección, redes sociales.

**Ubicación**: `assets/data/site.json`

**Contenido**:

```json
{
  "whatsapp": {
    "number": "52XXXXXXXXXX",
    "display": "+52 XX XXXX XXXX",
    "defaultMessage": "Hola Scorpius, me interesa uno de sus cursos"
  },
  "email": "cfphscorpius@gmail.com",
  "address": {
    "display": "Garibaldi 1696, Guadalajara, Jalisco, CP 44600"
  },
  "social": {
    "facebook": "https://www.facebook.com/profile.php?id=61561206802483",
    "instagram": "https://www.instagram.com/cfphscorpius/"
  },
  "formspree": {
    "endpoint": "https://formspree.io/f/XXXXXXXX"
  }
}
```

| Campo | Para qué sirve |
|---|---|
| `whatsapp.number` | Número de WhatsApp con código de país, **sin espacios ni símbolos**. Ejemplo: `523312345678` |
| `whatsapp.display` | Cómo se muestra en pantalla. Ejemplo: `+52 33 1234 5678` |
| `whatsapp.defaultMessage` | Mensaje que se pre-llena cuando alguien abre WhatsApp |
| `email` | Correo institucional. Se usa en el formulario de contacto y en el footer |
| `address.display` | Dirección física como se ve en el sitio |
| `social.facebook` | URL completa de la página de Facebook |
| `social.instagram` | URL completa del perfil de Instagram |
| `formspree.endpoint` | URL del servicio que recibe el formulario (ver [Tareas comunes](#tareas-comunes-paso-a-paso)) |

**Si dejas `whatsapp.number` con `XXXXXXXXXX`**, los botones de WhatsApp seguirán funcionando como link, pero llevarán a un número inválido. Reemplazar con número real antes de publicar.

---

### Cursos del catálogo (`courses.json`)

**Ubicación**: `assets/data/courses.json`

Cada curso es un bloque dentro del arreglo `courses`. Para que un curso aparezca en la página, agrégalo a ese arreglo.

**Estructura de un curso**:

```json
{
  "id": "metodologia-investigacion",
  "title": "Diplomado en Metodología de la Investigación",
  "category": "Investigación",
  "shortDescription": "Texto corto, máximo 2 líneas. Se ve en la card.",
  "longDescription": "Texto largo, 3-5 párrafos. Se ve en la ventana de detalle.",
  "objectives": [
    "Primer objetivo",
    "Segundo objetivo",
    "Tercer objetivo"
  ],
  "program": [
    { "module": 1, "title": "Nombre del módulo 1" },
    { "module": 2, "title": "Nombre del módulo 2" }
  ],
  "instructor": {
    "name": "Nombre del instructor",
    "title": "Cargo o título",
    "photo": "assets/img/instructors/nombre.webp",
    "bio": "Una o dos oraciones de biografía."
  },
  "image": "assets/img/courses/metodologia-investigacion.jpeg",
  "duration": "4 módulos · 120 h",
  "modality": "Online con sesiones síncronas",
  "certificate": true,
  "price": {
    "currency": "MXN",
    "enrollment": 299,
    "monthly": 499,
    "months": 4
  },
  "moodleCourseId": null,
  "moodleUrl": null,
  "featured": true
}
```

| Campo | Qué pone aquí |
|---|---|
| `id` | Identificador único, sin espacios ni acentos, todo en minúsculas y con guiones. Ejemplo: `"diseno-instruccional"`. **No lo cambies después de creado, porque rompe enlaces** |
| `title` | Título completo que aparece en la card y la ventana de detalle |
| `category` | Etiqueta corta que aparece sobre la imagen. Ejemplo: `"Investigación"`, `"Pedagogía"` |
| `shortDescription` | Descripción de máximo 140 caracteres, visible en la card |
| `longDescription` | Descripción larga, solo visible al abrir la ventana de detalle |
| `objectives` | Lista de objetivos de aprendizaje (3-6) |
| `program` | Lista de módulos del programa |
| `instructor` | Datos del instructor. Si no tienes foto, déjala vacía: `"photo": ""` |
| `image` | Ruta a la imagen del curso. Debe estar dentro de `assets/img/courses/`. Si la dejas vacía, se muestra un fondo de color de respaldo |
| `duration` | Duración en texto libre. Ejemplo: `"6 semanas"`, `"4 módulos"` |
| `modality` | Modalidad en texto libre. Ejemplo: `"Online"`, `"Online con sesiones síncronas"` |
| `certificate` | `true` muestra el sello de certificación; `false` lo oculta |
| `price.currency` | Código de moneda. Ejemplo: `"MXN"`, `"USD"` |
| `price.enrollment` | Cuota de inscripción inicial (número). Ejemplo: `299` |
| `price.monthly` | Monto de cada mensualidad (número). Ejemplo: `499` |
| `price.months` | Cantidad de mensualidades (número). Ejemplo: `4` |
| `price.amount` | (Legado) Precio en un solo pago. Solo usar si NO hay `enrollment` ni `monthly`/`months`. Ejemplo: `1200` |
| `moodleCourseId` | Número de ID del curso dentro de Moodle. Si lo pones, el sitio arma la URL automática: `cfphs.com/course/view.php?id=<aquí va>` |
| `moodleUrl` | URL completa y específica del curso en Moodle. **Si la pones, tiene prioridad** sobre `moodleCourseId` |
| `featured` | `true` o `false`. Por ahora no afecta la vista, pero está reservado para destacar cursos a futuro |

**¿Cómo se muestra el precio en pantalla?**

El sitio soporta dos modelos de cobro y solo muestra lo que esté configurado:

| Combinación en el JSON | Cómo se ve en la card | Cómo se ve en el modal |
|---|---|---|
| `enrollment` + `monthly` + `months` (caso actual) | `$499 / mes` <br> `4 pagos + inscripción $299` | Tabla con Inscripción, Mensualidades y Total |
| Solo `monthly` + `months` | `$499 / mes` <br> `4 pagos` | Solo mensualidades + total |
| Solo `enrollment` | `Inscripción $299` (sin subtítulo) | Solo el renglón de inscripción |
| Solo `amount` (legado) | `$1,200` <br> `acceso completo` | Solo el renglón "Pago único" |
| Nada configurado | Bloque oculto | Sección "Plan de pagos" oculta |

**El total se calcula automáticamente** a partir de los campos disponibles:
- `enrollment + (monthly × months)` cuando ambos están
- `monthly × months` cuando no hay inscripción
- `amount` para el modelo legado

Esto significa que si quieres cambiar el modelo de cobro de un curso, solo edita el bloque `price` y el sitio se reorganiza solo. **No hay que tocar HTML ni JS**.

**¿Cómo decide el sitio a dónde mandar al visitante cuando da click en "Inscribirme en Moodle"?**

Mira los campos en este orden:

1. Si `moodleUrl` tiene una URL completa, la usa.
2. Si no, y `moodleCourseId` tiene un número, arma: `https://cfphs.com/course/view.php?id=<número>`.
3. Si ninguno está puesto, lleva al inicio de Moodle: `https://cfphs.com/index.php`.

---

### Preguntas frecuentes (`faqs.json`)

**Ubicación**: `assets/data/faqs.json`

Cada pregunta es un bloque con dos campos:

```json
{
  "question": "¿Pregunta del visitante?",
  "answer": "Respuesta clara y breve."
}
```

Para **agregar** una nueva pregunta, copia un bloque, pégalo dentro del arreglo y cambia los textos. **No olvides la coma** entre bloques.

Para **quitar** una pregunta, borra el bloque completo (incluyendo la coma del bloque anterior si era el último).

**Plantilla con `_example`**: al final del archivo hay un bloque con `"_example": true`. Esa entrada **nunca se muestra** en el sitio, es solo una plantilla para que veas la estructura. Cópiala cuando quieras crear una nueva pregunta y borra la línea `"_example": true,`.

---

### Testimonios (`testimonials.json`)

**Ubicación**: `assets/data/testimonials.json`

Si el arreglo está vacío o todas las entradas tienen `"_example": true`, **la sección entera no aparece en el sitio**. Es seguro arrancar sin testimonios.

Estructura de un testimonio:

```json
{
  "id": "t-001",
  "name": "Nombre y Apellido",
  "course": "Diplomado en X",
  "photo": "assets/img/testimonials/t-001.webp",
  "quote": "Cita del alumno entre comillas."
}
```

| Campo | Qué pone aquí |
|---|---|
| `id` | Identificador único. Por convención: `t-001`, `t-002`, etc. |
| `name` | Nombre y apellido del alumno |
| `course` | Curso que tomó |
| `photo` | Ruta a la foto. Si está vacía (`""`), se muestra la inicial del nombre sobre fondo navy |
| `quote` | La cita, 2-3 líneas máximo |

Para que la sección **aparezca**, agrega al menos un testimonio **sin** la línea `"_example": true`.

---

### Imágenes

Las imágenes viven en `assets/img/`. Hay tres carpetas según el uso:

| Carpeta | Para qué |
|---|---|
| `assets/img/courses/` | Imágenes de cada curso. Tamaño recomendado: **1200×675 px** (proporción 16:9). Formato `.webp` o `.jpeg` |
| `assets/img/testimonials/` | Fotos de alumnos para testimonios. Cuadradas, mínimo 200×200 px |
| `assets/img/instructors/` | Fotos de instructores. Cuadradas, mínimo 200×200 px |

**Para agregar una imagen**:
1. Copia el archivo a la carpeta correspondiente.
2. Renómbralo a algo sencillo, sin espacios ni acentos. Ejemplo: `metodologia-investigacion.jpeg`.
3. Pon la ruta completa en el JSON correspondiente. Ejemplo: `"image": "assets/img/courses/metodologia-investigacion.jpeg"`.

---

## Tareas comunes paso a paso

### Agregar un nuevo curso

1. Decide un `id` corto, sin espacios. Ejemplo: `"nuevo-curso"`.
2. Si tienes la imagen, cópiala a `assets/img/courses/` con el mismo nombre que el id. Ejemplo: `nuevo-curso.jpeg`.
3. Abre `assets/data/courses.json`.
4. Copia el bloque completo de un curso existente (desde `{` hasta `}`).
5. Pégalo dentro del arreglo `courses`, antes del cierre `]`.
6. **Agrega una coma `,`** entre el bloque anterior y el nuevo.
7. Cambia los valores: id, título, descripciones, precio, etc.
8. Guarda el archivo y refresca el navegador.

### Cambiar el precio de un curso

1. Abre `assets/data/courses.json`.
2. Busca el curso por su título.
3. Cambia los números dentro del bloque `"price"` según el modelo que necesites:

   **Modelo con inscripción + mensualidades** (el que usamos hoy):
   ```json
   "price": {
     "currency": "MXN",
     "enrollment": 299,
     "monthly": 499,
     "months": 4
   }
   ```

   **Modelo con solo mensualidades** (sin inscripción):
   ```json
   "price": { "currency": "MXN", "monthly": 499, "months": 4 }
   ```

   **Modelo de pago único** (un solo pago, sin partes):
   ```json
   "price": { "currency": "MXN", "amount": 1200 }
   ```

4. Guarda y refresca.

> Tip: si dejas alguno de los campos en blanco o borrado, **simplemente no se muestra**. Por ejemplo, si quitas `enrollment`, la inscripción desaparece de la card y del modal sin romper nada.

### Cambiar el número de WhatsApp

1. Abre `assets/data/site.json`.
2. Cambia `whatsapp.number` por el número real, **solo dígitos, con código de país, sin espacios**. Ejemplo: `523312345678`.
3. Cambia `whatsapp.display` por cómo quieres que se vea en pantalla. Ejemplo: `+52 33 1234 5678`.
4. Guarda y refresca.

### Agregar un testimonio real (y que la sección aparezca)

1. Abre `assets/data/testimonials.json`.
2. Borra los dos bloques que tienen `"_example": true`.
3. Pega tu nuevo testimonio dentro del arreglo `testimonials`:
   ```json
   {
     "id": "t-001",
     "name": "María López",
     "course": "Diplomado en Metodología de la Investigación",
     "photo": "",
     "quote": "El curso me dio bases sólidas para mi tesis."
   }
   ```
4. Si tienes la foto, cópiala a `assets/img/testimonials/t-001.webp` y cambia `"photo"` a esa ruta.
5. Guarda y refresca.

### Cambiar los colores principales

1. Abre `assets/css/theme.css`.
2. En la parte de arriba verás líneas como:
   ```
   --navy-700: #0B3077;
   --amber-500: #F59E0B;
   ```
3. Cambia el código de color hexadecimal (lo que empieza con `#`).
4. Guarda y refresca.

> Tip: para conseguir códigos hexadecimales fácilmente, usa [coolors.co](https://coolors.co) o cualquier paleta de colores online.

### Configurar el formulario de contacto (para que llegue al correo)

El formulario manda los mensajes a un servicio llamado **Formspree** (gratis, sin instalación).

1. Entra a [formspree.io](https://formspree.io) y crea una cuenta gratuita.
2. Crea un nuevo formulario y enlázalo a tu correo `cfphscorpius@gmail.com`.
3. Formspree te dará una URL parecida a: `https://formspree.io/f/abcd1234`.
4. Abre `assets/data/site.json`.
5. Cambia `formspree.endpoint` por esa URL.
6. Guarda y refresca.

Mientras no configures Formspree, el formulario abrirá el cliente de correo del visitante con los datos pre-llenados.

### Vincular un curso del sitio con uno específico de Moodle

1. Entra a tu Moodle como administrador.
2. Abre el curso al que quieres vincular.
3. Mira la URL del navegador. Verás algo como `https://cfphs.com/course/view.php?id=7`. Anota el número (en este caso `7`).
4. Abre `assets/data/courses.json`.
5. En el curso correspondiente, cambia `"moodleCourseId": null` por el número. Ejemplo: `"moodleCourseId": 7`.
6. Guarda y refresca. Ahora "Inscribirme en Moodle" lleva al curso correcto.

---

## Cómo publicar el sitio en internet

Tienes varias opciones gratuitas o de bajo costo. Elige la que más te acomode:

### Opción 1 — Netlify (recomendada, gratis y muy fácil)

1. Crea cuenta gratis en [netlify.com](https://netlify.com).
2. En el panel: **"Add new site" → "Deploy manually"**.
3. Arrastra la carpeta entera del proyecto a la ventana.
4. Netlify te da una URL `algo.netlify.app`. Listo.
5. Puedes conectar tu dominio propio en **"Domain settings"**.

### Opción 2 — Vercel (similar a Netlify)

1. Crea cuenta en [vercel.com](https://vercel.com).
2. Importa el proyecto desde tu computadora o desde GitHub.
3. Listo.

### Opción 3 — GitHub Pages (gratis, requiere GitHub)

1. Crea cuenta en [github.com](https://github.com) (si no tienes).
2. Crea un repositorio nuevo con el contenido del proyecto.
3. En **Settings → Pages**, activa la fuente desde la rama `main`.
4. En unos minutos el sitio estará en `https://<tu-usuario>.github.io/<nombre-repo>`.

### Opción 4 — Hosting tradicional (cPanel, FTP)

Si ya tienes un hosting como Hostgator, GoDaddy, Bluehost, etc.:

1. Entra al panel de tu hosting.
2. Abre el **"Administrador de archivos"** (File Manager).
3. Entra a la carpeta `public_html`.
4. Sube **el contenido completo** del proyecto (no la carpeta, sino lo que está adentro).
5. Listo. Visita tu dominio.

---

## Si algo sale mal

### El catálogo aparece vacío con un cuadro amarillo
Estás abriendo el sitio con doble click. Cierra y abre con un servidor (ver [primera sección](#cómo-ver-el-sitio-en-tu-computadora)).

### Editas un JSON y la página se queda en blanco o sin cambios
- Verifica que no haya errores de coma o llaves desbalanceadas. Puedes pegar el contenido en [jsonlint.com](https://jsonlint.com) para validar.
- Recarga el navegador con `Ctrl + F5` (Windows) o `Cmd + Shift + R` (Mac) para forzar refresco sin caché.

### El navegador no muestra los últimos cambios
El navegador está mostrando una versión guardada. Soluciones:
- Recarga forzada: `Ctrl + Shift + R` (Windows) o `Cmd + Shift + R` (Mac).
- Si persiste, abre las **Herramientas de desarrollador** (`F12`), pestaña **Network**, marca **"Disable cache"** y recarga.

### Las imágenes no aparecen
- Verifica que el nombre del archivo en el JSON coincida **exactamente** con el archivo en disco. La diferencia entre `Imagen.JPG` e `imagen.jpg` cuenta.
- Verifica que la ruta empiece con `assets/img/...` y no con `/assets/img/...` (sin barra al inicio).

### El video no se reproduce
Mismo problema que las imágenes: revisa que el archivo esté en `assets/video/` y que el nombre coincida. El archivo es grande (varios MB), tarda en cargar la primera vez.

### El botón "Inscribirme en Moodle" lleva a la página equivocada
El curso del JSON tiene mal puesto `moodleCourseId` o `moodleUrl`. Revisa la sección [Cursos del catálogo](#cursos-del-catálogo-coursesjson).

### El menú de WhatsApp lleva a un número inválido
Sigue con el placeholder `52XXXXXXXXXX`. Edita `site.json` con el número real (ver [Tareas comunes](#tareas-comunes-paso-a-paso)).

---

## Guardar tus cambios con Git

Si quieres llevar un historial de cambios y poder volver atrás si algo sale mal, usa Git. Si no sabes Git, no es obligatorio, pero es muy útil.

### Comandos básicos

Después de editar archivos, abre la terminal en la carpeta del proyecto y escribe:

```
git status              # Te dice qué archivos cambiaron
git add -A              # Marca todos los cambios para guardar
git commit -m "Cambié el precio de Metodología"   # Guarda un punto en el historial
git log --oneline       # Muestra el historial de cambios
```

### Para volver a una versión anterior

```
git log --oneline       # Anota el código del cambio al que quieres volver (ej: abc1234)
git checkout abc1234    # Te lleva temporalmente a esa versión
```

### Backup del template original

Antes del rediseño, el proyecto usaba una plantilla diferente. Si necesitas ver cómo era:

```
git checkout pre-redesign-baseline
```

Para regresar al estado actual:

```
git checkout master
```

---

## Estructura visual del sitio (orden de las secciones)

Si quieres reordenar las secciones del sitio, abre `index.html` y mueve los bloques marcados con comentarios `<!-- === NOMBRE === -->`. El orden actual es:

1. **Navbar** (barra superior con logo y menú)
2. **Hero** (pantalla principal con título grande)
3. **Video** ("Una invitación de Scorpius")
4. **Beneficios** ("¿Por qué Scorpius?")
5. **Catálogo de cursos**
6. **Sobre Scorpius** (Misión + Visión)
7. **Objetivos institucionales**
8. **Testimonios** (oculto si no hay testimonios reales)
9. **FAQ** (preguntas frecuentes)
10. **Contacto** (formulario)
11. **Footer**
12. **Botón flotante de WhatsApp**

---

## Soporte y dudas

Si encuentras un problema que no aparece aquí o quieres agregar funcionalidad nueva (registro de alumnos, conexión directa con Moodle para cobrar, blog, etc.), busca a la persona que mantiene el código.

Para correcciones de contenido, esta guía debería cubrir todo. ¡Suerte editando!
