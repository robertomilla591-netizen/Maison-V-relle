/**
 * Atelier CMS — core utilities
 * Shared by the public site (site.js) and the editor (admin.js).
 * Plain scripts on a global namespace so the project runs from file:// or
 * any static host (GitHub Pages) with no build step.
 */
(function () {
  'use strict';

  const A = (window.Atelier = window.Atelier || {});

  A.STORAGE_KEY = 'atelier.content.v1';
  A.LANGS = ['es', 'en'];

  A.FONTS = {
    cormorant: { label: 'Cormorant Garamond', stack: "'Cormorant Garamond', 'Times New Roman', serif" },
    bodoni: { label: 'Bodoni Moda', stack: "'Bodoni Moda', Didot, 'Times New Roman', serif" },
    playfair: { label: 'Playfair Display', stack: "'Playfair Display', Georgia, serif" }
  };

  /* ---------- Strings ---------- */

  const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  A.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ESCAPES[c]);

  /** Resolve a localised value ({ es, en }) or a plain string. */
  A.t = (v, lang) => {
    if (v == null) return '';
    if (typeof v === 'object') return v[lang] || v.es || v.en || '';
    return String(v);
  };

  /** Escape, then turn *word* into an accent <em> and line breaks into <br>. */
  A.richStr = (s) =>
    A.esc(s)
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br>');
  A.rich = (v, lang) => A.richStr(A.t(v, lang));

  A.plain = (s) => String(s || '').replace(/\*/g, '').replace(/\s+/g, ' ').trim();

  /** Allow only safe link schemes. */
  A.safeUrl = (u) => {
    u = String(u || '').trim();
    if (!u) return '#';
    if (/^(https?:|mailto:|tel:|#|\/|\.{1,2}\/)/i.test(u)) return u;
    if (!/^[a-z][a-z0-9+.-]*:/i.test(u)) return u; // relative path
    return '#';
  };

  A.uid = () => 'b' + Math.random().toString(36).slice(2, 9);
  A.clone = (o) => JSON.parse(JSON.stringify(o));

  A.priceFormatter = (lang) => {
    const f = new Intl.NumberFormat(lang === 'es' ? 'es-ES' : 'en-GB', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0
    });
    return (v) => (v === '' || v == null || isNaN(+v) ? '' : f.format(+v));
  };

  /* ---------- Content model ---------- */

  A.isValidContent = (c) =>
    !!c && typeof c === 'object' && Array.isArray(c.blocks) && !!c.settings && typeof c.settings === 'object';

  /** Fill in anything missing so older / imported documents never break rendering. */
  A.normalize = (c) => {
    const d = A.defaultContent;
    c.settings = Object.assign({}, A.clone(d.settings), c.settings);
    c.settings.theme = Object.assign({}, d.settings.theme, c.settings.theme);
    c.settings.contact = Object.assign({}, d.settings.contact, c.settings.contact);
    c.nav = Array.isArray(c.nav) ? c.nav : [];
    c.blocks = c.blocks.filter((b) => b && typeof b === 'object' && typeof b.type === 'string');
    c.blocks.forEach((b) => {
      if (!b.id) b.id = A.uid();
      if (!b.data || typeof b.data !== 'object') b.data = {};
    });
    return c;
  };

  A.store = {
    load() {
      try {
        const raw = localStorage.getItem(A.STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (A.isValidContent(parsed)) return A.normalize(parsed);
        }
      } catch (e) {
        /* private mode or corrupted draft: fall back to defaults */
      }
      return A.normalize(A.clone(A.defaultContent));
    },
    save(content) {
      try {
        localStorage.setItem(A.STORAGE_KEY, JSON.stringify(content));
        return true;
      } catch (e) {
        return false;
      }
    },
    reset() {
      try {
        localStorage.removeItem(A.STORAGE_KEY);
      } catch (e) {
        /* ignore */
      }
      return A.normalize(A.clone(A.defaultContent));
    }
  };

  /* ---------- Theme tokens ---------- */

  const HEX = /^#[0-9a-f]{6}$/i;
  A.applyTheme = (theme, root) => {
    const style = (root || document.documentElement).style;
    theme = theme || {};
    if (HEX.test(theme.accent)) style.setProperty('--c-accent', theme.accent);
    if (HEX.test(theme.background)) style.setProperty('--c-bg', theme.background);
    if (HEX.test(theme.ink)) style.setProperty('--c-ink', theme.ink);
    style.setProperty('--f-display', (A.FONTS[theme.display] || A.FONTS.cormorant).stack);
  };
})();
