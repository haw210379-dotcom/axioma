/* ==========================================================================
   AXIOMA Admin Panel — Визуальный редактор всего сайта (без кода и сложных слов)
   Работает в двух режимах:
     1) Локально (http://127.0.0.1:5174/admin/) — сохранение, сборка, фото, бэкапы и публикация в 1 клик
     2) Онлайн на GitHub Pages — просмотр, редактирование и скачивание обновлённых файлов
   ========================================================================== */
(() => {
  'use strict';

  const FILES = ['site', 'home', 'services', 'service_details', 'tariffs', 'glossary', 'clients', 'news'];

  const TAB_META = {
    home:     { title: 'Главная страница',      sub: 'Главный экран, цифры, акция, расписание, отзывы и частые вопросы' },
    tariffs:  { title: 'Цены и тарифы',         sub: 'Удобные таблицы цен для ООО, ИП, отчётности и юруслуг' },
    services: { title: 'Услуги компании',       sub: 'Все направления, описания, цены, кейсы и подуслуги' },
    news:     { title: 'Новости и законы 2026', sub: 'Бегущая строка законов и подробные статьи для клиентов' },
    site:     { title: 'Контакты и реквизиты',  sub: 'Телефоны, Telegram, WhatsApp, адрес, график работы и банк' },
    clients:  { title: 'Клиенты и партнёры',    sub: 'Логотипы и карточки ваших клиентов, банков и сервисов' },
    glossary: { title: 'Справочник',            sub: 'Понятные разборы терминов: 115-ФЗ, ЕНС, Честный ЗНАК и др.' },
    media:    { title: 'Картинки и фото',       sub: 'Загружайте новые фото и логотипы простым перетаскиванием' },
    backups:  { title: 'История и откат',       sub: 'Верните сайт к любой прошлой сохранённой версии в один клик' },
  };

  const ICONS = [
    ['calc', '🧮 Калькулятор'],
    ['doc', '📄 Отчётность'],
    ['qr', '📦 Маркировка'],
    ['bank', '🏦 Банки / 115-ФЗ'],
    ['globe', '🌍 ВЭД / Импорт'],
    ['cloud', '☁️ 1С Облако'],
    ['gift', '🎁 Подарок / 0 ₽'],
    ['scale', '⚖️ Юристы'],
    ['gavel', '🔨 Торги ЭТП'],
    ['chart', '📈 Аудит / Рост'],
    ['shield', '🛡️ Гарантии'],
    ['cpu', '💻 Майнинг / ИТ'],
    ['team', '👥 Кадры'],
    ['clock', '⏰ Сроки'],
    ['award', '🏆 Опыт 15+'],
    ['briefcase', '💼 Бизнес'],
    ['pin', '📍 Офис'],
    ['mail', '✉️ Почта'],
    ['alert', '⚠️ Риски'],
    ['sparkle', '✨ Важное'],
    ['cube', '🧊 BI-Витрина'],
  ];

  const NEWS_CATS = [
    ['tax', 'Налоги и НДС'],
    ['accounting', 'Бухучёт и отчётность'],
    ['trade', 'Маркетплейсы и торговля'],
    ['banks', 'Банки и проверки'],
  ];

  const GLOSS_GROUPS = [
    ['banks', 'Банки и проверки'],
    ['trade', 'Маркетплейсы и ВЭД'],
    ['tax', 'Налоги и режимы'],
    ['tech', '1С, ЭДО и отчётность'],
  ];

  const S = {
    mode: 'loading', // 'local' | 'online'
    content: {},
    dirty: new Set(),
    images: [],
    backups: [],
    git: { available: false, changed: 0 },
    tab: 'home',
    subTab: { home: 'hero', tariffs: 'ooo', service: 'base' },
    editingService: null,
    editingSubIdx: 0,
    editingNews: null,
    editingGlossary: null,
    imgPickerCb: null,
    confirmCb: null,
    mediaSearch: '',
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ================= ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ================= */
  const esc = (v) => String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

  const fmtRub = (n) => {
    const num = Number(n);
    if (!Number.isFinite(num)) return '';
    return num.toLocaleString('ru-RU') + ' ₽';
  };

  const fmtSize = (bytes) => {
    if (!bytes) return '';
    if (bytes < 1024) return bytes + ' Б';
    if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + ' КБ';
    return (bytes / (1024 * 1024)).toFixed(1) + ' МБ';
  };

  const fmtDate = (iso) => {
    if (!iso) return 'Без даты';
    try {
      return new Date(iso).toLocaleString('ru-RU', {
        day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
      });
    } catch { return iso; }
  };

  const slugifyRu = (str) => {
    const map = {
      а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'e',ж:'zh',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',
      н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'h',ц:'ts',ч:'ch',ш:'sh',щ:'sch',
      ъ:'',ы:'y',ь:'',э:'e',ю:'yu',я:'ya',
    };
    return String(str || '').toLowerCase()
      .split('').map((c) => (c in map ? map[c] : c)).join('')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) || ('item-' + Date.now().toString(36).slice(-4));
  };

  const digitsPhone = (val) => {
    const d = String(val || '').replace(/\D+/g, '');
    if (d.length === 11 && d.startsWith('8')) return '+7' + d.slice(1);
    if (d.length === 11 && d.startsWith('7')) return '+' + d;
    if (d.length === 10) return '+7' + d;
    return d ? '+' + d : '';
  };

  const getByPath = (obj, path) => {
    if (!path) return obj;
    return path.split('.').reduce((acc, key) => (acc == null ? undefined : acc[key]), obj);
  };

  const setByPath = (obj, path, value) => {
    const parts = path.split('.');
    let cur = obj;
    for (let i = 0; i < parts.length - 1; i++) {
      const k = parts[i];
      if (cur[k] == null) cur[k] = /^\d+$/.test(parts[i + 1]) ? [] : {};
      cur = cur[k];
    }
    cur[parts[parts.length - 1]] = value;
  };

  const imgSrc = (p) => {
    if (!p) return '../assets/img/logo-orig.png';
    if (/^(https?:|data:|\/|\.\.)/.test(p)) return p;
    return '../' + p;
  };

  function toast(msg, type = 'ok', ms = 3800) {
    const wrap = $('#admToasts');
    const el = document.createElement('div');
    el.className = `adm-toast ${type}`;
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity .25s';
      setTimeout(() => el.remove(), 260);
    }, ms);
  }

  function markDirty(fileKey) {
    if (!fileKey) return;
    S.dirty.add(fileKey);
    updateTopBar();
  }

  function updateTopBar() {
    const hasDirty = S.dirty.size > 0;
    const badge = $('#dirtyBadge');
    const saveBtn = $('#btnSave');
    const saveTxt = $('#btnSaveTxt');
    badge.hidden = !hasDirty;
    if (hasDirty) badge.textContent = `● Изменено разделов: ${S.dirty.size}`;
    saveBtn.classList.toggle('is-dirty', hasDirty);
    if (S.mode === 'online') {
      saveTxt.textContent = hasDirty ? `Скачать правки (${S.dirty.size})` : 'Скачать файлы';
    } else {
      saveTxt.textContent = hasDirty ? `Сохранить на сайте (${S.dirty.size})` : 'Сохранить на сайте';
    }
  }

  function updateCounts() {
    const c = S.content;
    const tCount = (c.tariffs?.monthlyOoo?.length || 0) + (c.tariffs?.monthlyIp?.length || 0) + (c.tariffs?.legalRows?.length || 0);
    $('#cnt-tariffs').textContent = tCount;
    $('#cnt-services').textContent = c.services?.length || 0;
    $('#cnt-news').textContent = c.news?.length || 0;
    $('#cnt-clients').textContent = (c.clients?.clients?.length || 0) + (c.clients?.partners?.length || 0);
    $('#cnt-glossary').textContent = c.glossary?.length || 0;
    $('#cnt-media').textContent = S.images.length;
    $('#cnt-backups').textContent = S.backups.length;
  }

  /* ================= КОНСТРУКТОРЫ ПОЛЕЙ ================= */
  const fieldText = (file, path, label, { hint = '', placeholder = '', type = 'text', span = false } = {}) => {
    const val = getByPath(S.content[file], path) ?? '';
    return `<div class="adm-field ${span ? 'adm-span-2' : ''}">
      <label class="adm-label">${esc(label)}</label>
      <input type="${type}" class="adm-input" data-bind="${esc(file)}|${esc(path)}" data-type="${type === 'number' ? 'number' : 'text'}" value="${esc(val)}" placeholder="${esc(placeholder)}">
      ${hint ? `<p class="adm-hint">${hint}</p>` : ''}
    </div>`;
  };

  const fieldArea = (file, path, label, { hint = '', placeholder = '', sm = false, span = true } = {}) => {
    const val = getByPath(S.content[file], path) ?? '';
    return `<div class="adm-field ${span ? 'adm-span-2' : ''}">
      <label class="adm-label">${esc(label)}</label>
      <textarea class="adm-textarea ${sm ? 'sm' : ''}" data-bind="${esc(file)}|${esc(path)}" placeholder="${esc(placeholder)}">${esc(val)}</textarea>
      ${hint ? `<p class="adm-hint">${hint}</p>` : ''}
    </div>`;
  };

  const fieldLines = (file, path, label, { hint = 'Каждый пункт пишите с новой строки', span = true } = {}) => {
    const arr = getByPath(S.content[file], path);
    const val = Array.isArray(arr) ? arr.join('\n') : '';
    return `<div class="adm-field ${span ? 'adm-span-2' : ''}">
      <label class="adm-label">${esc(label)}</label>
      <textarea class="adm-textarea" data-bind="${esc(file)}|${esc(path)}" data-type="lines">${esc(val)}</textarea>
      ${hint ? `<p class="adm-hint">${hint}</p>` : ''}
    </div>`;
  };

  const fieldImage = (file, path, label, { contain = false, folder = 'img', span = false } = {}) => {
    const val = getByPath(S.content[file], path) || '';
    const id = `imgprev_${file}_${path.replace(/[^a-zA-Z0-9]/g, '_')}`;
    return `<div class="adm-field ${span ? 'adm-span-2' : ''}">
      <label class="adm-label">${esc(label)}</label>
      <div class="adm-img-field">
        <img src="${esc(imgSrc(val))}" alt="" id="${id}" class="adm-img-thumb ${contain ? 'contain' : ''}">
        <div class="adm-img-meta">
          <input type="text" class="adm-input" data-bind="${esc(file)}|${esc(path)}" data-img-preview="${id}" value="${esc(val)}" placeholder="assets/img/...">
          <div>
            <button type="button" class="adm-btn adm-btn-soft adm-btn-xs" data-pick-img="${esc(file)}|${esc(path)}" data-folder="${esc(folder)}">🖼️ Выбрать или загрузить фото</button>
          </div>
        </div>
      </div>
    </div>`;
  };

  const fieldIconSelect = (file, path, label) => {
    const val = getByPath(S.content[file], path) || 'calc';
    return `<div class="adm-field">
      <label class="adm-label">${esc(label)}</label>
      <select class="adm-select" data-bind="${esc(file)}|${esc(path)}">
        ${ICONS.map(([k, txt]) => `<option value="${k}" ${val === k ? 'selected' : ''}>${txt}</option>`).join('')}
      </select>
    </div>`;
  };

  /* ================= ЗАГРУЗКА ДАННЫХ ================= */
  async function loadInitial() {
    try {
      const r = await fetch('/api/admin/content', { cache: 'no-store' });
      if (!r.ok) throw new Error('no-api');
      const data = await r.json();
      if (!data.ok) throw new Error(data.error || 'err');
      S.mode = 'local';
      S.content = data.content;
      S.images = data.images || [];
      S.backups = data.backups || [];
      S.git = data.git || { available: false, changed: 0 };
      setModeUI('local');
    } catch {
      // Онлайн-режим (GitHub Pages или обычный статический сервер)
      S.mode = 'online';
      try {
        const entries = await Promise.all(FILES.map(async (f) => {
          const res = await fetch(`../data/content/${f}.json`, { cache: 'no-store' });
          if (!res.ok) throw new Error(f);
          return [f, await res.json()];
        }));
        S.content = Object.fromEntries(entries);
        S.images = collectImagesFromContent(S.content);
        S.backups = [];
        setModeUI('online');
      } catch (e) {
        $('#admContent').innerHTML = `<div class="adm-card"><h2>Не удалось загрузить данные сайта</h2><p>Запустите файл <code>Открыть_Админку_AXIOMA.bat</code> в папке сайта и откройте админку по адресу <code>http://127.0.0.1:5174/admin/</code>.</p></div>`;
        return;
      }
    }

    updateCounts();
    updateTopBar();
    render();
  }

  function collectImagesFromContent(content) {
    const found = new Set();
    const walk = (v) => {
      if (typeof v === 'string' && /^assets\/(img|vitrina)\/.+\.(png|jpe?g|webp|svg)$/i.test(v)) found.add(v);
      else if (Array.isArray(v)) v.forEach(walk);
      else if (v && typeof v === 'object') Object.values(v).forEach(walk);
    };
    walk(content);
    return Array.from(found).sort().map((p) => ({
      path: p, name: p.split('/').pop(), folder: p.split('/').slice(0, -1).join('/'), size: 0,
    }));
  }

  function setModeUI(mode) {
    const pill = $('#modePill');
    const onlineBanner = $('#onlineBanner');
    const pubBtn = $('#btnPublish');
    if (mode === 'local') {
      pill.className = 'adm-mode-pill is-local';
      pill.innerHTML = '<span class="dot"></span><span class="txt">Локальный режим · Всё активно</span>';
      onlineBanner.hidden = true;
      pubBtn.disabled = false;
    } else {
      pill.className = 'adm-mode-pill is-online';
      pill.innerHTML = '<span class="dot"></span><span class="txt">Онлайн-режим · Просмотр</span>';
      onlineBanner.hidden = false;
      pubBtn.disabled = true;
      pubBtn.title = 'Публикация в 1 клик работает через Открыть_Админку_AXIOMA.bat на компьютере';
    }
  }

  /* ================= РЕНДЕР ТЕКУЩЕГО РАЗДЕЛА ================= */
  function render() {
    const meta = TAB_META[S.tab] || TAB_META.home;
    $('#pageTitle').textContent = meta.title;
    $('#pageSub').textContent = meta.sub;
    $$('.adm-nav-item').forEach((b) => b.classList.toggle('active', b.dataset.tab === S.tab));

    const host = $('#admContent');
    if (S.tab === 'home') host.innerHTML = renderHome();
    else if (S.tab === 'tariffs') host.innerHTML = renderTariffs();
    else if (S.tab === 'services') host.innerHTML = renderServices();
    else if (S.tab === 'news') host.innerHTML = renderNews();
    else if (S.tab === 'site') host.innerHTML = renderSite();
    else if (S.tab === 'clients') host.innerHTML = renderClients();
    else if (S.tab === 'glossary') host.innerHTML = renderGlossary();
    else if (S.tab === 'media') host.innerHTML = renderMedia();
    else if (S.tab === 'backups') host.innerHTML = renderBackups();

    if (S.tab === 'media') bindDropzone($('#pageDropzone'), $('#pageFileInput'), $('#pageUploadFolder'), null);
  }

  /* ================= 1. ГЛАВНАЯ СТРАНИЦА ================= */
  function renderHome() {
    const h = S.content.home;
    const sub = S.subTab.home || 'hero';
    const tabs = [
      ['hero', '✨ Главный экран'],
      ['stats', '📊 4 цифры KPI'],
      ['plans', '🎁 Акция и тарифы'],
      ['blocks', '🗓️ Расписание и Боли'],
      ['reviews', `💬 Отзывы (${h.reviews.length})`],
      ['faq', `❓ Вопросы (${h.faq.start.length + h.faq.tax.length})`],
      ['about', '🏢 О компании и SEO'],
    ];

    let html = `<div class="adm-subtabs">
      ${tabs.map(([k, l]) => `<button type="button" class="adm-subtab ${sub === k ? 'active' : ''}" data-subtab="home:${k}">${l}</button>`).join('')}
    </div>`;

    if (sub === 'hero') {
      html += `
      <div class="adm-card">
        <div class="adm-card-head">
          <div><h2>✨ Самый верх главной страницы (первый экран)</h2><p class="adm-card-desc">То, что клиент видит первым, когда заходит на сайт</p></div>
        </div>
        <div class="adm-grid">
          ${fieldText('home', 'hero.eyebrow', 'Верхняя мелкая строка над заголовком', { span: true })}
          ${fieldText('home', 'hero.title', 'Большой главный заголовок', { span: true, hint: 'Подсказка: слова в <code>[квадратных скобках]</code> подсвечиваются фирменным коралловым цветом.' })}
          ${fieldText('home', 'hero.sublead', 'Подзаголовок (слоган)', { span: true })}
          ${fieldArea('home', 'hero.text', 'Описание под заголовком')}
          ${fieldText('home', 'hero.primaryBtn', 'Текст главной кнопки (коралловая)')}
          ${fieldText('home', 'hero.secondaryBtn', 'Текст второй кнопки')}
        </div>
      </div>

      <div class="adm-card">
        <div class="adm-card-head">
          <div><h3>🏅 4 значка преимуществ под кнопками</h3></div>
          <button type="button" class="adm-btn adm-btn-soft adm-btn-sm" data-arr-add="home|hero.badges|badge">+ Добавить значок</button>
        </div>
        <div class="adm-list">
          ${h.hero.badges.map((b, i) => `
            <div class="adm-item">
              <div class="adm-item-head">
                <span class="adm-item-num">Значок #${i + 1}</span>
                <div class="adm-item-btns">
                  <button type="button" class="adm-btn adm-btn-danger adm-btn-xs" data-arr-del="home|hero.badges|${i}">Удалить</button>
                </div>
              </div>
              <div class="adm-grid">
                ${fieldIconSelect('home', `hero.badges.${i}.icon`, 'Иконка')}
                ${fieldText('home', `hero.badges.${i}.text`, 'Текст значка')}
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="adm-card">
        <div class="adm-card-head"><div><h3>👩‍💼 Карточка главного бухгалтера справа</h3></div></div>
        <div class="adm-grid">
          ${fieldImage('home', 'hero.chiefTile.image', 'Фотография главного бухгалтера', { folder: 'orig', span: true })}
          ${fieldText('home', 'hero.chiefTile.title', 'Заголовок на фото')}
          ${fieldText('home', 'hero.chiefTile.link', 'Куда ведёт клик (например /about/)')}
          ${fieldArea('home', 'hero.chiefTile.text', 'Подпись под заголовком', { sm: true })}
          ${fieldLines('home', 'hero.chiefTile.tags', 'Плашки-теги на фото (по одной в строке)')}
        </div>
      </div>

      <div class="adm-card">
        <div class="adm-card-head"><div><h3>🖼️ 3 красивые фото-плитки на главном экране</h3></div></div>
        <div class="adm-list">
          ${h.hero.tiles.map((t, i) => `
            <div class="adm-item">
              <div class="adm-item-head"><span class="adm-item-num">Плитка #${i + 1}: ${esc(t.title)}</span></div>
              <div class="adm-grid">
                ${fieldImage('home', `hero.tiles.${i}.image`, 'Картинка плитки', { span: true })}
                ${fieldText('home', `hero.tiles.${i}.title`, 'Заголовок')}
                ${fieldText('home', `hero.tiles.${i}.tag`, 'Плашка в углу (например «от 2 000 ₽/мес»)')}
                ${fieldText('home', `hero.tiles.${i}.text`, 'Короткое описание')}
                ${fieldText('home', `hero.tiles.${i}.link`, 'Ссылка при нажатии')}
              </div>
            </div>
          `).join('')}
        </div>
      </div>`;
    }

    if (sub === 'stats') {
      html += `<div class="adm-card">
        <div class="adm-card-head">
          <div><h2>📊 4 главные цифры компании</h2><p class="adm-card-desc">Большие заметные цифры сразу под главным экраном. Слова в <code>[скобках]</code> выделяются цветом.</p></div>
        </div>
        <div class="adm-list">
          ${h.stats.map((st, i) => `
            <div class="adm-item">
              <div class="adm-item-head"><span class="adm-item-num">Цифра #${i + 1}</span></div>
              <div class="adm-grid">
                ${fieldText('home', `stats.${i}.value`, 'Цифра (например: от [2 000] ₽)')}
                ${fieldText('home', `stats.${i}.label`, 'Пояснение под цифрой')}
              </div>
            </div>
          `).join('')}
        </div>
      </div>`;
    }

    if (sub === 'plans') {
      html += `
      <div class="adm-card">
        <div class="adm-card-head"><div><h2>🛡️ Блок «Финансовые гарантии и Акция»</h2></div></div>
        <div class="adm-grid">
          ${fieldText('home', 'guarantee.eyebrow', 'Надзаголовок')}
          ${fieldText('home', 'guarantee.title', 'Заголовок (можно с [выделением])')}
          ${fieldArea('home', 'guarantee.text', 'Основной текст гарантии')}
          ${fieldArea('home', 'guarantee.promo', 'Текст акции (яркая плашка)', { sm: true })}
          ${fieldLines('home', 'guarantee.tags', '4 пункта гарантий (каждый с новой строки)')}
          ${fieldText('home', 'guarantee.primaryBtn', 'Кнопка слева')}
          ${fieldText('home', 'guarantee.secondaryBtn', 'Кнопка справа')}
        </div>
      </div>

      <div class="adm-card">
        <div class="adm-card-head"><div><h2>💳 3 тарифные карточки на главной</h2><p class="adm-card-desc">Полный прайс-лист редактируется в левом меню → «Цены и тарифы»</p></div></div>
        <div class="adm-grid" style="margin-bottom:14px">
          ${fieldText('home', 'plans.title', 'Заголовок блока тарифов')}
          ${fieldText('home', 'plans.text', 'Подпись под заголовком')}
        </div>
        <div class="adm-list">
          ${h.plans.items.map((p, i) => `
            <div class="adm-item">
              <div class="adm-item-head">
                <span class="adm-item-num">Карточка #${i + 1}: ${esc(p.title)}</span>
                <label class="adm-check-row" style="padding:5px 10px;font-size:12.5px">
                  <input type="checkbox" data-bind="home|plans.items.${i}.highlight" data-type="bool" ${p.highlight ? 'checked' : ''}>
                  Выделить как «Популярный»
                </label>
              </div>
              <div class="adm-grid">
                ${fieldText('home', `plans.items.${i}.level`, 'Верхняя подпись (например «Формат II · Популярный»)')}
                ${fieldText('home', `plans.items.${i}.title`, 'Название тарифа')}
                ${fieldText('home', `plans.items.${i}.for`, 'Для кого подходит', { span: true })}
                ${fieldText('home', `plans.items.${i}.price`, 'Крупная цена (например «от 2 000 ₽»)')}
                ${fieldText('home', `plans.items.${i}.priceNote`, 'Пояснение под ценой')}
                ${fieldText('home', `plans.items.${i}.btn`, 'Надпись на кнопке')}
              </div>
              <div style="margin-top:12px">
                <div class="adm-label" style="margin-bottom:6px">Строки внутри карточки
                  <button type="button" class="adm-btn adm-btn-soft adm-btn-xs" data-arr-add="home|plans.items.${i}.specs|spec">+ Строка</button>
                </div>
                <table class="adm-price-table">
                  ${(p.specs || []).map((sp, j) => `
                    <tr>
                      <td><input class="adm-input" data-bind="home|plans.items.${i}.specs.${j}.label" value="${esc(sp.label)}" placeholder="Что входит"></td>
                      <td class="val-col"><input class="adm-input" data-bind="home|plans.items.${i}.specs.${j}.value" value="${esc(sp.value)}" placeholder="Цена / значение"></td>
                      <td class="act-col"><button type="button" class="adm-btn adm-btn-danger adm-btn-xs" data-arr-del="home|plans.items.${i}.specs|${j}">✕</button></td>
                    </tr>
                  `).join('')}
                </table>
              </div>
            </div>
          `).join('')}
        </div>
      </div>`;
    }

    if (sub === 'blocks') {
      html += `
      <div class="adm-card">
        <div class="adm-card-head">
          <div><h2>🗓️ Расписание работы бухгалтера каждый месяц</h2></div>
          <button type="button" class="adm-btn adm-btn-soft adm-btn-sm" data-arr-add="home|schedule.items|schedule">+ Добавить этап</button>
        </div>
        <div class="adm-grid" style="margin-bottom:14px">
          ${fieldText('home', 'schedule.title', 'Заголовок блока')}
          ${fieldText('home', 'schedule.text', 'Описание')}
        </div>
        <div class="adm-list">
          ${h.schedule.items.map((it, i) => `
            <div class="adm-item">
              <div class="adm-item-head">
                <span class="adm-item-num">${esc(it.period || 'Этап')} — ${esc(it.title)}</span>
                <button type="button" class="adm-btn adm-btn-danger adm-btn-xs" data-arr-del="home|schedule.items|${i}">Удалить</button>
              </div>
              <div class="adm-grid">
                ${fieldText('home', `schedule.items.${i}.period`, 'Числа месяца (например «1–10 число»)')}
                ${fieldIconSelect('home', `schedule.items.${i}.icon`, 'Иконка')}
                ${fieldText('home', `schedule.items.${i}.title`, 'Заголовок этапа', { span: true })}
                ${fieldArea('home', `schedule.items.${i}.text`, 'Что делаем', { sm: true })}
                ${fieldText('home', `schedule.items.${i}.result`, 'Результат на выходе', { span: true })}
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="adm-card">
        <div class="adm-card-head"><div><h2>🔥 Какие проблемы бизнеса мы решаем</h2></div></div>
        <div class="adm-grid" style="margin-bottom:14px">
          ${fieldText('home', 'pains.title', 'Заголовок')}
          ${fieldText('home', 'pains.text', 'Подпись')}
        </div>
        <div class="adm-list">
          ${h.pains.items.map((it, i) => `
            <div class="adm-item">
              <div class="adm-item-head"><span class="adm-item-num">Проблема #${i + 1}: ${esc(it.title)}</span></div>
              <div class="adm-grid">
                ${fieldText('home', `pains.items.${i}.title`, 'Заголовок проблемы')}
                ${fieldImage('home', `pains.items.${i}.image`, 'Картинка')}
                ${fieldArea('home', `pains.items.${i}.lead`, 'В чём риск', { sm: true })}
                ${fieldArea('home', `pains.items.${i}.solution`, 'Как решает Аксиома', { sm: true })}
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="adm-card">
        <div class="adm-card-head"><div><h2>🎯 4 причины выбрать AXIOMA</h2></div></div>
        <div class="adm-list">
          ${h.why.items.map((w, i) => `
            <div class="adm-item">
              <div class="adm-item-head"><span class="adm-item-num">Преимущество #${i + 1}</span></div>
              <div class="adm-grid">
                ${fieldText('home', `why.items.${i}.title`, 'Заголовок')}
                ${fieldIconSelect('home', `why.items.${i}.icon`, 'Иконка')}
                ${fieldArea('home', `why.items.${i}.text`, 'Описание', { sm: true })}
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="adm-card">
        <div class="adm-card-head"><div><h2>🪜 5 шагов: как начать работу с «Аксиомой»</h2></div></div>
        <div class="adm-list">
          ${(h.steps?.items || []).map((st, i) => `
            <div class="adm-item">
              <div class="adm-item-head"><span class="adm-item-num">Шаг #${i + 1}: ${esc(st.title)}</span></div>
              <div class="adm-grid">
                ${fieldText('home', `steps.items.${i}.title`, 'Заголовок шага')}
                ${fieldIconSelect('home', `steps.items.${i}.icon`, 'Иконка')}
                ${fieldArea('home', `steps.items.${i}.text`, 'Что происходит на этом шаге', { sm: true })}
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="adm-card">
        <div class="adm-card-head"><div><h2>🛡️ Контур защиты бизнеса 360° (5 точек на схеме)</h2></div></div>
        <div class="adm-grid" style="margin-bottom:14px">
          ${fieldText('home', 'contour.title', 'Заголовок блока')}
          ${fieldImage('home', 'contour.image', 'Фоновая картинка схемы')}
        </div>
        <div class="adm-list">
          ${(h.contour?.pins || []).map((pin, i) => `
            <div class="adm-item">
              <div class="adm-item-head"><span class="adm-item-num">Узел #${i + 1}: ${esc(pin.label)}</span></div>
              <div class="adm-grid">
                ${fieldText('home', `contour.pins.${i}.label`, 'Короткое название на кнопке')}
                ${fieldText('home', `contour.pins.${i}.title`, 'Заголовок карточки')}
                ${fieldArea('home', `contour.pins.${i}.what`, 'Что делаем', { sm: true })}
                ${fieldArea('home', `contour.pins.${i}.why`, 'Зачем это бизнесу', { sm: true })}
              </div>
            </div>
          `).join('')}
        </div>
      </div>`;
    }

    if (sub === 'reviews') {
      html += `<div class="adm-card">
        <div class="adm-card-head">
          <div><h2>💬 Отзывы клиентов</h2><p class="adm-card-desc">Добавляйте новые отзывы или редактируйте существующие</p></div>
          <button type="button" class="adm-btn adm-btn-brand adm-btn-sm" data-arr-add="home|reviews|review">+ Добавить отзыв</button>
        </div>
        <div class="adm-list">
          ${h.reviews.map((r, i) => `
            <div class="adm-item">
              <div class="adm-item-head">
                <span class="adm-item-num">⭐ Отзыв #${i + 1} — ${esc(r.name || 'Новый клиент')}</span>
                <div class="adm-item-btns">
                  <button type="button" class="adm-btn adm-btn-ghost adm-btn-xs" data-arr-move="home|reviews|${i}|-1" ${i === 0 ? 'disabled' : ''}>↑</button>
                  <button type="button" class="adm-btn adm-btn-ghost adm-btn-xs" data-arr-move="home|reviews|${i}|1" ${i === h.reviews.length - 1 ? 'disabled' : ''}>↓</button>
                  <button type="button" class="adm-btn adm-btn-danger adm-btn-xs" data-arr-del="home|reviews|${i}">Удалить</button>
                </div>
              </div>
              <div class="adm-grid adm-grid-3">
                ${fieldText('home', `reviews.${i}.name`, 'Имя клиента')}
                ${fieldText('home', `reviews.${i}.role`, 'Бизнес / режим')}
                ${fieldText('home', `reviews.${i}.date`, 'Сфера (плашка)')}
              </div>
              <div style="margin-top:10px">${fieldArea('home', `reviews.${i}.text`, 'Текст отзыва')}</div>
            </div>
          `).join('')}
        </div>
      </div>`;
    }

    if (sub === 'faq') {
      const renderFaqGroup = (key, title) => `
        <div class="adm-card">
          <div class="adm-card-head">
            <div><h3>${title}</h3></div>
            <button type="button" class="adm-btn adm-btn-brand adm-btn-sm" data-arr-add="home|faq.${key}|faq">+ Добавить вопрос</button>
          </div>
          <div class="adm-list">
            ${h.faq[key].map((q, i) => `
              <div class="adm-item">
                <div class="adm-item-head">
                  <span class="adm-item-num">Вопрос #${i + 1}</span>
                  <button type="button" class="adm-btn adm-btn-danger adm-btn-xs" data-arr-del="home|faq.${key}|${i}">Удалить</button>
                </div>
                <div class="adm-grid adm-grid-1">
                  ${fieldText('home', `faq.${key}.${i}.q`, 'Вопрос клиента')}
                  ${fieldArea('home', `faq.${key}.${i}.a`, 'Понятный ответ', { sm: true })}
                </div>
              </div>
            `).join('')}
          </div>
        </div>`;
      html += renderFaqGroup('start', '🚀 Старт и переход в «Аксиому»') + renderFaqGroup('tax', '🛡️ Налоги 2026 и финансовые гарантии');
    }

    if (sub === 'about') {
      html += `
      <div class="adm-card">
        <div class="adm-card-head"><div><h2>🏢 Блок «О компании» на главной</h2></div></div>
        <div class="adm-grid">
          ${fieldText('home', 'about.eyebrow', 'Надзаголовок')}
          ${fieldText('home', 'about.title', 'Заголовок')}
          ${fieldLines('home', 'about.paragraphs', 'Абзацы текста (каждый абзац с новой строки)')}
          ${fieldText('home', 'about.quote', 'Главная цитата', { span: true })}
        </div>
      </div>
      <div class="adm-card">
        <div class="adm-card-head"><div><h2>🔎 Заголовок и описание сайта для Яндекса и Google (SEO)</h2></div></div>
        <div class="adm-grid adm-grid-1">
          ${fieldText('home', 'seo.title', 'Заголовок вкладки браузера (Title)')}
          ${fieldArea('home', 'seo.desc', 'Короткое описание для поиска (Description)', { sm: true })}
        </div>
      </div>`;
    }

    return html;
  }

  /* ================= 2. ЦЕНЫ И ТАРИФЫ ================= */
  function renderTariffs() {
    const t = S.content.tariffs;
    const sub = S.subTab.tariffs || 'ooo';
    const tabs = [
      ['ooo', `🏢 Ежемесячно: ООО (${t.monthlyOoo.length})`],
      ['ip', `👤 Ежемесячно: ИП (${t.monthlyIp.length})`],
      ['addons', `➕ Доплаты и скидки (${t.addons.length})`],
      ['quarterly', `📄 Квартальная и разовая (${t.quarterlyGroups.length})`],
      ['legal', `⚖️ Юруслуги и 3-НДФЛ (${t.legalRows.length})`],
    ];

    let html = `<div class="adm-subtabs">
      ${tabs.map(([k, l]) => `<button type="button" class="adm-subtab ${sub === k ? 'active' : ''}" data-subtab="tariffs:${k}">${l}</button>`).join('')}
    </div>`;

    if (sub === 'ooo') {
      html += `<div class="adm-card">
        <div class="adm-card-head">
          <div><h2>🏢 Ежемесячное ведение для ООО</h2><p class="adm-card-desc">Просто меняйте цифру в рублях — пробелы и знак ₽ сайт и калькулятор подставят сами</p></div>
          <button type="button" class="adm-btn adm-btn-brand adm-btn-sm" data-arr-add="tariffs|monthlyOoo|tariff">+ Добавить тариф ООО</button>
        </div>
        <div style="margin-bottom:16px">${fieldArea('tariffs', 'monthlyIntro', 'Пояснение над таблицей ежемесячных тарифов', { sm: true })}</div>
        <table class="adm-price-table">
          <thead><tr><th>Система налогообложения</th><th class="num-col">Цена в рублях</th><th class="act-col"></th></tr></thead>
          <tbody>
            ${t.monthlyOoo.map((row, i) => `
              <tr>
                <td><input class="adm-input" data-bind="tariffs|monthlyOoo.${i}.name" value="${esc(row.name)}"></td>
                <td class="num-col">
                  <input type="number" step="100" class="adm-input" data-bind="tariffs|monthlyOoo.${i}.base" data-type="number" data-rub-preview="rub_ooo_${i}" value="${esc(row.base)}">
                  <span class="adm-price-preview" id="rub_ooo_${i}">${esc(fmtRub(row.base))}</span>
                </td>
                <td class="act-col">
                  <button type="button" class="adm-btn adm-btn-ghost adm-btn-xs" data-arr-move="tariffs|monthlyOoo|${i}|-1" ${i === 0 ? 'disabled' : ''}>↑</button>
                  <button type="button" class="adm-btn adm-btn-danger adm-btn-xs" data-arr-del="tariffs|monthlyOoo|${i}">✕</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>`;
    }

    if (sub === 'ip') {
      html += `<div class="adm-card">
        <div class="adm-card-head">
          <div><h2>👤 Ежемесячное ведение для ИП</h2><p class="adm-card-desc">Эти цены автоматически отображаются и в прайс-листе, и в онлайн-калькуляторе</p></div>
          <button type="button" class="adm-btn adm-btn-brand adm-btn-sm" data-arr-add="tariffs|monthlyIp|tariff">+ Добавить тариф ИП</button>
        </div>
        <table class="adm-price-table">
          <thead><tr><th>Система налогообложения</th><th class="pfx-col">Приставка</th><th class="num-col">Цена в рублях</th><th class="act-col"></th></tr></thead>
          <tbody>
            ${t.monthlyIp.map((row, i) => `
              <tr>
                <td><input class="adm-input" data-bind="tariffs|monthlyIp.${i}.name" value="${esc(row.name)}"></td>
                <td class="pfx-col"><input class="adm-input" data-bind="tariffs|monthlyIp.${i}.prefix" value="${esc(row.prefix || '')}" placeholder="от "></td>
                <td class="num-col">
                  <input type="number" step="100" class="adm-input" data-bind="tariffs|monthlyIp.${i}.base" data-type="number" data-rub-preview="rub_ip_${i}" value="${esc(row.base)}">
                  <span class="adm-price-preview" id="rub_ip_${i}">${esc((row.prefix || '') + fmtRub(row.base))}</span>
                </td>
                <td class="act-col">
                  <button type="button" class="adm-btn adm-btn-ghost adm-btn-xs" data-arr-move="tariffs|monthlyIp|${i}|-1" ${i === 0 ? 'disabled' : ''}>↑</button>
                  <button type="button" class="adm-btn adm-btn-danger adm-btn-xs" data-arr-del="tariffs|monthlyIp|${i}">✕</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>`;
    }

    if (sub === 'addons') {
      html += `<div class="adm-card">
        <div class="adm-card-head">
          <div><h2>➕ Доплаты, маркетплейсы и скидки</h2></div>
          <button type="button" class="adm-btn adm-btn-brand adm-btn-sm" data-arr-add="tariffs|addons|addon">+ Добавить строку</button>
        </div>
        <table class="adm-price-table">
          <thead><tr><th>Услуга / условие скидки</th><th class="val-col">Цена / скидка</th><th class="act-col"></th></tr></thead>
          <tbody>
            ${t.addons.map((row, i) => `
              <tr>
                <td><input class="adm-input" data-bind="tariffs|addons.${i}.name" value="${esc(row.name)}"></td>
                <td class="val-col"><input class="adm-input" data-bind="tariffs|addons.${i}.price" value="${esc(row.price)}"></td>
                <td class="act-col">
                  <button type="button" class="adm-btn adm-btn-ghost adm-btn-xs" data-arr-move="tariffs|addons|${i}|-1" ${i === 0 ? 'disabled' : ''}>↑</button>
                  <button type="button" class="adm-btn adm-btn-danger adm-btn-xs" data-arr-del="tariffs|addons|${i}">✕</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>`;
    }

    if (sub === 'quarterly') {
      html += `<div class="adm-card">
        <div class="adm-card-head">
          <div><h2>📄 Квартальная и разовая отчётность</h2></div>
          <button type="button" class="adm-btn adm-btn-brand adm-btn-sm" data-arr-add="tariffs|quarterlyGroups|qgroup">+ Новая группа</button>
        </div>
        ${fieldArea('tariffs', 'quarterlyIntro', 'Пояснение над таблицами квартальных услуг', { sm: true })}
      </div>`;
      html += t.quarterlyGroups.map((g, gi) => `
        <div class="adm-card">
          <div class="adm-card-head">
            <div style="flex:1"><input class="adm-input" style="font-weight:700" data-bind="tariffs|quarterlyGroups.${gi}.title" value="${esc(g.title)}"></div>
            <div class="adm-item-btns">
              <button type="button" class="adm-btn adm-btn-soft adm-btn-sm" data-arr-add="tariffs|quarterlyGroups.${gi}.rows|pair">+ Строка</button>
              <button type="button" class="adm-btn adm-btn-danger adm-btn-sm" data-arr-del="tariffs|quarterlyGroups|${gi}">Удалить группу</button>
            </div>
          </div>
          <table class="adm-price-table">
            <thead><tr><th>Название услуги</th><th class="val-col">Цена</th><th class="act-col"></th></tr></thead>
            <tbody>
              ${g.rows.map((r, ri) => `
                <tr>
                  <td><input class="adm-input" data-bind="tariffs|quarterlyGroups.${gi}.rows.${ri}.0" value="${esc(r[0])}"></td>
                  <td class="val-col"><input class="adm-input" data-bind="tariffs|quarterlyGroups.${gi}.rows.${ri}.1" value="${esc(r[1])}"></td>
                  <td class="act-col"><button type="button" class="adm-btn adm-btn-danger adm-btn-xs" data-arr-del="tariffs|quarterlyGroups.${gi}.rows|${ri}">✕</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `).join('');
    }

    if (sub === 'legal') {
      html += `<div class="adm-card">
        <div class="adm-card-head">
          <div><h2>⚖️ Юридические услуги, регистрация и 3-НДФЛ</h2></div>
          <button type="button" class="adm-btn adm-btn-brand adm-btn-sm" data-arr-add="tariffs|legalRows|pair">+ Добавить услугу</button>
        </div>
        <table class="adm-price-table">
          <thead><tr><th>Название услуги</th><th class="val-col">Цена</th><th class="act-col"></th></tr></thead>
          <tbody>
            ${t.legalRows.map((r, i) => `
              <tr>
                <td><input class="adm-input" data-bind="tariffs|legalRows.${i}.0" value="${esc(r[0])}"></td>
                <td class="val-col"><input class="adm-input" data-bind="tariffs|legalRows.${i}.1" value="${esc(r[1])}"></td>
                <td class="act-col">
                  <button type="button" class="adm-btn adm-btn-ghost adm-btn-xs" data-arr-move="tariffs|legalRows|${i}|-1" ${i === 0 ? 'disabled' : ''}>↑</button>
                  <button type="button" class="adm-btn adm-btn-danger adm-btn-xs" data-arr-del="tariffs|legalRows|${i}">✕</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>`;
    }

    return html;
  }

  /* ================= 3. УСЛУГИ ================= */
  function renderServices() {
    const list = S.content.services;
    if (S.editingService === null || !list[S.editingService]) {
      return `
        <div class="adm-back-bar">
          <div class="adm-muted">Нажмите на любую услугу, чтобы поменять её тексты, цены, фото или подуслуги</div>
          <button type="button" class="adm-btn adm-btn-brand" id="btnAddService">+ Добавить новую услугу</button>
        </div>
        <div class="adm-cards-grid">
          ${list.map((s, i) => `
            <article class="adm-entity-card">
              <div class="aec-cover">
                <img src="${esc(imgSrc(s.image))}" alt="">
                <span class="aec-badge">${s.group === 'legal' ? '⚖️ Юруслуги' : '🧮 Бухгалтерия'}</span>
                <span class="aec-price">${esc(s.priceBadge || 'По запросу')}</span>
              </div>
              <div class="aec-body">
                <h3>${esc(s.title)}</h3>
                <p>${esc(s.short)}</p>
              </div>
              <div class="aec-foot">
                <button type="button" class="adm-btn adm-btn-soft adm-btn-sm" data-open-service="${i}">✏️ Редактировать</button>
                <div class="adm-item-btns">
                  <button type="button" class="adm-btn adm-btn-ghost adm-btn-xs" data-arr-move="services||${i}|-1" ${i === 0 ? 'disabled' : ''} title="Передвинуть выше">↑</button>
                  <button type="button" class="adm-btn adm-btn-danger adm-btn-xs" data-del-service="${i}" title="Удалить услугу">🗑️</button>
                </div>
              </div>
            </article>
          `).join('')}
        </div>`;
    }

    const idx = S.editingService;
    const srv = list[idx];
    const slug = srv.slug;
    if (!S.content.service_details[slug]) {
      S.content.service_details[slug] = { cases: [], process: [], docsNeeded: [], prose: [], faq: [], subs: [] };
    }
    const det = S.content.service_details[slug];
    const sub = S.subTab.service || 'base';
    const subTabs = [
      ['base', '📝 Основное и фото'],
      ['features', `✨ Преимущества (${(srv.features || []).length})`],
      ['prices', `💰 Цены (${(srv.prices || []).length})`],
      ['details', '📋 Кейсы, Шаги, FAQ'],
      ['subs', `📂 Подуслуги (${(det.subs || []).length})`],
    ];

    let html = `
      <div class="adm-back-bar">
        <button type="button" class="adm-btn adm-btn-soft" id="btnBackServices">← Ко всем услугам</button>
        <strong style="font-size:17px">${esc(srv.title)}</strong>
        <a href="../services/${esc(slug)}/" target="_blank" rel="noopener" class="adm-btn adm-btn-ghost adm-btn-sm">Открыть страницу ↗</a>
      </div>
      <div class="adm-subtabs">
        ${subTabs.map(([k, l]) => `<button type="button" class="adm-subtab ${sub === k ? 'active' : ''}" data-subtab="service:${k}">${l}</button>`).join('')}
      </div>`;

    if (sub === 'base') {
      html += `<div class="adm-card">
        <div class="adm-grid">
          ${fieldText('services', `${idx}.title`, 'Название услуги', { span: true })}
          ${fieldText('services', `${idx}.short`, 'Короткая подпись на карточке')}
          ${fieldText('services', `${idx}.priceBadge`, 'Цена на яркой плашке (например «от 2 000 ₽ / мес»)')}
          <div class="adm-field">
            <label class="adm-label">Категория услуги</label>
            <select class="adm-select" data-bind="services|${idx}.group">
              <option value="accounting" ${srv.group !== 'legal' ? 'selected' : ''}>🧮 Бухгалтерия, 1С и налоги</option>
              <option value="legal" ${srv.group === 'legal' ? 'selected' : ''}>⚖️ Юридические услуги и регистрация</option>
            </select>
          </div>
          ${fieldIconSelect('services', `${idx}.icon`, '3D-иконка услуги')}
          <div class="adm-field adm-span-2">
            <label class="adm-check-row">
              <input type="checkbox" data-bind="services|${idx}.featured" data-type="bool" ${srv.featured ? 'checked' : ''}>
              Показывать услугу как «Главную / Рекомендуемую»
            </label>
          </div>
          ${fieldImage('services', `${idx}.image`, 'Обложка / 3D-картинка услуги', { span: true })}
          ${fieldArea('services', `${idx}.lead`, 'Главное описание услуги (первый абзац на странице)')}
          ${fieldLines('services', `${idx}.chips`, 'Теги-плашки под заголовком (каждая с новой строки)')}
          ${fieldText('services', `${idx}.seoTitle`, 'Заголовок для Яндекса и Google (SEO)', { span: true })}
          ${fieldArea('services', `${idx}.seoDesc`, 'Описание для поиска (SEO)', { sm: true })}
        </div>
      </div>`;
    }

    if (sub === 'features') {
      html += `<div class="adm-card">
        <div class="adm-card-head">
          <div><h3>✨ Карточки преимуществ (с пояснением «Простыми словами»)</h3></div>
          <button type="button" class="adm-btn adm-btn-brand adm-btn-sm" data-arr-add="services|${idx}.features|feature">+ Добавить карточку</button>
        </div>
        <div class="adm-list">
          ${(srv.features || []).map((f, i) => `
            <div class="adm-item">
              <div class="adm-item-head">
                <span class="adm-item-num">Карточка #${i + 1}: ${esc(f.title)}</span>
                <button type="button" class="adm-btn adm-btn-danger adm-btn-xs" data-arr-del="services|${idx}.features|${i}">Удалить</button>
              </div>
              <div class="adm-grid">
                ${fieldText('services', `${idx}.features.${i}.title`, 'Заголовок')}
                ${fieldIconSelect('services', `${idx}.features.${i}.icon`, 'Иконка')}
                ${fieldArea('services', `${idx}.features.${i}.text`, 'Короткий текст', { sm: true })}
                ${fieldArea('services', `${idx}.features.${i}.explain`, 'Подробно «Простыми словами»')}
                ${fieldLines('services', `${idx}.features.${i}.points`, 'Маркированный список пунктов (по одному в строке)')}
                ${fieldText('services', `${idx}.features.${i}.benefit`, 'Главная выгода (зелёная строка внизу)', { span: true })}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
      <div class="adm-card">
        <div class="adm-card-head">
          <div><h3>✅ Блок «Что входит в услугу»</h3></div>
          <button type="button" class="adm-btn adm-btn-soft adm-btn-sm" data-arr-add="services|${idx}.included|included">+ Добавить пункт</button>
        </div>
        <div class="adm-list">
          ${(srv.included || []).map((inc, i) => `
            <div class="adm-item">
              <div class="adm-item-head">
                <span class="adm-item-num">Пункт #${i + 1}</span>
                <button type="button" class="adm-btn adm-btn-danger adm-btn-xs" data-arr-del="services|${idx}.included|${i}">Удалить</button>
              </div>
              <div class="adm-grid adm-grid-1">
                ${fieldText('services', `${idx}.included.${i}.title`, 'Название')}
                ${fieldArea('services', `${idx}.included.${i}.text`, 'Описание', { sm: true })}
              </div>
            </div>
          `).join('')}
        </div>
      </div>`;
    }

    if (sub === 'prices') {
      html += `<div class="adm-card">
        <div class="adm-card-head">
          <div><h3>💰 Таблица цен на странице этой услуги</h3></div>
          <button type="button" class="adm-btn adm-btn-brand adm-btn-sm" data-arr-add="services|${idx}.prices|pair">+ Добавить цену</button>
        </div>
        <table class="adm-price-table">
          <thead><tr><th>Что входит / вариант</th><th class="val-col">Цена</th><th class="act-col"></th></tr></thead>
          <tbody>
            ${(srv.prices || []).map((r, i) => `
              <tr>
                <td><input class="adm-input" data-bind="services|${idx}.prices.${i}.0" value="${esc(r[0])}"></td>
                <td class="val-col"><input class="adm-input" data-bind="services|${idx}.prices.${i}.1" value="${esc(r[1])}"></td>
                <td class="act-col"><button type="button" class="adm-btn adm-btn-danger adm-btn-xs" data-arr-del="services|${idx}.prices|${i}">✕</button></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>`;
    }

    if (sub === 'details') {
      html += `
      <div class="adm-card">
        <div class="adm-card-head">
          <div><h3>🎯 Когда нужна эта услуга (ситуации клиентов)</h3></div>
          <button type="button" class="adm-btn adm-btn-soft adm-btn-sm" data-arr-add="service_details|${slug}.cases|titleText">+ Добавить ситуацию</button>
        </div>
        <div class="adm-list">
          ${(det.cases || []).map((c, i) => `
            <div class="adm-item">
              <div class="adm-item-head"><span class="adm-item-num">Ситуация #${i + 1}</span>
                <button type="button" class="adm-btn adm-btn-danger adm-btn-xs" data-arr-del="service_details|${slug}.cases|${i}">Удалить</button></div>
              <div class="adm-grid adm-grid-1">
                ${fieldText('service_details', `${slug}.cases.${i}.title`, 'Заголовок')}
                ${fieldArea('service_details', `${slug}.cases.${i}.text`, 'Описание', { sm: true })}
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="adm-card">
        <div class="adm-card-head">
          <div><h3>🪜 Как проходит работа (шаги)</h3></div>
          <button type="button" class="adm-btn adm-btn-soft adm-btn-sm" data-arr-add="service_details|${slug}.process|titleText">+ Добавить шаг</button>
        </div>
        <div class="adm-list">
          ${(det.process || []).map((c, i) => `
            <div class="adm-item">
              <div class="adm-item-head"><span class="adm-item-num">Шаг #${i + 1}</span>
                <button type="button" class="adm-btn adm-btn-danger adm-btn-xs" data-arr-del="service_details|${slug}.process|${i}">Удалить</button></div>
              <div class="adm-grid adm-grid-1">
                ${fieldText('service_details', `${slug}.process.${i}.title`, 'Название шага')}
                ${fieldArea('service_details', `${slug}.process.${i}.text`, 'Что делаем', { sm: true })}
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="adm-card">
        <div class="adm-card-head"><div><h3>📎 Необходимые документы и подробный текст</h3></div></div>
        <div class="adm-grid adm-grid-1">
          ${fieldLines('service_details', `${slug}.docsNeeded`, 'Какие документы нужны от клиента (по одному в строке)')}
          ${fieldLines('service_details', `${slug}.prose`, 'Подробное текстовое описание услуги (каждый абзац с новой строки)')}
        </div>
      </div>

      <div class="adm-card">
        <div class="adm-card-head">
          <div><h3>❓ Частые вопросы по этой услуге</h3></div>
          <button type="button" class="adm-btn adm-btn-soft adm-btn-sm" data-arr-add="service_details|${slug}.faq|faq">+ Добавить вопрос</button>
        </div>
        <div class="adm-list">
          ${(det.faq || []).map((f, i) => `
            <div class="adm-item">
              <div class="adm-item-head"><span class="adm-item-num">Вопрос #${i + 1}</span>
                <button type="button" class="adm-btn adm-btn-danger adm-btn-xs" data-arr-del="service_details|${slug}.faq|${i}">Удалить</button></div>
              <div class="adm-grid adm-grid-1">
                ${fieldText('service_details', `${slug}.faq.${i}.q`, 'Вопрос')}
                ${fieldArea('service_details', `${slug}.faq.${i}.a`, 'Ответ', { sm: true })}
              </div>
            </div>
          `).join('')}
        </div>
      </div>`;
    }

    if (sub === 'subs') {
      const subs = det.subs || [];
      if (S.editingSubIdx >= subs.length) S.editingSubIdx = Math.max(0, subs.length - 1);
      const cur = subs[S.editingSubIdx];
      html += `<div class="adm-card">
        <div class="adm-card-head">
          <div><h3>📂 Подуслуги (отдельные подстраницы внутри «${esc(srv.title)}»)</h3></div>
          <button type="button" class="adm-btn adm-btn-brand adm-btn-sm" data-add-sub="${esc(slug)}">+ Добавить подуслугу</button>
        </div>
        ${subs.length ? `
          <div class="adm-subtabs" style="margin-bottom:16px">
            ${subs.map((sb, si) => `<button type="button" class="adm-subtab ${si === S.editingSubIdx ? 'active' : ''}" data-pick-sub="${si}">${esc(sb.title || 'Подуслуга')}</button>`).join('')}
          </div>
          ${cur ? `
            <div class="adm-back-bar">
              <span class="adm-muted">Адрес: <code>/services/${esc(slug)}/${esc(cur.slug)}/</code></span>
              <button type="button" class="adm-btn adm-btn-danger adm-btn-xs" data-arr-del="service_details|${slug}.subs|${S.editingSubIdx}">Удалить эту подуслугу</button>
            </div>
            <div class="adm-grid">
              ${fieldText('service_details', `${slug}.subs.${S.editingSubIdx}.title`, 'Название подуслуги', { span: true })}
              ${fieldText('service_details', `${slug}.subs.${S.editingSubIdx}.short`, 'Короткий анонс / цены', { span: true })}
              ${fieldImage('service_details', `${slug}.subs.${S.editingSubIdx}.image`, 'Картинка подуслуги', { span: true })}
              ${fieldArea('service_details', `${slug}.subs.${S.editingSubIdx}.lead`, 'Главное описание')}
              ${fieldLines('service_details', `${slug}.subs.${S.editingSubIdx}.docs`, 'Документы для старта (каждый с новой строки)')}
            </div>
            <div style="margin-top:16px">
              <div class="adm-card-head" style="padding-bottom:8px;margin-bottom:10px">
                <h3>Подробные пункты подуслуги</h3>
                <button type="button" class="adm-btn adm-btn-soft adm-btn-xs" data-arr-add="service_details|${slug}.subs.${S.editingSubIdx}.items|subitem">+ Пункт</button>
              </div>
              <div class="adm-list">
                ${(cur.items || []).map((it, ii) => `
                  <div class="adm-item">
                    <div class="adm-item-head"><span class="adm-item-num">Пункт #${ii + 1}</span>
                      <button type="button" class="adm-btn adm-btn-danger adm-btn-xs" data-arr-del="service_details|${slug}.subs.${S.editingSubIdx}.items|${ii}">✕</button></div>
                    <div class="adm-grid adm-grid-1">
                      ${fieldText('service_details', `${slug}.subs.${S.editingSubIdx}.items.${ii}.title`, 'Заголовок')}
                      ${fieldArea('service_details', `${slug}.subs.${S.editingSubIdx}.items.${ii}.what`, 'Коротко что делаем', { sm: true })}
                      ${fieldArea('service_details', `${slug}.subs.${S.editingSubIdx}.items.${ii}.explain`, 'Пояснение «Простыми словами»', { sm: true })}
                      ${fieldText('service_details', `${slug}.subs.${S.editingSubIdx}.items.${ii}.benefit`, 'Выгода для клиента')}
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}
        ` : '<p class="adm-muted">У этой услуги пока нет подуслуг. Вы можете добавить их кнопкой выше.</p>'}
      </div>`;
    }

    return html;
  }

  /* ================= 4. НОВОСТИ И ЗАКОНЫ ================= */
  function renderNews() {
    const list = S.content.news;
    if (S.editingNews === null || !list[S.editingNews]) {
      return `
        <div class="adm-back-bar">
          <div class="adm-muted">Эти статьи показываются в бегущей строке законов на главной и в разделе «Новости и законы»</div>
          <button type="button" class="adm-btn adm-btn-brand" id="btnAddNews">+ Добавить новость / закон</button>
        </div>
        <div class="adm-cards-grid">
          ${list.map((n, i) => `
            <article class="adm-entity-card">
              <div class="aec-cover">
                <img src="${esc(imgSrc(n.image))}" alt="">
                <span class="aec-badge">${esc(n.tag || n.categoryLabel || 'Закон')}</span>
                <span class="aec-price">${esc(n.date || '')}</span>
              </div>
              <div class="aec-body">
                <h3>${esc(n.title)}</h3>
                <p>${esc(n.short)}</p>
              </div>
              <div class="aec-foot">
                <button type="button" class="adm-btn adm-btn-soft adm-btn-sm" data-open-news="${i}">✏️ Редактировать</button>
                <div class="adm-item-btns">
                  <button type="button" class="adm-btn adm-btn-ghost adm-btn-xs" data-arr-move="news||${i}|-1" ${i === 0 ? 'disabled' : ''}>↑</button>
                  <button type="button" class="adm-btn adm-btn-danger adm-btn-xs" data-arr-del="news||${i}">🗑️</button>
                </div>
              </div>
            </article>
          `).join('')}
        </div>`;
    }

    const i = S.editingNews;
    const n = list[i];
    return `
      <div class="adm-back-bar">
        <button type="button" class="adm-btn adm-btn-soft" id="btnBackNews">← Ко всем новостям</button>
        <a href="../news/${esc(n.slug)}/" target="_blank" rel="noopener" class="adm-btn adm-btn-ghost adm-btn-sm">Открыть статью ↗</a>
      </div>

      <div class="adm-card">
        <div class="adm-card-head"><div><h2>📰 Основное содержание статьи</h2></div></div>
        <div class="adm-grid">
          ${fieldText('news', `${i}.title`, 'Заголовок статьи', { span: true })}
          ${fieldText('news', `${i}.ticker`, 'Короткий текст для бегущей строки на главной', { span: true })}
          ${fieldText('news', `${i}.tag`, 'Яркий бейдж (например «НДС 22%» или «УСН 2026»)')}
          <div class="adm-field">
            <label class="adm-label">Рубрика</label>
            <select class="adm-select" data-bind="news|${i}.category" data-news-cat="${i}">
              ${NEWS_CATS.map(([k, lbl]) => `<option value="${k}" ${n.category === k ? 'selected' : ''}>${lbl}</option>`).join('')}
            </select>
          </div>
          ${fieldText('news', `${i}.date`, 'Дата / закон на плашке (например «2026 · ФЗ № 425-ФЗ»)')}
          ${fieldText('news', `${i}.dateIso`, 'Дата публикации', { type: 'date' })}
          ${fieldText('news', `${i}.readTime`, 'Время чтения (например «4 мин»)')}
          ${fieldIconSelect('news', `${i}.icon`, 'Иконка')}
          ${fieldImage('news', `${i}.image`, 'Картинка обложки', { span: true })}
          ${fieldArea('news', `${i}.short`, 'Короткий анонс (виден на карточке)', { sm: true })}
          ${fieldArea('news', `${i}.summary`, 'Главный вывод статьи (выделен в рамке)')}
          ${fieldText('news', `${i}.serviceLabel`, 'Надпись на кнопке-ссылке к услуге')}
          ${fieldText('news', `${i}.serviceLink`, 'Адрес услуги (например /services/accounting/)')}
        </div>
      </div>

      <div class="adm-card">
        <div class="adm-card-head">
          <div><h3>📊 3 главные цифры / факта</h3></div>
          <button type="button" class="adm-btn adm-btn-soft adm-btn-sm" data-arr-add="news|${i}.facts|fact">+ Факт</button>
        </div>
        <div class="adm-list">
          ${(n.facts || []).map((f, fi) => `
            <div class="adm-item">
              <div class="adm-item-head"><span class="adm-item-num">Факт #${fi + 1}</span>
                <button type="button" class="adm-btn adm-btn-danger adm-btn-xs" data-arr-del="news|${i}.facts|${fi}">✕</button></div>
              <div class="adm-grid">
                ${fieldText('news', `${i}.facts.${fi}.val`, 'Цифра (например «22%»)')}
                ${fieldText('news', `${i}.facts.${fi}.label`, 'Пояснение')}
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="adm-card">
        <div class="adm-card-head">
          <div><h3>📖 Разделы подробного разбора</h3></div>
          <button type="button" class="adm-btn adm-btn-brand adm-btn-sm" data-arr-add="news|${i}.sections|section">+ Добавить раздел</button>
        </div>
        <div class="adm-list">
          ${(n.sections || []).map((sc, si) => `
            <div class="adm-item">
              <div class="adm-item-head"><span class="adm-item-num">Раздел #${si + 1}</span>
                <button type="button" class="adm-btn adm-btn-danger adm-btn-xs" data-arr-del="news|${i}.sections|${si}">Удалить</button></div>
              <div class="adm-grid adm-grid-1">
                ${fieldText('news', `${i}.sections.${si}.title`, 'Заголовок раздела')}
                ${fieldArea('news', `${i}.sections.${si}.explain`, 'Объяснение простыми словами')}
                ${fieldText('news', `${i}.sections.${si}.action`, 'Как помогает «Аксиома»')}
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="adm-card">
        <div class="adm-card-head"><div><h3>✅ Чек-лист: что сделать руководителю</h3></div></div>
        ${fieldLines('news', `${i}.checklist`, 'Пункты чек-листа (каждый пункт с новой строки)')}
      </div>`;
  }

  /* ================= 5. КОНТАКТЫ И РЕКВИЗИТЫ ================= */
  function renderSite() {
    return `
      <div class="adm-card">
        <div class="adm-card-head"><div><h2>📞 Телефоны, почта и мессенджеры</h2><p class="adm-card-desc">Меняется сразу на всех 63 страницах сайта, в шапке, подвале и кнопках звонка</p></div></div>
        <div class="adm-grid">
          ${fieldText('site', 'phone', 'Основной телефон (виден на сайте)', { hint: 'Ссылка для звонка по клику обновится автоматически' })}
          ${fieldText('site', 'phoneRaw', 'Телефон для звонка (автозаполнение)', { placeholder: '+79303418212' })}
          ${fieldText('site', 'phoneLocal', 'Городской телефон')}
          ${fieldText('site', 'phoneLocalShort', 'Короткий номер (например 26-11-10)')}
          ${fieldText('site', 'email', 'Электронная почта (Email)', { type: 'email' })}
          ${fieldText('site', 'telegram', 'Ссылка на Telegram')}
          ${fieldText('site', 'whatsapp', 'Ссылка на WhatsApp')}
        </div>
      </div>

      <div class="adm-card">
        <div class="adm-card-head"><div><h2>📍 Офис и график работы</h2></div></div>
        <div class="adm-grid">
          ${fieldText('site', 'address', 'Полный адрес офиса', { span: true })}
          ${fieldText('site', 'hours', 'Режим работы')}
          ${fieldText('site', 'mapQuery', 'Адрес для карты')}
        </div>
      </div>

      <div class="adm-card">
        <div class="adm-card-head"><div><h2>👩‍💼 Компания и Главный бухгалтер</h2></div></div>
        <div class="adm-grid">
          ${fieldText('site', 'name', 'Полное название фирмы')}
          ${fieldText('site', 'brand', 'Короткий бренд (логотип)')}
          ${fieldText('site', 'tagline', 'Фирменный слоган')}
          ${fieldText('site', 'legal', 'Юридическое лицо (ИП / ООО)')}
          ${fieldText('site', 'chief', 'ФИО главного бухгалтера')}
          ${fieldText('site', 'chiefExp', 'Должность и стаж')}
        </div>
      </div>

      <div class="adm-card">
        <div class="adm-card-head"><div><h2>🏦 Банковские реквизиты</h2></div></div>
        <div class="adm-grid">
          ${fieldText('site', 'inn', 'ИНН')}
          ${fieldText('site', 'ogrn', 'ОГРНИП / ОГРН')}
          ${fieldText('site', 'bank', 'Название банка', { span: true })}
          ${fieldText('site', 'bik', 'БИК банка')}
          ${fieldText('site', 'rs', 'Расчётный счёт (р/с)')}
        </div>
      </div>`;
  }

  /* ================= 6. КЛИЕНТЫ И ПАРТНЁРЫ ================= */
  function renderClients() {
    const c = S.content.clients;
    return `
      <div class="adm-card">
        <div class="adm-card-head"><div><h2>🤝 Заголовок раздела «Клиенты и партнёры»</h2></div></div>
        <div class="adm-grid">
          ${fieldText('clients', 'title', 'Заголовок (можно с [выделением])')}
          ${fieldText('clients', 'eyebrow', 'Надзаголовок')}
          ${fieldArea('clients', 'text', 'Подпись под заголовком', { sm: true })}
        </div>
      </div>

      <div class="adm-card">
        <div class="adm-card-head">
          <div><h2>🏢 Наши клиенты (${c.clients.length})</h2><p class="adm-card-desc">Карточки компаний, с которыми работает «Аксиома»</p></div>
          <button type="button" class="adm-btn adm-btn-brand adm-btn-sm" data-arr-add="clients|clients|client">+ Добавить клиента</button>
        </div>
        <div class="adm-list">
          ${c.clients.map((cl, i) => `
            <div class="adm-item">
              <div class="adm-item-head">
                <span class="adm-item-num">Клиент #${i + 1}: ${esc(cl.name)}</span>
                <div class="adm-item-btns">
                  <button type="button" class="adm-btn adm-btn-ghost adm-btn-xs" data-arr-move="clients|clients|${i}|-1" ${i === 0 ? 'disabled' : ''}>↑</button>
                  <button type="button" class="adm-btn adm-btn-danger adm-btn-xs" data-arr-del="clients|clients|${i}">Удалить</button>
                </div>
              </div>
              <div class="adm-grid">
                ${fieldText('clients', `clients.${i}.name`, 'Название компании')}
                ${fieldText('clients', `clients.${i}.category`, 'Сфера бизнеса (например «Бренд на Wildberries»)')}
                ${fieldText('clients', `clients.${i}.url`, 'Ссылка на сайт клиента', { placeholder: 'https://...' })}
                ${fieldText('clients', `clients.${i}.mark`, 'Короткие инициалы (2 буквы)')}
                ${fieldArea('clients', `clients.${i}.desc`, 'Что мы делаем для клиента', { sm: true })}
                ${cl.logoDark || cl.logoLight
                  ? fieldImage('clients', `clients.${i}.logoDark`, 'Логотип (для тёмной темы)', { contain: true, folder: 'clients' }) +
                    fieldImage('clients', `clients.${i}.logoLight`, 'Логотип (для светлой темы)', { contain: true, folder: 'clients' })
                  : fieldImage('clients', `clients.${i}.logo`, 'Логотип клиента', { contain: true, folder: 'clients', span: true })
                }
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="adm-card">
        <div class="adm-card-head">
          <div><h2>🏦 Официальные банки и сервисы-партнёры (${c.partners.length})</h2></div>
          <button type="button" class="adm-btn adm-btn-soft adm-btn-sm" data-arr-add="clients|partners|partner">+ Добавить партнёра</button>
        </div>
        <div class="adm-list">
          ${c.partners.map((p, i) => `
            <div class="adm-item">
              <div class="adm-item-head">
                <span class="adm-item-num">${esc(p.name)}</span>
                <button type="button" class="adm-btn adm-btn-danger adm-btn-xs" data-arr-del="clients|partners|${i}">Удалить</button>
              </div>
              <div class="adm-grid">
                ${fieldText('clients', `partners.${i}.name`, 'Название партнёра')}
                ${fieldText('clients', `partners.${i}.note`, 'Короткая подпись')}
                ${fieldImage('clients', `partners.${i}.logoDark`, 'Логотип (тёмная тема)', { contain: true, folder: 'partners' })}
                ${fieldImage('clients', `partners.${i}.logoLight`, 'Логотип (светлая тема)', { contain: true, folder: 'partners' })}
              </div>
            </div>
          `).join('')}
        </div>
      </div>`;
  }

  /* ================= 7. СПРАВОЧНИК ================= */
  function renderGlossary() {
    const list = S.content.glossary;
    if (S.editingGlossary === null || !list[S.editingGlossary]) {
      return `
        <div class="adm-back-bar">
          <div class="adm-muted">Понятные статьи-подсказки для предпринимателей: 115-ФЗ, ЕНС, Честный ЗНАК, НДС на УСН</div>
          <button type="button" class="adm-btn adm-btn-brand" id="btnAddGlossary">+ Добавить термин</button>
        </div>
        <div class="adm-cards-grid">
          ${list.map((g, i) => `
            <article class="adm-entity-card">
              <div class="aec-cover">
                <img src="${esc(imgSrc(g.image))}" alt="">
                <span class="aec-badge">📚 Справочник</span>
              </div>
              <div class="aec-body">
                <h3>${esc(g.title)}</h3>
                <p>${esc(g.short)}</p>
              </div>
              <div class="aec-foot">
                <button type="button" class="adm-btn adm-btn-soft adm-btn-sm" data-open-glossary="${i}">✏️ Редактировать</button>
                <button type="button" class="adm-btn adm-btn-danger adm-btn-xs" data-arr-del="glossary||${i}">🗑️</button>
              </div>
            </article>
          `).join('')}
        </div>`;
    }

    const i = S.editingGlossary;
    const g = list[i];
    return `
      <div class="adm-back-bar">
        <button type="button" class="adm-btn adm-btn-soft" id="btnBackGlossary">← Ко всему справочнику</button>
        <a href="../spravochnik/${esc(g.slug)}/" target="_blank" rel="noopener" class="adm-btn adm-btn-ghost adm-btn-sm">Открыть страницу ↗</a>
      </div>

      <div class="adm-card">
        <div class="adm-grid">
          ${fieldText('glossary', `${i}.title`, 'Название темы', { span: true })}
          ${fieldText('glossary', `${i}.short`, 'Короткое пояснение')}
          <div class="adm-field">
            <label class="adm-label">Рубрика</label>
            <select class="adm-select" data-bind="glossary|${i}.group">
              ${GLOSS_GROUPS.map(([k, lbl]) => `<option value="${k}" ${g.group === k ? 'selected' : ''}>${lbl}</option>`).join('')}
            </select>
          </div>
          ${fieldImage('glossary', `${i}.image`, 'Картинка', { span: true })}
          ${fieldArea('glossary', `${i}.what`, 'Что это такое (простыми словами)')}
          ${fieldArea('glossary', `${i}.why`, 'Чем грозит и как помогает «Аксиома»')}
        </div>
      </div>

      <div class="adm-card">
        <div class="adm-card-head">
          <div><h3>🔍 Разбор по пунктам</h3></div>
          <button type="button" class="adm-btn adm-btn-soft adm-btn-sm" data-arr-add="glossary|${i}.points|section">+ Добавить пункт</button>
        </div>
        <div class="adm-list">
          ${(g.points || []).map((pt, pi) => `
            <div class="adm-item">
              <div class="adm-item-head"><span class="adm-item-num">Пункт #${pi + 1}</span>
                <button type="button" class="adm-btn adm-btn-danger adm-btn-xs" data-arr-del="glossary|${i}.points|${pi}">Удалить</button></div>
              <div class="adm-grid adm-grid-1">
                ${fieldText('glossary', `${i}.points.${pi}.title`, 'Заголовок')}
                ${fieldArea('glossary', `${i}.points.${pi}.explain`, 'Объяснение', { sm: true })}
                ${fieldText('glossary', `${i}.points.${pi}.action`, 'Что делаем мы')}
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="adm-card">
        <div class="adm-card-head">
          <div><h3>⚠️ Частые ошибки и как правильно</h3></div>
          <button type="button" class="adm-btn adm-btn-soft adm-btn-sm" data-arr-add="glossary|${i}.mistakes|mistake">+ Добавить пару</button>
        </div>
        <div class="adm-list">
          ${(g.mistakes || []).map((m, mi) => `
            <div class="adm-item">
              <div class="adm-item-head"><span class="adm-item-num">Пара #${mi + 1}</span>
                <button type="button" class="adm-btn adm-btn-danger adm-btn-xs" data-arr-del="glossary|${i}.mistakes|${mi}">✕</button></div>
              <div class="adm-grid">
                ${fieldArea('glossary', `${i}.mistakes.${mi}.bad`, '❌ Частая ошибка', { sm: true, span: false })}
                ${fieldArea('glossary', `${i}.mistakes.${mi}.good`, '✅ Как делаем правильно', { sm: true, span: false })}
              </div>
            </div>
          `).join('')}
        </div>
      </div>`;
  }

  /* ================= 8. КАРТИНКИ И ФОТО ================= */
  function renderMedia() {
    const q = S.mediaSearch.trim().toLowerCase();
    const list = S.images.filter((im) => !q || im.path.toLowerCase().includes(q));
    return `
      <div class="adm-dropzone" id="pageDropzone">
        <input type="file" id="pageFileInput" accept="image/png,image/jpeg,image/webp,image/svg+xml" hidden>
        <div class="dz-ico">📤</div>
        <div>
          <strong>Загрузите новую картинку, фото или логотип</strong>
          <p>Перетащите файл прямо сюда или нажмите кнопку справа (PNG, JPG, WEBP или SVG)</p>
        </div>
        <div class="dz-controls">
          <select id="pageUploadFolder" class="adm-select-sm" aria-label="Куда сохранить картинку">
            <option value="img">Общие фото (assets/img)</option>
            <option value="clients">Логотипы клиентов</option>
            <option value="partners">Логотипы партнёров</option>
            <option value="orig">Фото команды</option>
          </select>
          <button type="button" class="adm-btn adm-btn-brand" id="btnPagePickFile" ${S.mode !== 'local' ? 'disabled' : ''}>Выбрать фото с компьютера</button>
        </div>
      </div>

      <div class="adm-card">
        <div class="adm-img-toolbar">
          <input type="search" class="adm-input" id="pageMediaSearch" value="${esc(S.mediaSearch)}" placeholder="Найти картинку по имени…">
          <span class="adm-muted">Показано: ${list.length} из ${S.images.length}</span>
        </div>
        <div class="adm-img-grid">
          ${list.map((im) => {
            const isLogo = /clients|partners|logo/i.test(im.path);
            return `<button type="button" class="adm-img-tile" data-copy-path="${esc(im.path)}" title="Нажмите, чтобы скопировать путь к файлу">
              <div class="ait-pic ${isLogo ? 'is-logo' : ''}">
                <img src="${esc(imgSrc(im.path))}" alt="${esc(im.name)}" loading="lazy">
              </div>
              <div class="ait-info">
                <strong>${esc(im.name)}</strong>
                <span>${esc(im.folder)} ${im.size ? '· ' + fmtSize(im.size) : ''}</span>
              </div>
            </button>`;
          }).join('')}
        </div>
      </div>`;
  }

  /* ================= 9. ИСТОРИЯ И ОТКАТ ================= */
  function renderBackups() {
    return `
      <div class="adm-safe-hero">
        <div class="ico">🛡️</div>
        <div>
          <strong>Невозможно ничего сломать!</strong>
          <p>Каждый раз при нажатии «Сохранить на сайте» админка автоматически создаёт резервную копию всех текстов и цен (хранится до 25 последних версий). Вы всегда можете вернуть сайт к любой прошлой дате одной кнопкой.</p>
        </div>
      </div>

      <div class="adm-card">
        <div class="adm-card-head">
          <div><h2>🕰️ Сохранённые версии сайта (${S.backups.length})</h2></div>
        </div>
        ${S.mode !== 'local'
          ? '<p class="adm-muted">История версий доступна в локальном режиме — откройте файл <code>Открыть_Админку_AXIOMA.bat</code> на вашем компьютере.</p>'
          : S.backups.length === 0
            ? '<p class="adm-muted">Пока нет резервных копий. Первая копия появится автоматически сразу после вашего первого сохранения!</p>'
            : `<div class="adm-list">
                ${S.backups.map((b, i) => `
                  <div class="adm-backup-row">
                    <div>
                      <strong>${i === 0 ? '🟢 ' : ''}${esc(b.label || 'Сохранение в админке')}</strong>
                      <span>${esc(fmtDate(b.createdAt))} · Код версии: ${esc(b.id.slice(0, 19))}</span>
                    </div>
                    <button type="button" class="adm-btn adm-btn-soft adm-btn-sm" data-restore-id="${esc(b.id)}">↩ Вернуть эту версию</button>
                  </div>
                `).join('')}
              </div>`
        }
      </div>`;
  }

  /* ================= СОЗДАНИЕ НОВЫХ ЭЛЕМЕНТОВ ================= */
  function makeTemplate(kind) {
    switch (kind) {
      case 'badge': return { icon: 'shield', text: 'Новое преимущество' };
      case 'spec': return { label: 'Название строки', value: '0 ₽' };
      case 'schedule': return { period: 'До 25 числа', icon: 'doc', title: 'Новый этап', text: 'Описание этапа', result: 'На выходе: готовый результат', link: '/services/' };
      case 'review': return { name: 'Новый клиент', role: 'ИП / ООО · УСН', date: 'Торговля и услуги', text: 'Напишите здесь текст отзыва клиента.' };
      case 'faq': return { q: 'Новый вопрос клиента?', a: 'Понятный и подробный ответ от главного бухгалтера «Аксиомы».' };
      case 'tariff': return { code: 'custom_' + Date.now().toString(36).slice(-3), name: 'Новый режим налогообложения', base: 5000 };
      case 'addon': return { name: 'Новая доплата или скидка', price: '1 500 ₽ / мес' };
      case 'pair': return ['Название услуги', 'от 1 000 ₽'];
      case 'qgroup': return { title: 'Новая группа услуг', rows: [['Название услуги', '1 500 ₽']] };
      case 'feature': return { icon: 'shield', title: 'Новое преимущество', text: 'Короткое описание', explain: 'Пояснение простыми словами', points: ['Пункт 1', 'Пункт 2'], benefit: 'Выгода для клиента' };
      case 'included': return { title: 'Что входит', text: 'Описание пункта работы' };
      case 'titleText': return { title: 'Заголовок', text: 'Описание' };
      case 'subitem': return { title: 'Новый пункт', what: 'Что делаем', explain: 'Пояснение простыми словами', benefit: 'Выгода' };
      case 'fact': return { val: '100%', label: 'Короткое пояснение к цифре' };
      case 'section': return { title: 'Новый раздел', explain: 'Понятное объяснение', action: 'Как помогает «Аксиома»' };
      case 'mistake': return { bad: 'Что часто делают неправильно', good: 'Как правильно делает «Аксиома»' };
      case 'client': return { name: 'Новый клиент', category: 'Сфера бизнеса', desc: 'Бухгалтерское и налоговое сопровождение.', url: 'https://', logo: 'assets/img/logo-orig.png', style: 'badge', mark: 'НК' };
      case 'partner': return { name: 'Новый партнёр', logoDark: 'assets/img/partners/1c.svg', logoLight: 'assets/img/partners/1c.svg', note: 'Описание партнёрства' };
      default: return {};
    }
  }

  /* ================= ОБРАБОТЧИКИ ВВОДА И КЛИКОВ ================= */
  function onContentInput(e) {
    const el = e.target;
    if (el.id === 'pageMediaSearch') {
      S.mediaSearch = el.value;
      render();
      const inp = $('#pageMediaSearch');
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
      return;
    }

    const bind = el.dataset.bind;
    if (!bind) return;
    const [file, path] = bind.split('|');
    const dtype = el.dataset.type || 'text';
    let val;
    if (dtype === 'bool') val = !!el.checked;
    else if (dtype === 'number') val = el.value === '' ? 0 : Number(el.value);
    else if (dtype === 'lines') val = el.value.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    else val = el.value;

    setByPath(S.content[file], path, val);
    markDirty(file);

    // Автосинхронизация телефона для звонка
    if (file === 'site' && path === 'phone') {
      const raw = digitsPhone(val);
      S.content.site.phoneRaw = raw;
      const rawInp = $('[data-bind="site|phoneRaw"]');
      if (rawInp) rawInp.value = raw;
    }
    if (file === 'site' && path === 'phoneLocal') {
      S.content.site.phoneLocalRaw = digitsPhone(val);
    }

    // Автосинхронизация категории новости
    if (el.dataset.newsCat !== undefined) {
      const idx = Number(el.dataset.newsCat);
      const found = NEWS_CATS.find(([k]) => k === val);
      if (found && S.content.news[idx]) S.content.news[idx].categoryLabel = found[1];
    }

    // Живой предпросмотр цены ₽
    if (el.dataset.rubPreview) {
      const sp = document.getElementById(el.dataset.rubPreview);
      if (sp) {
        const pfxPath = path.replace(/\.base$/, '.prefix');
        const pfx = pfxPath !== path ? (getByPath(S.content[file], pfxPath) || '') : '';
        sp.textContent = pfx + fmtRub(val);
      }
    }

    // Живой предпросмотр картинки
    if (el.dataset.imgPreview) {
      const img = document.getElementById(el.dataset.imgPreview);
      if (img) img.src = imgSrc(val);
    }
  }

  function onContentClick(e) {
    const btn = e.target.closest('button');
    if (!btn) return;

    // Подвкладки
    if (btn.dataset.subtab) {
      const [group, key] = btn.dataset.subtab.split(':');
      S.subTab[group] = key;
      render();
      return;
    }

    // Выбор картинки
    if (btn.dataset.pickImg) {
      const [file, path] = btn.dataset.pickImg.split('|');
      openImagePicker(btn.dataset.folder || 'img', getByPath(S.content[file], path), (chosenPath) => {
        setByPath(S.content[file], path, chosenPath);
        markDirty(file);
        render();
        toast('Картинка обновлена!');
      });
      return;
    }

    // Кнопка выбора файла на странице Медиатеки
    if (btn.id === 'btnPagePickFile') {
      $('#pageFileInput')?.click();
      return;
    }

    // Копирование пути из Медиатеки
    if (btn.dataset.copyPath) {
      const p = btn.dataset.copyPath;
      navigator.clipboard?.writeText(p).then(() => toast(`Путь скопирован: ${p}`, 'info')).catch(() => toast(p, 'info'));
      return;
    }

    // Откат бэкапа
    if (btn.dataset.restoreId) {
      const id = btn.dataset.restoreId;
      openConfirm({
        title: 'Вернуть прошлую версию сайта?',
        text: 'Админка сначала сохранит текущее состояние на всякий случай, а затем полностью восстановит выбранную версию и пересоберёт все страницы.',
        okText: '↩ Да, вернуть версию',
        onOk: () => doRestore(id),
      });
      return;
    }

    // Навигация внутри Услуг
    if (btn.dataset.openService !== undefined) {
      S.editingService = Number(btn.dataset.openService);
      S.subTab.service = 'base';
      S.editingSubIdx = 0;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (btn.id === 'btnBackServices') { S.editingService = null; render(); return; }
    if (btn.id === 'btnAddService') {
      const baseSlug = slugifyRu('новая услуга ' + (S.content.services.length + 1));
      const newSrv = {
        slug: baseSlug,
        path: `/services/${baseSlug}/`,
        group: 'accounting',
        icon: 'briefcase',
        title: 'Новая услуга',
        short: 'Короткое описание услуги · от 3 000 ₽',
        priceBadge: 'от 3 000 ₽',
        image: 'assets/img/3d-finance.jpg',
        lead: 'Расскажите здесь клиенту, какую задачу решает эта услуга и какой результат он получит.',
        chips: ['Фиксированная цена', 'По договору'],
        features: [makeTemplate('feature')],
        included: [makeTemplate('included')],
        prices: [['Базовый тариф', 'от 3 000 ₽']],
        seoTitle: 'Новая услуга | Бухгалтерская фирма «Аксиома»',
        seoDesc: 'Профессиональное сопровождение бизнеса в бухгалтерской фирме «Аксиома».',
      };
      S.content.services.push(newSrv);
      S.content.service_details[baseSlug] = { cases: [makeTemplate('titleText')], process: [makeTemplate('titleText')], docsNeeded: ['Карточка реквизитов (ИНН)'], prose: ['Подробное описание услуги.'], faq: [makeTemplate('faq')], subs: [] };
      S.editingService = S.content.services.length - 1;
      S.subTab.service = 'base';
      markDirty('services');
      markDirty('service_details');
      updateCounts();
      render();
      toast('Создана новая услуга — заполните название и нажмите «Сохранить»!', 'info');
      return;
    }
    if (btn.dataset.delService !== undefined) {
      const idx = Number(btn.dataset.delService);
      const srv = S.content.services[idx];
      openConfirm({
        title: `Удалить услугу «${srv?.title}»?`,
        text: 'Вы всегда сможете вернуть её в разделе «История и откат» после сохранения.',
        okText: 'Удалить',
        danger: true,
        onOk: () => {
          S.content.services.splice(idx, 1);
          if (srv?.slug) delete S.content.service_details[srv.slug];
          markDirty('services');
          markDirty('service_details');
          updateCounts();
          render();
          toast('Услуга удалена (нажмите «Сохранить», чтобы применить)');
        },
      });
      return;
    }

    // Подуслуги
    if (btn.dataset.pickSub !== undefined) { S.editingSubIdx = Number(btn.dataset.pickSub); render(); return; }
    if (btn.dataset.addSub) {
      const slug = btn.dataset.addSub;
      const det = S.content.service_details[slug];
      if (!det.subs) det.subs = [];
      const subSlug = slugifyRu('podusluga-' + (det.subs.length + 1));
      det.subs.push({
        slug: subSlug, title: 'Новая подуслуга', short: 'от 2 000 ₽', image: 'assets/img/hero-executive.jpg',
        lead: 'Описание подуслуги.', items: [makeTemplate('subitem')], steps: [makeTemplate('titleText')], docs: ['Карточка реквизитов (ИНН)'],
      });
      S.editingSubIdx = det.subs.length - 1;
      markDirty('service_details');
      render();
      return;
    }

    // Навигация внутри Новостей
    if (btn.dataset.openNews !== undefined) { S.editingNews = Number(btn.dataset.openNews); render(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (btn.id === 'btnBackNews') { S.editingNews = null; render(); return; }
    if (btn.id === 'btnAddNews') {
      const today = new Date().toISOString().slice(0, 10);
      const newArt = {
        slug: 'novost-' + Date.now().toString(36).slice(-5),
        tag: 'НОВОЕ 2026',
        category: 'tax',
        categoryLabel: 'Налоги и НДС',
        date: '2026 · Разбор',
        dateIso: today,
        readTime: '3 мин',
        icon: 'doc',
        image: 'assets/img/3d-finance.jpg',
        ticker: 'Важное изменение в налогах и учёте 2026 — подробный разбор от «Аксиомы»',
        title: 'Новая статья об изменениях в законодательстве',
        short: 'Коротко и простыми словами о том, что изменилось и что нужно сделать предпринимателю.',
        serviceLink: '/services/accounting/',
        serviceLabel: 'Услуга: комплексное ведение бухгалтерии',
        facts: [makeTemplate('fact')],
        summary: 'Главный вывод статьи для руководителя.',
        sections: [makeTemplate('section')],
        checklist: ['Проверить договор и учётную политику'],
      };
      S.content.news.unshift(newArt);
      S.editingNews = 0;
      markDirty('news');
      updateCounts();
      render();
      toast('Создана новая статья — заполните текст и сохраните!', 'info');
      return;
    }

    // Навигация внутри Справочника
    if (btn.dataset.openGlossary !== undefined) { S.editingGlossary = Number(btn.dataset.openGlossary); render(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (btn.id === 'btnBackGlossary') { S.editingGlossary = null; render(); return; }
    if (btn.id === 'btnAddGlossary') {
      const term = {
        slug: 'termin-' + Date.now().toString(36).slice(-5),
        group: 'tax',
        title: 'Новый термин справочника',
        short: 'Понятное объяснение простыми словами',
        image: 'assets/img/hero-executive.jpg',
        serviceLink: '/services/accounting/',
        serviceLabel: 'Услуга: бухгалтерское сопровождение',
        what: 'Объясните здесь простыми словами, что это такое.',
        why: 'Почему это важно бизнесу и как помогает «Аксиома».',
        facts: [makeTemplate('fact')],
        points: [makeTemplate('section')],
        mistakes: [makeTemplate('mistake')],
      };
      S.content.glossary.push(term);
      S.editingGlossary = S.content.glossary.length - 1;
      markDirty('glossary');
      updateCounts();
      render();
      return;
    }

    // Универсальное добавление элемента массива
    if (btn.dataset.arrAdd) {
      const [file, path, kind] = btn.dataset.arrAdd.split('|');
      const arr = path ? getByPath(S.content[file], path) : S.content[file];
      if (Array.isArray(arr)) {
        arr.push(makeTemplate(kind));
        markDirty(file);
        updateCounts();
        render();
      }
      return;
    }

    // Универсальное удаление элемента массива
    if (btn.dataset.arrDel) {
      const [file, path, idxStr] = btn.dataset.arrDel.split('|');
      const idx = Number(idxStr);
      const arr = path ? getByPath(S.content[file], path) : S.content[file];
      if (Array.isArray(arr)) {
        arr.splice(idx, 1);
        markDirty(file);
        updateCounts();
        render();
      }
      return;
    }

    // Перемещение вверх/вниз
    if (btn.dataset.arrMove) {
      const [file, path, idxStr, dirStr] = btn.dataset.arrMove.split('|');
      const idx = Number(idxStr);
      const next = idx + Number(dirStr);
      const arr = path ? getByPath(S.content[file], path) : S.content[file];
      if (Array.isArray(arr) && next >= 0 && next < arr.length) {
        const tmp = arr[idx];
        arr[idx] = arr[next];
        arr[next] = tmp;
        markDirty(file);
        render();
      }
      return;
    }
  }

  /* ================= СОХРАНЕНИЕ, ОТКАТ, ПУБЛИКАЦИЯ ================= */
  async function doSave() {
    if (S.mode === 'online') {
      const keys = S.dirty.size ? Array.from(S.dirty) : FILES;
      for (const k of keys) {
        const blob = new Blob([JSON.stringify(S.content[k], null, 2) + '\n'], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `${k}.json`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1500);
      }
      S.dirty.clear();
      updateTopBar();
      toast(`Скачано файлов: ${keys.length}. Замените их в папке data/content/ или работайте через Открыть_Админку_AXIOMA.bat`, 'info', 5200);
      return;
    }

    const keys = S.dirty.size ? Array.from(S.dirty) : ['site'];
    const files = {};
    for (const k of keys) files[k] = S.content[k];

    const btn = $('#btnSave');
    btn.disabled = true;
    $('#btnSaveTxt').textContent = 'Сохраняем…';
    try {
      const labels = {
        site: 'Контакты', home: 'Главная', tariffs: 'Цены', services: 'Услуги',
        service_details: 'Детали услуг', news: 'Новости', clients: 'Клиенты', glossary: 'Справочник',
      };
      const note = 'Обновлено: ' + keys.map((k) => labels[k] || k).join(', ');
      const res = await fetch('/api/admin/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ files, note }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Не удалось сохранить');

      S.dirty.clear();
      S.backups = data.backups || S.backups;
      S.git = data.git || S.git;
      updateCounts();
      updateTopBar();
      if (S.tab === 'backups') render();
      toast(`✅ Готово! Обновлено ${data.pages} страниц сайта за ${data.elapsedMs} мс. Создана резервная копия.`);
    } catch (err) {
      toast('Ошибка сохранения: ' + err.message, 'err', 5500);
    } finally {
      btn.disabled = false;
      updateTopBar();
    }
  }

  async function doRestore(id) {
    try {
      const res = await fetch('/api/admin/restore', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Ошибка восстановления');
      S.content = data.content;
      S.backups = data.backups || [];
      S.git = data.git || S.git;
      S.dirty.clear();
      updateCounts();
      updateTopBar();
      render();
      toast(`↩ Версия восстановлена! Пересобрано ${data.pages} страниц.`);
    } catch (err) {
      toast('Не удалось вернуть версию: ' + err.message, 'err', 5000);
    }
  }

  async function doPublish(customMsg) {
    if (S.dirty.size > 0) await doSave();
    const btn = $('#btnPublish');
    btn.disabled = true;
    toast('🚀 Отправляем обновлённый сайт в интернет…', 'info', 4000);
    try {
      const res = await fetch('/api/admin/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: customMsg || 'Обновление сайта через Админку AXIOMA' }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Не удалось опубликовать');
      S.git = data.git || S.git;
      toast('🎉 ' + data.message, 'ok', 6500);
    } catch (err) {
      toast('Ошибка публикации: ' + err.message, 'err', 6500);
    } finally {
      btn.disabled = false;
    }
  }

  /* ================= ЗАГРУЗКА И ВЫБОР КАРТИНОК ================= */
  function openImagePicker(defaultFolder, currentPath, onChoose) {
    S.imgPickerCb = onChoose;
    $('#modalUploadFolder').value = defaultFolder || 'img';
    $('#imgPickerSearch').value = '';
    renderImgPickerGrid(currentPath);
    $('#imgModal').hidden = false;
  }

  function renderImgPickerGrid(selectedPath = '') {
    const q = ($('#imgPickerSearch').value || '').trim().toLowerCase();
    const list = S.images.filter((im) => !q || im.path.toLowerCase().includes(q));
    $('#imgPickerCount').textContent = `${list.length} картинок`;
    $('#imgPickerGrid').innerHTML = list.map((im) => {
      const isLogo = /clients|partners|logo/i.test(im.path);
      return `<button type="button" class="adm-img-tile ${im.path === selectedPath ? 'selected' : ''}" data-choose-img="${esc(im.path)}">
        <div class="ait-pic ${isLogo ? 'is-logo' : ''}">
          <img src="${esc(imgSrc(im.path))}" alt="${esc(im.name)}" loading="lazy">
        </div>
        <div class="ait-info">
          <strong>${esc(im.name)}</strong>
          <span>${esc(im.folder)}</span>
        </div>
      </button>`;
    }).join('');
  }

  async function uploadImageFile(file, folder, onDone) {
    if (S.mode !== 'local') {
      toast('Загрузка фото работает в локальном режиме (через Открыть_Админку_AXIOMA.bat)', 'err', 4500);
      return;
    }
    if (!file) return;
    if (file.size > 11 * 1024 * 1024) {
      toast('Файл слишком большой (максимум 11 МБ)', 'err');
      return;
    }
    const dataUrl = await new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onload = () => resolve(fr.result);
      fr.onerror = reject;
      fr.readAsDataURL(file);
    });
    toast('📤 Загружаем картинку…', 'info', 2000);
    try {
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename: file.name, folder, dataUrl }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Ошибка загрузки');
      S.images = data.images || S.images;
      updateCounts();
      toast(`✅ Фото загружено: ${data.path}`);
      if (onDone) onDone(data.path);
    } catch (err) {
      toast('Не удалось загрузить фото: ' + err.message, 'err', 5000);
    }
  }

  function bindDropzone(zone, input, folderSel, onDone) {
    if (!zone || !input || zone.dataset.bound) return;
    zone.dataset.bound = '1';
    const handleFiles = (files) => {
      const f = files && files[0];
      if (!f) return;
      uploadImageFile(f, folderSel?.value || 'img', (p) => {
        if (onDone) onDone(p);
        else render();
      });
    };
    input.addEventListener('change', () => { handleFiles(input.files); input.value = ''; });
    zone.addEventListener('dragover', (e) => { e.preventDefault(); zone.classList.add('dragover'); });
    zone.addEventListener('dragleave', () => zone.classList.remove('dragover'));
    zone.addEventListener('drop', (e) => { e.preventDefault(); zone.classList.remove('dragover'); handleFiles(e.dataTransfer?.files); });
  }

  /* ================= ПРЕДПРОСМОТР САЙТА ================= */
  function openPreview() {
    const modal = $('#previewModal');
    const sel = $('#previewPageSelect');
    const frame = $('#previewFrame');
    // Автовыбор страницы по текущему разделу
    if (S.tab === 'tariffs') sel.value = '../tariffs/';
    else if (S.tab === 'services') sel.value = '../services/';
    else if (S.tab === 'news') sel.value = '../news/';
    else if (S.tab === 'clients') sel.value = '../clients/';
    else if (S.tab === 'glossary') sel.value = '../spravochnik/';
    else if (S.tab === 'site') sel.value = '../contacts/';
    else sel.value = '../';

    frame.src = sel.value + '?pv=' + Date.now();
    modal.hidden = false;
  }

  /* ================= МОДАЛКА ПОДТВЕРЖДЕНИЯ ================= */
  function openConfirm({ title, text, okText = 'Подтвердить', danger = false, withInput = false, inputLabel = '', inputPlaceholder = '', onOk }) {
    $('#confirmTitle').textContent = title;
    $('#confirmText').textContent = text;
    const okBtn = $('#confirmOkBtn');
    okBtn.textContent = okText;
    okBtn.className = `adm-btn ${danger ? 'adm-btn-danger' : 'adm-btn-save'}`;
    const wrap = $('#confirmInputWrap');
    const inp = $('#confirmInput');
    wrap.hidden = !withInput;
    if (withInput) {
      $('#confirmInputLabel').textContent = inputLabel;
      inp.placeholder = inputPlaceholder;
      inp.value = '';
    }
    S.confirmCb = () => onOk(withInput ? inp.value.trim() : undefined);
    $('#confirmModal').hidden = false;
  }

  /* ================= БЫСТРЫЙ ПОИСК ПО АДМИНКЕ ================= */
  function runQuickSearch(q) {
    const box = $('#searchResults');
    const s = q.trim().toLowerCase();
    if (s.length < 2) { box.hidden = true; box.innerHTML = ''; return; }
    const hits = [];
    (S.content.services || []).forEach((it, i) => {
      if ((it.title + ' ' + it.short).toLowerCase().includes(s)) hits.push({ label: it.title, sub: '🧩 Услуга', action: () => { S.tab = 'services'; S.editingService = i; S.subTab.service = 'base'; } });
    });
    (S.content.news || []).forEach((it, i) => {
      if ((it.title + ' ' + it.tag).toLowerCase().includes(s)) hits.push({ label: it.title, sub: '📰 Новость', action: () => { S.tab = 'news'; S.editingNews = i; } });
    });
    (S.content.glossary || []).forEach((it, i) => {
      if ((it.title + ' ' + it.short).toLowerCase().includes(s)) hits.push({ label: it.title, sub: '📚 Справочник', action: () => { S.tab = 'glossary'; S.editingGlossary = i; } });
    });
    (S.content.tariffs?.monthlyOoo || []).forEach((it) => {
      if (it.name.toLowerCase().includes(s)) hits.push({ label: `ООО: ${it.name} (${fmtRub(it.base)})`, sub: '💰 Тарифы', action: () => { S.tab = 'tariffs'; S.subTab.tariffs = 'ooo'; } });
    });
    (S.content.tariffs?.monthlyIp || []).forEach((it) => {
      if (it.name.toLowerCase().includes(s)) hits.push({ label: `ИП: ${it.name} (${fmtRub(it.base)})`, sub: '💰 Тарифы', action: () => { S.tab = 'tariffs'; S.subTab.tariffs = 'ip'; } });
    });
    if ('телефон адрес инн банк реквизиты почта email'.includes(s)) {
      hits.push({ label: 'Контакты и банковские реквизиты', sub: '📞 Контакты', action: () => { S.tab = 'site'; } });
    }

    if (!hits.length) {
      box.innerHTML = '<div class="adm-sr-item"><span>Ничего не нашлось</span></div>';
      box.hidden = false;
      return;
    }
    box.innerHTML = '';
    hits.slice(0, 8).forEach((h) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'adm-sr-item';
      b.innerHTML = `<strong>${esc(h.label)}</strong><span>${esc(h.sub)}</span>`;
      b.addEventListener('click', () => {
        h.action();
        box.hidden = true;
        $('#quickSearch').value = '';
        closeMobileSide();
        render();
      });
      box.appendChild(b);
    });
    box.hidden = false;
  }

  /* ================= МОБИЛЬНОЕ МЕНЮ И ТЕМА ================= */
  const closeMobileSide = () => { $('#admSide').classList.remove('open'); $('#sideBackdrop').classList.remove('open'); };

  function syncThemeBtn() {
    const isDark = document.documentElement.dataset.theme === 'dark';
    $('#btnTheme').textContent = isDark ? '☀️' : '🌙';
  }

  /* ================= ИНИЦИАЛИЗАЦИЯ ================= */
  function init() {
    syncThemeBtn();
    try {
      if (localStorage.getItem('axioma-admin-welcome-closed') === '1') $('#welcomeBanner').hidden = true;
    } catch (_) {}

    // Переключение разделов слева
    $('#admNav').addEventListener('click', (e) => {
      const b = e.target.closest('.adm-nav-item');
      if (!b) return;
      S.tab = b.dataset.tab;
      S.editingService = null;
      S.editingNews = null;
      S.editingGlossary = null;
      closeMobileSide();
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Основной контент
    const contentEl = $('#admContent');
    contentEl.addEventListener('input', onContentInput);
    contentEl.addEventListener('change', onContentInput);
    contentEl.addEventListener('click', onContentClick);

    // Верхняя панель
    $('#btnSave').addEventListener('click', doSave);
    $('#btnPreview').addEventListener('click', openPreview);
    $('#btnHelp').addEventListener('click', () => { $('#helpModal').hidden = false; });
    $('#btnCloseWelcome').addEventListener('click', () => {
      $('#welcomeBanner').hidden = true;
      try { localStorage.setItem('axioma-admin-welcome-closed', '1'); } catch (_) {}
    });
    $('#btnTheme').addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem('axioma-admin-theme', next); } catch (_) {}
      syncThemeBtn();
    });
    $('#btnPublish').addEventListener('click', () => {
      openConfirm({
        title: '🚀 Опубликовать сайт в интернет?',
        text: 'Админка сохранит все изменения, пересоберёт сайт и отправит свежую версию на GitHub Pages. Клиенты увидят обновлённый сайт через 30–60 секунд.',
        okText: '🚀 Да, опубликовать!',
        withInput: true,
        inputLabel: 'Что поменяли? (короткая пометка для истории)',
        inputPlaceholder: 'Например: Обновили тарифы и добавили новость',
        onOk: (msg) => doPublish(msg),
      });
    });

    // Предпросмотр
    $('#previewPageSelect').addEventListener('change', (e) => {
      $('#previewFrame').src = e.target.value + '?pv=' + Date.now();
    });
    $('#btnPreviewReload').addEventListener('click', () => {
      $('#previewFrame').src = $('#previewPageSelect').value + '?pv=' + Date.now();
    });
    $$('.pv-dev').forEach((b) => b.addEventListener('click', () => {
      $$('.pv-dev').forEach((x) => x.classList.toggle('active', x === b));
      $('#previewStage').classList.toggle('is-mobile', b.dataset.dev === 'mobile');
    }));

    // Пикер картинок
    $('#btnModalPickFile').addEventListener('click', () => $('#modalFileInput').click());
    bindDropzone($('#modalDropzone'), $('#modalFileInput'), $('#modalUploadFolder'), (uploadedPath) => {
      renderImgPickerGrid(uploadedPath);
      if (S.imgPickerCb) { S.imgPickerCb(uploadedPath); $('#imgModal').hidden = true; }
    });
    $('#imgPickerSearch').addEventListener('input', () => renderImgPickerGrid());
    $('#imgPickerGrid').addEventListener('click', (e) => {
      const tile = e.target.closest('[data-choose-img]');
      if (!tile) return;
      const chosen = tile.dataset.chooseImg;
      $('#imgModal').hidden = true;
      if (S.imgPickerCb) S.imgPickerCb(chosen);
    });

    // Подтверждение
    $('#confirmOkBtn').addEventListener('click', () => {
      $('#confirmModal').hidden = true;
      if (S.confirmCb) S.confirmCb();
    });

    // Закрытие любых модалок
    document.addEventListener('click', (e) => {
      const closeBtn = e.target.closest('[data-close-modal]');
      if (closeBtn) document.getElementById(closeBtn.dataset.closeModal).hidden = true;
      if (e.target.classList.contains('adm-modal')) e.target.hidden = true;
    });

    // Мобильный сайдбар
    $('#btnSideOpen').addEventListener('click', () => { $('#admSide').classList.add('open'); $('#sideBackdrop').classList.add('open'); });
    $('#btnSideClose').addEventListener('click', closeMobileSide);
    $('#sideBackdrop').addEventListener('click', closeMobileSide);

    // Быстрый поиск
    $('#quickSearch').addEventListener('input', (e) => runQuickSearch(e.target.value));

    // Ctrl+S сохранение и Escape закрытие модалок
    window.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        doSave();
      } else if (e.key === 'Escape') {
        $$('.adm-modal').forEach((m) => { m.hidden = true; });
      }
    });

    // Защита от случайного закрытия с несохранёнными правками
    window.addEventListener('beforeunload', (e) => {
      if (S.dirty.size > 0) { e.preventDefault(); e.returnValue = ''; }
    });

    loadInitial();
  }

  init();
})();
