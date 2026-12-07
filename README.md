# Maison Vérelle · Atelier CMS

**Web de lujo construida sobre un sistema de secciones reutilizables con editor visual en tiempo real.**
*A luxury website built on a reusable, block-based content system with a live visual editor.*

🔗 **Demo:** `https://github.com/robertomilla591-netizen/Maison-V-relle.git` · **Editor:** `…/admin.html`

![Página principal](docs/hero.png)

---

## El proyecto

Maison Vérelle es una casa ficticia de alta perfumería y joyería parisina. El proyecto tiene dos partes:

1. **La web pública** (`index.html`): una página editorial de lujo, bilingüe (ES / EN) y totalmente responsive.
2. **Atelier CMS** (`admin.html`): un editor visual a medida que permite modificar todo el contenido, la estructura y la identidad visual de la web **sin tocar código**, con vista previa en directo.

El objetivo era demostrar las dos cosas que necesita una plataforma de contenido premium: **un acabado visual cuidado al detalle** y **un sistema técnico flexible** sobre el que el equipo pueda crear páginas nuevas por sí mismo.

## Atelier CMS — el editor

![Editor visual](docs/editor.png)

| Función | Descripción |
| --- | --- |
| **Secciones reutilizables** | 9 tipos de bloque: Hero, Marquee, Manifiesto, Colección de productos, Split editorial, Cita, Servicios, Timeline y Newsletter. |
| **Construcción de páginas** | Añadir, duplicar, ocultar, eliminar (con *deshacer*) y reordenar secciones con *drag & drop*. |
| **Vista previa en directo** | Cada cambio se refleja al instante. Clic en cualquier sección de la vista previa para editarla. |
| **Responsive preview** | Conmutador escritorio / tablet / móvil. |
| **Contenido bilingüe** | Cada campo de texto tiene versión ES y EN; al editar en inglés la vista previa cambia sola a inglés. |
| **Design system** | Tokens de marca (acento, fondo, tinta, tipografía display) y 4 presets: *Noir & Or, Bordeaux, Sauge, Minuit*. |
| **Ajustes globales** | Marca, menú de navegación, SEO, contacto y pie de página. |
| **Datos** | Guardado automático, `Ctrl/Cmd + S`, exportar / importar JSON y restaurar la demo. |

### Arquitectura basada en esquemas

Cada tipo de sección se declara **una sola vez** en `js/blocks.js`: sus campos, sus valores por defecto y su plantilla. El editor genera los formularios automáticamente a partir de ese esquema, así que **añadir una sección nueva no requiere tocar el editor**:

```js
A.blocks.press = {
  label: 'Press',
  description: 'Logos or quotes from the press.',
  fields: [
    { key: 'title', label: 'Heading', type: 'i18n' },
    { key: 'items', label: 'Mentions', type: 'list', itemLabel: 'Mention',
      fields: [{ key: 'name', label: 'Outlet', type: 'text' }],
      item: () => ({ name: 'Vogue' }) }
  ],
  defaults: () => ({ title: { es: 'Prensa', en: 'Press' }, items: [] }),
  render: (d, ctx) => `<div class="wrap">…</div>`
};
```

Tipos de campo disponibles: `text`, `number`, `textarea`, `i18n`, `i18n-area`, `select`, `toggle`, `color`, `media` y `list` (grupos repetibles anidados).

## Diseño

![Página completa](docs/home-desktop.png)

- **Tipografía:** *Cormorant Garamond* para titulares (alternativas: *Bodoni Moda*, *Playfair Display*) y *Jost* para texto, con versalitas espaciadas para la jerarquía.
- **Color:** paleta marfil, tinta y oro envejecido. Las secciones oscuras y el pie se derivan de los tokens con `color-mix()`, así que todo el sitio cambia de forma coherente con cualquier preset.
- **Ritmo:** espaciados fluidos con `clamp()`, rejilla generosa y abundante espacio en blanco.
- **Dirección de arte:** los visuales son paneles con degradado, grano y motivos de línea fina (frasco, anillo, reloj, bolso, arco, monograma). Cualquiera puede sustituirse por una fotografía pegando su URL en el editor.
- **Movimiento sutil:** aparición progresiva al hacer scroll, marquesina lenta y microinteracciones en enlaces y tarjetas. Todo respeta `prefers-reduced-motion`.

<p align="center"><img src="docs/home-mobile.png" alt="Versión móvil" width="320"></p>

## Calidad

- **Responsive:** de 320 px a pantallas grandes. En móvil, menú a pantalla completa y carrusel de productos con *scroll-snap*.
- **Accesibilidad:** HTML semántico, *skip link*, estados `:focus-visible`, `aria-pressed`, `aria-expanded`, `inert` en el menú cerrado, textos alternativos, navegación por teclado en las pestañas del editor y validación accesible del formulario.
- **Seguridad:** todo el contenido se escapa antes de renderizar y los enlaces pasan por una lista de esquemas permitidos, así que un JSON importado no puede inyectar código.
- **Rendimiento:** sin frameworks ni dependencias. HTML, CSS y JavaScript nativos (unos 120 KB sin comprimir y sin minificar, incluido el editor). Imágenes con `loading="lazy"`.
- **Internacionalización:** precios formateados con `Intl.NumberFormat` según el idioma (`2.450 €` / `€2,450`).

## Estructura

```
├── index.html          Web pública
├── admin.html          Editor (Atelier CMS)
├── css/
│   ├── site.css        Estilos de la web y tokens de diseño
│   └── admin.css       Interfaz del editor
├── js/
│   ├── core.js         Utilidades, almacenamiento, tema, i18n
│   ├── content.js      Contenido por defecto (JSON)
│   ├── blocks.js       Registro de secciones: esquema + plantilla
│   ├── site.js         Renderizado e interacciones de la web
│   └── admin.js        Editor generado a partir de los esquemas
├── assets/favicon.svg
└── docs/               Capturas
```

## Uso local

No necesita instalación ni compilación. Basta con abrir `index.html` o `admin.html` en el navegador, o servir la carpeta:

```bash
npx serve .
# o
python -m http.server 8000
```

> El editor guarda en `localStorage`. Si abres la web en otra pestaña, se actualiza sola al guardar.

## Publicar en GitHub Pages

1. Sube el repositorio a GitHub.
2. Ve a **Settings → Pages**, elige **Deploy from a branch**, rama `main` y carpeta `/ (root)`.
3. En un minuto estará en `https://github.com/robertomilla591-netizen/Maison-V-relle.git`.

---

## English summary

**Maison Vérelle** is a fictional Parisian fragrance and jewellery house, used to showcase two things: a refined, editorial **luxury front-end** and **Atelier CMS**, a custom block-based website builder.

- **Schema-driven editor:** each section type is declared once (fields, defaults, template) and the editor builds its forms automatically.
- **Page building:** add, duplicate, hide, delete (with undo) and drag-and-drop sections, with a live preview you can click to edit.
- **Design tokens and presets:** accent, background, ink and display typeface, propagated through `color-mix()`.
- **Bilingual content (ES/EN):** responsive preview across desktop, tablet and mobile, plus JSON import/export.
- **Built without dependencies:** vanilla HTML, CSS and JS, with accessible markup, escaped output and support for reduced motion.

Open `index.html` for the site and `admin.html` for the editor. No build step required.

## Licencia

MIT. Consulta [LICENSE](LICENSE). Maison Vérelle es una marca ficticia creada para este proyecto.
