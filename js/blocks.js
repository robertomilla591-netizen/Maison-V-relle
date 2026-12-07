/**
 * Atelier CMS — block registry
 *
 * Each block type declares:
 *   label        Name shown in the editor
 *   description  One-line help text for editors
 *   fields       Schema used by the editor to build its form automatically
 *   defaults()   Starter data when an editor adds a new section
 *   render(d, ctx) Returns the section's inner HTML (all text escaped)
 *
 * Adding a new section type = adding one entry here. The editor and the
 * site pick it up with no other changes.
 */
(function () {
  'use strict';

  const A = window.Atelier;
  const { esc, t, rich, richStr, safeUrl } = A;

  /* ---------- Shared vocab ---------- */

  A.TONES = [
    ['noir', 'Noir'],
    ['bordeaux', 'Bordeaux'],
    ['sand', 'Sand'],
    ['sage', 'Sage'],
    ['pearl', 'Pearl'],
    ['gold', 'Gold']
  ];

  A.SHAPES = [
    ['flacon', 'Perfume bottle'],
    ['ring', 'Ring'],
    ['watch', 'Watch'],
    ['bag', 'Handbag'],
    ['arch', 'Arch'],
    ['monogram', 'Monogram'],
    ['none', 'None']
  ];

  A.SURFACES = [
    ['ivory', 'Ivory'],
    ['stone', 'Stone'],
    ['noir', 'Noir']
  ];

  /* Line-art motifs drawn in a 200×200 box. */
  const MOTIFS = {
    flacon:
      '<rect x="64" y="86" width="72" height="92" rx="3"/><rect x="71" y="93" width="58" height="78" rx="1" opacity=".45"/>' +
      '<path d="M88 86V66h24v20"/><rect x="80" y="40" width="40" height="26" rx="2"/><path d="M86 140h28M92 148h16" opacity=".7"/>',
    ring:
      '<circle cx="100" cy="118" r="46"/><circle cx="100" cy="118" r="38" opacity=".55"/>' +
      '<path d="M84 72l16-26 16 26z"/><path d="M84 72h32M100 46v26" opacity=".6"/>',
    watch:
      '<path d="M84 22h32l-4 38H88zM84 178h32l-4-38H88z" opacity=".75"/><circle cx="100" cy="100" r="42"/>' +
      '<circle cx="100" cy="100" r="35" opacity=".5"/><path d="M100 100V76M100 100l15 9"/><path d="M142 96h6v8h-6"/>',
    bag:
      '<path d="M50 86h100l-9 90H59z"/><path d="M76 86V70a24 24 0 0 1 48 0v16"/>' +
      '<path d="M50 104h100" opacity=".45"/><rect x="93" y="98" width="14" height="12" rx="1"/>',
    arch:
      '<path d="M56 176V92a44 44 0 0 1 88 0v84"/><path d="M68 176V94a32 32 0 0 1 64 0v82" opacity=".55"/>' +
      '<path d="M40 176h120"/><circle cx="100" cy="92" r="4"/>'
  };

  A.media = function media(m, ctx, cls) {
    m = m || {};
    cls = cls || '';
    const alt = t(m.alt, ctx.lang);
    if (m.image) {
      return `<figure class="media ${cls}"><img src="${esc(safeUrl(m.image))}" alt="${esc(alt)}" loading="lazy" decoding="async"></figure>`;
    }
    const tone = A.TONES.some(([k]) => k === m.tone) ? m.tone : 'noir';
    let art = '';
    if (m.shape === 'monogram') {
      art = `<span class="art__mono">${esc(String(ctx.brand || 'M').replace(/^maison\s+/i, '').trim().charAt(0))}</span>`;
    } else if (MOTIFS[m.shape]) {
      art = `<svg class="art__svg" viewBox="0 0 200 200" aria-hidden="true">${MOTIFS[m.shape]}</svg>`;
    }
    const a11y = alt ? `role="img" aria-label="${esc(alt)}"` : 'aria-hidden="true"';
    return `<figure class="media art art--${tone} ${cls}" ${a11y}>${art}</figure>`;
  };

  /* ---------- Small render helpers ---------- */

  const btn = (label, href, lang, variant) => {
    const txt = t(label, lang);
    if (!txt) return '';
    return `<a class="btn${variant ? ' btn--' + variant : ''}" href="${esc(safeUrl(href))}">${esc(txt)}</a>`;
  };

  const linkArrow = (label, href, lang) => {
    const txt = t(label, lang);
    return txt ? `<a class="link-arrow" href="${esc(safeUrl(href))}">${esc(txt)}</a>` : '';
  };

  const eyebrow = (v, lang, extra) => {
    const txt = t(v, lang);
    return txt ? `<p class="eyebrow ${extra || ''}">${esc(txt)}</p>` : '';
  };

  const paragraphs = (v, lang) =>
    t(v, lang)
      .split(/\n{2,}/)
      .filter(Boolean)
      .map((p) => `<p>${richStr(p)}</p>`)
      .join('');

  const sectionHead = (d, lang, aside) => `
    <header class="section-head">
      <div class="reveal">
        ${eyebrow(d.eyebrow, lang)}
        <h2 class="display h2">${rich(d.title, lang)}</h2>
      </div>
      ${aside ? `<div class="section-head__aside reveal" style="--d:120ms">${aside}</div>` : ''}
    </header>`;

  const i18n = (es, en) => ({ es, en: en == null ? es : en });

  /* ---------- Field presets for the editor ---------- */

  const F = {
    eyebrow: { key: 'eyebrow', label: 'Eyebrow', type: 'i18n' },
    title: {
      key: 'title',
      label: 'Heading',
      type: 'i18n',
      hint: 'Wrap a word in *asterisks* to set it in accent italics.'
    },
    media: { key: 'media', label: 'Visual', type: 'media' }
  };

  /* ---------- Registry ---------- */

  A.blocks = {
    hero: {
      label: 'Hero',
      description: 'Full-height opening with headline, two calls to action and a visual.',
      fields: [
        { key: 'layout', label: 'Layout', type: 'select', options: [['split', 'Split — text & visual'], ['centered', 'Centered — visual below']] },
        F.eyebrow,
        F.title,
        { key: 'subtitle', label: 'Introduction', type: 'i18n-area' },
        { key: 'ctaLabel', label: 'Primary button', type: 'i18n' },
        { key: 'ctaHref', label: 'Primary link', type: 'text', placeholder: '#collection' },
        { key: 'secondaryLabel', label: 'Secondary button', type: 'i18n' },
        { key: 'secondaryHref', label: 'Secondary link', type: 'text' },
        { key: 'caption', label: 'Visual caption', type: 'i18n' },
        F.media
      ],
      defaults: () => ({
        layout: 'split',
        eyebrow: i18n('Nueva colección', 'New collection'),
        title: i18n('Un titular *memorable*', 'A *memorable* headline'),
        subtitle: i18n('Una frase breve que presente la propuesta.', 'A short sentence introducing the proposition.'),
        ctaLabel: i18n('Descubrir', 'Discover'),
        ctaHref: '#',
        secondaryLabel: i18n('', ''),
        secondaryHref: '',
        caption: i18n('', ''),
        media: { tone: 'noir', shape: 'monogram', image: '' }
      }),
      render(d, ctx) {
        const l = ctx.lang;
        const layout = d.layout === 'centered' ? 'centered' : 'split';
        const caption = t(d.caption, l);
        return `
        <div class="wrap hero hero--${layout}">
          <div class="hero__text">
            ${eyebrow(d.eyebrow, l, 'reveal')}
            <h1 class="display hero__title reveal" style="--d:80ms">${rich(d.title, l)}</h1>
            ${t(d.subtitle, l) ? `<p class="lead hero__sub reveal" style="--d:180ms">${rich(d.subtitle, l)}</p>` : ''}
            <div class="hero__actions reveal" style="--d:260ms">
              ${btn(d.ctaLabel, d.ctaHref, l)}${btn(d.secondaryLabel, d.secondaryHref, l, 'ghost')}
            </div>
          </div>
          <div class="hero__media reveal" style="--d:200ms">
            ${A.media(d.media, ctx, 'hero__art')}
            ${caption ? `<p class="caption">${esc(caption)}</p>` : ''}
          </div>
        </div>
        <span class="hero__scroll" aria-hidden="true"></span>`;
      }
    },

    marquee: {
      label: 'Marquee',
      description: 'A slow, continuous ribbon of short brand statements.',
      fields: [
        {
          key: 'items',
          label: 'Statements',
          type: 'list',
          itemLabel: 'Statement',
          titleKey: 'text',
          fields: [{ key: 'text', label: 'Text', type: 'i18n' }],
          item: () => ({ text: i18n('Nueva frase', 'New statement') })
        }
      ],
      defaults: () => ({ items: [{ text: i18n('Hecho a mano', 'Handmade') }, { text: i18n('Desde 1924', 'Since 1924') }] }),
      render(d, ctx) {
        const words = (d.items || []).map((i) => t(i.text, ctx.lang)).filter(Boolean);
        if (!words.length) return '';
        const group = words.map((w) => `<span>${esc(w)}</span><span class="marquee__dot">✦</span>`).join('');
        return `
        <div class="marquee">
          <p class="sr-only">${esc(words.join(' · '))}</p>
          <div class="marquee__track" aria-hidden="true">
            <div class="marquee__group">${group}</div><div class="marquee__group">${group}</div>
          </div>
        </div>`;
      }
    },

    manifesto: {
      label: 'Manifesto',
      description: 'A single, large statement of intent with signature.',
      fields: [
        F.eyebrow,
        { key: 'text', label: 'Statement', type: 'i18n-area', rows: 4, hint: 'Use *asterisks* for accent italics.' },
        { key: 'signature', label: 'Signature', type: 'i18n' }
      ],
      defaults: () => ({
        eyebrow: i18n('Manifiesto', 'Manifesto'),
        text: i18n('Una declaración breve y *rotunda*.', 'A short and *resolute* statement.'),
        signature: i18n('', '')
      }),
      render(d, ctx) {
        const l = ctx.lang;
        const sig = t(d.signature, l);
        return `
        <div class="wrap manifesto">
          ${eyebrow(d.eyebrow, l, 'reveal')}
          <p class="display manifesto__text reveal" style="--d:100ms">${rich(d.text, l)}</p>
          ${sig ? `<p class="manifesto__sig reveal" style="--d:200ms">${esc(sig)}</p>` : ''}
        </div>`;
      }
    },

    collection: {
      label: 'Product collection',
      description: 'Editorial product grid with badges and localised prices.',
      fields: [
        F.eyebrow,
        F.title,
        { key: 'intro', label: 'Introduction', type: 'i18n-area' },
        { key: 'linkLabel', label: 'Link label', type: 'i18n' },
        { key: 'linkHref', label: 'Link URL', type: 'text' },
        {
          key: 'items',
          label: 'Products',
          type: 'list',
          itemLabel: 'Product',
          titleKey: 'name',
          fields: [
            { key: 'name', label: 'Name', type: 'i18n' },
            { key: 'category', label: 'Details', type: 'i18n' },
            { key: 'price', label: 'Price (EUR)', type: 'number' },
            { key: 'badge', label: 'Badge (optional)', type: 'i18n' },
            { key: 'href', label: 'Product link', type: 'text' },
            F.media
          ],
          item: () => ({
            name: i18n('Nueva pieza', 'New piece'),
            category: i18n('Detalles', 'Details'),
            price: 1000,
            badge: i18n('', ''),
            href: '#',
            media: { tone: 'pearl', shape: 'ring', image: '' }
          })
        }
      ],
      defaults: () => ({
        eyebrow: i18n('Colección', 'Collection'),
        title: i18n('Selección *de temporada*', 'Seasonal *selection*'),
        intro: i18n('', ''),
        linkLabel: i18n('', ''),
        linkHref: '#',
        items: []
      }),
      render(d, ctx) {
        const l = ctx.lang;
        const aside = `${t(d.intro, l) ? `<p>${rich(d.intro, l)}</p>` : ''}${linkArrow(d.linkLabel, d.linkHref, l)}`;
        const cards = (d.items || [])
          .map((it, i) => {
            const badge = t(it.badge, l);
            return `
            <article class="card reveal" style="--d:${i * 90}ms">
              <a class="card__link" href="${esc(safeUrl(it.href))}">
                <div class="card__media">
                  ${A.media(it.media, ctx)}
                  ${badge ? `<span class="card__badge">${esc(badge)}</span>` : ''}
                </div>
                <div class="card__body">
                  <p class="card__cat">${esc(t(it.category, l))}</p>
                  <h3 class="card__name">${esc(t(it.name, l))}</h3>
                  <p class="card__price">${esc(ctx.price(it.price))}</p>
                </div>
              </a>
            </article>`;
          })
          .join('');
        return `<div class="wrap">${sectionHead(d, l, aside)}<div class="collection__grid">${cards}</div></div>`;
      }
    },

    split: {
      label: 'Editorial split',
      description: 'Visual beside long-form text, with optional key figures.',
      fields: [
        { key: 'reverse', label: 'Visual on the right', type: 'toggle' },
        F.eyebrow,
        F.title,
        { key: 'text', label: 'Body', type: 'i18n-area', rows: 6, hint: 'Leave an empty line between paragraphs.' },
        {
          key: 'stats',
          label: 'Key figures',
          type: 'list',
          itemLabel: 'Figure',
          titleKey: 'value',
          fields: [
            { key: 'value', label: 'Value', type: 'text' },
            { key: 'label', label: 'Label', type: 'i18n' }
          ],
          item: () => ({ value: '100', label: i18n('Etiqueta', 'Label') })
        },
        { key: 'ctaLabel', label: 'Link label', type: 'i18n' },
        { key: 'ctaHref', label: 'Link URL', type: 'text' },
        F.media
      ],
      defaults: () => ({
        reverse: false,
        eyebrow: i18n('Sección', 'Section'),
        title: i18n('Un título *editorial*', 'An *editorial* heading'),
        text: i18n('Texto del párrafo.', 'Paragraph text.'),
        stats: [],
        ctaLabel: i18n('', ''),
        ctaHref: '#',
        media: { tone: 'pearl', shape: 'arch', image: '' }
      }),
      render(d, ctx) {
        const l = ctx.lang;
        const stats = (d.stats || []).filter((s) => s.value);
        return `
        <div class="wrap split${d.reverse ? ' split--reverse' : ''}">
          <div class="split__media reveal">${A.media(d.media, ctx)}</div>
          <div class="split__text">
            <div class="reveal">
              ${eyebrow(d.eyebrow, l)}
              <h2 class="display h2">${rich(d.title, l)}</h2>
            </div>
            <div class="split__body reveal" style="--d:120ms">${paragraphs(d.text, l)}</div>
            ${
              stats.length
                ? `<dl class="stats reveal" style="--d:200ms">${stats
                    .map((s) => `<div><dt class="display stat__value">${esc(s.value)}</dt><dd class="stat__label">${esc(t(s.label, l))}</dd></div>`)
                    .join('')}</dl>`
                : ''
            }
            ${t(d.ctaLabel, l) ? `<div class="reveal" style="--d:260ms">${linkArrow(d.ctaLabel, d.ctaHref, l)}</div>` : ''}
          </div>
        </div>`;
      }
    },

    quote: {
      label: 'Quote',
      description: 'A large pull-quote with attribution.',
      fields: [
        { key: 'text', label: 'Quote', type: 'i18n-area', rows: 3 },
        { key: 'author', label: 'Author', type: 'i18n' }
      ],
      defaults: () => ({ text: i18n('Una cita *inolvidable*.', 'An *unforgettable* quote.'), author: i18n('', '') }),
      render(d, ctx) {
        const l = ctx.lang;
        const author = t(d.author, l);
        return `
        <figure class="wrap quote reveal">
          <span class="quote__mark" aria-hidden="true">“</span>
          <blockquote class="display">${rich(d.text, l)}</blockquote>
          ${author ? `<figcaption>${esc(author)}</figcaption>` : ''}
        </figure>`;
      }
    },

    services: {
      label: 'Services',
      description: 'Numbered columns describing services or values.',
      fields: [
        F.eyebrow,
        F.title,
        {
          key: 'items',
          label: 'Services',
          type: 'list',
          itemLabel: 'Service',
          titleKey: 'title',
          fields: [
            { key: 'title', label: 'Title', type: 'i18n' },
            { key: 'text', label: 'Description', type: 'i18n-area' }
          ],
          item: () => ({ title: i18n('Nuevo servicio', 'New service'), text: i18n('Descripción.', 'Description.') })
        }
      ],
      defaults: () => ({ eyebrow: i18n('Servicios', 'Services'), title: i18n('A *medida*', 'Made to *measure*'), items: [] }),
      render(d, ctx) {
        const l = ctx.lang;
        const items = (d.items || [])
          .map(
            (s, i) => `
            <article class="service reveal" style="--d:${i * 110}ms">
              <span class="service__num">${String(i + 1).padStart(2, '0')}</span>
              <h3 class="display">${esc(t(s.title, l))}</h3>
              <p>${rich(s.text, l)}</p>
            </article>`
          )
          .join('');
        return `<div class="wrap">${sectionHead(d, l)}<div class="services">${items}</div></div>`;
      }
    },

    timeline: {
      label: 'Timeline',
      description: 'Milestones in the history of the house.',
      fields: [
        F.eyebrow,
        F.title,
        {
          key: 'items',
          label: 'Milestones',
          type: 'list',
          itemLabel: 'Milestone',
          titleKey: 'year',
          fields: [
            { key: 'year', label: 'Year', type: 'text' },
            { key: 'title', label: 'Title', type: 'i18n' },
            { key: 'text', label: 'Description', type: 'i18n-area' }
          ],
          item: () => ({ year: String(new Date().getFullYear()), title: i18n('Hito', 'Milestone'), text: i18n('', '') })
        }
      ],
      defaults: () => ({ eyebrow: i18n('Historia', 'Heritage'), title: i18n('Nuestra *historia*', 'Our *story*'), items: [] }),
      render(d, ctx) {
        const l = ctx.lang;
        const items = (d.items || [])
          .map(
            (m, i) => `
            <li class="timeline__item reveal" style="--d:${i * 110}ms">
              <span class="display timeline__year">${esc(m.year)}</span>
              <h3>${esc(t(m.title, l))}</h3>
              <p>${rich(m.text, l)}</p>
            </li>`
          )
          .join('');
        return `<div class="wrap">${sectionHead(d, l)}<ol class="timeline">${items}</ol></div>`;
      }
    },

    newsletter: {
      label: 'Newsletter',
      description: 'Sign-up form with validation and confirmation message.',
      fields: [
        F.eyebrow,
        F.title,
        { key: 'text', label: 'Text', type: 'i18n-area' },
        { key: 'placeholder', label: 'Field placeholder', type: 'i18n' },
        { key: 'button', label: 'Button label', type: 'i18n' },
        { key: 'success', label: 'Confirmation message', type: 'i18n' },
        { key: 'note', label: 'Legal note', type: 'i18n-area', rows: 2 }
      ],
      defaults: () => ({
        eyebrow: i18n('Newsletter', 'Newsletter'),
        title: i18n('Manténgase *informado*', 'Stay *informed*'),
        text: i18n('', ''),
        placeholder: i18n('Su correo electrónico', 'Your email address'),
        button: i18n('Suscribirse', 'Subscribe'),
        success: i18n('Gracias.', 'Thank you.'),
        note: i18n('', '')
      }),
      render(d, ctx) {
        const l = ctx.lang;
        const id = 'nl-' + esc(ctx.id);
        const note = t(d.note, l);
        return `
        <div class="wrap newsletter">
          <div class="newsletter__text reveal">
            ${eyebrow(d.eyebrow, l)}
            <h2 class="display h2">${rich(d.title, l)}</h2>
            ${t(d.text, l) ? `<p class="lead">${rich(d.text, l)}</p>` : ''}
          </div>
          <form class="newsletter__form reveal" style="--d:140ms" data-newsletter novalidate>
            <label class="sr-only" for="${id}">${esc(t(d.placeholder, l))}</label>
            <div class="nl-field">
              <input id="${id}" type="email" name="email" required autocomplete="email" placeholder="${esc(t(d.placeholder, l))}">
              <button type="submit" class="nl-submit">${esc(t(d.button, l))}<span aria-hidden="true">→</span></button>
            </div>
            ${note ? `<p class="newsletter__note">${esc(note)}</p>` : ''}
            <p class="newsletter__ok" role="status" aria-live="polite" data-ok data-msg="${esc(t(d.success, l))}"></p>
          </form>
        </div>`;
      }
    }
  };
})();
