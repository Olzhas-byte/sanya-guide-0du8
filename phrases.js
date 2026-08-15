/* phrases.js — рендер и интерактивность страницы разговорника.
   Классический скрипт: без ES-модулей и без каких-либо сетевых запросов.
   Зависит от глобальной переменной PHRASES из data.js.
   На этой странице НЕ грузится app.js — весь нужный рендер, поиск,
   полноэкранный просмотр фразы и тема живут тут. */

(function () {
  'use strict';

  if (typeof PHRASES === 'undefined') { return; }

  var LS_THEME = 'sanya-theme';

  /* ------------------------------------------------------------------
     Мелкие утилиты — те же, что в app.js / yanoda.js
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
     1. Тема — тот же ключ localStorage, что и на остальных страницах,
     поэтому выбор темы переносится между ними.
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
     2. Разговорник — рендер карточек, чипов и поиска.
     phraseIndex хранит плоский список всех карточек для фильтрации,
     с ссылками на группу (для просмотра «только внутри группы»).
     ------------------------------------------------------------------ */

  var phraseIndex = [];   /* [{ groupIdx, itemIdx, item, card, groupEl }] */
  var groupEntries = [];  /* [{ group, groupEl, gridEl, titleEl, cards: [card,...] }] */

  function norm(str) {
    return String(str || '').toLowerCase();
  }

  function buildCard(item, groupIdx, itemIdx, groupTitle) {
    var card = el('button', 'phrase-card');
    card.type = 'button';
    card.appendChild(el('span', 'phrase-card__ru', item.ru));
    card.appendChild(el('span', 'phrase-card__zh', item.zh));
    card.appendChild(el('span', 'phrase-card__py', item.py));
    /* В индекс поиска входит и название группы: люди ищут «такси» и «кафе»,
       а не отдельные фразы. */
    card.setAttribute('data-haystack',
      norm(item.ru) + ' ' + norm(item.zh) + ' ' + norm(item.py) + ' ' + norm(groupTitle));
    card.addEventListener('click', function () {
      openOverlay(groupIdx, itemIdx, card);
    });
    return card;
  }

  function initPhraseGroups() {
    var leadEl = $('phrasesLead');
    if (leadEl) { leadEl.textContent = PHRASES.lead; }

    var chipNav = $('phraseChipNav');
    var groupsRoot = $('phraseGroups');
    if (!groupsRoot) { return; }

    if (chipNav) { chipNav.innerHTML = ''; }
    groupsRoot.innerHTML = '';
    phraseIndex = [];
    groupEntries = [];

    PHRASES.groups.forEach(function (group, groupIdx) {
      if (chipNav) {
        var chip = document.createElement('a');
        chip.className = 'chip yn-chip';
        chip.href = '#' + group.id;
        chip.textContent = group.title;
        chipNav.appendChild(chip);
      }

      var groupEl = el('div', 'phrase-group');
      groupEl.id = group.id;

      var titleEl = el('h2', 'phrase-group__title', group.title);
      groupEl.appendChild(titleEl);

      if (group.note) {
        groupEl.appendChild(el('p', 'phrase-group__note', group.note));
      }

      var grid = el('div', 'phrase-grid');
      var cards = [];
      group.items.forEach(function (item, itemIdx) {
        var card = buildCard(item, groupIdx, itemIdx, group.title);
        grid.appendChild(card);
        cards.push(card);
        phraseIndex.push({ groupIdx: groupIdx, itemIdx: itemIdx, item: item, card: card, groupEl: groupEl });
      });
      groupEl.appendChild(grid);

      groupsRoot.appendChild(groupEl);
      groupEntries.push({ group: group, groupEl: groupEl, cards: cards });
    });
  }

  /* ------------------------------------------------------------------
     3. Поиск — фильтрует одновременно по ru, zh и py.
     Группы, в которых не осталось видимых карточек, скрываются целиком
     (вместе с заголовком).
     ------------------------------------------------------------------ */

  function initSearch() {
    var search = $('phraseSearch');
    var countEl = $('phrasesCount');
    var emptyEl = $('phrasesEmpty');

    function apply() {
      var query = norm(search && search.value ? search.value.trim() : '');
      var totalShown = 0;

      groupEntries.forEach(function (entry) {
        var groupShown = 0;
        entry.cards.forEach(function (card) {
          var visible = !query || card.getAttribute('data-haystack').indexOf(query) !== -1;
          card.hidden = !visible;
          card.style.display = visible ? '' : 'none';
          if (visible) { groupShown++; }
        });
        entry.groupEl.hidden = groupShown === 0;
        totalShown += groupShown;
      });

      if (countEl) {
        countEl.textContent = 'Показано ' + totalShown + ' из ' + phraseIndex.length + ' фраз';
      }
      if (emptyEl) {
        emptyEl.hidden = totalShown !== 0;
      }
    }

    if (search) {
      search.addEventListener('input', apply);
      search.addEventListener('search', apply);
    }

    apply();
  }

  /* ------------------------------------------------------------------
     4. Полноэкранный просмотр фразы — «показать таксисту».
     Открывается по клику/тапу и по Enter/Space на карточке (кнопка —
     это даётся бесплатно), закрывается по тапу на оверлей, Escape и
     кнопкой-крестиком. Стрелки листают фразы внутри той же группы
     по кругу. Пока оверлей открыт — скролл страницы заблокирован,
     после закрытия фокус возвращается на исходную карточку.
     ------------------------------------------------------------------ */

  var overlay, overlayRu, overlayZh, overlayPy, overlayClose, overlayPrev, overlayNext;
  var overlayOpen = false;
  var currentGroupIdx = -1;
  var currentItemIdx = -1;
  var lastTrigger = null;
  var savedScrollY = 0;

  function fitZhText(node) {
    /* Подбираем максимальный размер шрифта, при котором иероглифы
       умещаются и по ширине, и по высоте своего контейнера — без
       обрезки и без горизонтального переполнения на длинных фразах. */
    var container = node.parentElement;
    if (!container) { return; }

    var maxPx = Math.min(window.innerWidth * 0.20, window.innerHeight * 0.22, 190);
    var minPx = 26;
    if (maxPx < minPx) { maxPx = minPx; }

    node.style.fontSize = maxPx + 'px';

    function fits() {
      return node.scrollWidth <= container.clientWidth + 1 &&
             node.scrollHeight <= container.clientHeight + 1;
    }

    if (fits()) { return; }

    var lo = minPx, hi = maxPx, best = minPx;
    while (lo <= hi) {
      var mid = Math.floor((lo + hi) / 2);
      node.style.fontSize = mid + 'px';
      if (fits()) {
        best = mid;
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
    node.style.fontSize = best + 'px';
  }

  function renderOverlayPhrase() {
    var group = PHRASES.groups[currentGroupIdx];
    if (!group) { return; }
    var item = group.items[currentItemIdx];
    if (!item) { return; }

    overlayRu.textContent = item.ru;
    overlayZh.textContent = item.zh;
    overlayPy.textContent = item.py;

    fitZhText(overlayZh);
  }

  function openOverlay(groupIdx, itemIdx, triggerEl) {
    if (!overlay) { return; }
    currentGroupIdx = groupIdx;
    currentItemIdx = itemIdx;
    lastTrigger = triggerEl || null;

    renderOverlayPhrase();

    savedScrollY = window.scrollY || window.pageYOffset || 0;
    document.body.style.position = 'fixed';
    document.body.style.top = (-savedScrollY) + 'px';
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.classList.add('phrase-lock');

    overlay.hidden = false;
    overlayOpen = true;
    overlayClose.focus();
  }

  function closeOverlay() {
    if (!overlay || !overlayOpen) { return; }
    overlay.hidden = true;
    overlayOpen = false;

    document.body.classList.remove('phrase-lock');
    document.body.style.position = '';
    document.body.style.top = '';
    document.body.style.left = '';
    document.body.style.right = '';
    window.scrollTo(0, savedScrollY);

    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
    lastTrigger = null;
  }

  function findCard(groupIdx, itemIdx) {
    for (var i = 0; i < phraseIndex.length; i++) {
      var entry = phraseIndex[i];
      if (entry.groupIdx === groupIdx && entry.itemIdx === itemIdx) { return entry.card; }
    }
    return null;
  }

  function stepOverlay(dir) {
    var group = PHRASES.groups[currentGroupIdx];
    if (!group) { return; }
    var count = group.items.length;
    if (!count) { return; }
    currentItemIdx = (currentItemIdx + dir + count) % count;
    lastTrigger = findCard(currentGroupIdx, currentItemIdx) || lastTrigger;
    renderOverlayPhrase();
  }

  function initOverlay() {
    overlay = $('phraseOverlay');
    overlayRu = $('phraseOverlayRu');
    overlayZh = $('phraseOverlayZh');
    overlayPy = $('phraseOverlayPy');
    overlayClose = $('phraseOverlayClose');
    overlayPrev = $('phraseOverlayPrev');
    overlayNext = $('phraseOverlayNext');
    if (!overlay) { return; }

    overlay.addEventListener('click', function () {
      closeOverlay();
    });

    [overlayClose, overlayPrev, overlayNext].forEach(function (btn) {
      if (!btn) { return; }
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
      });
    });

    overlayClose.addEventListener('click', closeOverlay);
    overlayPrev.addEventListener('click', function () { stepOverlay(-1); });
    overlayNext.addEventListener('click', function () { stepOverlay(1); });

    document.addEventListener('keydown', function (e) {
      if (!overlayOpen) { return; }
      if (e.key === 'Escape' || e.key === 'Esc') {
        e.preventDefault();
        closeOverlay();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepOverlay(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepOverlay(1);
      }
    });

    window.addEventListener('resize', function () {
      if (overlayOpen) { fitZhText(overlayZh); }
    });
  }

  /* ------------------------------------------------------------------
     Старт
     ------------------------------------------------------------------ */

  function init() {
    initTheme();
    initOverlay();
    initPhraseGroups();
    initSearch();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
