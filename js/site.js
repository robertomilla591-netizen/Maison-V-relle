/**
 * Atelier CMS — public site renderer
 * Renders header, sections and footer from the content document, and wires
 * up interactions. When loaded with ?preview (inside the editor) it listens
 * for live updates via postMessage and reports clicks back to the editor.
 */
(function () {
  'use strict';

  const A = window.Atelier;
  const { esc, t } = A;

  const params = new URLSearchParams(location.search);
  const isPreview = params.has('preview');
  const LANG_KEY = 'atelier.lang';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const UI = {
    es: {
      nav: 'Navegación principal',
      home: 'Inicio',
      language: 'Idioma',
      menu: 'Abrir menú',
      close: 'Cerrar menú',
      visit: 'Visítenos',
      contact: 'Contacto',
      explore: 'Explorar',
      follow: 'Síganos',
      rights: 'Todos los derechos reservados',
      demo: 'Marca ficticia · Proyecto de demostración',
      invalid: 'Introduzca un correo electrónico válido.'
    },
    en: {
      nav: 'Main navigation',
      home: 'Home',
      language: 'Language',
      menu: 'Open menu',
      close: 'Close menu',
      visit: 'Visit us',
      contact: 'Contact',
      explore: 'Explore',
      follow: 'Follow us',
      rights: 'All rights reserved',
      demo: 'Fictional brand · Demo project',
      invalid: 'Please enter a valid email address.'
    }
  };

  const header = document.getElementById('site-header');
  const menu = document.getElementById('mobile-menu');
  const main = document.getElementById('main');
  const footer = document.getElementById('site-footer');

  let content = A.store.load();
  let lang = pickLang();
  let selectedId = null;
  let observer = null;

  function pickLang() {
    let saved = null;
    try {
      saved = localStorage.getItem(LANG_KEY);
    } catch (e) {
      /* ignore */
    }
    const l = params.get('lang') || (isPreview ? null : saved) || content.settings.defaultLang;
    return A.LANGS.includes(l) ? l : 'es';
  }

  const anchorId = (s) =>
    String(s || '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9_-]+/g, '-')
      .replace(/^-+|-+$/g, '');

  const navItems = (cls) =>
    (content.nav || [])
      .map((n) => `<li><a class="${cls}" href="${esc(A.safeUrl(n.href))}">${esc(t(n.label, lang))}</a></li>`)
      .join('');

  /* ---------- Render ---------- */

  function renderHeader() {
    const ui = UI[lang];
    const s = content.settings;
    header.innerHTML = `
      <div class="wrap header__inner">
        <nav class="nav" aria-label="${ui.nav}"><ul>${navItems('nav__link')}</ul></nav>
        <a class="brand" href="#top" aria-label="${esc(s.brand)} — ${ui.home}">${esc(s.brand)}</a>
        <div class="header__tools">
          <div class="lang" role="group" aria-label="${ui.language}">
            ${A.LANGS.map((l) => `<button type="button" data-lang="${l}" aria-pressed="${l === lang}">${l.toUpperCase()}</button>`).join('<span aria-hidden="true">/</span>')}
          </div>
          <button type="button" class="menu-toggle" aria-expanded="false" aria-controls="mobile-menu">
            <span class="menu-toggle__bars" aria-hidden="true"></span><span class="sr-only">${ui.menu}</span>
          </button>
        </div>
      </div>`;
    menu.innerHTML = `
      <div class="wrap mobile-menu__inner">
        <ul>${navItems('mobile-menu__link display')}</ul>
        <p class="mobile-menu__foot">${esc(t(s.tagline, lang))}</p>
      </div>`;
  }

  function renderMain() {
    const ctx = { lang, brand: content.settings.brand, price: A.priceFormatter(lang) };
    const visible = content.blocks.filter((b) => !b.hidden && A.blocks[b.type]);

    main.innerHTML = visible
      .map((b) => {
        const surface = A.SURFACES.some(([k]) => k === b.surface) ? b.surface : 'ivory';
        const anchor = anchorId(b.anchor);
        let html = '';
        try {
          html = A.blocks[b.type].render(b.data, Object.assign({ id: b.id }, ctx));
        } catch (err) {
          console.error('[atelier] could not render block', b.id, err);
        }
        return `<section class="blk blk--${b.type} surface--${surface}${b.id === selectedId ? ' is-selected' : ''}" data-block-id="${esc(b.id)}"${anchor ? ` id="${anchor}"` : ''}>${html}</section>`;
      })
      .join('');

    header.classList.toggle('has-dark-hero', !!visible[0] && visible[0].surface === 'noir');
  }

  function renderFooter() {
    const ui = UI[lang];
    const s = content.settings;
    const c = s.contact || {};
    const year = new Date().getFullYear();
    footer.innerHTML = `
      <div class="wrap">
        <div class="footer__top">
          <p class="display footer__brand">${esc(s.brand)}</p>
          <p class="footer__tagline">${esc(t(s.tagline, lang))}</p>
        </div>
        <div class="footer__cols">
          <div>
            <h2 class="footer__title">${ui.visit}</h2>
            <address>${esc(c.address).replace(/\n/g, '<br>')}</address>
          </div>
          <div>
            <h2 class="footer__title">${ui.contact}</h2>
            ${c.email ? `<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>` : ''}
            ${c.phone ? `<a href="tel:${esc(c.phone.replace(/[^\d+]/g, ''))}">${esc(c.phone)}</a>` : ''}
          </div>
          <div>
            <h2 class="footer__title">${ui.explore}</h2>
            <ul>${navItems('')}</ul>
          </div>
          <div>
            <h2 class="footer__title">${ui.follow}</h2>
            ${c.instagram ? `<a href="${esc(A.safeUrl(c.instagram))}" rel="noopener">Instagram</a>` : ''}
          </div>
        </div>
        <div class="footer__bottom">
          <span>© ${year} ${esc(s.brand)}. ${ui.rights}.</span>
          <span>${ui.demo}</span>
        </div>
      </div>`;
  }

  function updateMeta() {
    const s = content.settings;
    document.documentElement.lang = lang;
    document.title = `${s.brand} — ${t(s.tagline, lang)}`;
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', t(s.description, lang));
  }

  function render() {
    A.applyTheme(content.settings.theme);
    updateMeta();
    renderHeader();
    renderMain();
    renderFooter();
    bindReveal();
    onScroll();
    toggleMenu(false);
  }

  /* ---------- Reveal on scroll ---------- */

  function bindReveal() {
    const els = main.querySelectorAll('.reveal');
    if (isPreview || reduceMotion || !('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-in'));
      return;
    }
    if (observer) observer.disconnect();
    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.12 }
    );
    els.forEach((el) => observer.observe(el));
  }

  /* ---------- Header, menu, language ---------- */

  function onScroll() {
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  }

  function toggleMenu(force) {
    const open = typeof force === 'boolean' ? force : !document.body.classList.contains('menu-open');
    document.body.classList.toggle('menu-open', open);
    menu.inert = !open;
    menu.setAttribute('aria-hidden', String(!open));
    const btn = header.querySelector('.menu-toggle');
    if (btn) {
      btn.setAttribute('aria-expanded', String(open));
      btn.querySelector('.sr-only').textContent = open ? UI[lang].close : UI[lang].menu;
    }
  }

  function setLang(l) {
    if (!A.LANGS.includes(l) || l === lang) return;
    lang = l;
    try {
      if (!isPreview) localStorage.setItem(LANG_KEY, l);
    } catch (e) {
      /* ignore */
    }
    render();
    const btn = header.querySelector(`[data-lang="${l}"]`);
    if (btn) btn.focus();
  }

  window.addEventListener('scroll', onScroll, { passive: true });

  header.addEventListener('click', (e) => {
    const langBtn = e.target.closest('[data-lang]');
    if (langBtn) return setLang(langBtn.dataset.lang);
    if (e.target.closest('.menu-toggle')) toggleMenu();
  });

  menu.addEventListener('click', (e) => {
    if (e.target.closest('a')) toggleMenu(false);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.classList.contains('menu-open')) {
      toggleMenu(false);
      const btn = header.querySelector('.menu-toggle');
      if (btn) btn.focus();
    }
  });

  window.matchMedia('(min-width: 1181px)').addEventListener('change', (e) => {
    if (e.matches) toggleMenu(false);
  });

  /* ---------- Newsletter ---------- */

  main.addEventListener('submit', (e) => {
    const form = e.target.closest('[data-newsletter]');
    if (!form) return;
    e.preventDefault();
    const input = form.querySelector('input[type="email"]');
    const field = form.querySelector('.nl-field');
    const status = form.querySelector('[data-ok]');
    const valid = input.value.trim() !== '' && input.checkValidity();
    field.classList.toggle('is-invalid', !valid);
    input.setAttribute('aria-invalid', String(!valid));
    status.classList.toggle('is-error', !valid);
    status.textContent = valid ? status.dataset.msg : UI[lang].invalid;
    if (valid) form.reset();
    else input.focus();
  });

  /* ---------- Live preview bridge (editor) ---------- */

  function markSelected(scroll) {
    main.querySelectorAll('.blk.is-selected').forEach((el) => el.classList.remove('is-selected'));
    if (!selectedId) return;
    const el = main.querySelector(`[data-block-id="${CSS.escape(selectedId)}"]`);
    if (!el) return;
    el.classList.add('is-selected');
    if (scroll) el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  }

  if (isPreview) {
    document.documentElement.classList.add('is-preview');

    window.addEventListener('message', (e) => {
      if (e.source !== window.parent) return;
      const m = e.data || {};
      if (m.type === 'atelier:content' && A.isValidContent(m.content)) {
        content = A.normalize(m.content);
        const y = window.scrollY;
        render();
        window.scrollTo(0, y);
      } else if (m.type === 'atelier:lang' && A.LANGS.includes(m.lang) && m.lang !== lang) {
        lang = m.lang;
        render();
      } else if (m.type === 'atelier:focus') {
        selectedId = m.id || null;
        markSelected(m.scroll !== false);
      }
    });

    main.addEventListener(
      'click',
      (e) => {
        const section = e.target.closest('[data-block-id]');
        if (!section) return;
        if (e.target.closest('a, button')) e.preventDefault();
        selectedId = section.dataset.blockId;
        markSelected(false);
        window.parent.postMessage({ type: 'atelier:select', id: selectedId }, '*');
      },
      true
    );
  } else {
    // Keep an open tab in sync when the editor saves in another tab.
    window.addEventListener('storage', (e) => {
      if (e.key === A.STORAGE_KEY) {
        content = A.store.load();
        render();
      }
    });
  }

  render();

  if (location.hash && !isPreview) {
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target) requestAnimationFrame(() => target.scrollIntoView());
  }

  if (isPreview) window.parent.postMessage({ type: 'atelier:ready' }, '*');
})();
