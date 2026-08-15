/* yanoda.js — рендер и интерактивность отдельной страницы про парк Янода.
   Классический скрипт: без ES-модулей и без каких-либо сетевых запросов.
   Зависит от глобальной переменной YANODA из data.js.
   На этой странице НЕ грузится app.js — здесь нет ни карты, ни чек-листа,
   ни маршрута по дням, поэтому весь нужный рендер и тема живут тут. */

(function () {
  'use strict';

  if (typeof YANODA === 'undefined') { return; }

  var LS_THEME = 'sanya-theme';

  /* ------------------------------------------------------------------
     Мелкие утилиты — те же, что в app.js
     ------------------------------------------------------------------ */

  function $(id) { return document.getElementById(id); }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) { node.className = className; }
    if (text !== undefined && text !== null) { node.textContent = text; }
    return node;
  }

  function lsGet(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function lsSet(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) { /* приватный режим — молча */ }
  }

  var ICON_SUN  = '<circle cx="12" cy="12" r="4"/><path d="M12 2.4v2M12 19.6v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2.4 12h2M19.6 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';
  var ICON_MOON = '<path d="M20 14.4A8.4 8.4 0 0 1 9.6 4 8.4 8.4 0 1 0 20 14.4Z"/>';

  function svgMarkup(pathData) {
    return '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + pathData + '</svg>';
  }

  /* ------------------------------------------------------------------
     1. Тема — тот же ключ localStorage, что и на index.html, поэтому
     выбор темы переносится между страницами.
     ------------------------------------------------------------------ */

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    var icon = $('themeIcon');
    if (icon) { icon.innerHTML = svgMarkup(theme === 'dark' ? ICON_SUN : ICON_MOON); }
    var btn = $('themeToggle');
    if (btn) {
      btn.setAttribute('aria-label',
        theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему');
    }
  }

  function initTheme() {
    var stored = lsGet(LS_THEME);
    var theme;
    if (stored === 'dark' || stored === 'light') {
      theme = stored;
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      theme = 'dark';
    } else {
      theme = 'light';
    }
    applyTheme(theme);

    var btn = $('themeToggle');
    if (btn) {
      btn.addEventListener('click', function () {
        var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        lsSet(LS_THEME, next);
      });
    }
  }

  /* ------------------------------------------------------------------
     2. Янода — рендер контента. Логика перенесена из app.js один в один
     (ynRows / ynTable / ynCard), только имя главной функции другое.
     Переход между чипами и якорями — обычные ссылки href="#id",
     плавность даёт html { scroll-behavior: smooth } из styles.css.
     ------------------------------------------------------------------ */

  function ynRows(rows) {
    var host = el('div', 'yn-rows');
    rows.forEach(function (r) {
      var row = el('div', 'yn-row');
      row.appendChild(el('span', 'yn-row__label', r.label));
      row.appendChild(el('span', 'yn-row__value', r.value));
      host.appendChild(row);
    });
    return host;
  }

  function ynTable(table) {
    var wrap = el('div', 'table-scroll');
    var t = document.createElement('table');
    t.className = 'table';

    var thead = document.createElement('thead');
    var trh = document.createElement('tr');
    table.head.forEach(function (h) {
      var th = document.createElement('th');
      th.scope = 'col';
      th.textContent = h;
      trh.appendChild(th);
    });
    thead.appendChild(trh);
    t.appendChild(thead);

    var tbody = document.createElement('tbody');
    table.rows.forEach(function (rowCells) {
      var tr = document.createElement('tr');
      rowCells.forEach(function (cell) { tr.appendChild(el('td', null, cell)); });
      tbody.appendChild(tr);
    });
    t.appendChild(tbody);

    wrap.appendChild(t);
    return wrap;
  }

  function ynCard(section) {
    var card = el('article', 'yn-card');
    card.id = section.id;

    card.appendChild(el('h3', 'yn-card__title', section.title));

    if (section.image) {
      var img = document.createElement('img');
      img.className = 'yn-card__img';
      img.src = 'assets/img/' + section.image + '.jpg';
      img.alt = section.title;
      img.loading = 'lazy';
      card.appendChild(img);
    }

    if (section.lead) {
      card.appendChild(el('p', 'yn-card__lead', section.lead));
    }

    if (section.rows) {
      card.appendChild(ynRows(section.rows));
    }

    if (section.table) {
      card.appendChild(ynTable(section.table));
    }

    if (section.items) {
      var ul = el('ul', 'yn-card__items list');
      section.items.forEach(function (it) { ul.appendChild(el('li', null, it)); });
      card.appendChild(ul);
    }

    if (section.warn) {
      card.appendChild(el('p', 'yn-warn', section.warn));
    }

    return card;
  }

  function initYanodaPage() {
    var leadEl = $('yanodaLead');
    if (leadEl) { leadEl.textContent = YANODA.lead; }

    var noteEl = $('yanodaPhotoNote');
    if (noteEl) { noteEl.textContent = YANODA.photoNote; }

    var chipNav = $('yanodaChipNav');
    if (chipNav) {
      chipNav.innerHTML = '';
      YANODA.sections.forEach(function (section) {
        var chip = document.createElement('a');
        chip.className = 'chip yn-chip';
        chip.href = '#' + section.id;
        chip.textContent = section.title;
        chipNav.appendChild(chip);
      });
    }

    var listRoot = $('yanodaSections');
    if (listRoot) {
      listRoot.innerHTML = '';
      YANODA.sections.forEach(function (section) {
        listRoot.appendChild(ynCard(section));
      });
    }

    var sourcesRoot = $('yanodaSources');
    if (sourcesRoot && YANODA.sources) {
      sourcesRoot.innerHTML = '';
      sourcesRoot.appendChild(el('h3', 'h3', 'Источники'));
      var ul = el('ul', 'list');
      YANODA.sources.forEach(function (s) {
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.href = s.url;
        a.target = '_blank';
        a.rel = 'noopener';
        a.textContent = s.label;
        li.appendChild(a);
        ul.appendChild(li);
      });
      sourcesRoot.appendChild(ul);
    }
  }

  /* ------------------------------------------------------------------
     Старт
     ------------------------------------------------------------------ */

  function init() {
    initTheme();
    initYanodaPage();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
