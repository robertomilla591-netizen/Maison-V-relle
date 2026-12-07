/**
 * Atelier CMS — editor
 * Schema-driven: every form is generated from the `fields` declared in
 * blocks.js, so new section types need no editor code.
 */
(function () {
  'use strict';

  const A = window.Atelier;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ---------- DOM helper ---------- */

  function h(tag, attrs, ...kids) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') node.className = v;
      else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2), v);
      else if (v === true) node.setAttribute(k, '');
      else node.setAttribute(k, v);
    }
    for (const kid of kids.flat()) {
      if (kid == null || kid === false) continue;
      node.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    }
    return node;
  }

  const ICONS = {
    up: '<path d="M6 15l6-6 6 6"/>',
    down: '<path d="M6 9l6 6 6-6"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="1.5"/><path d="M5 15V5.5A1.5 1.5 0 0 1 6.5 4H15"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.2M6.6 6.6A17 17 0 0 0 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/>',
    grip: '<circle cx="9" cy="6" r="1.2"/><circle cx="15" cy="6" r="1.2"/><circle cx="9" cy="12" r="1.2"/><circle cx="15" cy="12" r="1.2"/><circle cx="9" cy="18" r="1.2"/><circle cx="15" cy="18" r="1.2"/>',
    back: '<path d="M15 6l-6 6 6 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>'
  };

  function icon(name) {
    const span = document.createElement('span');
    span.className = 'ico';
    span.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;
    return span;
  }

  function iconBtn(name, label, onClick, opts) {
    opts = opts || {};
    const b = h('button', { type: 'button', class: 'icon-btn' + (opts.danger ? ' icon-btn--danger' : ''), title: label, 'aria-label': label });
    b.append(icon(name));
    b.disabled = !!opts.disabled;
    b.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      onClick();
    });
    return b;
  }

  /* ---------- State ---------- */

  let content = A.store.load();
  let selectedId = null;
  let previewLang = A.LANGS.includes(content.settings.defaultLang) ? content.settings.defaultLang : 'es';
  let lastDeleted = null;
  let fieldSeq = 0;

  const frame = $('#preview-frame');
  const frameWrap = $('#frame-wrap');
  const panels = {
    sections: $('#panel-sections'),
    design: $('#panel-design'),
    settings: $('#panel-settings')
  };

  const findBlock = (id) => content.blocks.find((b) => b.id === id);
  const indexOf = (id) => content.blocks.findIndex((b) => b.id === id);

  /* ---------- Persistence & preview sync ---------- */

  const statusEl = $('#status');
  const STATUS_TEXT = { saving: 'Saving…', saved: 'All changes saved', error: 'Could not save — storage full?' };
  function setStatus(state) {
    statusEl.dataset.state = state;
    statusEl.lastElementChild.textContent = STATUS_TEXT[state];
  }

  function post(msg) {
    if (frame.contentWindow) frame.contentWindow.postMessage(msg, '*');
  }

  const sendContent = () => post({ type: 'atelier:content', content });

  let sendTimer;
  let saveTimer;
  function commit() {
    setStatus('saving');
    clearTimeout(sendTimer);
    sendTimer = setTimeout(sendContent, 80);
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 450);
    refreshListLabels();
  }

  function saveNow() {
    clearTimeout(saveTimer);
    setStatus(A.store.save(content) ? 'saved' : 'error');
  }

  window.addEventListener('message', (e) => {
    if (e.source !== frame.contentWindow) return;
    const m = e.data || {};
    if (m.type === 'atelier:ready') {
      sendContent();
      post({ type: 'atelier:lang', lang: previewLang });
      if (selectedId) post({ type: 'atelier:focus', id: selectedId, scroll: true });
    } else if (m.type === 'atelier:select') {
      openTab('sections');
      selectBlock(m.id, { scroll: false });
    }
  });

  /* ---------- Toast ---------- */

  const toastEl = $('#toast');
  let toastTimer;
  function toast(message, action) {
    toastEl.replaceChildren(h('span', {}, message));
    if (action) {
      toastEl.append(
        h('button', { type: 'button', onclick: () => { action.run(); toastEl.classList.remove('is-on'); } }, action.label)
      );
    }
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-on'), action ? 6000 : 2600);
  }

  /* ---------- Topbar ---------- */

  $$('[data-device]').forEach((btn) =>
    btn.addEventListener('click', () => {
      frameWrap.dataset.device = btn.dataset.device;
      $$('[data-device]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    })
  );

  function setPreviewLang(l) {
    if (!A.LANGS.includes(l)) return;
    $$('[data-plang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.plang === l)));
    if (l === previewLang) return;
    previewLang = l;
    post({ type: 'atelier:lang', lang: l });
  }
  $$('[data-plang]').forEach((btn) => btn.addEventListener('click', () => setPreviewLang(btn.dataset.plang)));
  setPreviewLang(previewLang);

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      saveNow();
      toast('Saved');
    }
  });

  /* ---------- Tabs ---------- */

  function openTab(name) {
    $$('[role="tab"]').forEach((tab) => {
      const on = tab.dataset.tab === name;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
      panels[tab.dataset.tab].hidden = !on;
    });
  }
  $$('[role="tab"]').forEach((tab) => {
    tab.addEventListener('click', () => openTab(tab.dataset.tab));
    tab.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const tabs = $$('[role="tab"]');
      const next = tabs[(tabs.indexOf(tab) + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      openTab(next.dataset.tab);
      next.focus();
    });
  });

  /* ==========================================================================
     Field builder
     ========================================================================== */

  const MEDIA_FIELDS = [
    { key: 'tone', label: 'Art direction', type: 'select', options: A.TONES },
    { key: 'shape', label: 'Motif', type: 'select', options: A.SHAPES },
    { key: 'image', label: 'Photograph URL (optional)', type: 'text', placeholder: 'https://…', hint: 'When set, replaces the art panel.' },
    { key: 'alt', label: 'Alt text', type: 'i18n' }
  ];

  const SECTION_FIELDS = [
    { key: 'surface', label: 'Background', type: 'select', options: A.SURFACES },
    { key: 'anchor', label: 'Anchor ID', type: 'text', placeholder: 'collection', hint: 'Lets menu links jump here, e.g. #collection.' },
    { key: 'hidden', label: 'Hide this section on the site', type: 'toggle' }
  ];

  function buildFields(fields, obj, container) {
    fields.forEach((f) => container.append(buildField(f, obj)));
    return container;
  }

  function buildField(f, obj) {
    const id = 'fld' + ++fieldSeq;
    const wrap = h('div', { class: 'field field--' + f.type });
    const label = () => h('label', { class: 'field__label', for: id }, f.label);
    const hint = f.hint ? h('p', { class: 'field__hint' }, f.hint) : null;
    const set = (v) => {
      obj[f.key] = v;
      commit();
    };

    switch (f.type) {
      case 'text': {
        const input = h('input', { class: 'input', id, type: 'text', placeholder: f.placeholder || null });
        input.value = obj[f.key] == null ? '' : obj[f.key];
        input.addEventListener('input', () => set(input.value));
        wrap.append(label(), input);
        break;
      }

      case 'number': {
        const input = h('input', { class: 'input', id, type: 'number', min: '0', step: '1', inputmode: 'numeric' });
        input.value = obj[f.key] == null ? '' : obj[f.key];
        input.addEventListener('input', () => set(input.value === '' ? '' : Number(input.value)));
        wrap.append(label(), input);
        break;
      }

      case 'textarea': {
        const ta = h('textarea', { class: 'input', id, rows: f.rows || 3 });
        ta.value = obj[f.key] || '';
        ta.addEventListener('input', () => set(ta.value));
        wrap.append(label(), ta);
        break;
      }

      case 'i18n':
      case 'i18n-area': {
        let v = obj[f.key];
        if (!v || typeof v !== 'object') v = obj[f.key] = { es: v ? String(v) : '', en: v ? String(v) : '' };
        wrap.append(h('span', { class: 'field__label' }, f.label));
        A.LANGS.forEach((l) => {
          const cid = id + '-' + l;
          const ctrl = f.type === 'i18n'
            ? h('input', { class: 'input', id: cid, type: 'text', lang: l })
            : h('textarea', { class: 'input', id: cid, rows: f.rows || 3, lang: l });
          ctrl.value = v[l] || '';
          ctrl.addEventListener('input', () => {
            v[l] = ctrl.value;
            commit();
          });
          // Editing English text switches the preview to English, and vice versa.
          ctrl.addEventListener('focus', () => setPreviewLang(l));
          wrap.append(h('div', { class: 'i18n-row' }, h('label', { class: 'lang-tag', for: cid, title: l === 'es' ? 'Español' : 'English' }, l.toUpperCase()), ctrl));
        });
        break;
      }

      case 'select': {
        const sel = h('select', { class: 'input', id }, f.options.map(([value, text]) => h('option', { value }, text)));
        sel.value = obj[f.key] == null ? f.options[0][0] : obj[f.key];
        sel.addEventListener('change', () => {
          set(sel.value);
          if (f.onChange) f.onChange(sel.value);
        });
        wrap.append(label(), sel);
        break;
      }

      case 'toggle': {
        const cb = h('input', { type: 'checkbox', id, class: 'switch__input' });
        cb.checked = !!obj[f.key];
        cb.addEventListener('change', () => {
          set(cb.checked);
          if (f.onChange) f.onChange(cb.checked);
        });
        wrap.append(h('label', { class: 'switch', for: id }, cb, h('span', { class: 'switch__track', 'aria-hidden': 'true' }), h('span', {}, f.label)));
        break;
      }

      case 'color': {
        const picker = h('input', { type: 'color', class: 'color', id });
        const hex = h('input', { type: 'text', class: 'input input--mono', maxlength: '7', 'aria-label': f.label + ' hex value', spellcheck: 'false' });
        picker.value = hex.value = obj[f.key] || '#000000';
        picker.addEventListener('input', () => {
          hex.value = picker.value;
          set(picker.value);
        });
        hex.addEventListener('input', () => {
          if (/^#[0-9a-f]{6}$/i.test(hex.value)) {
            picker.value = hex.value;
            set(hex.value);
          }
        });
        wrap.append(label(), h('div', { class: 'color-row' }, picker, hex));
        break;
      }

      case 'media': {
        const m = (obj[f.key] = Object.assign({ tone: 'noir', shape: 'none', image: '' }, obj[f.key]));
        wrap.append(h('span', { class: 'field__label' }, f.label), buildFields(MEDIA_FIELDS, m, h('div', { class: 'subfields' })));
        break;
      }

      case 'list':
        wrap.append(h('span', { class: 'field__label' }, f.label), listField(f, obj));
        break;

      default:
        wrap.append(h('p', { class: 'field__hint' }, `Unknown field type “${f.type}”.`));
    }

    if (hint) wrap.append(hint);
    return wrap;
  }

  /* Repeatable groups (products, milestones, menu links…) */
  const openItems = new WeakSet();

  function listField(f, obj) {
    const arr = Array.isArray(obj[f.key]) ? obj[f.key] : (obj[f.key] = []);
    const wrap = h('div', { class: 'list' });

    const itemTitle = (item, i) => {
      const raw = f.titleKey ? A.plain(A.t(item[f.titleKey], 'es')) : '';
      return raw ? raw : `${f.itemLabel} ${i + 1}`;
    };

    function draw() {
      wrap.replaceChildren();
      arr.forEach((item, i) => {
        const details = h('details', { class: 'list__item' });
        details.open = openItems.has(item);
        details.addEventListener('toggle', () => (details.open ? openItems.add(item) : openItems.delete(item)));

        const titleEl = h('span', { class: 'list__title' }, itemTitle(item, i));
        const summary = h(
          'summary',
          {},
          h('span', { class: 'list__num' }, String(i + 1).padStart(2, '0')),
          titleEl,
          h(
            'span',
            { class: 'list__actions' },
            iconBtn('up', 'Move up', () => move(i, i - 1), { disabled: i === 0 }),
            iconBtn('down', 'Move down', () => move(i, i + 1), { disabled: i === arr.length - 1 }),
            iconBtn('trash', 'Remove', () => {
              arr.splice(i, 1);
              commit();
              draw();
            }, { danger: true })
          )
        );
        const body = buildFields(f.fields, item, h('div', { class: 'list__body' }));
        body.addEventListener('input', () => (titleEl.textContent = itemTitle(item, i)));
        details.append(summary, body);
        wrap.append(details);
      });

      wrap.append(
        h('button', {
          type: 'button',
          class: 'btn btn--dashed',
          onclick: () => {
            const item = f.item();
            arr.push(item);
            openItems.add(item);
            commit();
            draw();
          }
        }, icon('plus'), `Add ${f.itemLabel.toLowerCase()}`)
      );
    }

    function move(from, to) {
      if (to < 0 || to >= arr.length) return;
      arr.splice(to, 0, arr.splice(from, 1)[0]);
      commit();
      draw();
    }

    draw();
    return wrap;
  }

  const group = (title, body, open) =>
    h('section', { class: 'group' + (open === false ? ' group--muted' : '') }, h('h3', { class: 'group__title' }, title), body);

  /* ==========================================================================
     Sections panel
     ========================================================================== */

  function blockSummary(b) {
    const d = b.data || {};
    let text = A.t(d.title || d.text || d.eyebrow, 'es');
    if (!text && Array.isArray(d.items)) text = d.items.map((i) => A.t(i.text || i.title || i.name, 'es')).join(' · ');
    return A.plain(text).slice(0, 64) || '—';
  }

  function refreshListLabels() {
    $$('.block-item', panels.sections).forEach((li) => {
      const b = findBlock(li.dataset.id);
      if (b) li.querySelector('.block-item__title').textContent = blockSummary(b);
    });
  }

  function renderSections() {
    const b = selectedId && findBlock(selectedId);
    panels.sections.replaceChildren(b ? editorView(b) : listView());
  }

  let dragId = null;

  function listView() {
    const view = h('div', { class: 'view' });
    view.append(
      h('div', { class: 'panel__head' },
        h('h2', {}, 'Page sections'),
        h('p', { class: 'muted' }, 'Drag to reorder. Click a section here — or directly in the preview — to edit it.'))
    );

    const ul = h('ol', { class: 'block-list' });
    content.blocks.forEach((b, i) => ul.append(blockItem(b, i)));
    view.append(ul);

    const sel = h('select', { class: 'input', 'aria-label': 'Section type to add' },
      Object.entries(A.blocks).map(([key, def]) => h('option', { value: key }, def.label)));
    const desc = h('p', { class: 'field__hint' }, A.blocks[sel.value].description);
    sel.addEventListener('change', () => (desc.textContent = A.blocks[sel.value].description));

    view.append(
      group('Add a section', h('div', { class: 'add-block' },
        h('div', { class: 'add-block__row' }, sel, h('button', { type: 'button', class: 'btn btn--primary', onclick: () => addBlock(sel.value) }, icon('plus'), 'Add')),
        desc))
    );
    return view;
  }

  function blockItem(b, i) {
    const def = A.blocks[b.type];
    const li = h('li', { class: 'block-item' + (b.hidden ? ' is-hidden' : ''), draggable: 'true', 'data-id': b.id });
    const last = content.blocks.length - 1;

    li.append(
      h('span', { class: 'block-item__grip', title: 'Drag to reorder' }, icon('grip')),
      h('button', { type: 'button', class: 'block-item__main', onclick: () => selectBlock(b.id) },
        h('span', { class: 'block-item__type' }, (def ? def.label : b.type) + (b.hidden ? ' · hidden' : '')),
        h('span', { class: 'block-item__title' }, blockSummary(b))),
      h('div', { class: 'block-item__actions' },
        iconBtn(b.hidden ? 'eyeOff' : 'eye', b.hidden ? 'Show section' : 'Hide section', () => {
          b.hidden = !b.hidden;
          commit();
          renderSections();
        }),
        iconBtn('up', 'Move up', () => moveBlock(i, i - 1), { disabled: i === 0 }),
        iconBtn('down', 'Move down', () => moveBlock(i, i + 1), { disabled: i === last }),
        iconBtn('copy', 'Duplicate', () => duplicateBlock(i)),
        iconBtn('trash', 'Delete', () => deleteBlock(i), { danger: true }))
    );

    li.addEventListener('dragstart', (e) => {
      dragId = b.id;
      li.classList.add('is-dragging');
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', b.id);
    });
    li.addEventListener('dragend', () => {
      dragId = null;
      $$('.block-item', panels.sections).forEach((n) => n.classList.remove('is-dragging', 'drop-before', 'drop-after'));
    });
    li.addEventListener('dragover', (e) => {
      if (!dragId || dragId === b.id) return;
      e.preventDefault();
      const r = li.getBoundingClientRect();
      const after = e.clientY > r.top + r.height / 2;
      li.classList.toggle('drop-after', after);
      li.classList.toggle('drop-before', !after);
    });
    li.addEventListener('dragleave', () => li.classList.remove('drop-before', 'drop-after'));
    li.addEventListener('drop', (e) => {
      e.preventDefault();
      const after = li.classList.contains('drop-after');
      li.classList.remove('drop-before', 'drop-after');
      if (!dragId || dragId === b.id) return;
      const from = indexOf(dragId);
      let to = indexOf(b.id) + (after ? 1 : 0);
      if (from < to) to--;
      moveBlock(from, to);
    });

    return li;
  }

  function editorView(b) {
    const def = A.blocks[b.type];
    const view = h('div', { class: 'view' });

    view.append(
      h('button', { type: 'button', class: 'back', onclick: () => selectBlock(null) }, icon('back'), 'All sections'),
      h('div', { class: 'panel__head' },
        h('span', { class: 'tag' }, def ? def.label : b.type),
        h('h2', {}, blockSummary(b)),
        def && def.description ? h('p', { class: 'muted' }, def.description) : null)
    );

    if (!def) {
      view.append(h('p', { class: 'muted' }, `Unknown section type “${b.type}”. It is kept in the document but not rendered.`));
      return view;
    }

    view.append(
      group('Content', buildFields(def.fields, b.data, h('div', { class: 'fields' }))),
      group('Section settings', buildFields(SECTION_FIELDS.map((f) => (f.key === 'hidden' ? Object.assign({}, f, { onChange: () => post({ type: 'atelier:focus', id: b.id, scroll: true }) }) : f)), b, h('div', { class: 'fields' })))
    );

    const idx = indexOf(b.id);
    view.append(
      h('div', { class: 'editor-actions' },
        h('button', { type: 'button', class: 'btn', onclick: () => duplicateBlock(idx) }, icon('copy'), 'Duplicate'),
        h('button', { type: 'button', class: 'btn btn--danger', onclick: () => deleteBlock(idx) }, icon('trash'), 'Delete section'))
    );
    return view;
  }

  function selectBlock(id, opts) {
    opts = opts || {};
    selectedId = id && findBlock(id) ? id : null;
    renderSections();
    panels.sections.scrollTop = 0;
    post({ type: 'atelier:focus', id: selectedId, scroll: opts.scroll !== false });
  }

  function moveBlock(from, to) {
    const arr = content.blocks;
    if (to < 0 || to >= arr.length || from === to) return;
    arr.splice(to, 0, arr.splice(from, 1)[0]);
    commit();
    renderSections();
  }

  function addBlock(type) {
    const def = A.blocks[type];
    if (!def) return;
    const b = { id: A.uid(), type, surface: 'ivory', anchor: '', hidden: false, data: def.defaults() };
    content.blocks.push(b);
    commit();
    selectBlock(b.id);
    toast(`${def.label} section added`);
  }

  function duplicateBlock(i) {
    const copy = A.clone(content.blocks[i]);
    copy.id = A.uid();
    copy.anchor = '';
    content.blocks.splice(i + 1, 0, copy);
    commit();
    selectBlock(copy.id);
    toast('Section duplicated');
  }

  function deleteBlock(i) {
    const [removed] = content.blocks.splice(i, 1);
    lastDeleted = { block: removed, index: i };
    if (selectedId === removed.id) selectedId = null;
    commit();
    renderSections();
    post({ type: 'atelier:focus', id: null });
    toast('Section deleted', {
      label: 'Undo',
      run: () => {
        if (!lastDeleted) return;
        content.blocks.splice(lastDeleted.index, 0, lastDeleted.block);
        const id = lastDeleted.block.id;
        lastDeleted = null;
        commit();
        selectBlock(id);
      }
    });
  }

  /* ==========================================================================
     Design panel
     ========================================================================== */

  const PRESETS = [
    { name: 'Noir & Or', theme: { accent: '#A8844F', background: '#F6F2EA', ink: '#171411', display: 'cormorant' } },
    { name: 'Bordeaux', theme: { accent: '#8A2E3B', background: '#F5EFEA', ink: '#1E1214', display: 'bodoni' } },
    { name: 'Sauge', theme: { accent: '#6E7A5C', background: '#F2F1EA', ink: '#1A1C17', display: 'cormorant' } },
    { name: 'Minuit', theme: { accent: '#B39563', background: '#EFF0F1', ink: '#0F1828', display: 'playfair' } }
  ];

  function renderDesign() {
    const theme = content.settings.theme;
    const view = h('div', { class: 'view' });
    view.append(
      h('div', { class: 'panel__head' },
        h('h2', {}, 'Design system'),
        h('p', { class: 'muted' }, 'Brand tokens shared by every section. Changes apply instantly across the whole site.'))
    );

    const sameTheme = (p) => ['accent', 'background', 'ink', 'display'].every((k) => String(p[k]).toLowerCase() === String(theme[k]).toLowerCase());
    const presets = h('div', { class: 'presets' },
      PRESETS.map((p) =>
        h('button', {
          type: 'button',
          class: 'preset' + (sameTheme(p.theme) ? ' is-active' : ''),
          'aria-pressed': String(sameTheme(p.theme)),
          onclick: () => {
            Object.assign(theme, p.theme);
            commit();
            renderDesign();
          }
        },
        h('span', { class: 'preset__swatch', style: `background:${p.theme.background}` },
          h('i', { style: `background:${p.theme.ink}` }),
          h('i', { style: `background:${p.theme.accent}` })),
        h('span', { class: 'preset__name', style: `font-family:${A.FONTS[p.theme.display].stack}` }, p.name))
      )
    );
    view.append(group('Presets', presets));

    view.append(
      group('Colour', buildFields([
        { key: 'accent', label: 'Accent', type: 'color', hint: 'Used for highlights, italics in headings and details.' },
        { key: 'background', label: 'Background', type: 'color' },
        { key: 'ink', label: 'Ink', type: 'color', hint: 'Text colour. Dark sections and the footer are derived from it.' }
      ], theme, h('div', { class: 'fields' }))),
      group('Typography', buildFields([
        {
          key: 'display',
          label: 'Display typeface',
          type: 'select',
          options: Object.entries(A.FONTS).map(([k, f]) => [k, f.label]),
          onChange: () => renderDesign()
        }
      ], theme, h('div', { class: 'fields' })), true)
    );

    view.append(h('p', { class: 'specimen', style: `font-family:${(A.FONTS[theme.display] || A.FONTS.cormorant).stack}` }, 'Aa — L’art de l’essentiel'));
    panels.design.replaceChildren(view);
  }

  /* ==========================================================================
     Settings panel
     ========================================================================== */

  function renderSettings() {
    const s = content.settings;
    const view = h('div', { class: 'view' });
    view.append(h('div', { class: 'panel__head' }, h('h2', {}, 'Site settings'), h('p', { class: 'muted' }, 'Brand identity, navigation, contact details and data.')));

    view.append(
      group('Brand', buildFields([
        { key: 'brand', label: 'Brand name', type: 'text' },
        { key: 'tagline', label: 'Tagline', type: 'i18n' },
        { key: 'description', label: 'SEO description', type: 'i18n-area', rows: 2 },
        { key: 'defaultLang', label: 'Default language', type: 'select', options: [['es', 'Español'], ['en', 'English']] }
      ], s, h('div', { class: 'fields' }))),

      group('Navigation', buildFields([
        {
          key: 'nav',
          label: 'Menu links',
          type: 'list',
          itemLabel: 'Link',
          titleKey: 'label',
          fields: [
            { key: 'label', label: 'Label', type: 'i18n' },
            { key: 'href', label: 'Target', type: 'text', hint: 'A section anchor (#coleccion) or a full URL.' }
          ],
          item: () => ({ label: { es: 'Nuevo enlace', en: 'New link' }, href: '#' })
        }
      ], content, h('div', { class: 'fields' }))),

      group('Contact & footer', buildFields([
        { key: 'address', label: 'Address', type: 'textarea', rows: 2 },
        { key: 'email', label: 'Email', type: 'text' },
        { key: 'phone', label: 'Phone', type: 'text' },
        { key: 'instagram', label: 'Instagram URL', type: 'text' }
      ], s.contact, h('div', { class: 'fields' })))
    );

    view.append(
      group('Data', h('div', { class: 'data-actions' },
        h('p', { class: 'field__hint' }, 'Content is saved in this browser. Export it as JSON to back it up or move it to another machine.'),
        h('div', { class: 'btn-row' },
          h('button', { type: 'button', class: 'btn', onclick: exportJson }, 'Export JSON'),
          h('button', { type: 'button', class: 'btn', onclick: () => $('#import-file').click() }, 'Import JSON')),
        h('button', { type: 'button', class: 'btn btn--danger', onclick: resetContent }, 'Restore demo content')))
    );

    panels.settings.replaceChildren(view);
  }

  function exportJson() {
    saveNow();
    const blob = new Blob([JSON.stringify(content, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = h('a', { href: url, download: 'atelier-content.json' });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('Content exported');
  }

  $('#import-file').addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (!A.isValidContent(data)) throw new Error('invalid');
        loadDocument(A.normalize(data));
        toast('Content imported');
      } catch (err) {
        toast('That file is not a valid Atelier document');
      }
    };
    reader.readAsText(file);
  });

  function resetContent() {
    if (!window.confirm('Replace all content with the original demo? This cannot be undone.')) return;
    loadDocument(A.store.reset());
    toast('Demo content restored');
  }

  function loadDocument(doc) {
    content = doc;
    selectedId = null;
    saveNow();
    sendContent();
    renderAll();
  }

  /* ---------- Boot ---------- */

  function renderAll() {
    renderSections();
    renderDesign();
    renderSettings();
  }

  renderAll();
  frame.addEventListener('load', sendContent);
})();
