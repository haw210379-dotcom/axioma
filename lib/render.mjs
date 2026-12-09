// Генератор статического сайта Бухгалтерской фирмы «Аксиома» (AXIOMA).
// Чистая функция renderSite(content) — работает в Node (build.mjs) и на GitHub Pages благодаря относительным путям.
import { I, ICON_TONES } from './icons.mjs';

// Уникализирует id градиентов внутри каждого <svg> на странице (исключает коллизии скрытых <defs> в Chromium)
const dedupSvgIds = (html) => {
  let seq = 0;
  return html.replace(/<svg\b[\s\S]*?<\/svg>/g, (svg) => {
    if (!svg.includes('id="')) return svg;
    const n = ++seq;
    return svg
      .replace(/\bid="([^"]+)"/g, `id="$1-${n}"`)
      .replace(/url\(#([^)]+)\)/g, `url(#$1-${n})`);
  });
};

const esc = (s = '') => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const hl = (v = '') => String(v)
  .replace(/\[([^\]]+)\]/g, '<span class="accent">$1</span>')
  .replace(/\{([^}]+)\}/g, '<span class="pill-word">$1</span>');

const initials = (n = '') => n.replace(/[«»".,]/g, '').trim().split(/\s+/).slice(0, 2).map((w) => w[0] || '').join('').toUpperCase();

export function renderSite(content) {
  const CO = content.site;
  const H = content.home;
  const SERVICES = content.services;
  const DETAILS = content.service_details || {};
  const TARIFFS = content.tariffs;
  const GLOSS = content.glossary;
  const CLIENTS = content.clients;
  const NEWS = content.news || [];
  const SITE = CO.siteUrl.replace(/\/$/, '');

  const GLOSS_BY = Object.fromEntries(GLOSS.map((g) => [g.slug, g]));
  const SVC_ACC = SERVICES.filter((s) => s.group === 'accounting');
  const SVC_LEG = SERVICES.filter((s) => s.group === 'legal');
  const subPath = (s, sub) => `${s.path}${sub.slug}/`;

  // Единый индекс для мгновенного поиска Ctrl+K по всем услугам, подуслугам и терминам
  const SEARCH_ITEMS = [
    ...SERVICES.map((s) => ({
      cat: 'Услуга',
      title: s.title,
      sub: s.priceBadge,
      url: s.path,
      icon: s.icon || 'doc',
      q: `${s.title} ${s.short} ${s.chips.join(' ')} ${s.features.map((f) => f.title).join(' ')}`.toLowerCase(),
    })),
    ...SERVICES.flatMap((s) => ((DETAILS[s.slug] && DETAILS[s.slug].subs) || []).map((sub) => ({
      cat: s.title,
      title: sub.title,
      sub: sub.short,
      url: subPath(s, sub),
      icon: s.icon || 'doc',
      q: `${sub.title} ${sub.short} ${s.title} ${(sub.items || []).map((it) => it.title).join(' ')}`.toLowerCase(),
    }))),
    ...GLOSS.map((g) => ({
      cat: 'Справочник',
      title: g.title,
      sub: g.short,
      url: `/spravochnik/${g.slug}/`,
      icon: 'sparkle',
      q: `${g.title} ${g.short} ${(g.points || []).map((p) => p.title).join(' ')}`.toLowerCase(),
    })),
    ...NEWS.map((n) => ({
      cat: `Закон · ${n.tag}`,
      title: n.title,
      sub: `${n.date} · ${n.short}`,
      url: `/news/${n.slug}/`,
      icon: n.icon || 'doc',
      q: `новости закон изменения 2026 ${n.tag} ${n.title} ${n.ticker} ${n.date} ${(n.sections || []).map((x) => x.title).join(' ')}`.toLowerCase(),
    })),
    { cat: 'Законодательство', title: 'Все новости и изменения законодательства 2025–2026', sub: 'НДС 22%, УСН 20 млн, ФСБУ 4/2023, взносы ИП, 289-ФЗ, 115-ФЗ', url: '/news/', icon: 'sparkle', q: 'новости законодательство изменения бухгалтерия налоги 2026' },
    { cat: 'Инструмент', title: 'Онлайн-калькулятор стоимости бухгалтерии', sub: 'Точный расчёт по прайсу 2025–2026', url: '/#calculator', icon: 'calc', q: 'калькулятор стоимость цена расчёт тарифы' },
    { cat: 'Раздел', title: 'Полный прайс-лист и тарифы ООО / ИП', sub: 'Ежемесячные, квартальные, юруслуги, 3-НДФЛ', url: '/tariffs/', icon: 'doc', q: 'тарифы прайс цены сколько стоит' },
    { cat: 'Компания', title: 'О компании «Аксиома» и сертификаты', sub: 'Главбух Эльвира Арутюнова · АНК №1801255', url: '/about/', icon: 'award', q: 'о компании главбух команда сертификаты арутюнова' },
    { cat: 'Компания', title: 'Наши клиенты и банки-партнёры', sub: 'Mr.Koff, ОбивкиМастер, ИвановоБрезент, Сбер, ВТБ, Альфа', url: '/clients/', icon: 'bank', q: 'клиенты партнёры отзывы кейсы банки' },
    { cat: 'Связь', title: 'Контакты, офис в Иванове и реквизиты', sub: 'пер. Посадский, д. 4, оф. 213 · +7 (930) 341-82-12', url: '/contacts/', icon: 'pin', q: 'контакты телефон адрес офис иваново реквизиты инн' },
  ];

  let uidCounter = 0;
  const uid = () => ++uidCounter;
  const tile = (cls, name, fallback = 'doc') => {
    const key = I[name] ? name : fallback;
    const glow = ICON_TONES[key] || 'rgba(231, 103, 130, .28)';
    return `<span class="${cls}" style="--ic-glow:${glow}">${I[key]}</span>`;
  };

  // Умный резолвер относительных ссылок от глубины файла (работает и на /, и на GitHub Pages /<repo>/)
  const makeLink = (file) => {
    const depth = file.split('/').length - 1;
    const prefix = depth ? '../'.repeat(depth) : '';
    return (target = '/') => {
      if (!target || /^(https?:|tel:|mailto:|#)/.test(target)) return target;
      if (target === '/') return prefix || './';
      if (target.startsWith('/#')) return (prefix || './') + target.slice(1);
      return prefix + target.replace(/^\/+/, '');
    };
  };

  const more = (label = 'Подробнее') =>
    `<span class="more"><span class="more__label">${label}</span><span class="more__arrow">${I.arrow}</span></span>`;

  const leadForm = (u, { btn = 'Получить консультацию', message = false, modal = false } = {}) => {
    const idName = `f-n-${uid()}`;
    const idTel = `f-t-${uid()}`;
    return `
<form class="form" data-form novalidate>
  ${modal ? '<input type="hidden" name="context" id="modal-note" value="">' : ''}
  <div class="field"><label class="sr-only" for="${idName}">Ваше имя</label><input id="${idName}" name="name" type="text" placeholder="Ваше имя" autocomplete="name"></div>
  <div class="field"><label class="sr-only" for="${idTel}">Телефон</label><input id="${idTel}" name="phone" type="tel" placeholder="+7 (___) ___-__-__" autocomplete="tel" inputmode="tel" required></div>
  ${message ? '<div class="field"><textarea name="message" placeholder="Коротко о задаче: ИП/ООО, система налогообложения, вопрос (необязательно)"></textarea></div>' : ''}
  <button class="btn btn--block" type="submit">${btn} ${I.arrow}</button>
  <label class="consent"><input type="checkbox" name="consent" required checked><span>Согласен на обработку персональных данных согласно <a href="${u('/privacy-policy/')}">политике конфиденциальности</a></span></label>
  <div class="form-success" role="status">
    <div class="icon-ok">${I.ok}</div>
    <b>Заявка принята!</b>
    <p class="muted">Специалист «Аксиомы» свяжется с вами в ближайшее рабочее время. Если срочно — звоните <a href="tel:${CO.phoneRaw}" style="color:var(--accent-2);font-weight:700">${CO.phone}</a>.</p>
  </div>
</form>`;
  };

  const header = (u, active) => `
<a class="sr-only" href="#main">Перейти к содержимому</a>
<div class="horizon-bar" aria-hidden="true"><span class="scroll-progress" data-scroll-progress></span></div>
<div class="topbar">
  <div class="container">
    <nav aria-label="Дополнительно">
      <a href="${u('/about/')}">О компании</a>
      <a href="${u('/news/')}">Новости</a>
      <a href="${u('/clients/')}">Клиенты</a>
      <a href="${u('/spravochnik/')}">Справочник</a>
      <a href="${u('/contacts/')}">Контакты</a>
    </nav>
    <span class="topbar__note"><span class="dot-live" aria-hidden="true"></span><span>Иваново и вся РФ</span><span class="topbar__extra"><span class="topbar__sep"> · </span>Пн–Пт 9:00–18:00</span><span class="topbar__sep"> · </span><span>Консультация главбуха — 0 ₽</span></span>
  </div>
</div>
<header class="header">
  <div class="container">
    <a class="logo" href="${u('/')}" aria-label="AXIOMA — Бухгалтерская фирма">
      <img class="logo__mark" src="${u('assets/img/logo-orig.png')}" alt="" width="68" height="68">
      <span class="logo__txt"><span class="logo__name">AXIOMA</span><span class="logo__sub">БУХГАЛТЕРСКАЯ ФИРМА</span></span>
      <span class="logo__tag">СПУТНИК ВАШЕГО БИЗНЕСА!</span>
    </a>
    <nav class="nav" aria-label="Основное меню">
      <div class="nav__item">
        <a class="nav__link${active === 'services' ? ' is-active' : ''}" href="${u('/services/')}">Услуги ${I.chevron}</a>
        <div class="mega">
          <div class="mega__grid">
            ${SERVICES.map((s) => `<a href="${u(s.path)}">${tile('mega__ic', s.icon)}<span><b>${s.title}</b><small>${s.priceBadge}</small></span></a>`).join('')}
          </div>
          <div class="mega__foot">
            <a href="${u('/services/')}">Полный каталог услуг (12 направлений) ${I.arrow}</a>
            <a href="${u('/#calculator')}">Онлайн-калькулятор ${I.arrow}</a>
          </div>
        </div>
      </div>
      <div class="nav__item"><a class="nav__link${active === 'tariffs' ? ' is-active' : ''}" href="${u('/tariffs/')}">Тарифы</a></div>
      <div class="nav__item"><a class="nav__link" href="${u('/#calculator')}">Калькулятор</a></div>
      <div class="nav__item"><a class="nav__link${active === 'gloss' ? ' is-active' : ''}" href="${u('/spravochnik/')}">Справочник</a></div>
    </nav>
    <div class="header__right">
      <div class="header__phone">
        <a href="tel:${CO.phoneRaw}">${CO.phone}</a>
        <small>гор. ${CO.phoneLocalShort}</small>
      </div>
      <button class="icon-btn icon-btn--search" type="button" data-search-open aria-label="Быстрый поиск услуг и терминов (Ctrl+K)" title="Поиск по сайту (Ctrl+K)">${I.search}</button>
      <a class="icon-btn icon-btn--tg" href="${CO.telegram}" target="_blank" rel="noopener" aria-label="Написать в Telegram">${I.telegram}</a>
      <a class="icon-btn icon-btn--wa" href="${CO.whatsapp}" target="_blank" rel="noopener" aria-label="Написать в WhatsApp">${I.whatsapp}</a>
      <button class="icon-btn theme-btn" type="button" data-theme-toggle aria-label="Переключить светлую/тёмную тему" title="Сменить тему">
        <span class="ic-sun">${I.sun}</span><span class="ic-moon">${I.moon}</span>
      </button>
      <button class="btn btn--sm header__cta-btn" type="button" data-modal="Бесплатная консультация">Консультация</button>
      <button class="icon-btn burger" type="button" data-menu-open aria-expanded="false" aria-controls="mobile-menu" aria-label="Открыть меню">${I.menu}</button>
    </div>
  </div>
</header>
<div class="mobile-menu" id="mobile-menu">
  <div class="mobile-menu__head">
    <a class="logo" href="${u('/')}" aria-label="AXIOMA — Бухгалтерская фирма">
      <img class="logo__mark" src="${u('assets/img/logo-orig.png')}" alt="" width="42" height="42">
      <span class="logo__txt"><span class="logo__name">AXIOMA</span><span class="logo__sub">БУХГАЛТЕРСКАЯ ФИРМА</span></span>
    </a>
    <button class="icon-btn" type="button" data-menu-close aria-label="Закрыть меню">${I.close}</button>
  </div>
  <div class="mobile-menu__group">
    <h4>Главное</h4>
    <a href="${u('/#calculator')}">Калькулятор стоимости ${I.arrow}</a>
    <a href="${u('/tariffs/')}">Все тарифы и прайс ${I.arrow}</a>
    <a href="${u('/services/')}">Все услуги ${I.arrow}</a>
    <a href="${u('/news/')}">Новости и законы 2026 ${I.arrow}</a>
    <a href="${u('/spravochnik/')}">Справочник предпринимателя ${I.arrow}</a>
  </div>
  <div class="mobile-menu__group">
    <h4>Популярные направления</h4>
    ${SERVICES.slice(0, 6).map((s) => `<a href="${u(s.path)}">${s.title} ${I.arrow}</a>`).join('')}
  </div>
  <div class="mobile-menu__group">
    <h4>Компания</h4>
    <a href="${u('/about/')}">О компании и команде ${I.arrow}</a>
    <a href="${u('/clients/')}">Наши клиенты ${I.arrow}</a>
    <a href="${u('/contacts/')}">Контакты и реквизиты ${I.arrow}</a>
  </div>
  <a class="btn btn--block" href="tel:${CO.phoneRaw}">${I.phone} ${CO.phone}</a>
</div>`;

  const footer = (u) => `
<footer class="footer">
  <div class="container">
    <div class="footer__grid">
      <div class="footer__brand">
        <a class="logo" href="${u('/')}" aria-label="AXIOMA — Бухгалтерская фирма">
          <img class="logo__mark" src="${u('assets/img/logo-orig.png')}" alt="" width="60" height="60" loading="lazy">
          <span class="logo__txt"><span class="logo__name">AXIOMA</span><span class="logo__sub">БУХГАЛТЕРСКАЯ ФИРМА</span></span>
        </a>
        <p>${CO.name} — «${CO.tagline}». Профессиональный бухгалтерский учёт, налоги, «Честный ЗНАК», защита по 115-ФЗ и юридическое сопровождение ООО и ИП в Иванове и по всей России.</p>
        <div class="socials">
          <a href="${CO.telegram}" target="_blank" rel="noopener" aria-label="Telegram">${I.telegram}</a>
          <a href="${CO.whatsapp}" target="_blank" rel="noopener" aria-label="WhatsApp">${I.whatsapp}</a>
          <a href="mailto:${CO.email}" aria-label="Почта">${I.mail}</a>
          <a href="tel:${CO.phoneRaw}" aria-label="Позвонить">${I.phone}</a>
        </div>
      </div>
      <div>
        <h4>Бухгалтерия</h4>
        <ul>
          ${SVC_ACC.map((s) => `<li><a href="${u(s.path)}">${s.title}</a></li>`).join('')}
        </ul>
      </div>
      <div>
        <h4>Сопровождение и база</h4>
        <ul>
          ${SVC_LEG.slice(0, 4).map((s) => `<li><a href="${u(s.path)}">${s.title}</a></li>`).join('')}
          <li><a href="${u('/tariffs/')}">Полный прайс-лист</a></li>
          <li><a href="${u('/news/')}">Новости и законы 2026</a></li>
          <li><a href="${u('/spravochnik/')}">Справочник (115-ФЗ, НДС, ЕНС)</a></li>
          <li><a href="${u('/clients/')}">Наши клиенты</a></li>
        </ul>
      </div>
      <div class="footer__contact">
        <h4>Контакты</h4>
        <a class="footer__phone" href="tel:${CO.phoneRaw}">${CO.phone}</a>
        <p>Городской: <a href="tel:${CO.phoneLocalRaw}"><b>${CO.phoneLocal}</b></a></p>
        <p><a href="mailto:${CO.email}"><b>${CO.email}</b></a></p>
        <p>${CO.address}<br>${CO.hours}</p>
        <button class="btn btn--sm" type="button" data-modal="Заказать звонок">Заказать звонок</button>
      </div>
    </div>
    <div class="footer__bottom">
      <span>© ${new Date().getFullYear()} ${CO.brand} · ${CO.legal} · ИНН ${CO.inn} · ОГРН ${CO.ogrn}</span>
      <span style="display:flex;gap:18px;align-items:center;flex-wrap:wrap">
        <a href="${u('/privacy-policy/')}">Политика конфиденциальности</a>
        <a href="${u('/user-agreement/')}">Пользовательское соглашение</a>
        <button class="footer__up" type="button" data-back-top-link>Наверх ${I.arrowUp}</button>
      </span>
    </div>
  </div>
</footer>
<div class="cookie-bar" id="cookie-bar" role="region" aria-label="Уведомление об использовании данных" hidden>
  <p>Продолжая работу с сайтом «Аксиома», вы соглашаетесь с <a href="${u('/privacy-policy/')}">политикой конфиденциальности</a> и обработкой персональных данных.</p>
  <button class="cookie-bar__ok" type="button" data-cookie-ok>ОК</button>
</div>
<div class="float-btns">
  <button class="back-top" type="button" data-back-top aria-label="Наверх страницы" title="Наверх">
    <svg class="back-top__ring" viewBox="0 0 46 46" aria-hidden="true"><circle cx="23" cy="23" r="20" /></svg>
    ${I.arrowUp}
  </button>
  <button class="cmd-fab" type="button" data-search-open aria-label="Быстрый поиск (Ctrl+K)" title="Поиск по сайту (Ctrl+K)">${I.search}</button>
  <a class="tg" href="${CO.telegram}" target="_blank" rel="noopener" aria-label="Telegram">${I.telegram}</a>
  <a class="wa" href="${CO.whatsapp}" target="_blank" rel="noopener" aria-label="WhatsApp">${I.whatsapp}</a>
  <a class="tel" href="tel:${CO.phoneRaw}" aria-label="Позвонить">${I.phone}</a>
</div>
<div class="mobile-bar">
  <a class="btn" href="tel:${CO.phoneRaw}">${I.phone} Позвонить</a>
  <button class="btn btn--ghost" type="button" data-modal="Рассчитать стоимость">Рассчитать</button>
</div>
<div class="cmd" id="cmd-palette" role="dialog" aria-modal="true" aria-label="Быстрый поиск по сайту">
  <div class="cmd__box">
    <div class="cmd__head">
      <span class="cmd__ic">${I.search}</span>
      <input type="search" id="cmd-input" placeholder="Поиск услуги, тарифа или термина: СПП, НДС, 115-ФЗ, 3-НДФЛ, КС-2..." autocomplete="off">
      <kbd>ESC</kbd>
      <button class="cmd__close" type="button" data-search-close aria-label="Закрыть поиск">${I.close}</button>
    </div>
    <div class="cmd__quick">
      <span>Популярное:</span>
      <button type="button" data-cmd-tag="честный знак">Честный ЗНАК</button>
      <button type="button" data-cmd-tag="ндс">НДС на УСН</button>
      <button type="button" data-cmd-tag="115-фз">115-ФЗ</button>
      <button type="button" data-cmd-tag="ип">Для ИП</button>
      <button type="button" data-cmd-tag="нулев">Нулёвка</button>
      <button type="button" data-cmd-tag="3-ндфл">3-НДФЛ</button>
    </div>
    <div class="cmd__list" id="cmd-list">
      ${SEARCH_ITEMS.map((it) => `<a class="cmd__item" href="${u(it.url)}" data-q="${esc(it.q)}">${tile('cmd__item-ic', it.icon)}<span class="cmd__item-txt"><b>${it.title}</b><small>${it.sub}</small></span><span class="cmd__item-cat">${it.cat}</span></a>`).join('')}
      <div class="cmd__empty" id="cmd-empty" hidden>Ничего не найдено. Попробуйте другой запрос или <button type="button" data-modal="Вопрос по услуге" style="color:var(--accent-2);font-weight:700;text-decoration:underline">спросите главбуха бесплатно</button>.</div>
    </div>
  </div>
</div>
<div class="modal" id="modal-call" role="dialog" aria-modal="true" aria-labelledby="modal-title">
  <div class="modal__box">
    <button class="modal__close" type="button" data-close aria-label="Закрыть">${I.close}</button>
    <h3 id="modal-title">Бесплатная консультация</h3>
    <p>Главный бухгалтер разберёт вашу задачу, подскажет выгодный режим налогообложения и назовёт точную цену без скрытых доплат.</p>
    <div class="modal__ctx" id="modal-ctx"></div>
    ${leadForm(u, { btn: 'Жду звонка', modal: true })}
  </div>
</div>`;

  const orgJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'AccountingService',
    '@id': `${SITE}/#org`,
    name: CO.name,
    alternateName: CO.brand,
    legalName: CO.legal,
    url: `${SITE}/`,
    telephone: CO.phoneRaw,
    email: CO.email,
    taxID: CO.inn,
    priceRange: 'от 1 500 ₽',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'пер. Посадский, д. 4, офис 213',
      addressLocality: 'Иваново',
      addressCountry: 'RU',
    },
    areaServed: ['Иваново', 'Ивановская область', 'Россия'],
  };

  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [...H.faq.start, ...H.faq.tax].map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };

  const layout = ({ file, path, title, desc, body, active = '', crumbs = null, jsonLd = [] }) => {
    const u = makeLink(file);
    const ld = [...jsonLd];
    if (crumbs) {
      ld.push({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [['Главная', '/'], ...crumbs].map(([n, url], idx) => ({
          '@type': 'ListItem', position: idx + 1, name: n, item: SITE + (url || path),
        })),
      });
    }
    return dedupSvgIds(`<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${path}">
<meta property="og:type" content="website">
<meta property="og:locale" content="ru_RU">
<meta property="og:site_name" content="${esc(CO.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta name="theme-color" content="#0c0912">
<link rel="icon" href="${u('assets/img/logo-orig.png')}" type="image/png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500;1,600&family=Golos+Text:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<script>(function(){var t=localStorage.getItem('axioma-theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t;})();</script>
<link rel="stylesheet" href="${u('assets/css/style.css')}?v=15">
${ld.map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n')}
</head>
<body>
<div class="fx-vignette" aria-hidden="true"></div>
<div class="fx-grain" aria-hidden="true"></div>
${header(u, active)}
<main id="main">
${crumbs ? `<div class="container"><nav class="crumbs" aria-label="Хлебные крошки"><a href="${u('/')}">Главная</a>${crumbs.map(([n, url]) => `<span aria-hidden="true">/</span>${url ? `<a href="${u(url)}">${n}</a>` : `<span>${n}</span>`}`).join('')}</nav></div>` : ''}
${body(u)}
</main>
${footer(u)}
<script src="${u('assets/js/main.js')}?v=7" defer></script>
</body>
</html>
`);
  };

  /* ---------------- Общие секции ---------------- */
  const svcCard = (u, s) => {
    const det = DETAILS[s.slug] || {};
    const subsCount = (det.subs || []).length;
    return `
<a class="svc" href="${u(s.path)}">
  <span class="svc__media">
    <img class="svc__img" src="${u(s.image)}" alt="${esc(s.title)}" loading="lazy">
    ${tile('svc__cat', s.icon)}
    <span class="svc__price">${s.priceBadge}</span>
  </span>
  <div class="svc__body">
    <h3>${s.title}</h3>
    <p class="svc__desc">${s.lead}</p>
    <ul class="svc__list">
      ${(s.chips || []).slice(0, 3).map((c) => `<li>${I.check}<span>${c}</span></li>`).join('')}
    </ul>
    <div class="svc__foot">
      <span class="svc__subcount">${subsCount ? `${subsCount} ${subsCount === 1 ? 'направление' : subsCount < 5 ? 'направления' : 'направлений'}` : 'Полный разбор'}</span>
      <span class="svc__go">Подробнее и цены ${I.arrow}</span>
    </div>
  </div>
</a>`;
  };

  const certsGrid = (u) => `
<div class="certs">
  <article class="cert-card gcard">
    <div class="cert-card__img cert-card__img--doc"><img src="${u('assets/img/orig/cert-ank.jpg')}" alt="Свидетельство Ассоциации налоговых консультантов АНК1801255 — Арутюнова Эльвира Геннадьевна" loading="lazy"></div>
    <b>Свидетельство налогового консультанта № АНК1801255</b>
    <small>Ассоциация налоговых консультантов · Аттестация 12.12.2024 на имя Арутюновой Эльвиры Геннадьевны, внесена в Единый реестр.</small>
  </article>
  <article class="cert-card gcard">
    <div class="cert-card__img cert-card__img--doc"><img src="${u('assets/img/orig/cert-sber.jpg')}" alt="Официальный партнёр СберБизнес и АО Деловая среда" loading="lazy"></div>
    <b>Официальный партнёр СберБизнес</b>
    <small>Действующий партнёр АО «Деловая среда» — бесплатная регистрация бизнеса и открытие расчётных счетов.</small>
  </article>
  <article class="cert-card gcard">
    <div class="cert-card__img"><img src="${u('assets/img/orig/axioma-brand.jpg')}" alt="Бухгалтерская фирма Аксиома" loading="lazy"></div>
    <b>Стандарт качества AXIOMA</b>
    <small>Личная проверка отчётов главбухом, прозрачный договор с финансовыми гарантиями и офис в центре Иванова.</small>
  </article>
</div>`;

  const clientCard = (u, c) => {
    const isAvatar = c.style === 'badge' || c.style === 'round';
    const hasDual = Boolean(c.logoDark && c.logoLight);
    return `
<a class="client-card gcard gcard--interactive" href="${c.url}" target="_blank" rel="noopener">
  ${!isAvatar && (hasDual || c.logo) ? `<span class="client-card__logo client-card__logo--${hasDual ? 'dual' : (c.style || 'clean')}">
    ${hasDual
      ? `<img class="c-dark" src="${u(c.logoDark)}" alt="${esc(c.name)}" loading="lazy"><img class="c-light" src="${u(c.logoLight)}" alt="${esc(c.name)}" loading="lazy">`
      : `<img src="${u(c.logo)}" alt="${esc(c.name)}" loading="lazy">`}
  </span>` : ''}
  <div class="client-card__head">
    ${isAvatar && c.logo ? `<span class="client-card__avatar${c.style === 'round' ? ' client-card__avatar--round' : ''}"><img src="${u(c.logo)}" alt="${esc(c.name)}" loading="lazy"></span>` : ''}
    <div><h3>${c.name}</h3><span class="client-card__cat">${c.category}</span></div>
  </div>
  <p>${c.desc}</p>
  <span class="client-card__go">Перейти на сайт клиента ${I.arrowUpRight}</span>
</a>`;
  };

  const partnerPill = (u, p) => `
<div class="partner-pill gcard">
  <span class="partner-pill__logo">
    <img class="p-dark" src="${u(p.logoDark)}" alt="${esc(p.name)}" loading="lazy">
    <img class="p-light" src="${u(p.logoLight)}" alt="${esc(p.name)}" loading="lazy">
  </span>
  <b>${p.name}</b>
  <small>${p.note}</small>
</div>`;

  const newsTicker = (u) => `
<div class="news-dock-wrap">
  <div class="container">
    <nav class="news-ticker" data-news-ticker aria-label="Новости и изменения в законодательстве по бухгалтерии и учёту">
      <a class="news-ticker__badge" href="${u('/news/')}">
        <span class="news-ticker__beacon" aria-hidden="true"><i></i></span>
        <span class="news-ticker__btxt">
          <b>Законы 2026</b>
          <small>Мониторинг ФНС и ЦБ</small>
        </span>
      </a>
      <div class="news-ticker__viewport">
        <div class="news-ticker__track">
          ${[...NEWS, ...NEWS].map((n) => `
          <a class="news-ticker__item" href="${u(`/news/${n.slug}/`)}">
            ${tile('news-ticker__ic', n.icon, 'doc')}
            <span class="news-ticker__body">
              <span class="news-ticker__meta">
                <span class="news-ticker__tag">${n.tag}</span>
                ${n.facts?.[0]?.val ? `<span class="news-ticker__kpi tnum">${n.facts[0].val}</span>` : ''}
              </span>
              <span class="news-ticker__title">${n.title}</span>
            </span>
            <span class="news-ticker__go" aria-hidden="true">${I.arrowUpRight}</span>
          </a>`).join('')}
        </div>
      </div>
      <div class="news-ticker__ctrl">
        <button class="news-ticker__pause" type="button" data-ticker-toggle aria-pressed="false" aria-label="Пауза / продолжить ленту новостей" title="Пауза / продолжить">
          <svg class="ic-pause" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1.4"/><rect x="14" y="5" width="4" height="14" rx="1.4"/></svg>
          <svg class="ic-play" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5-11-6.5z"/></svg>
        </button>
        <a class="news-ticker__all" href="${u('/news/')}">Все ${NEWS.length} ${I.arrow}</a>
      </div>
    </nav>
  </div>
</div>`;

  const newsCard = (u, n) => `
<a class="news-card gcard gcard--interactive" href="${u(`/news/${n.slug}/`)}" data-news-cat="${n.category}">
  <div class="news-card__top">
    ${tile('ic-box', n.icon, 'doc')}
    <div class="news-card__meta">
      <span class="news-card__tag">${n.tag}</span>
      <small>${n.date} · ${n.readTime}</small>
    </div>
  </div>
  <h3>${n.title}</h3>
  <p>${n.short}</p>
  ${n.facts?.[0] ? `<div class="news-card__kpi"><b>${n.facts[0].val}</b><span>${n.facts[0].label}</span></div>` : ''}
  <span class="news-card__go">Читать разбор изменений ${I.arrow}</span>
</a>`;

  const calculatorSection = (u) => `
<section class="section reveal" id="calculator">
  <div class="container">
    <div class="section-head">
      <div>
        <span class="eyebrow"><i></i>Мгновенный расчёт по прайсу «Аксиомы»</span>
        <h2 class="h2">Калькулятор <span class="accent">стоимости бухгалтерии</span></h2>
      </div>
      <p>Выберите параметры бизнеса — калькулятор сразу покажет реальную цену по актуальным тарифам 2025–2026 (включая НДС на УСН, АУСН, маркетплейсы и «Честный ЗНАК»).</p>
    </div>
    <div class="calc-grid" data-calc>
      <div class="calc-panel gcard">
        <div>
          <div class="calc-group__label"><span>1. Форма бизнеса</span></div>
          <div class="seg seg--lg">
            <button type="button" data-calc-entity="ip" class="is-active">ИП (Предприниматель)</button>
            <button type="button" data-calc-entity="ooo">ООО (Юридическое лицо)</button>
          </div>
        </div>
        <div>
          <div class="calc-group__label"><span>2. Система налогообложения</span></div>
          <div class="seg" data-calc-regimes></div>
        </div>
        <div class="calc-sliders">
          <div>
            <div class="calc-group__label"><span>3. Документов в месяц</span><span class="calc-group__val" data-calc-docs-val>15 док.</span></div>
            <input class="range" type="range" min="5" max="115" step="5" value="15" data-calc-docs aria-label="Количество документов в месяц">
            <div class="range-marks"><span>до 15</span><span>45</span><span>75</span><span>100+ (VIP)</span></div>
          </div>
          <div>
            <div class="calc-group__label"><span>4. Сотрудников в штате</span><span class="calc-group__val" data-calc-staff-val>2 чел.</span></div>
            <input class="range" type="range" min="0" max="20" step="1" value="2" data-calc-staff aria-label="Количество сотрудников">
            <div class="range-marks"><span>0</span><span>5</span><span>10</span><span>16+ (VIP)</span></div>
          </div>
        </div>
        <div class="calc-sliders">
          <div>
            <div class="calc-group__label"><span>5. Маркетплейсы (WB, Ozon, Я.Маркет)</span></div>
            <div class="seg">
              <button type="button" data-calc-mp="0" class="is-active">Нет</button>
              <button type="button" data-calc-mp="1">1</button>
              <button type="button" data-calc-mp="2">2</button>
              <button type="button" data-calc-mp="3">3</button>
            </div>
          </div>
          <div>
            <div class="calc-group__label"><span>6. Онлайн-кассы</span></div>
            <div class="seg">
              <button type="button" data-calc-kassa="0" class="is-active">Нет</button>
              <button type="button" data-calc-kassa="1">1</button>
              <button type="button" data-calc-kassa="2">2</button>
              <button type="button" data-calc-kassa="3">3</button>
            </div>
          </div>
        </div>
        <div class="calc-toggles">
          <label class="toggle-row">
            <span style="display:flex;align-items:center;gap:12px"><input type="checkbox" data-calc-cz><span class="toggle-row__txt"><b>Ведение «Честного ЗНАКа»</b><small>Data Matrix, УПД, ввод и вывод кодов из оборота</small></span></span>
            <span class="toggle-row__tag">+10 000 ₽</span>
          </label>
          <label class="toggle-row">
            <span style="display:flex;align-items:center;gap:12px"><input type="checkbox" data-calc-self1c><span class="toggle-row__txt"><b>Первичку заводим сами в облачной 1С</b><small>Отдельная база 1С включена бесплатно</small></span></span>
            <span class="toggle-row__tag" style="color:var(--ok)">−15% … −30%</span>
          </label>
          <label class="toggle-row" data-calc-annual-row>
            <span style="display:flex;align-items:center;gap:12px"><input type="checkbox" data-calc-annual><span class="toggle-row__txt"><b>Оплата за год (акция для клиентов с сотрудниками)</b><small>Фиксируем цену на 12 месяцев вперёд</small></span></span>
            <span class="toggle-row__tag" style="color:var(--ok)">−15%</span>
          </label>
        </div>
      </div>

      <aside class="calc-res">
        <div class="calc-res__head">
          <span style="font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:.07em;color:rgba(255,255,255,.7)">Предварительный расчёт</span>
          <span class="calc-res__mode" data-calc-mode>Ежемесячный</span>
        </div>
        <div>
          <div class="calc-res__sum tnum" data-calc-sum>6 500 ₽ / мес</div>
          <div class="calc-res__sub">Включено: 1С без аренды, сдача по ТКС, ответы на требования ФНС</div>
        </div>
        <div class="calc-res__save" data-calc-save>Экономия ≈ 68 500 ₽/мес по сравнению со штатным бухгалтером</div>
        <div class="calc-cmp" aria-label="Сравнение со штатным бухгалтером">
          <div class="calc-cmp__row"><span>Штатный бухгалтер + 43% ФОТ + 1С</span><b class="tnum" data-calc-inhouse>75 000 ₽</b></div>
          <div class="calc-cmp__track"><i style="width:100%" class="calc-cmp__bar--muted"></i></div>
          <div class="calc-cmp__row"><span>«Аксиома» по вашему расчёту</span><b class="tnum" style="color:var(--ok)" data-calc-ours>6 500 ₽</b></div>
          <div class="calc-cmp__track"><i style="width:12%" class="calc-cmp__bar--ok" data-calc-bar></i></div>
          <div class="calc-cmp__year">Годовая экономия: <b class="tnum" data-calc-year>≈ 822 000 ₽ / год</b></div>
        </div>
        <div class="calc-res__lines" data-calc-lines></div>
        <button class="btn btn--white btn--block" type="button" data-calc-submit data-modal="Зафиксировать расчёт стоимости">Зафиксировать расчёт и аудит ${I.arrow}</button>
        <p class="calc-res__note">Точная стоимость фиксируется в договоре после короткого разговора об особенностях деятельности. Первая консультация главбуха — бесплатно.</p>
      </aside>
    </div>
  </div>
</section>`;

  const ctaSection = (u, title = 'Оставьте заявку — проверим ваш учёт [бесплатно]', text = 'Главный бухгалтер разберёт налоговую нагрузку, подскажет выгодный режим и зафиксирует цену в договоре без скрытых доплат.') => `
<section class="section reveal" id="zayavka">
  <div class="container">
    <div class="cta">
      <div>
        <span class="eyebrow eyebrow--gold"><i></i>Консультация ведущего бухгалтера — 0 ₽</span>
        <h2 class="h2">${hl(title)}</h2>
        <p>${text}</p>
        <div class="cta__contacts">
          <a href="tel:${CO.phoneRaw}">${I.phone} ${CO.phone}</a>
          <a href="tel:${CO.phoneLocalRaw}">${I.phone} ${CO.phoneLocalShort}</a>
          <a href="${CO.telegram}" target="_blank" rel="noopener">${I.telegram} Telegram</a>
          <a href="${CO.whatsapp}" target="_blank" rel="noopener">${I.whatsapp} WhatsApp</a>
        </div>
      </div>
      <div class="cta__form">
        <h3>Получить консультацию и расчёт</h3>
        <p>Перезвоним в рабочее время (${CO.hours}) или напишем в мессенджер.</p>
        ${leadForm(u, { btn: 'Отправить заявку' })}
      </div>
    </div>
  </div>
</section>`;

  const faqSection = () => `
<section class="section reveal" id="faq">
  <div class="container faq">
    <div class="section-head section-head--center">
      <h2 class="h2">${hl(H.faq.title)}</h2>
      <p>${H.faq.text}</p>
    </div>
    <div data-tabs>
      <div class="tabs" role="tablist">
        <button role="tab" type="button" aria-selected="true" aria-controls="faq-start">Переход и старт</button>
        <button role="tab" type="button" aria-selected="false" aria-controls="faq-tax">Налоги, НДС и гарантии</button>
      </div>
    </div>
    <div class="tab-panel acc" id="faq-start" role="tabpanel">
      ${H.faq.start.map(({ q, a }, idx) => `<details class="gcard"${idx === 0 ? ' open' : ''}><summary>${q}<i>${I.plus}</i></summary><div class="acc__body">${a}</div></details>`).join('')}
    </div>
    <div class="tab-panel acc" id="faq-tax" role="tabpanel" hidden>
      ${H.faq.tax.map(({ q, a }) => `<details class="gcard"><summary>${q}<i>${I.plus}</i></summary><div class="acc__body">${a}</div></details>`).join('')}
    </div>
  </div>
</section>`;

  /* ---------------- Главная страница ---------------- */
  const homePage = () => layout({
    file: 'index.html',
    path: '/',
    title: H.seo.title,
    desc: H.seo.desc,
    jsonLd: [orgJsonLd, faqLd],
    body: (u) => `
<section class="hero">
  <div class="hero__glow" aria-hidden="true"></div>
  <div class="container">
    <div class="hero__grid">
      <div class="hero__text">
        <a class="hero-event" href="${u('/news/nds-22-2026/')}">
          <span class="hero-event__num tnum">2026</span>
          <span class="hero-event__meta"><b>ФЗ № 425-ФЗ</b><small>НДС 22% · УСН 20 млн</small></span>
          <span class="hero-event__sep" aria-hidden="true"></span>
          <span class="hero-event__txt">Разбор новых правил учёта</span>
          <span class="hero-event__arr">${I.arrow}</span>
        </a>
        <span class="eyebrow eyebrow--gold"><i></i>${H.hero.eyebrow}</span>
        <h1 class="h1">${hl(H.hero.title)}</h1>
        ${H.hero.sublead ? `<div class="hero__sublead">${H.hero.sublead}</div>` : ''}
        <p>${H.hero.text}</p>
        <div class="btn-pair">
          <a class="btn" href="#calculator">${H.hero.primaryBtn} ${I.arrow}</a>
          <button class="btn btn--outline" type="button" data-modal="Бесплатная консультация">${H.hero.secondaryBtn}</button>
          <a class="btn-round" href="tel:${CO.phoneRaw}" aria-label="Позвонить ${CO.phone}">${I.phone}</a>
        </div>
        <div class="hero__badges">
          ${H.hero.badges.map((b) => `<span class="badge">${I[b.icon] || I.check}${b.text}</span>`).join('')}
        </div>
      </div>
      ${H.hero.tiles.map((t, i) => `
      <a class="tile tile--${'abc'[i]}" href="${u(t.link)}">
        <img class="tile__img" src="${u(t.image)}" alt=""${i === 0 ? ' fetchpriority="high"' : ' loading="lazy"'}>
        <span class="tile__tag">${t.tag}</span>
        <span class="tile__arrow">${I.arrowUpRight}</span>
        <span class="tile__label">${t.title}<small>${t.text}</small></span>
      </a>`).join('')}
      <a class="tile tile--d tile--chief" href="${u(H.hero.chiefTile.link)}">
        <img class="tile__img" src="${u(H.hero.chiefTile.image)}" alt="${esc(CO.chief)}" fetchpriority="high">
        <span class="tile__brand"><img src="${u('assets/img/logo-orig.png')}" alt="" width="24" height="24">AXIOMA</span>
        <span class="tile__arrow">${I.arrowUpRight}</span>
        <span class="tile__label">${H.hero.chiefTile.title}<small>${H.hero.chiefTile.text}</small></span>
        <span class="tile__chips">${H.hero.chiefTile.tags.map((t) => `<span>${t}</span>`).join('')}</span>
      </a>
    </div>
  </div>
</section>

${newsTicker(u)}

<section class="section--tight">
  <div class="container">
    <div class="stats">
      ${H.stats.map((s) => `<div class="stat gcard reveal"><div class="stat__num tnum">${hl(s.value)}</div><p>${s.label}</p></div>`).join('')}
    </div>
  </div>
</section>

<section class="section reveal" id="pains">
  <div class="container">
    <div class="section-head">
      <div><span class="eyebrow"><i></i>${H.pains.eyebrow}</span><h2 class="h2">${hl(H.pains.title)}</h2></div>
      <p>${H.pains.text}</p>
    </div>
    <div class="pains">
      ${H.pains.items.map((p) => `
      <a class="pain gcard gcard--interactive" href="${u(p.link || '/services/')}">
        ${p.image ? `<span class="pain__3d"><img src="${u(p.image)}" alt="" loading="lazy"></span>` : ''}
        <div class="pain__top"><span class="pain__num">${p.num}</span>${tile('ic-box', p.icon, 'shield')}</div>
        <h3>${p.title}</h3>
        <p class="pain__lead">${p.lead}</p>
        <div class="pain__sol">${p.solution}</div>
        <span class="pain__go">Смотреть решение и цены ${I.arrow}</span>
      </a>`).join('')}
      <article class="pain pain--cta">
        <span class="eyebrow"><i></i>${H.pains.cta.eyebrow}</span>
        <h3>${H.pains.cta.title}</h3>
        <p>${H.pains.cta.text}</p>
        <button class="btn btn--white btn--block" type="button" data-modal="Бесплатный экспресс-аудит учёта" data-context="Запрос на бесплатную проверку отчётности, сверку ЕНС и анализ налоговой нагрузки">${H.pains.cta.button} ${I.arrow}</button>
      </article>
    </div>
  </div>
</section>

${calculatorSection(u)}

<section class="section reveal" id="services">
  <div class="container" data-tabs>
    <div class="section-head">
      <div>
        <span class="eyebrow"><i></i>Полный цикл сопровождения · 12 направлений</span>
        <h2 class="h2">Услуги <span class="accent">«Аксиомы»</span> — что делаем и сколько стоит</h2>
      </div>
      <div class="tabs" role="tablist">
        <button role="tab" type="button" aria-selected="true" aria-controls="tab-acc">Бухгалтерия и налоги</button>
        <button role="tab" type="button" aria-selected="false" aria-controls="tab-leg">Юристы и спецзадачи</button>
      </div>
    </div>
    <div class="tab-panel services" id="tab-acc" role="tabpanel">${SVC_ACC.map((s) => svcCard(u, s)).join('')}</div>
    <div class="tab-panel services" id="tab-leg" role="tabpanel" hidden>${SVC_LEG.map((s) => svcCard(u, s)).join('')}</div>
  </div>
</section>

<section class="section reveal" id="schedule">
  <div class="container">
    <div class="section-head">
      <div><span class="eyebrow eyebrow--gold"><i></i>${H.schedule.eyebrow}</span><h2 class="h2">${hl(H.schedule.title)}</h2></div>
      <p>${H.schedule.text}</p>
    </div>
    <div class="schedule">
      ${H.schedule.items.map((st) => `
      <a class="sched gcard gcard--interactive" href="${u(st.link)}">
        <div class="sched__head"><span class="sched__period">${st.period}</span>${tile('ic-box', st.icon, 'clock')}</div>
        <h3>${st.title}</h3>
        <p>${st.text}</p>
        <div class="sched__res">${st.result}</div>
        <span class="sched__go">Подробнее об участке ${I.arrow}</span>
      </a>`).join('')}
    </div>
  </div>
</section>

<section class="section reveal" id="directions">
  <div class="container">
    <div class="section-head">
      <div><span class="eyebrow"><i></i>${H.dirs.eyebrow}</span><h2 class="h2">${hl(H.dirs.title)}</h2></div>
      <p>${H.dirs.text}</p>
    </div>
    <div class="dirs">
      ${H.dirs.items.map((d, idx, all) => `
      <div class="dir gcard">
        <div class="dir__head"><span>0${idx + 1} / 0${all.length}</span><small>${d.links.length} направлений</small></div>
        <h3>${d.title}</h3>
        <p>${d.text}</p>
        <div class="dir__list">
          ${d.links.map((l) => `<a href="${u(l.link)}">${l.text}${I.arrow}</a>`).join('')}
        </div>
      </div>`).join('')}
    </div>
  </div>
</section>

<section class="section reveal" id="contour">
  <div class="container">
    <div class="section-head">
      <div><span class="eyebrow eyebrow--gold"><i></i>${H.contour.eyebrow}</span><h2 class="h2">${hl(H.contour.title)}</h2></div>
      <p>${H.contour.text}</p>
    </div>
    <div class="showcase">
      <div class="plan">
        <img src="${u(H.contour.image)}" alt="Интерактивная схема 360-градусной защиты бизнеса «Аксиома»" loading="lazy">
        ${H.contour.pins.map((p) => `
        <a class="hotspot${p.y < 42 ? ' hotspot--below' : ''}" href="${u(p.link)}" style="left:${p.x}%;top:${p.y}%" data-pin="${p.id}" aria-label="${esc(p.title)}">
          ${I[p.icon] || I.shield}
          <span class="hotspot__lbl">${p.label}</span>
          <span class="hotspot__tip">
            <b>${p.title}</b>
            <span class="hotspot__what">${p.what}</span>
            <span class="hotspot__why"><em>Зачем бизнесу:</em> ${p.why}</span>
            <span class="hotspot__more">Подробнее в справочнике ${I.arrow}</span>
          </span>
        </a>`).join('')}
        <div class="plan__card"><h3>${H.contour.planTitle}</h3><p>${H.contour.planText}</p></div>
        <div class="plan__cta"><button class="btn btn--sm" type="button" data-modal="Проверить контур безопасности бизнеса">Проверить мой бизнес</button></div>
      </div>
      <div class="contour-list">
        ${H.contour.pins.map((p) => `
        <a class="contour-item gcard gcard--interactive" href="${u(p.link)}" data-pin="${p.id}">
          ${tile('ic-box', p.icon, 'shield')}
          <span><b>${p.title}</b><small>${p.what}</small></span>
          <span class="go-arr">${I.arrow}</span>
        </a>`).join('')}
      </div>
    </div>
  </div>
</section>

<section class="section reveal">
  <div class="container">
    <div class="banner">
      <img class="banner__bg" src="${u('assets/img/3d-shield.jpg')}" alt="" loading="lazy">
      <div>
        <span class="eyebrow eyebrow--gold"><i></i>${H.guarantee.eyebrow}</span>
        <h2 class="h1">${hl(H.guarantee.title)}</h2>
        <p>${H.guarantee.text}</p>
        <div class="banner__tags">${H.guarantee.tags.map((t) => `<span>${t}</span>`).join('')}</div>
        <div class="btn-pair">
          <button class="btn" type="button" data-modal="Акция: скидка 15% при оплате за год" data-context="Новые клиенты с сотрудниками — скидка 15% при оплате за год">${H.guarantee.primaryBtn} ${I.arrow}</button>
          <a class="btn btn--outline" style="color:#fff;border-color:rgba(255,255,255,.3)" href="${u(H.guarantee.secondaryLink)}">${H.guarantee.secondaryBtn}</a>
        </div>
      </div>
      <div class="promo-box">
        <div class="promo-box__num tnum">−15%</div>
        <h3>Акция для новых клиентов</h3>
        <p>${H.guarantee.promo}</p>
        <button class="btn btn--white btn--block" type="button" data-modal="Забронировать скидку 15%">Забронировать условия</button>
      </div>
    </div>
  </div>
</section>

<section class="section reveal" id="tariffs">
  <div class="container">
    <div class="section-head">
      <div><span class="eyebrow"><i></i>${H.plans.eyebrow}</span><h2 class="h2">${hl(H.plans.title)}</h2></div>
      <a class="btn btn--outline btn--sm" href="${u('/tariffs/')}">Весь прайс-лист ${I.arrow}</a>
    </div>
    <div class="plans">
      ${H.plans.items.map((p) => `
      <article class="plan-card ${p.highlight ? 'plan-card--hi' : 'gcard'}">
        <div class="plan-card__level"><span>${p.level}</span><span class="bars" data-level="${p.bars}"><i></i><i></i><i></i></span></div>
        <h3>${p.title}</h3>
        <p class="plan-card__for">${p.for}</p>
        <div class="plan-card__price"><b class="tnum">${p.price}</b><small>${p.priceNote}</small></div>
        <div class="spec">${p.specs.map((x) => `<div><span>${x.label}</span><b>${x.value}</b></div>`).join('')}</div>
        <button class="btn ${p.highlight ? 'btn--white' : 'btn--ghost'} btn--block" type="button" data-modal="${esc(p.title)}" data-context="Интересует формат: ${esc(p.title)} (${esc(p.price)})">${p.btn}</button>
      </article>`).join('')}
    </div>
  </div>
</section>

<section class="section reveal">
  <div class="container">
    <div class="section-head">
      <div><span class="eyebrow"><i></i>${H.why.eyebrow}</span><h2 class="h2">${hl(H.why.title)}</h2></div>
      <p>${H.why.text}</p>
    </div>
    <div class="why">
      ${H.why.items.map((w, idx) => `
      <a class="why__item gcard gcard--interactive" href="${u(w.link)}">
        <div class="why__top"><span class="why__num">0${idx + 1}</span>${tile('ic-box', w.icon, 'shield')}</div>
        <h3>${w.title}</h3>
        <p>${w.text}</p>
        <span class="why__go">Подробнее ${I.arrow}</span>
      </a>`).join('')}
    </div>
  </div>
</section>

<section class="section reveal">
  <div class="container">
    <div class="section-head">
      <div><span class="eyebrow"><i></i>${H.steps.eyebrow}</span><h2 class="h2">${hl(H.steps.title)}</h2></div>
      <p>${H.steps.text}</p>
    </div>
    <div class="timeline">
      ${H.steps.items.map((st, idx) => `
      <div class="tstep gcard">
        <span class="tstep__badge">0${idx + 1}</span>
        <h3>${st.title}</h3>
        <p>${st.text}</p>
      </div>`).join('')}
    </div>
  </div>
</section>

<section class="section reveal" id="quiz">
  <div class="container">
    <div class="section-head section-head--center">
      <span class="eyebrow"><i></i>${H.quiz.eyebrow}</span>
      <h2 class="h2">${hl(H.quiz.title)}</h2>
      <p>${H.quiz.text}</p>
    </div>
    <div class="quiz gcard" data-quiz>
      <div class="quiz__progress" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
      <fieldset class="quiz__step" style="border:0;margin:0;padding:0">
        <legend class="quiz__title h3"><small>Шаг 1 из 3</small>${H.quiz.q1.title}</legend>
        <div class="quiz__options">
          ${H.quiz.q1.options.map((o) => `<label class="option"><input type="radio" name="q1" value="${esc(o.text)}"><span class="option__card"><b>${o.text}</b><small>${o.desc}</small></span></label>`).join('')}
        </div>
      </fieldset>
      <fieldset class="quiz__step" style="border:0;margin:0;padding:0" hidden>
        <legend class="quiz__title h3"><small>Шаг 2 из 3</small>${H.quiz.q2.title}</legend>
        <div class="quiz__options">
          ${H.quiz.q2.options.map((t) => `<label class="option"><input type="radio" name="q2" value="${esc(t)}"><span class="option__card"><b>${t}</b></span></label>`).join('')}
        </div>
      </fieldset>
      <fieldset class="quiz__step" style="border:0;margin:0;padding:0" hidden>
        <legend class="quiz__title h3"><small>Шаг 3 из 3</small>${H.quiz.q3.title}</legend>
        <div class="quiz__options">
          ${H.quiz.q3.options.map((t) => `<label class="option"><input type="radio" name="q3" value="${esc(t)}"><span class="option__card"><b>${t}</b></span></label>`).join('')}
        </div>
      </fieldset>
      <div class="quiz__step" hidden>
        <div class="quiz__result">
          <div class="icon-ok">${I.shield}</div>
          <h3 class="h3">${H.quiz.resultTitle}</h3>
          <div class="quiz__summary"></div>
          <p class="muted" style="margin-bottom:20px">${H.quiz.resultText}</p>
          ${leadForm(u, { btn: 'Получить расчёт и аудит' })}
          <button class="btn btn--ghost btn--sm" type="button" data-quiz-restart style="margin-top:14px">Пройти заново</button>
        </div>
      </div>
      <div class="quiz__nav">
        <button class="btn btn--ghost btn--sm" type="button" data-quiz-back>${I.arrowLeft} Назад</button>
        <button class="btn btn--sm" type="button" data-quiz-next>Далее ${I.arrow}</button>
      </div>
    </div>
  </div>
</section>

<section class="section reveal">
  <div class="container">
    <div class="about">
      <div class="about__text gcard">
        <span class="eyebrow"><i></i>${H.about.eyebrow}</span>
        <h2 class="h2">${hl(H.about.title)}</h2>
        ${H.about.paragraphs.map((p) => `<p>${p}</p>`).join('')}
        <blockquote class="about__quote">«${H.about.quote}»</blockquote>
        <ul class="about__facts">
          ${H.about.facts.map((f) => `<li>${tile('fact-ic', f.icon, 'check')}<span>${f.text}</span></li>`).join('')}
        </ul>
        <div class="btn-pair">
          <a class="btn" href="${u('/about/')}">О компании и команде</a>
          <a class="btn btn--outline" href="${u('/contacts/')}">Реквизиты и офис</a>
        </div>
      </div>
      <div class="chief-card">
        <img src="${u('assets/img/orig/elvira-chief-pro.jpg')}" alt="${esc(CO.chief)}" loading="lazy">
        <div class="chief-card__tag">${CO.chiefExp} · АНК №1801255</div>
        <h3>${CO.chief}</h3>
        <p>${CO.legal} · ИНН ${CO.inn} · ОГРН ${CO.ogrn}<br>Офис: ${CO.address}</p>
      </div>
    </div>
    ${certsGrid(u)}
  </div>
</section>

<section class="section reveal" id="clients">
  <div class="container">
    <div class="section-head">
      <div><span class="eyebrow"><i></i>${CLIENTS.eyebrow}</span><h2 class="h2">${hl(CLIENTS.title)}</h2></div>
      <a class="btn btn--outline btn--sm" href="${u('/clients/')}">Все клиенты ${I.arrow}</a>
    </div>
    <div class="clients-grid">
      ${CLIENTS.clients.map((c) => clientCard(u, c)).join('')}
    </div>
    <div class="partners-strip">
      ${CLIENTS.partners.map((p) => partnerPill(u, p)).join('')}
    </div>
  </div>
</section>

<section class="section reveal" id="reviews">
  <div class="container">
    <div class="section-head" data-slider>
      <div><span class="eyebrow"><i></i>Опыт клиентов</span><h2 class="h2">Что говорят <span class="accent">предприниматели</span></h2></div>
      <div class="slider__nav">
        <button type="button" data-prev aria-label="Предыдущий отзыв">${I.arrowLeft}</button>
        <button type="button" data-next aria-label="Следующий отзыв">${I.arrow}</button>
      </div>
    </div>
    <div class="slider__track">
      ${H.reviews.map((r) => `
      <article class="review gcard">
        <div class="review__head"><span class="avatar">${initials(r.name)}</span><div><b>${r.name}</b><small>${r.role}</small></div></div>
        <div class="stars" aria-label="Оценка 5 из 5">${I.star.repeat(5)}</div>
        <p>${r.text}</p>
        <div class="review__tag"><span>${r.date}</span></div>
      </article>`).join('')}
    </div>
  </div>
</section>

<section class="section reveal">
  <div class="container">
    <div class="section-head">
      <div><span class="eyebrow"><i></i>База знаний · простыми словами</span><h2 class="h2">Справочник <span class="accent">предпринимателя</span></h2></div>
      <a class="btn btn--outline btn--sm" href="${u('/spravochnik/')}">Все 8 разборов ${I.arrow}</a>
    </div>
    <div class="gloss-grid">
      ${GLOSS.slice(0, 4).map((g) => `
      <a class="tile gloss-tile" href="${u(`/spravochnik/${g.slug}/`)}">
        <img class="tile__img" src="${u(g.image)}" alt="" loading="lazy">
        <span class="tile__arrow">${I.arrowUpRight}</span>
        <span class="tile__label">${g.title}<small>${g.short}</small></span>
      </a>`).join('')}
    </div>
  </div>
</section>

${faqSection()}
${ctaSection(u)}`,
  });

  /* ---------------- Страница отдельной услуги ---------------- */
  const servicePage = (s) => {
    const det = DETAILS[s.slug] || {};
    const subs = det.subs || [];
    const related = SERVICES.filter((x) => x.slug !== s.slug && x.group === s.group).slice(0, 3);
    return layout({
      file: `${s.path.replace(/^\/+/, '')}index.html`,
      path: s.path,
      title: s.seoTitle,
      desc: s.seoDesc,
      active: 'services',
      crumbs: [['Услуги', '/services/'], [s.title, null]],
      jsonLd: [{ '@context': 'https://schema.org', '@type': 'Service', name: s.title, description: s.seoDesc, areaServed: 'Иваново и РФ', provider: { '@id': `${SITE}/#org` } }],
      body: (u) => `
<section class="section--tight" style="padding-top:0">
  <div class="container">
    <div class="page-hero">
      <div class="page-hero__text gcard">
        <span class="eyebrow eyebrow--gold"><i></i>${s.priceBadge}</span>
        <h1 class="h1">${s.title}</h1>
        <p>${s.lead}</p>
        <div class="page-hero__chips">${s.chips.map((c) => `<span>${I.check}${c}</span>`).join('')}</div>
        <div class="page-hero__actions">
          <button class="btn" type="button" data-modal="${esc(s.title)}" data-context="Услуга: ${esc(s.title)} (${esc(s.priceBadge)})">Получить консультацию ${I.arrow}</button>
          <a class="btn btn--outline" href="${u('/#calculator')}">Открыть калькулятор</a>
        </div>
      </div>
      <div class="page-hero__media"><img src="${u(s.image)}" alt="${esc(s.title)}"></div>
    </div>
  </div>
</section>

<section class="section reveal" id="details">
  <div class="container">
    <div class="section-head">
      <div>
        <span class="eyebrow eyebrow--gold"><i></i>Разбор каждого пункта · без сложных терминов</span>
        <h2 class="h2">Что именно мы делаем — <span class="accent">простыми словами</span></h2>
      </div>
      <p>Подробно поясняем каждый пункт и термин: как это работает на практике, что делает «Аксиома» и какую защиту получает ваш бизнес</p>
    </div>
    <div class="features">
      ${s.features.map((f, idx) => `
      <article class="feature gcard">
        <div class="feature__top">
          ${tile('ic-box', f.icon, 'shield')}
          <span class="feature__num">Пункт 0${idx + 1}</span>
        </div>
        <h3>${f.title}</h3>
        <p class="feature__lead">${f.text}</p>
        ${f.explain ? `
        <div class="feature__explain">
          <span class="feature__lbl">${I.sparkle} Простыми словами</span>
          <p>${f.explain}</p>
        </div>` : ''}
        ${f.points?.length ? `
        <div class="feature__block">
          <span class="feature__lbl">Что конкретно делает «Аксиома»</span>
          <ul class="feature__points">
            ${f.points.map((pt) => `<li>${I.check}<span>${pt}</span></li>`).join('')}
          </ul>
        </div>` : ''}
        <div class="feature__foot">
          ${f.benefit ? `<div class="feature__benefit">${I.shield}<span>${f.benefit}</span></div>` : ''}
          <button class="feature__ask" type="button" data-modal="${esc(f.title)}" data-context="Услуга «${esc(s.title)}» → пункт: ${esc(f.title)}">Уточнить по этому пункту ${I.arrow}</button>
        </div>
      </article>`).join('')}
    </div>
  </div>
</section>

${subs.length ? `
<section class="section reveal" id="subs">
  <div class="container">
    <div class="section-head">
      <div><span class="eyebrow eyebrow--gold"><i></i>Детализация направления</span><h2 class="h2">Выберите свой случай: <span class="accent">${s.title.toLowerCase()}</span></h2></div>
      <p>У каждого направления — своя подробная страница с составом работ, списком документов и точными ценами</p>
    </div>
    <div class="subs">
      ${subs.map((sub) => `
      <a class="sub-card gcard gcard--interactive" href="${u(subPath(s, sub))}">
        <span class="sub-card__img"><img src="${u(sub.image)}" alt="${esc(sub.title)}" loading="lazy"></span>
        <h3>${sub.title}</h3>
        <p>${sub.short}</p>
        <p style="color:var(--ink-2)">${sub.lead}</p>
        <span class="sub-card__go">Что входит, этапы и документы ${I.arrow}</span>
      </a>`).join('')}
    </div>
  </div>
</section>` : ''}

${det.cases?.length ? `
<section class="section reveal">
  <div class="container">
    <div class="section-head"><div><span class="eyebrow"><i></i>Типичные задачи</span><h2 class="h2">С чем к нам <span class="accent">приходят</span></h2></div><p>Узнаёте свою ситуацию — разберём на бесплатной консультации главбуха</p></div>
    <div class="cases">
      ${det.cases.map((c, idx) => `<article class="case-card gcard"><span class="pain__num">0${idx + 1}</span><h3>${c.title}</h3><p>${c.text}</p></article>`).join('')}
    </div>
  </div>
</section>` : ''}

${det.process?.length ? `
<section class="section reveal">
  <div class="container">
    <div class="section-head"><div><span class="eyebrow"><i></i>Пошаговый регламент</span><h2 class="h2">Как проходит работа — <span class="accent">что да как</span></h2></div><p>Прозрачная последовательность от первого звонка до результата</p></div>
    <div class="timeline" style="grid-template-columns:repeat(${det.process.length}, 1fr)">
      ${det.process.map((st, idx) => `<div class="tstep gcard"><span class="tstep__badge">0${idx + 1}</span><h3>${st.title}</h3><p>${st.text}</p></div>`).join('')}
    </div>
  </div>
</section>` : ''}

<section class="section reveal">
  <div class="container">
    <div class="section-head"><h2 class="h2">Стоимость по направлению</h2><a class="btn btn--outline btn--sm" href="${u('/tariffs/')}">Полный прайс-лист</a></div>
    <div class="price-card gcard">
      <table class="ptable">
        <tbody>
          ${s.prices.map(([k, v]) => `<tr><td><span class="ptable__row"><span class="ptable__name">${k}</span><span class="ptable__dots" aria-hidden="true"></span></span></td><td>${v}</td></tr>`).join('')}
        </tbody>
      </table>
    </div>
  </div>
</section>

${det.docsNeeded?.length ? `
<section class="section reveal">
  <div class="container">
    <div class="docs-box gcard">
      <span class="eyebrow"><i></i>Подготовка к старту</span>
      <h2 class="h2">Что понадобится от вас</h2>
      <ul class="docs-list">
        ${det.docsNeeded.map((d) => `<li>${I.check}<span>${d}</span></li>`).join('')}
      </ul>
    </div>
  </div>
</section>` : ''}

${det.prose?.length ? `
<section class="section reveal">
  <div class="container">
    <div class="prose gcard">
      <div><span class="eyebrow"><i></i>Подробно об услуге</span><h2 class="h2">${s.title} в «Аксиоме»</h2></div>
      <div class="prose__body">${det.prose.map((p) => `<p>${p}</p>`).join('')}</div>
    </div>
  </div>
</section>` : ''}

${s.included?.length ? `
<section class="section reveal">
  <div class="container">
    <div class="section-head"><h2 class="h2">Что входит и <span class="accent">полезные разборы</span></h2><p>Нажмите на карточку, чтобы прочитать в справочнике простыми словами</p></div>
    <div class="clients-grid" style="grid-template-columns:repeat(${Math.min(s.included.length, 2)}, 1fr)">
      ${s.included.map((it) => {
        const g = GLOSS_BY[it.gloss];
        return `<a class="client-card gcard gcard--interactive" href="${u(g ? `/spravochnik/${g.slug}/` : '/spravochnik/')}">
          <h3>${it.title}</h3>
          <p>${it.text}</p>
          <span class="client-card__go">Что это и зачем нужно ${I.arrow}</span>
        </a>`;
      }).join('')}
    </div>
  </div>
</section>` : ''}

${det.faq?.length ? `
<section class="section reveal">
  <div class="container faq">
    <div class="section-head"><h2 class="h2">Вопросы про <span class="accent">${s.title.toLowerCase()}</span></h2></div>
    <div class="acc">
      ${det.faq.map(({ q, a }, idx) => `<details class="gcard"${idx === 0 ? ' open' : ''}><summary>${q}<i>${I.plus}</i></summary><div class="acc__body">${a}</div></details>`).join('')}
    </div>
  </div>
</section>` : ''}

${ctaSection(u, `${s.title}: рассчитаем [точную цену] за 1 звонок`, 'Оставьте номер — расскажем, как оптимизировать налоги и закрыть все риски именно под ваш бизнес.')}

<section class="section reveal">
  <div class="container">
    <div class="section-head"><h2 class="h2">Другие услуги</h2><a class="btn btn--outline btn--sm" href="${u('/services/')}">Все 12 услуг</a></div>
    <div class="services">${related.map((r) => svcCard(u, r)).join('')}</div>
  </div>
</section>`,
    });
  };

  /* ---------------- Подстраница направления услуги ---------------- */
  const subServicePage = (s, sub) => {
    const det = DETAILS[s.slug] || {};
    const siblings = (det.subs || []).filter((x) => x.slug !== sub.slug);
    const p = subPath(s, sub);
    return layout({
      file: `${p.replace(/^\/+/, '')}index.html`,
      path: p,
      title: `${sub.title} в Иваново и по РФ — ${s.title} | AXIOMA`,
      desc: `${sub.short}. ${sub.lead.slice(0, 145)}`,
      active: 'services',
      crumbs: [['Услуги', '/services/'], [s.title, s.path], [sub.title, null]],
      jsonLd: [{ '@context': 'https://schema.org', '@type': 'Service', name: sub.title, description: sub.short, areaServed: 'Иваново и РФ', provider: { '@id': `${SITE}/#org` } }],
      body: (u) => `
<section class="section--tight" style="padding-top:0">
  <div class="container">
    <div class="page-hero">
      <div class="page-hero__text gcard">
        <span class="eyebrow eyebrow--gold"><i></i>${s.title}</span>
        <h1 class="h1">${sub.title}</h1>
        <p>${sub.lead}</p>
        <div class="page-hero__chips"><span>${I.check}${sub.short}</span></div>
        <div class="page-hero__actions">
          <button class="btn" type="button" data-modal="${esc(sub.title)}" data-context="Направление: ${esc(sub.title)} (${esc(sub.short)})">Рассчитать и подключить ${I.arrow}</button>
          <a class="btn btn--outline" href="${u('/#calculator')}">Калькулятор</a>
        </div>
      </div>
      <div class="page-hero__media"><img src="${u(sub.image)}" alt="${esc(sub.title)}"></div>
    </div>
  </div>
</section>

<section class="section reveal">
  <div class="container">
    <div class="section-head">
      <div><span class="eyebrow eyebrow--gold"><i></i>Состав работ · подробный разбор</span><h2 class="h2">Что входит в <span class="accent">${sub.title.toLowerCase()}</span></h2></div>
      <p>Поясняем каждый пункт простыми словами — что это, зачем бизнесу и какая выгода или защита закрепляется за вами</p>
    </div>
    <div class="sub-items">
      ${sub.items.map((it, idx) => {
        const g = GLOSS_BY[it.gloss];
        return `<article class="sub-item gcard">
          <div class="feature__top">
            <span class="feature__num">Пункт 0${idx + 1}</span>
            ${g ? `<a class="sub-item__gloss" href="${u(`/spravochnik/${g.slug}/`)}">Справочник: ${g.title} ${I.arrowUpRight}</a>` : ''}
          </div>
          <h3>${it.title}</h3>
          <p class="feature__lead">${it.what}</p>
          ${it.explain ? `<div class="feature__explain"><span class="feature__lbl">${I.sparkle} Простыми словами</span><p>${it.explain}</p></div>` : ''}
          <div class="feature__foot">
            ${it.benefit ? `<div class="feature__benefit">${I.shield}<span>${it.benefit}</span></div>` : ''}
            <button class="feature__ask" type="button" data-modal="${esc(it.title)}" data-context="${esc(sub.title)} → ${esc(it.title)}">Обсудить этот пункт ${I.arrow}</button>
          </div>
        </article>`;
      }).join('')}
    </div>
  </div>
</section>

${sub.steps?.length ? `
<section class="section reveal">
  <div class="container">
    <div class="section-head"><div><span class="eyebrow"><i></i>Регламент</span><h2 class="h2">Как мы работаем — <span class="accent">шаг за шагом</span></h2></div></div>
    <div class="timeline" style="grid-template-columns:repeat(${sub.steps.length}, 1fr)">
      ${sub.steps.map((st, idx) => `<div class="tstep gcard"><span class="tstep__badge">0${idx + 1}</span><h3>${st.title}</h3><p>${st.text}</p></div>`).join('')}
    </div>
  </div>
</section>` : ''}

${sub.docs?.length ? `
<section class="section reveal">
  <div class="container">
    <div class="docs-box gcard">
      <span class="eyebrow"><i></i>Чек-лист для старта</span>
      <h2 class="h2">Какие документы понадобятся</h2>
      <ul class="docs-list">
        ${sub.docs.map((d) => `<li>${I.check}<span>${d}</span></li>`).join('')}
      </ul>
    </div>
  </div>
</section>` : ''}

${siblings.length ? `
<section class="section reveal">
  <div class="container">
    <div class="section-head"><h2 class="h2">Другие направления раздела</h2><a class="btn btn--outline btn--sm" href="${u(s.path)}">Все в «${s.title}»</a></div>
    <div class="subs">
      ${siblings.map((x) => `<a class="sub-card gcard gcard--interactive" href="${u(subPath(s, x))}"><h3>${x.title}</h3><p>${x.short}</p><span class="sub-card__go">Подробнее ${I.arrow}</span></a>`).join('')}
    </div>
  </div>
</section>` : ''}

${ctaSection(u, `${sub.title}: зафиксируем [точную цену] в договоре`, 'Оставьте телефон — главный бухгалтер разберёт ваш кейс, подскажет экономию на налогах и назовёт итоговую стоимость.')}
${faqSection()}`,
    });
  };

  /* ---------------- Каталог услуг ---------------- */
  const servicesIndex = () => layout({
    file: 'services/index.html',
    path: '/services/',
    title: 'Все бухгалтерские и юридические услуги для ООО и ИП | AXIOMA',
    desc: 'Полный каталог услуг бухгалтерской фирмы «Аксиома»: ведение учёта, отчётность, маркетплейсы, «Честный ЗНАК», защита по 115-ФЗ, импорт, бесплатная регистрация ИП и ООО, торги ЭТП.',
    active: 'services',
    crumbs: [['Услуги', null]],
    body: (u) => `
<section class="section--tight" style="padding-top:0">
  <div class="container">
    <span class="eyebrow"><i></i>12 направлений сопровождения</span>
    <h1 class="h1" style="margin-bottom:14px">Услуги бухгалтерии и <span class="accent">сопровождения</span></h1>
    <p class="muted" style="max-width:680px;font-size:17px;margin-bottom:32px">От бесплатной регистрации ИП и разовой нулевой декларации до комплексного ведения ООО с НДС, ВЭД и «Честным ЗНАКом».</p>
    <h2 class="h3" style="margin:0 0 16px">Бухгалтерия, налоги и маркировка</h2>
    <div class="services" style="margin-bottom:44px">${SVC_ACC.map((s) => svcCard(u, s)).join('')}</div>
    <h2 class="h3" style="margin:0 0 16px">Юридическое сопровождение, торги и спецзадачи</h2>
    <div class="services">${SVC_LEG.map((s) => svcCard(u, s)).join('')}</div>
  </div>
</section>
${ctaSection(u)}`,
  });

  /* ---------------- Полные тарифы + Калькулятор ---------------- */
  const tariffsPage = () => layout({
    file: 'tariffs/index.html',
    path: '/tariffs/',
    title: 'Тарифы и прайс-лист на бухгалтерские и юридические услуги | AXIOMA',
    desc: 'Актуальные ежемесячные и квартальные тарифы «Аксиомы» для ООО и ИП (ОСНО, УСН, НДС 5/7/22%, АУСН, Патент, маркетплейсы, Честный ЗНАК) + онлайн-калькулятор.',
    active: 'tariffs',
    crumbs: [['Тарифы и прайс-лист', null]],
    body: (u) => `
<section class="section--tight" style="padding-top:0">
  <div class="container">
    <span class="eyebrow eyebrow--gold"><i></i>Актуальный прайс 2025–2026</span>
    <h1 class="h1" style="margin-bottom:14px">Тарифы на <span class="accent">бухгалтерское обслуживание</span></h1>
    <p class="muted" style="max-width:740px;font-size:17px;margin-bottom:28px">${TARIFFS.monthlyIntro}</p>
    <div data-tabs>
      <div class="tabs" role="tablist" style="margin-bottom:24px;flex-wrap:wrap">
        <button role="tab" type="button" aria-selected="true" aria-controls="pr-monthly">Ежемесячные (ООО и ИП)</button>
        <button role="tab" type="button" aria-selected="false" aria-controls="pr-quarterly">Разовая и квартальная</button>
        <button role="tab" type="button" aria-selected="false" aria-controls="pr-legal">Юруслуги, 3-НДФЛ, печати</button>
      </div>
    </div>

    <div class="tab-panel" id="pr-monthly" role="tabpanel">
      <div class="gloss-two" style="margin-bottom:16px">
        <div class="price-card gcard">
          <h3>Клиент: ООО <small style="display:block;font-family:var(--font-body);font-size:13px;font-weight:500;color:var(--muted);margin-top:4px">Первые 15 документов · далее каждые 15 со скидкой 50%</small></h3>
          <table class="ptable"><tbody>${TARIFFS.monthlyOoo.map((r) => `<tr><td><span class="ptable__row"><span class="ptable__name">${r.name}</span><span class="ptable__dots" aria-hidden="true"></span></span></td><td>${r.base.toLocaleString('ru-RU')} ₽</td></tr>`).join('')}</tbody></table>
        </div>
        <div class="price-card gcard">
          <h3>Клиент: ИП <small style="display:block;font-family:var(--font-body);font-size:13px;font-weight:500;color:var(--muted);margin-top:4px">Первые 15 документов · далее каждые 15 со скидкой 50%</small></h3>
          <table class="ptable"><tbody>${TARIFFS.monthlyIp.map((r) => `<tr><td><span class="ptable__row"><span class="ptable__name">${r.name}</span><span class="ptable__dots" aria-hidden="true"></span></span></td><td>${r.prefix || ''}${r.base.toLocaleString('ru-RU')} ₽</td></tr>`).join('')}</tbody></table>
        </div>
      </div>
      <div class="price-card gcard">
        <h3>Сотрудники, маркетплейсы, «Честный ЗНАК» и скидки</h3>
        <table class="ptable"><tbody>${TARIFFS.addons.map((a) => `<tr><td><span class="ptable__row"><span class="ptable__name">${a.name}</span><span class="ptable__dots" aria-hidden="true"></span></span></td><td>${a.price}</td></tr>`).join('')}</tbody></table>
      </div>
    </div>

    <div class="tab-panel" id="pr-quarterly" role="tabpanel" hidden>
      <p class="muted" style="margin-bottom:18px;max-width:760px">${TARIFFS.quarterlyIntro}</p>
      <div style="display:grid;gap:16px">
        ${TARIFFS.quarterlyGroups.map((g) => `
        <div class="price-card gcard">
          <h3>${g.title}</h3>
          <table class="ptable"><tbody>${g.rows.map(([k, v]) => `<tr><td><span class="ptable__row"><span class="ptable__name">${k}</span><span class="ptable__dots" aria-hidden="true"></span></span></td><td>${v}</td></tr>`).join('')}</tbody></table>
        </div>`).join('')}
      </div>
    </div>

    <div class="tab-panel" id="pr-legal" role="tabpanel" hidden>
      <div class="price-card gcard">
        <h3>Юридические услуги, 3-НДФЛ и печати</h3>
        <table class="ptable"><tbody>${TARIFFS.legalRows.map(([k, v]) => `<tr><td><span class="ptable__row"><span class="ptable__name">${k}</span><span class="ptable__dots" aria-hidden="true"></span></span></td><td>${v}</td></tr>`).join('')}</tbody></table>
        <p class="muted" style="font-size:13px;margin-top:14px">Цены на корпоративные юруслуги не включают госпошлины, услуги нотариуса, изготовление ЭЦП и публикации в «Вестнике государственной регистрации» / «Федресурсе».</p>
      </div>
    </div>
  </div>
</section>
${calculatorSection(u)}
${ctaSection(u)}`,
  });

  /* ---------------- Справочник предпринимателя ---------------- */
  const glossIndex = () => layout({
    file: 'spravochnik/index.html',
    path: '/spravochnik/',
    title: 'Справочник предпринимателя: 115-ФЗ, НДС на УСН, Честный ЗНАК, ЕНС | AXIOMA',
    desc: 'Объясняем сложные бухгалтерские и налоговые термины простыми словами: 115-ФЗ, маркировка Честный ЗНАК, НДС 5/7/22% на УСН, АУСН, ЕНС, облачная 1С, ЭДО и ВЭД.',
    active: 'gloss',
    crumbs: [['Справочник предпринимателя', null]],
    body: (u) => `
<section class="section--tight" style="padding-top:0">
  <div class="container">
    <span class="eyebrow"><i></i>База знаний простыми словами</span>
    <h1 class="h1" style="margin-bottom:14px">Справочник <span class="accent">предпринимателя</span></h1>
    <p class="muted" style="max-width:720px;font-size:17px;margin-bottom:32px">Без канцелярита и ссылок на сто страниц Налогового кодекса: что означает каждый термин, чем он грозит бизнесу и как «Аксиома» закрывает этот участок.</p>
    <div class="gloss-grid">
      ${GLOSS.map((g) => `
      <a class="tile gloss-tile" href="${u(`/spravochnik/${g.slug}/`)}">
        <img class="tile__img" src="${u(g.image)}" alt="" loading="lazy">
        <span class="tile__arrow">${I.arrowUpRight}</span>
        <span class="tile__label">${g.title}<small>${g.short}</small></span>
      </a>`).join('')}
    </div>
  </div>
</section>
${ctaSection(u)}`,
  });

  const glossPage = (g) => {
    const others = GLOSS.filter((x) => x.slug !== g.slug).slice(0, 4);
    return layout({
      file: `spravochnik/${g.slug}/index.html`,
      path: `/spravochnik/${g.slug}/`,
      title: `${g.title} — простыми словами | Справочник AXIOMA`,
      desc: `${g.short}. ${g.what.slice(0, 140)}`,
      active: 'gloss',
      crumbs: [['Справочник', '/spravochnik/'], [g.title, null]],
      body: (u) => `
<section class="section--tight" style="padding-top:0">
  <div class="container">
    <div class="page-hero">
      <div class="page-hero__text gcard">
        <span class="eyebrow"><i></i>Справочник · простыми словами</span>
        <h1 class="h1">${g.title}</h1>
        <p>${g.short}</p>
        <div class="page-hero__actions">
          <button class="btn" type="button" data-modal="Консультация: ${esc(g.title)}" data-context="Вопрос по теме: ${esc(g.title)}">Обсудить с бухгалтером ${I.arrow}</button>
          ${g.serviceLink ? `<a class="btn btn--outline" href="${u(g.serviceLink)}">${g.serviceLabel || 'Перейти к услуге'}</a>` : `<a class="btn btn--outline" href="${u('/spravochnik/')}">Все термины</a>`}
        </div>
      </div>
      <div class="page-hero__media"><img src="${u(g.image)}" alt="${esc(g.title)}"></div>
    </div>
  </div>
</section>
${g.facts?.length ? `
<section class="section--tight reveal">
  <div class="container">
    <div class="gloss-facts">
      ${g.facts.map((fc) => `<div class="gloss-fact gcard"><div class="gloss-fact__val tnum">${fc.val}</div><p>${fc.label}</p></div>`).join('')}
    </div>
  </div>
</section>` : ''}
<section class="section reveal">
  <div class="container">
    <div class="gloss-two">
      <article class="gloss-col gcard">
        <span class="eyebrow"><i></i>Что это такое</span>
        <h2 class="h2">Если объяснять без терминов</h2>
        <p>${g.what}</p>
      </article>
      <article class="gloss-col gloss-col--accent">
        <span class="eyebrow eyebrow--gold"><i></i>Как защищает «Аксиома»</span>
        <h2 class="h2" style="color:#fff">Почему это важно для бизнеса</h2>
        <p>${g.why}</p>
        <div class="btn-pair" style="margin-top:auto">
          <button class="btn btn--white" type="button" data-modal="Разобрать задачу: ${esc(g.title)}">Бесплатная консультация</button>
          ${g.serviceLink ? `<a class="btn btn--outline" style="color:#fff;border-color:rgba(255,255,255,.32)" href="${u(g.serviceLink)}">Тарифы и детали ${I.arrow}</a>` : ''}
        </div>
      </article>
    </div>
  </div>
</section>
${g.points?.length ? `
<section class="section reveal">
  <div class="container">
    <div class="section-head">
      <div><span class="eyebrow eyebrow--gold"><i></i>Пошаговая расшифровка</span><h2 class="h2">Разбор по пунктам — <span class="accent">что да как</span></h2></div>
      <p>Каждый термин, документ и этап работы простыми словами — чтобы вы понимали все риски и контролировали процесс</p>
    </div>
    <div class="features">
      ${g.points.map((pt, idx) => `
      <article class="feature gcard">
        <div class="feature__top">
          <span class="feature__num">Пункт 0${idx + 1}</span>
        </div>
        <h3>${pt.title}</h3>
        <div class="feature__explain">
          <span class="feature__lbl">${I.sparkle} Что это значит простыми словами</span>
          <p>${pt.explain}</p>
        </div>
        <div class="feature__foot">
          <div class="feature__benefit">${I.shield}<span><b>Как делает «Аксиома»:</b> ${pt.action}</span></div>
          <button class="feature__ask" type="button" data-modal="${esc(pt.title)}" data-context="Справочник «${esc(g.title)}» → ${esc(pt.title)}">Задать вопрос по пункту ${I.arrow}</button>
        </div>
      </article>`).join('')}
    </div>
  </div>
</section>` : ''}
${g.mistakes?.length ? `
<section class="section reveal">
  <div class="container">
    <div class="section-head">
      <div><span class="eyebrow"><i></i>Практика проверок</span><h2 class="h2">Частые ошибки бизнеса и <span class="accent">как их избежать</span></h2></div>
    </div>
    <div class="mistakes">
      ${g.mistakes.map((m) => `
      <div class="mistake gcard">
        <div class="mistake__bad"><span class="mistake__tag mistake__tag--bad">Ошибка</span><p>${m.bad}</p></div>
        <div class="mistake__good"><span class="mistake__tag mistake__tag--good">Как правильно с «Аксиомой»</span><p>${m.good}</p></div>
      </div>`).join('')}
    </div>
  </div>
</section>` : ''}
<section class="section reveal">
  <div class="container">
    <div class="section-head"><h2 class="h2">Другие разборы</h2><a class="btn btn--outline btn--sm" href="${u('/spravochnik/')}">Весь справочник</a></div>
    <div class="gloss-grid">
      ${others.map((o) => `<a class="tile gloss-tile" href="${u(`/spravochnik/${o.slug}/`)}"><img class="tile__img" src="${u(o.image)}" alt="" loading="lazy"><span class="tile__arrow">${I.arrowUpRight}</span><span class="tile__label">${o.title}<small>${o.short}</small></span></a>`).join('')}
    </div>
  </div>
</section>
${ctaSection(u)}`,
    });
  };

  /* ---------------- Новости и изменения законодательства ---------------- */
  const newsIndex = () => layout({
    file: 'news/index.html',
    path: '/news/',
    title: 'Новости и изменения в бухгалтерии и налогах 2025–2026 | AXIOMA',
    desc: 'Главные изменения законодательства для ООО и ИП в 2026 году: НДС 22% (ФЗ № 425-ФЗ), лимит НДС на УСН 20 млн ₽, ФСБУ 4/2023, взносы ИП 57 390 ₽, закон о маркетплейсах 289-ФЗ, 115-ФЗ и майнинг.',
    active: 'news',
    crumbs: [['Новости и законы 2026', null]],
    body: (u) => `
<section class="section--tight" style="padding-top:0">
  <div class="container">
    <span class="eyebrow eyebrow--gold"><i></i>Мониторинг ФНС, Минфина и ЦБ РФ · 2025–2026</span>
    <h1 class="h1" style="margin-bottom:14px">Новости и изменения <span class="accent">законодательства</span></h1>
    <p class="muted" style="max-width:740px;font-size:17px;margin-bottom:24px">Переводим новые федеральные законы, стандарты ФСБУ и требования банков с юридического языка на понятные шаги для руководителя и бухгалтера.</p>
  </div>
  ${newsTicker(u)}
</section>
<section class="section reveal" style="padding-top:26px">
  <div class="container">
    <div class="news-filters" data-news-filters>
      <button type="button" class="is-active" data-filter="all">Все разборы (${NEWS.length})</button>
      <button type="button" data-filter="tax">Налоги и НДС</button>
      <button type="button" data-filter="accounting">Бухучёт и ФСБУ</button>
      <button type="button" data-filter="trade">Маркетплейсы и ВЭД</button>
      <button type="button" data-filter="banks">Банки и контроль</button>
    </div>
    <div class="news-grid" data-news-grid>
      ${NEWS.map((n) => newsCard(u, n)).join('')}
    </div>
  </div>
</section>
${ctaSection(u, 'Не уверены, как новые законы 2026 повлияют на [ваш бизнес]?', 'Главный бухгалтер «Аксиомы» разберёт вашу ситуацию на бесплатной консультации и подскажет безопасный план действий.')}`,
  });

  const newsPage = (n) => {
    const others = NEWS.filter((x) => x.slug !== n.slug).slice(0, 3);
    return layout({
      file: `news/${n.slug}/index.html`,
      path: `/news/${n.slug}/`,
      title: `${n.title} | Новости законодательства AXIOMA`,
      desc: n.short,
      active: 'news',
      crumbs: [['Новости и законы 2026', '/news/'], [n.tag, null]],
      jsonLd: [{
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: n.title,
        description: n.short,
        author: { '@id': `${SITE}/#org` },
        publisher: { '@id': `${SITE}/#org` },
      }],
      body: (u) => `
<section class="section--tight" style="padding-top:0">
  <div class="container">
    <div class="page-hero">
      <div class="page-hero__text gcard">
        <span class="eyebrow eyebrow--gold"><i></i>${n.date} · чтение ${n.readTime}</span>
        <h1 class="h1">${n.title}</h1>
        <p>${n.short}</p>
        <div class="page-hero__chips">
          <span>${I.check}${n.categoryLabel}</span>
          <span>${I.check}${n.tag}</span>
        </div>
        <div class="page-hero__actions">
          <button class="btn" type="button" data-modal="Консультация: ${esc(n.tag)}" data-context="Статья «${esc(n.title)}» — нужна проверка бизнеса под новые правила 2026">Проверить мой бизнес ${I.arrow}</button>
          ${n.serviceLink ? `<a class="btn btn--outline" href="${u(n.serviceLink)}">${n.serviceLabel || 'Перейти к услуге'}</a>` : ''}
        </div>
      </div>
      <div class="page-hero__media"><img src="${u(n.image)}" alt="${esc(n.title)}"></div>
    </div>
  </div>
</section>
${n.facts?.length ? `
<section class="section--tight reveal">
  <div class="container">
    <div class="gloss-facts">
      ${n.facts.map((fc) => `<div class="gloss-fact gcard"><div class="gloss-fact__val tnum">${fc.val}</div><p>${fc.label}</p></div>`).join('')}
    </div>
  </div>
</section>` : ''}
<section class="section reveal">
  <div class="container">
    <div class="prose gcard">
      <div><span class="eyebrow"><i></i>Суть за 30 секунд</span><h2 class="h2">Что именно <span class="accent">изменилось</span></h2></div>
      <div class="prose__body"><p>${n.summary}</p></div>
    </div>
  </div>
</section>
${n.sections?.length ? `
<section class="section reveal">
  <div class="container">
    <div class="section-head">
      <div><span class="eyebrow eyebrow--gold"><i></i>Подробный разбор</span><h2 class="h2">Все пункты закона — <span class="accent">простыми словами</span></h2></div>
      <p>Расшифровываем каждое требование и показываем, как «Аксиома» закрывает этот риск на практике</p>
    </div>
    <div class="features">
      ${n.sections.map((sec, idx) => `
      <article class="feature gcard">
        <div class="feature__top">
          <span class="feature__num">Пункт 0${idx + 1}</span>
        </div>
        <h3>${sec.title}</h3>
        <div class="feature__explain">
          <span class="feature__lbl">${I.sparkle} Что это значит на практике</span>
          <p>${sec.explain}</p>
        </div>
        <div class="feature__foot">
          <div class="feature__benefit">${I.shield}<span><b>Как помогает «Аксиома»:</b> ${sec.action}</span></div>
          <button class="feature__ask" type="button" data-modal="${esc(sec.title)}" data-context="Новость «${esc(n.tag)}» → ${esc(sec.title)}">Обсудить с главбухом ${I.arrow}</button>
        </div>
      </article>`).join('')}
    </div>
  </div>
</section>` : ''}
${n.checklist?.length ? `
<section class="section reveal">
  <div class="container">
    <div class="docs-box gcard">
      <span class="eyebrow eyebrow--gold"><i></i>План действий 2026</span>
      <h2 class="h2">Чек-лист для руководителя и бухгалтера</h2>
      <ul class="docs-list">
        ${n.checklist.map((item) => `<li>${I.check}<span>${item}</span></li>`).join('')}
      </ul>
    </div>
  </div>
</section>` : ''}
<section class="section reveal">
  <div class="container">
    <div class="section-head"><h2 class="h2">Другие изменения законодательства</h2><a class="btn btn--outline btn--sm" href="${u('/news/')}">Все ${NEWS.length} разборов ${I.arrow}</a></div>
    <div class="news-grid news-grid--3">${others.map((o) => newsCard(u, o)).join('')}</div>
  </div>
</section>
${ctaSection(u, `${n.tag}: адаптируем ваш учёт без штрафов`, 'Оставьте телефон — главный бухгалтер проверит ваши договоры, кассы, 1С и налоговый режим под правила 2026 года.')}`,
    });
  };

  /* ---------------- Клиенты, О компании, Контакты, Юридические ---------------- */
  const clientsPage = () => layout({
    file: 'clients/index.html',
    path: '/clients/',
    title: 'Наши клиенты и банки-партнёры | AXIOMA',
    desc: 'Компании, бренды на Wildberries и предприниматели, которые доверяют бухгалтерию фирме «Аксиома». Банки-партнёры: Сбербанк, ВТБ, Альфа-Банк.',
    active: 'clients',
    crumbs: [['Наши клиенты', null]],
    body: (u) => `
<section class="section--tight" style="padding-top:0">
  <div class="container">
    <span class="eyebrow"><i></i>${CLIENTS.eyebrow}</span>
    <h1 class="h1" style="margin-bottom:14px">${hl(CLIENTS.title)}</h1>
    <p class="muted" style="max-width:720px;font-size:17px;margin-bottom:32px">${CLIENTS.text}</p>
    <div class="clients-grid">
      ${CLIENTS.clients.map((c) => clientCard(u, c)).join('')}
    </div>
    <h2 class="h3" style="margin:40px 0 14px">Технологические и банковские партнёры</h2>
    <div class="partners-strip">${CLIENTS.partners.map((p) => partnerPill(u, p)).join('')}</div>
  </div>
</section>
${ctaSection(u)}`,
  });

  const aboutPage = () => layout({
    file: 'about/index.html',
    path: '/about/',
    title: 'О компании «Аксиома» — команда со стажем 15+ лет | Иваново',
    desc: 'Бухгалтерская фирма «Аксиома» (ИП Арутюнова Эльвира Геннадьевна): главбух со стажем более 15 лет, финансовые гарантии по договору, офис в Иваново и удалённое сопровождение по РФ.',
    active: 'about',
    crumbs: [['О компании', null]],
    jsonLd: [orgJsonLd],
    body: (u) => `
<section class="section--tight" style="padding-top:0">
  <div class="container">
    <div class="about">
      <div class="about__text gcard">
        <span class="eyebrow"><i></i>${H.about.eyebrow}</span>
        <h1 class="h1" style="margin-bottom:18px">${hl(H.about.title)}</h1>
        ${H.about.paragraphs.map((p) => `<p>${p}</p>`).join('')}
        <blockquote class="about__quote">«${H.about.quote}»</blockquote>
        <ul class="about__facts">${H.about.facts.map((f) => `<li>${tile('fact-ic', f.icon, 'check')}<span>${f.text}</span></li>`).join('')}</ul>
        <div class="btn-pair">
          <button class="btn" type="button" data-modal="Записаться на встречу в офис">Записаться на встречу</button>
          <a class="btn btn--outline" href="${u('/tariffs/')}">Смотреть тарифы</a>
        </div>
      </div>
      <div class="chief-card">
        <img src="${u('assets/img/orig/elvira-chief-pro.jpg')}" alt="${esc(CO.chief)}">
        <div class="chief-card__tag">${CO.chiefExp} · АНК №1801255</div>
        <h3>${CO.chief}</h3>
        <p>${CO.legal}<br>ИНН ${CO.inn} · ОГРН ${CO.ogrn}<br>${CO.address}</p>
      </div>
    </div>
    ${certsGrid(u)}
  </div>
</section>
<section class="section reveal">
  <div class="container">
    <div class="stats">${H.stats.map((s) => `<div class="stat gcard"><div class="stat__num tnum">${hl(s.value)}</div><p>${s.label}</p></div>`).join('')}</div>
  </div>
</section>
${ctaSection(u)}`,
  });

  const contactsPage = () => layout({
    file: 'contacts/index.html',
    path: '/contacts/',
    title: 'Контакты и реквизиты Бухгалтерской фирмы «Аксиома» — Иваново',
    desc: 'Контакты «Аксиомы»: +7 (930) 341-82-12, 26-11-10, ychet.aksioma@mail.ru, г. Иваново, пер. Посадский, д. 4, офис 213. ИНН 370402667608.',
    active: 'contacts',
    crumbs: [['Контакты', null]],
    jsonLd: [orgJsonLd],
    body: (u) => `
<section class="section--tight" style="padding-top:0">
  <div class="container">
    <span class="eyebrow"><i></i>Свяжитесь с нами</span>
    <h1 class="h1" style="margin-bottom:28px">Контакты и <span class="accent">реквизиты</span></h1>
    <div class="contacts">
      <div class="contact-card gcard">
        <div class="contact-row">${tile('ic-box', 'phone')}<div><small>Телефоны</small><a href="tel:${CO.phoneRaw}">${CO.phone}</a><br><a href="tel:${CO.phoneLocalRaw}">${CO.phoneLocal}</a></div></div>
        <div class="contact-row">${tile('ic-box', 'mail')}<div><small>Электронная почта</small><a href="mailto:${CO.email}">${CO.email}</a></div></div>
        <div class="contact-row">${tile('ic-box', 'pin')}<div><small>Офис в Иванове</small><b>${CO.address}</b><small style="margin-top:4px">${CO.hours}</small></div></div>
        <div class="contact-row">${tile('ic-box', 'doc')}<div><small>Реквизиты</small><b style="font-size:14.5px;font-weight:600;line-height:1.55">${CO.legal}<br>ИНН ${CO.inn} · ОГРН ${CO.ogrn}<br>${CO.bank}<br>БИК ${CO.bik} · р/с ${CO.rs}</b></div></div>
        <div class="btn-pair">
          <button class="btn" type="button" data-modal="Заказать звонок">Заказать звонок</button>
          <a class="btn btn--outline" href="${CO.telegram}" target="_blank" rel="noopener">${I.telegram} Telegram</a>
          <a class="btn btn--outline" href="${CO.whatsapp}" target="_blank" rel="noopener">${I.whatsapp} WhatsApp</a>
        </div>
      </div>
      <div class="map"><iframe src="https://yandex.ru/map-widget/v1/?text=${encodeURIComponent(CO.mapQuery)}&z=16" title="Офис «Аксиома» на карте Иванова" loading="lazy" allowfullscreen></iframe></div>
    </div>
  </div>
</section>
${ctaSection(u)}`,
  });

  const privacyPage = () => layout({
    file: 'privacy-policy/index.html',
    path: '/privacy-policy/',
    title: 'Политика конфиденциальности | AXIOMA',
    desc: 'Политика обработки персональных данных Бухгалтерской фирмы «Аксиома» (ИП Арутюнова Эльвира Геннадьевна).',
    crumbs: [['Политика конфиденциальности', null]],
    body: () => `
<section class="section--tight" style="padding-top:0">
  <div class="container">
    <div class="legal gcard">
      <h1 class="h2">Политика конфиденциальности</h1>
      <p>Настоящая Политика обработки персональных данных составлена в соответствии с Федеральным законом № 152-ФЗ «О персональных данных» и определяет порядок обработки данных оператором — <b>${CO.legal}</b> (Бухгалтерская фирма «Аксиома», ИНН ${CO.inn}, ОГРН ${CO.ogrn}, адрес: ${CO.address}).</p>
      <h2>1. Какие данные обрабатываются</h2>
      <p>Имя, контактный номер телефона, адрес электронной почты и сведения о задаче, добровольно переданные пользователем через формы обратной связи, калькулятор или квиз на сайте.</p>
      <h2>2. Цели обработки</h2>
      <p>Консультирование по бухгалтерским и юридическим услугам, расчёт стоимости обслуживания, заключение и исполнение договоров.</p>
      <h2>3. Права субъекта данных</h2>
      <p>Вы вправе запросить уточнение, блокирование или отзыв согласия на обработку персональных данных, направив обращение на <a href="mailto:${CO.email}" style="color:var(--accent-2)">${CO.email}</a> или по телефону ${CO.phone}.</p>
    </div>
  </div>
</section>`,
  });

  const agreementPage = () => layout({
    file: 'user-agreement/index.html',
    path: '/user-agreement/',
    title: 'Пользовательское соглашение | AXIOMA',
    desc: 'Пользовательское соглашение сайта Бухгалтерской фирмы «Аксиома».',
    crumbs: [['Пользовательское соглашение', null]],
    body: () => `
<section class="section--tight" style="padding-top:0">
  <div class="container">
    <div class="legal gcard">
      <h1 class="h2">Пользовательское соглашение</h1>
      <p>Сайт принадлежит <b>${CO.legal}</b> (Бухгалтерская фирма «Аксиома», ИНН ${CO.inn}, ОГРН ${CO.ogrn}).</p>
      <h2>1. Информационный характер материалов</h2>
      <p>Информация о тарифах, расчёты онлайн-калькулятора и статьи справочника носят справочный характер и не являются публичной офертой в смысле ст. 437 ГК РФ. Точная стоимость и состав работ определяются договором на оказание услуг.</p>
      <h2>2. Интеллектуальная собственность</h2>
      <p>Все тексты, дизайн и графика сайта защищены законодательством РФ об авторском праве.</p>
      <h2>3. Обратная связь</h2>
      <p>По всем вопросам работы сайта обращайтесь на <a href="mailto:${CO.email}" style="color:var(--accent-2)">${CO.email}</a> или по телефону ${CO.phone}.</p>
    </div>
  </div>
</section>`,
  });

  const notFoundPage = () => layout({
    file: '404.html',
    path: '/404.html',
    title: 'Страница не найдена | AXIOMA',
    desc: 'Запрошенная страница не найдена.',
    body: (u) => `
<section class="err">
  <div class="container">
    <div class="err__code">404</div>
    <h1 class="h2" style="margin:12px 0 14px">Такой страницы нет</h1>
    <p class="muted" style="margin-bottom:26px">Начните с главной, воспользуйтесь калькулятором стоимости или позвоните нам.</p>
    <div class="btn-pair" style="justify-content:center">
      <a class="btn" href="${u('/')}">На главную</a>
      <a class="btn btn--outline" href="${u('/tariffs/')}">Тарифы</a>
      <a class="btn btn--ghost" href="tel:${CO.phoneRaw}">${CO.phone}</a>
    </div>
  </div>
</section>`,
  });

  const pages = [
    ['index.html', homePage()],
    ['services/index.html', servicesIndex()],
    ...SERVICES.map((s) => [`${s.path.replace(/^\/+/, '')}index.html`, servicePage(s)]),
    ...SERVICES.flatMap((s) => ((DETAILS[s.slug] && DETAILS[s.slug].subs) || []).map((sub) => [`${subPath(s, sub).replace(/^\/+/, '')}index.html`, subServicePage(s, sub)])),
    ['tariffs/index.html', tariffsPage()],
    ['spravochnik/index.html', glossIndex()],
    ...GLOSS.map((g) => [`spravochnik/${g.slug}/index.html`, glossPage(g)]),
    ['news/index.html', newsIndex()],
    ...NEWS.map((n) => [`news/${n.slug}/index.html`, newsPage(n)]),
    ['clients/index.html', clientsPage()],
    ['about/index.html', aboutPage()],
    ['contacts/index.html', contactsPage()],
    ['privacy-policy/index.html', privacyPage()],
    ['user-agreement/index.html', agreementPage()],
    ['404.html', notFoundPage()],
  ];

  const today = new Date().toISOString().slice(0, 10);
  const urls = pages
    .filter(([f]) => f !== '404.html')
    .map(([f]) => `${SITE}/${f.replace(/index\.html$/, '')}`);
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((loc) => `  <url><loc>${loc}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`;
  const robots = `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`;

  return { pages, files: { 'sitemap.xml': sitemap, 'robots.txt': robots } };
}
