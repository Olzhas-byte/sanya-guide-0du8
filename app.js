/* app.js — вся интерактивность гида.
   Классический скрипт: без ES-модулей и без каких-либо сетевых запросов.
   Зависит от глобальных переменных из data.js:
   CATEGORIES, TRIP_START, PLACES, ITINERARY, CHECKLIST, BUDGET, DANGERS, RULES, IMAGE_CREDITS, YANODA */

(function () {
  'use strict';

  /* ------------------------------------------------------------------
     Иконки: рукописные inline-SVG, 24×24, stroke 1.5, currentColor.
     Никаких библиотек и сети.
     ------------------------------------------------------------------ */

  var ICON_PATHS = {
    palm:      '<path d="M12 21c-.2-5.6.6-9.4 2.2-11.4"/><path d="M14.2 9.6C11.6 7.4 8.4 7.2 5 9"/><path d="M14.2 9.6c3.2-.4 5.6 1.2 7 4"/><path d="M14.2 9.6c-.4-3.4 1-5.9 4-7.4"/>',
    moon:      '<path d="M20 14.4A8.4 8.4 0 0 1 9.6 4 8.4 8.4 0 1 0 20 14.4Z"/>',
    sun:       '<circle cx="12" cy="12" r="4"/><path d="M12 2.4v2M12 19.6v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2.4 12h2M19.6 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    alert:     '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9.4v4.2"/><path d="M12 17.2h.01"/>',
    offline:   '<path d="m3 3 18 18"/><path d="M8.9 16.9a4.6 4.6 0 0 1 6.2 0"/><path d="M5.2 13.2a9.6 9.6 0 0 1 3.4-2.2"/><path d="M18.8 13.2a9.6 9.6 0 0 0-4.2-2.5"/><path d="M2 9.4a14.6 14.6 0 0 1 4.2-2.6"/><path d="M22 9.4a14.6 14.6 0 0 0-8.6-3.7"/><path d="M12 20h.01"/>',
    bed:       '<path d="M3 4.5v15"/><path d="M3 8.4h15.6a2.4 2.4 0 0 1 2.4 2.4v8.7"/><path d="M3 16.6h18"/><path d="M7.4 8.4v8.2"/>',
    waves:     '<path d="M2 7.2c1.7 0 1.7 1.6 3.3 1.6S7 7.2 8.7 7.2s1.6 1.6 3.3 1.6 1.7-1.6 3.3-1.6 1.7 1.6 3.4 1.6S20.3 7.2 22 7.2"/><path d="M2 12.4c1.7 0 1.7 1.6 3.3 1.6s1.7-1.6 3.4-1.6 1.6 1.6 3.3 1.6 1.7-1.6 3.3-1.6 1.7 1.6 3.4 1.6 1.6-1.6 3.3-1.6"/><path d="M2 17.6c1.7 0 1.7 1.6 3.3 1.6s1.7-1.6 3.4-1.6 1.6 1.6 3.3 1.6 1.7-1.6 3.3-1.6 1.7 1.6 3.4 1.6 1.6-1.6 3.3-1.6"/>',
    landmark:  '<path d="M3 21h18"/><path d="M12 3 3.6 8.4h16.8L12 3Z"/><path d="M5 11.2v7.4M9.7 11.2v7.4M14.3 11.2v7.4M19 11.2v7.4"/><path d="M3.6 18.6h16.8"/>',
    bowl:      '<path d="M2.8 11.2h18.4a9.2 9.2 0 0 1-9.2 9.2 9.2 9.2 0 0 1-9.2-9.2Z"/><path d="M7.8 7.6c0-1 .8-1.4.8-2.4s-.8-1.4-.8-2.4"/><path d="M12 7.6c0-1 .8-1.4.8-2.4S12 3.8 12 2.8"/><path d="M16.2 7.6c0-1 .8-1.4.8-2.4s-.8-1.4-.8-2.4"/>',
    bag:       '<path d="M5.6 7.4h12.8l.9 12.1a1.6 1.6 0 0 1-1.6 1.7H6.3a1.6 1.6 0 0 1-1.6-1.7L5.6 7.4Z"/><path d="M9 10.4V6.6a3 3 0 0 1 6 0v3.8"/>',
    plane:     '<path d="M17.8 19.2 16 11l3.5-3.5a2.1 2.1 0 0 0-3-3L13 8 4.8 6.2a.5.5 0 0 0-.5.8L8 11l-2 2H4l-1 1 3 1.5L7.5 19l1-1v-2l2-2 3.9 3.7a.5.5 0 0 0 .8-.5Z"/>',
    pin:       '<path d="M20 10.2c0 5.6-8 11.6-8 11.6s-8-6-8-11.6a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10.2" r="3"/>',
    star:      '<path d="m12 2.9 2.8 5.7 6.3.9-4.6 4.4 1.1 6.2L12 17.2l-5.6 2.9 1.1-6.2-4.6-4.4 6.3-.9L12 2.9Z"/>',
    half:      '<circle cx="12" cy="12" r="8.6"/><path d="M12 3.4a8.6 8.6 0 0 0 0 17.2Z" fill="currentColor" stroke="none"/>',
    minus:     '<circle cx="12" cy="12" r="8.6"/><path d="M8.4 12h7.2"/>',
    grid:      '<rect x="3.4" y="3.4" width="7.2" height="7.2" rx="1.8"/><rect x="13.4" y="3.4" width="7.2" height="7.2" rx="1.8"/><rect x="3.4" y="13.4" width="7.2" height="7.2" rx="1.8"/><rect x="13.4" y="13.4" width="7.2" height="7.2" rx="1.8"/>',
    expand:    '<path d="M8.5 3.4H5.4a2 2 0 0 0-2 2v3.1"/><path d="M15.5 3.4h3.1a2 2 0 0 1 2 2v3.1"/><path d="M8.5 20.6H5.4a2 2 0 0 1-2-2v-3.1"/><path d="M15.5 20.6h3.1a2 2 0 0 0 2-2v-3.1"/>',
    reset:     '<path d="M3.2 12a8.8 8.8 0 1 0 2.9-6.5L3 8.2"/><path d="M3 3.4v4.8h4.8"/>'
  };

  function svgMarkup(name, extraClass) {
    return '<svg class="ico' + (extraClass ? ' ' + extraClass : '') +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      (ICON_PATHS[name] || '') + '</svg>';
  }

  /* Возвращает настоящий <svg>-элемент (парсим один раз через шаблонный div). */
  function iconEl(name, extraClass) {
    var host = document.createElement('div');
    host.innerHTML = svgMarkup(name, extraClass);
    return host.firstChild;
  }

  /* ------------------------------------------------------------------
     Константы представления
     ------------------------------------------------------------------ */

  var CATEGORY_META = {
    'отель':                  { slug: 'hotel',     color: '#d0a02c', icon: 'bed' },
    'пляж':                   { slug: 'beach',     color: '#3d92c9', icon: 'waves' },
    'достопримечательность':  { slug: 'sight',     color: '#35a08f', icon: 'landmark' },
    'еда':                    { slug: 'food',      color: '#dd7f45', icon: 'bowl' },
    'шопинг':                 { slug: 'shop',      color: '#9273cf', icon: 'bag' },
    'транспорт':              { slug: 'transport', color: '#7c8a9c', icon: 'plane' }
  };

  var VERDICT_META = {
    'обязательно':      { cls: 'badge--must',  icon: 'star' },
    'по желанию':       { cls: 'badge--maybe', icon: 'half' },
    'можно пропустить': { cls: 'badge--skip',  icon: 'minus' }
  };

  var MONTHS_GEN = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
                    'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];

  var LS_THEME     = 'sanya-theme';
  var LS_CHECKLIST = 'sanya-checklist';

  var APPROX_LABEL = '≈ приблизительно';

  /* ------------------------------------------------------------------
     Мелкие утилиты
     ------------------------------------------------------------------ */

  function $(id) { return document.getElementById(id); }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) { node.className = className; }
    if (text !== undefined && text !== null) { node.textContent = text; }
    return node;
  }

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function meta(category) {
    return CATEGORY_META[category] || { slug: 'sight', color: '#35a08f', icon: 'pin' };
  }

  function imageSrc(place) {
    return place.image ? 'assets/img/' + place.image + '.jpg' : null;
  }

  function placeById(id) {
    for (var i = 0; i < PLACES.length; i++) {
      if (PLACES[i].id === id) { return PLACES[i]; }
    }
    return null;
  }

  function lsGet(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function lsSet(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) { /* приватный режим — молча */ }
  }
  function lsDel(key) {
    try { window.localStorage.removeItem(key); } catch (e) { /* no-op */ }
  }

  function catBadge(category) {
    var m = meta(category);
    var b = el('span', 'badge badge--cat');
    var dot = el('span', 'badge__dot');
    dot.style.background = m.color;
    b.appendChild(dot);
    b.appendChild(document.createTextNode(category));
    return b;
  }

  function verdictBadge(verdict) {
    var v = VERDICT_META[verdict];
    if (!v) { return null; }
    var b = el('span', 'badge ' + v.cls);
    b.appendChild(iconEl(v.icon));
    b.appendChild(document.createTextNode(verdict));
    return b;
  }

  function approxBadge() {
    return el('span', 'badge badge--approx', APPROX_LABEL);
  }

  /* ------------------------------------------------------------------
     1. Тема
     ------------------------------------------------------------------ */

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    var icon = $('themeIcon');
    if (icon) { icon.innerHTML = svgMarkup(theme === 'dark' ? 'sun' : 'moon'); }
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
     2. Обратный отсчёт
     ------------------------------------------------------------------ */

  function initCountdown() {
    var elDays = $('cdDays'), elHours = $('cdHours'),
        elMin = $('cdMinutes'), elSec = $('cdSeconds'),
        note = $('countdownNote');
    if (!elDays || !elHours || !elMin || !elSec) { return; }

    var parts = String(TRIP_START).split(/[-T:]/);
    var target = new Date(
      parseInt(parts[0], 10),
      parseInt(parts[1], 10) - 1,
      parseInt(parts[2], 10),
      parseInt(parts[3] || '0', 10),
      parseInt(parts[4] || '0', 10),
      parseInt(parts[5] || '0', 10)
    );

    var timer = null;

    function pad(n) { return n < 10 ? '0' + n : String(n); }

    function tick() {
      var diff = target.getTime() - Date.now();
      if (diff <= 0) {
        elDays.textContent = '0';
        elHours.textContent = '00';
        elMin.textContent = '00';
        elSec.textContent = '00';
        if (note) { note.textContent = 'поездка началась'; }
        if (timer) { clearInterval(timer); timer = null; }
        return;
      }
      var totalSec = Math.floor(diff / 1000);
      elDays.textContent = String(Math.floor(totalSec / 86400));
      elHours.textContent = pad(Math.floor(totalSec / 3600) % 24);
      elMin.textContent = pad(Math.floor(totalSec / 60) % 60);
      elSec.textContent = pad(totalSec % 60);
    }

    tick();
    timer = setInterval(tick, 1000);
  }

  /* ------------------------------------------------------------------
     3. Чек-лист
     ------------------------------------------------------------------ */

  function readChecklistState() {
    var raw = lsGet(LS_CHECKLIST);
    if (!raw) { return {}; }
    try {
      var parsed = JSON.parse(raw);
      return (parsed && typeof parsed === 'object') ? parsed : {};
    } catch (e) {
      return {};
    }
  }

  function initChecklist() {
    var root = $('checklist');
    if (!root) { return; }

    var state = readChecklistState();
    var groups = [];
    var byGroup = {};

    CHECKLIST.forEach(function (item) {
      if (!byGroup[item.group]) {
        byGroup[item.group] = [];
        groups.push(item.group);
      }
      byGroup[item.group].push(item);
    });

    var boxes = [];
    root.innerHTML = '';

    groups.forEach(function (groupName) {
      var box = el('div', 'ckgroup' + (groupName === 'Критично' ? ' ckgroup--crit' : ''));
      box.appendChild(el('h3', 'ckgroup__title', groupName));

      byGroup[groupName].forEach(function (item) {
        var label = el('label', 'ckitem');
        label.setAttribute('for', 'ck-' + item.id);

        var input = document.createElement('input');
        input.type = 'checkbox';
        input.id = 'ck-' + item.id;
        input.value = item.id;
        input.checked = state[item.id] === true;

        var span = el('span', null, item.text);

        label.appendChild(input);
        label.appendChild(span);
        box.appendChild(label);
        boxes.push(input);

        input.addEventListener('change', function () {
          var cur = readChecklistState();
          if (input.checked) { cur[item.id] = true; } else { delete cur[item.id]; }
          lsSet(LS_CHECKLIST, JSON.stringify(cur));
          updateProgress();
        });
      });

      root.appendChild(box);
    });

    function updateProgress() {
      var done = 0;
      for (var i = 0; i < boxes.length; i++) { if (boxes[i].checked) { done++; } }
      var total = boxes.length;
      var fill = $('progressFill');
      var text = $('progressText');
      if (fill) { fill.style.width = (total ? (done / total) * 100 : 0) + '%'; }
      if (text) { text.textContent = 'Готово ' + done + ' из ' + total; }
    }

    var resetBtn = $('checklistReset');
    if (resetBtn) {
      resetBtn.insertBefore(iconEl('reset'), resetBtn.firstChild);
      resetBtn.addEventListener('click', function () {
        boxes.forEach(function (b) { b.checked = false; });
        lsDel(LS_CHECKLIST);
        updateProgress();
      });
    }

    updateProgress();
  }

  /* ------------------------------------------------------------------
     4. Карта (Leaflet) — с защитой на случай отсутствия интернета
     ------------------------------------------------------------------ */

  var MapModule = {
    ready: false,
    markers: {},
    layer: null,
    map: null,
    highlightDay: function () {},
    highlightPlace: function () {},
    reset: function () {}
  };

  function popupHtml(place) {
    var html = '<h4>' + esc(place.name) + '</h4>';
    html += '<div class="popup__badges">';
    var m = meta(place.category);
    html += '<span class="badge badge--cat"><span class="badge__dot" style="background:' +
            m.color + '"></span>' + esc(place.category) + '</span>';
    if (place.special) {
      html += '<span class="badge badge--hotel">' + svgMarkup('star') + 'база поездки</span>';
    }
    var v = VERDICT_META[place.verdict];
    if (v) {
      html += '<span class="badge ' + v.cls + '">' + svgMarkup(v.icon) + esc(place.verdict) + '</span>';
    }
    if (place.approx) {
      html += '<span class="badge badge--approx">' + esc(APPROX_LABEL) + '</span>';
    }
    html += '</div>';
    html += '<p>' + esc(place.description) + '</p>';
    return html;
  }

  function renderMapFallback() {
    var wrap = $('mapWrap');
    var fallback = $('mapFallback');
    var list = $('mapFallbackList');
    var status = $('mapStatus');
    var showAll = $('mapShowAll');

    if (wrap) { wrap.hidden = true; wrap.style.display = 'none'; }
    if (showAll) { showAll.hidden = true; showAll.style.display = 'none'; }
    if (status) { status.textContent = 'Офлайн-режим: показан текстовый список.'; }
    if (fallback) { fallback.hidden = false; }
    if (!list) { return; }

    list.innerHTML = '';
    PLACES.forEach(function (place) {
      var li = document.createElement('li');
      var head = el('p', 'map-fallback__name');
      head.appendChild(document.createTextNode(place.name + ' '));
      head.appendChild(catBadge(place.category));
      if (place.special) {
        var flag = el('span', 'badge badge--hotel');
        flag.appendChild(iconEl('star'));
        flag.appendChild(document.createTextNode('база поездки'));
        head.appendChild(flag);
      }
      var vb = verdictBadge(place.verdict);
      if (vb) { head.appendChild(vb); }
      if (place.approx) { head.appendChild(approxBadge()); }
      li.appendChild(head);
      li.appendChild(el('p', 'map-fallback__desc', place.description));
      list.appendChild(li);
    });
  }

  /* Иконка на кнопке «Показать всё» ставится независимо от того,
     поднялся Leaflet или сработал офлайн-фолбэк. */
  function initMapButtonIcon() {
    var btn = $('mapShowAll');
    if (!btn) { return; }
    btn.insertBefore(iconEl('expand'), btn.firstChild);
  }

  function initMap() {
    if (typeof L === 'undefined') {
      renderMapFallback();
      return;
    }

    var container = $('leafletMap');
    if (!container) { return; }

    var fallback = $('mapFallback');
    if (fallback) { fallback.hidden = true; }

    var map = L.map(container, { scrollWheelZoom: false });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; OpenStreetMap'
    }).addTo(map);

    var bounds = [];
    var markers = {};

    PLACES.forEach(function (place) {
      var m = meta(place.category);
      var cls, size, anchor, inner;

      if (place.special) {
        cls = 'pin pin--hotel';
        size = [28, 28];
        anchor = [14, 14];
        inner = '<div class="' + cls + '" style="background:' + m.color + '">' + svgMarkup('star') + '</div>';
      } else if (place.approx) {
        cls = 'pin pin--approx';
        size = [20, 20];
        anchor = [10, 20];
        inner = '<div class="' + cls + '" style="border-color:' + m.color + '"></div>';
      } else {
        cls = 'pin';
        size = [20, 20];
        anchor = [10, 20];
        inner = '<div class="' + cls + '" style="background:' + m.color + '"></div>';
      }

      var icon = L.divIcon({
        className: 'pin-wrap',
        html: inner,
        iconSize: size,
        iconAnchor: anchor,
        popupAnchor: [0, -anchor[1] + 2]
      });

      var marker = L.marker([place.lat, place.lon], { icon: icon, title: place.name });
      marker.bindPopup(popupHtml(place));
      marker.addTo(map);
      markers[place.id] = marker;
      bounds.push([place.lat, place.lon]);
    });

    function fitAll() {
      if (bounds.length) {
        map.fitBounds(bounds, { padding: [40, 40] });
      }
    }

    function setDim(id, dim) {
      var marker = markers[id];
      if (!marker) { return; }
      var node = marker.getElement();
      if (!node) { return; }
      if (dim) { node.classList.add('marker-dim'); }
      else { node.classList.remove('marker-dim'); }
    }

    MapModule.map = map;
    MapModule.markers = markers;
    MapModule.ready = true;

    /* Общее ядро подсветки: гасит все маркеры, кроме перечисленных id,
       и подгоняет вид карты под оставшиеся точки. Используется и подсветкой
       дня маршрута, и подсветкой одного места из «Топ мест». */
    function highlightIds(ids) {
      var wanted = {};
      ids.forEach(function (id) { wanted[id] = true; });

      var pts = [];
      Object.keys(markers).forEach(function (id) {
        var on = wanted[id] === true;
        setDim(id, !on);
        if (on) {
          var ll = markers[id].getLatLng();
          pts.push([ll.lat, ll.lng]);
        }
      });

      if (pts.length === 1) {
        map.setView(pts[0], 13, { animate: true });
      } else if (pts.length > 1) {
        map.fitBounds(pts, { padding: [70, 70], maxZoom: 13 });
      }

      return pts;
    }

    MapModule.reset = function () {
      Object.keys(markers).forEach(function (id) { setDim(id, false); });
      map.closePopup();
      fitAll();
      var status = $('mapStatus');
      if (status) { status.textContent = ''; }
    };

    MapModule.highlightDay = function (day) {
      var ids = day && day.placeIds ? day.placeIds : [];
      if (!ids.length) { MapModule.reset(); return; }

      var pts = highlightIds(ids);

      var status = $('mapStatus');
      if (status) {
        status.textContent = 'Подсвечен день: ' + formatDate(day.date) + ' — ' + pts.length +
          (pts.length === 1 ? ' точка' : (pts.length < 5 ? ' точки' : ' точек'));
      }
    };

    MapModule.highlightPlace = function (id) {
      var place = placeById(id);
      if (!place) { return; }

      highlightIds([id]);

      var marker = markers[id];
      if (marker) { marker.openPopup(); }

      var status = $('mapStatus');
      if (status) { status.textContent = 'Показано на карте: ' + place.name; }
    };

    var showAll = $('mapShowAll');
    if (showAll) {
      showAll.addEventListener('click', function () {
        MapModule.reset();
        var active = document.querySelector('.daytab.is-active');
        if (active) { active.classList.remove('is-active'); active.setAttribute('aria-selected', 'false'); }
        resetDayPanel();
      });
    }

    fitAll();
    map.whenReady(function () {
      setTimeout(function () { map.invalidateSize(); }, 120);
    });
  }

  /* ------------------------------------------------------------------
     5. Маршрут по дням
     ------------------------------------------------------------------ */

  function formatDate(iso) {
    var p = String(iso).split('-');
    var day = parseInt(p[2], 10);
    var monthIdx = parseInt(p[1], 10) - 1;
    return day + ' ' + (MONTHS_GEN[monthIdx] || '');
  }

  function resetDayPanel() {
    var panel = $('dayPanel');
    if (!panel) { return; }
    panel.innerHTML = '';
    panel.appendChild(el('p', 'daypanel__hint',
      'Выбери день выше — здесь появится план, а на карте останутся только его точки.'));
  }

  function initItinerary() {
    var tabsRoot = $('dayTabs');
    var panel = $('dayPanel');
    if (!tabsRoot || !panel) { return; }

    tabsRoot.innerHTML = '';
    var tabs = [];

    ITINERARY.forEach(function (day, index) {
      var btn = el('button', 'daytab');
      btn.type = 'button';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', 'false');
      btn.appendChild(el('span', 'daytab__day', 'День ' + (index + 1) + ' · ' + day.weekday));
      btn.appendChild(el('span', 'daytab__date', formatDate(day.date)));
      btn.appendChild(el('span', 'daytab__title', day.title));
      tabsRoot.appendChild(btn);
      tabs.push(btn);

      btn.addEventListener('click', function () {
        var wasActive = btn.classList.contains('is-active');
        tabs.forEach(function (t) {
          t.classList.remove('is-active');
          t.setAttribute('aria-selected', 'false');
        });
        if (wasActive) {
          resetDayPanel();
          if (MapModule.ready) { MapModule.reset(); }
          return;
        }
        btn.classList.add('is-active');
        btn.setAttribute('aria-selected', 'true');
        showDay(day, index);
        if (MapModule.ready) { MapModule.highlightDay(day); }
      });
    });

    function showDay(day, index) {
      panel.innerHTML = '';
      panel.appendChild(el('p', 'daypanel__date',
        'День ' + (index + 1) + ' · ' + formatDate(day.date) + ', ' + day.weekday));
      panel.appendChild(el('h3', 'daypanel__title', day.title));

      if (day.warning) {
        panel.appendChild(el('p', 'daypanel__warn', day.warning));
      }

      var ul = el('ul', 'daypanel__acts');
      day.activities.forEach(function (act) { ul.appendChild(el('li', null, act)); });
      panel.appendChild(ul);

      var chips = el('div', 'daypanel__places');
      day.placeIds.forEach(function (pid) {
        var place = placeById(pid);
        if (!place) { return; }
        var chip = el('span', 'badge badge--cat');
        var dot = el('span', 'badge__dot');
        dot.style.background = meta(place.category).color;
        chip.appendChild(dot);
        chip.appendChild(document.createTextNode(place.name));
        chips.appendChild(chip);
      });
      panel.appendChild(chips);

      panel.appendChild(el('p', 'daypanel__foot',
        'Точки этого дня подсвечены на карте ниже. Повторный клик по дню снимет выбор.'));
    }

    resetDayPanel();
  }

  /* ------------------------------------------------------------------
     6. Карточки мест: фильтр + поиск
     ------------------------------------------------------------------ */

  function buildPlaceCard(place) {
    var card = el('article', 'card');
    card.setAttribute('data-category', place.category);
    card.setAttribute('data-haystack',
      (place.name + ' ' + place.description).toLowerCase());

    var m = meta(place.category);

    var media = el('div', 'card__media');
    var src = imageSrc(place);
    if (src) {
      var img = document.createElement('img');
      img.src = src;
      img.alt = place.name;
      img.loading = 'lazy';
      media.appendChild(img);
    } else {
      var ph = el('div', 'ph ph--' + m.slug);
      ph.appendChild(iconEl(m.icon, 'ico--xl'));
      media.appendChild(ph);
    }

    var pill = el('span', 'card__pill');
    var pillIco = iconEl(m.icon);
    pillIco.style.color = m.color;
    pill.appendChild(pillIco);
    pill.appendChild(document.createTextNode(place.category));
    media.appendChild(pill);

    if (place.special) {
      var flag = el('span', 'card__flag');
      flag.appendChild(iconEl('star'));
      flag.appendChild(document.createTextNode('база'));
      media.appendChild(flag);
    }

    card.appendChild(media);

    var body = el('div', 'card__body');
    body.appendChild(el('h3', 'card__title', place.name));

    var vb = verdictBadge(place.verdict);
    if (vb || place.approx) {
      var badges = el('div', 'card__badges');
      if (vb) { badges.appendChild(vb); }
      if (place.approx) { badges.appendChild(approxBadge()); }
      body.appendChild(badges);
    }

    body.appendChild(el('p', 'card__text', place.description));

    if (place.approx) {
      body.appendChild(el('p', 'card__approx',
        '≈ Координаты приблизительные — уточни на месте в Amap или Maps.me.'));
    }

    card.appendChild(body);
    return card;
  }

  function initPlaces() {
    var grid = $('placeCards');
    var filtersRoot = $('categoryFilters');
    var search = $('placeSearch');
    var countEl = $('placesCount');
    var emptyEl = $('placesEmpty');
    if (!grid || !filtersRoot) { return; }

    grid.innerHTML = '';
    var cards = PLACES.map(function (place) {
      var card = buildPlaceCard(place);
      grid.appendChild(card);
      return card;
    });

    var activeCategory = 'все';
    var chips = [];

    function makeChip(label, value, iconName, color) {
      var chip = el('button', 'chip');
      chip.type = 'button';
      chip.setAttribute('data-value', value);
      var ico = iconEl(iconName, 'chip__ico');
      if (color) { ico.style.color = color; }
      chip.appendChild(ico);
      chip.appendChild(document.createTextNode(label));
      chip.addEventListener('click', function () {
        activeCategory = value;
        chips.forEach(function (c) { c.classList.remove('is-active'); });
        chip.classList.add('is-active');
        apply();
      });
      filtersRoot.appendChild(chip);
      chips.push(chip);
      return chip;
    }

    filtersRoot.innerHTML = '';
    var allChip = makeChip('Все', 'все', 'grid', null);
    allChip.classList.add('is-active');
    CATEGORIES.forEach(function (cat) {
      makeChip(cat, cat, meta(cat).icon, meta(cat).color);
    });

    function apply() {
      var query = (search && search.value ? search.value : '').trim().toLowerCase();
      var shown = 0;

      cards.forEach(function (card) {
        var okCat = activeCategory === 'все' || card.getAttribute('data-category') === activeCategory;
        var okText = !query || card.getAttribute('data-haystack').indexOf(query) !== -1;
        var visible = okCat && okText;
        card.hidden = !visible;
        card.style.display = visible ? '' : 'none';
        if (visible) { shown++; }
      });

      if (countEl) {
        countEl.textContent = 'Показано ' + shown + ' из ' + cards.length + ' мест';
      }
      if (emptyEl) {
        if (shown === 0) {
          emptyEl.hidden = false;
          emptyEl.textContent = (activeCategory === 'еда' && !query)
            ? 'Кафе и рестораны не вынесены отдельными точками — смотри раздел «Еда».'
            : 'Ничего не нашлось. Попробуй другой запрос или сними фильтр.';
        } else {
          emptyEl.hidden = true;
        }
      }
    }

    if (search) {
      search.addEventListener('input', apply);
      search.addEventListener('search', apply);
    }

    apply();
  }

  /* ------------------------------------------------------------------
     7. Опасности и правила
     ------------------------------------------------------------------ */

  function initDangers() {
    var root = $('dangerCards');
    if (root) {
      root.innerHTML = '';
      DANGERS.forEach(function (d) {
        var card = el('article', 'danger-card');
        var title = el('h3', 'danger-card__title');
        var ic = iconEl('alert', 'danger-card__icon');
        title.appendChild(ic);
        title.appendChild(document.createTextNode(d.title));
        card.appendChild(title);
        card.appendChild(el('p', 'danger-card__text', d.text));
        root.appendChild(card);
      });
    }

    var rules = $('rulesList');
    if (rules) {
      rules.innerHTML = '';
      RULES.forEach(function (r) { rules.appendChild(el('li', null, r)); });
    }
  }

  /* ------------------------------------------------------------------
     8. Бюджет
     ------------------------------------------------------------------ */

  function initBudgetTotal() {
    var host = $('budgetTotal');
    if (!host || typeof BUDGET_TOTAL === 'undefined') { return; }
    host.innerHTML = '';

    host.appendChild(el('p', 'btotal__intro', BUDGET_TOTAL.intro));

    var list = el('ul', 'btotal__rows');
    BUDGET_TOTAL.rows.forEach(function (r) {
      var li = el('li', 'btotal__row');
      li.appendChild(el('span', 'btotal__item', r.item));
      li.appendChild(el('span', 'btotal__cny', r.cny));
      li.appendChild(el('span', 'btotal__kzt', r.kzt));
      li.appendChild(el('span', 'btotal__note', r.note));
      list.appendChild(li);
    });
    host.appendChild(list);

    var sums = el('div', 'btotal__sums');
    BUDGET_TOTAL.totals.forEach(function (t) {
      var box = el('div', t.accent ? 'btotal__sum btotal__sum--accent' : 'btotal__sum');
      box.appendChild(el('span', 'btotal__sumlabel', t.label));
      box.appendChild(el('strong', 'btotal__sumkzt', t.kzt));
      box.appendChild(el('span', 'btotal__sumcny', t.cny));
      sums.appendChild(box);
    });
    host.appendChild(sums);

    if (BUDGET_TOTAL.warning) {
      host.appendChild(el('p', 'daypanel__warn', BUDGET_TOTAL.warning));
    }
    var cav = el('ul', 'btotal__caveats');
    BUDGET_TOTAL.caveats.forEach(function (c) { cav.appendChild(el('li', null, c)); });
    host.appendChild(cav);
  }

  function initBudget() {
    initBudgetTotal();
    var body = $('budgetBody');
    if (!body) { return; }
    body.innerHTML = '';
    BUDGET.forEach(function (row) {
      var tr = document.createElement('tr');
      tr.appendChild(el('td', null, row.item));
      tr.appendChild(el('td', null, row.price));
      tr.appendChild(el('td', 'budget__kzt', row.kzt || '—'));
      var two = el('td', row.shared ? 'budget__two budget__two--shared' : 'budget__two',
        row.forTwo || '—');
      tr.appendChild(two);
      tr.appendChild(el('td', null, row.note ? row.note : '—'));
      body.appendChild(tr);
    });
  }

  /* ------------------------------------------------------------------
     9. Источники изображений
     ------------------------------------------------------------------ */

  function initCredits() {
    var list = $('creditsList');
    if (!list) { return; }
    list.innerHTML = '';

    Object.keys(IMAGE_CREDITS).forEach(function (key) {
      var c = IMAGE_CREDITS[key];
      var li = document.createElement('li');

      li.appendChild(el('code', 'credits__key', key + '.jpg'));

      var titleLink = document.createElement('a');
      titleLink.href = c.pageUrl;
      titleLink.target = '_blank';
      titleLink.rel = 'noopener noreferrer';
      titleLink.textContent = c.title;
      li.appendChild(titleLink);

      if (c.author) {
        li.appendChild(document.createTextNode(' — автор: '));
        if (c.authorUrl) {
          var authorLink = document.createElement('a');
          authorLink.href = c.authorUrl;
          authorLink.target = '_blank';
          authorLink.rel = 'noopener noreferrer';
          authorLink.textContent = c.author;
          li.appendChild(authorLink);
        } else {
          li.appendChild(document.createTextNode(c.author));
        }
      }

      li.appendChild(el('span', 'credits__lic', ' · лицензия: ' + c.license + ' · Wikimedia Commons'));
      list.appendChild(li);
    });
  }

  /* ------------------------------------------------------------------
     10. Янода — подробный мануал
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

  function initYanoda() {
    if (typeof YANODA === 'undefined') { return; }

    var listRoot = $('yanodaSections');
    if (!listRoot) { return; }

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

    listRoot.innerHTML = '';
    YANODA.sections.forEach(function (section) {
      listRoot.appendChild(ynCard(section));
    });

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
     11. Топ мест
     ------------------------------------------------------------------ */

  /* Снимает выделение дня маршрута и подсвечивает одно место на карте —
     переиспользует MapModule.highlightPlace и resetDayPanel, а не заводит
     параллельный механизм подсветки. */
  function focusMapPlace(placeId) {
    var active = document.querySelector('.daytab.is-active');
    if (active) {
      active.classList.remove('is-active');
      active.setAttribute('aria-selected', 'false');
    }
    resetDayPanel();
    if (MapModule.ready) { MapModule.highlightPlace(placeId); }
  }

  function topPlaceName(name, placeId) {
    var place = placeId ? placeById(placeId) : null;
    if (!place) {
      return el('span', 'top-name top-name--plain', name);
    }
    var a = document.createElement('a');
    a.className = 'top-name top-name--link';
    a.href = '#map';
    a.textContent = name;
    a.addEventListener('click', function () { focusMapPlace(placeId); });
    return a;
  }

  function buildMustCard(item) {
    var li = el('li', 'must-card');
    li.appendChild(el('span', 'must-card__rank', String(item.rank)));

    var body = el('div', 'must-card__body');
    var head = el('div', 'must-card__head');
    head.appendChild(topPlaceName(item.name, item.placeId));
    head.appendChild(el('span', 'must-card__when', item.when));
    body.appendChild(head);
    body.appendChild(el('p', 'must-card__why', item.why));
    li.appendChild(body);

    return li;
  }

  function buildMaybeItem(item) {
    var li = el('li', 'maybe-item');
    var name = el('p', 'maybe-item__name');
    name.appendChild(topPlaceName(item.name, item.placeId));
    li.appendChild(name);
    li.appendChild(el('p', 'maybe-item__why', item.why));
    return li;
  }

  function buildSkipItem(item) {
    var li = el('li', 'skip-item');
    var name = el('p', 'skip-item__name');
    name.appendChild(topPlaceName(item.name, item.placeId));
    li.appendChild(name);
    li.appendChild(el('p', 'skip-item__why', item.why));
    return li;
  }

  function buildTopTier(tier) {
    var box = el('div', 'top-tier top-tier--' + tier.key);

    var head = el('div', 'top-tier__head');
    head.appendChild(el('h3', 'top-tier__label', tier.label));
    head.appendChild(el('p', 'top-tier__note', tier.note));
    box.appendChild(head);

    var list;
    if (tier.key === 'must') {
      list = el('ol', 'must-list');
      tier.items.forEach(function (item) { list.appendChild(buildMustCard(item)); });
    } else if (tier.key === 'maybe') {
      list = el('ul', 'maybe-list');
      tier.items.forEach(function (item) { list.appendChild(buildMaybeItem(item)); });
    } else {
      list = el('ul', 'skip-list');
      tier.items.forEach(function (item) { list.appendChild(buildSkipItem(item)); });
    }
    box.appendChild(list);

    return box;
  }

  function initTop() {
    if (typeof TOP === 'undefined') { return; }

    var leadEl = $('topLead');
    if (leadEl) { leadEl.textContent = TOP.lead; }

    var tiersRoot = $('topTiers');
    if (tiersRoot) {
      tiersRoot.innerHTML = '';
      TOP.tiers.forEach(function (tier) { tiersRoot.appendChild(buildTopTier(tier)); });
    }

    var logicRoot = $('topLogicBody');
    if (logicRoot) {
      logicRoot.innerHTML = '';
      TOP.logic.forEach(function (p) { logicRoot.appendChild(el('p', null, p)); });
    }
  }

  /* ------------------------------------------------------------------
     12. Подсветка активного раздела в шапке
     ------------------------------------------------------------------ */

  /* Одна секция может быть адресована сразу двумя ссылками — из шапки
     и из нижней мобильной панели, поэтому на id храним массив ссылок. */
  function initNavHighlight() {
    var nodeList = document.querySelectorAll('.nav__links a, .tabbar__item');
    var links = Array.prototype.slice.call(nodeList);
    if (!links.length || !('IntersectionObserver' in window)) { return; }

    var byId = {};
    var sections = [];
    links.forEach(function (link) {
      var href = link.getAttribute('href');
      if (!href || href.charAt(0) !== '#') { return; }
      var id = href.slice(1);
      var section = document.getElementById(id);
      if (!section) { return; }
      if (byId[id]) {
        byId[id].push(link);
      } else {
        byId[id] = [link];
        sections.push(section);
      }
    });

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var group = byId[entry.target.id];
        if (!group) { return; }
        if (entry.isIntersecting) {
          links.forEach(function (l) { l.classList.remove('is-active'); });
          group.forEach(function (l) { l.classList.add('is-active'); });
        }
      });
    }, { rootMargin: '-30% 0px -60% 0px', threshold: 0 });

    sections.forEach(function (s) { observer.observe(s); });
  }

  /* ------------------------------------------------------------------
     Старт
     ------------------------------------------------------------------ */

  function init() {
    initTheme();
    initCountdown();
    initChecklist();
    initTop();
    initItinerary();
    initPlaces();
    initYanoda();
    initDangers();
    initBudget();
    initCredits();
    initMapButtonIcon();
    initMap();
    initNavHighlight();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
