// Суперсовременные 3D-стеклянные иконки AXIOMA (стиль Apple VisionOS / Stripe / Linear 2026)
// Многослойные градиенты, матовое стекло, блики и световые ядра. Уникальные id генерируются в render.mjs.

export const I = {
  // Служебные UI-глифы (чистые, прецизионные)
  phone: '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none"><defs><linearGradient id="g-ph" x1="3" y1="2" x2="21" y2="22" gradientUnits="userSpaceOnUse"><stop stop-color="#6EE7B7"/><stop offset="1" stop-color="#10B981"/></linearGradient></defs><path d="M20.6 16.5v2.8a2 2 0 0 1-2.2 2 19.2 19.2 0 0 1-8.4-3 18.8 18.8 0 0 1-5.8-5.8 19.2 19.2 0 0 1-3-8.4A2 2 0 0 1 3.2 2H6a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.6a2 2 0 0 1-.4 2.1L7 9.7a15.4 15.4 0 0 0 5.8 5.8l1.3-1.3a2 2 0 0 1 2.1-.4c.8.3 1.7.6 2.6.7a2 2 0 0 1 1.8 2z" fill="url(#g-ph)" stroke="rgba(255,255,255,.35)" stroke-width="1"/></svg>',
  arrow: '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
  arrowLeft: '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>',
  arrowUpRight: '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17L17 7M8 7h9v9"/></svg>',
  arrowUp: '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
  chevron: '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
  plus: '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  close: '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  menu: '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
  search: '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.8-3.8"/></svg>',
  check: '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none"><defs><linearGradient id="g-chk" x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse"><stop stop-color="#FF9BB2"/><stop offset="1" stop-color="#D94568"/></linearGradient></defs><circle cx="12" cy="12" r="9.5" fill="url(#g-chk)" fill-opacity=".22" stroke="url(#g-chk)" stroke-width="1.6"/><path d="M8.2 12.4l2.5 2.5 5.2-5.4" stroke="#FFF4F7" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  ok: '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  star: '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/></svg>',
  sun: '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  moon: '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
  telegram: '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="currentColor"><path d="M21.9 4.4c.3-1.2-.5-1.8-1.5-1.4L2.6 9.9c-1.2.5-1.2 1.2-.2 1.5l4.6 1.4 10.6-6.7c.5-.3 1-.1.6.2L9.6 14l-.3 4.8c.5 0 .7-.2 1-.5l2.3-2.2 4.8 3.5c.9.5 1.5.2 1.7-.8l2.8-14.4z"/></svg>',
  whatsapp: '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.8 14.1c-.2.7-1.4 1.3-2 1.4-.5.1-1.2.1-1.9-.1-.5-.2-1.1-.4-1.8-.7-3.2-1.4-5.3-4.6-5.5-4.8-.2-.2-1.3-1.7-1.3-3.3s.8-2.3 1.1-2.6c.3-.3.6-.4.9-.4h.6c.2 0 .5-.1.7.5.3.6.9 2.2 1 2.4.1.2.1.4 0 .6-.1.2-.2.4-.4.6-.2.2-.3.4-.5.5-.2.2-.3.4-.1.7.2.3.8 1.4 1.8 2.2 1.2 1.1 2.2 1.4 2.5 1.6.3.2.5.1.7-.1.2-.2.8-1 1-1.3.2-.3.5-.3.8-.2.3.1 2 .9 2.3 1.1.3.2.6.3.7.4.1.2.1.9-.2 1.6z"/></svg>',

  /* =========================================================================
     СУПЕРСОВРЕМЕННЫЕ 3D-СТЕКЛЯННЫЕ ИКОНКИ (32x32 viewBox, слои, градиенты, блики)
     ========================================================================= */

  // 1. Калькулятор / Комплексная бухгалтерия — Коралловый кристалл + Жидкое золото
  calc: `<svg aria-hidden="true" focusable="false" viewBox="0 0 32 32" fill="none">
    <defs>
      <linearGradient id="c-bg" x1="5" y1="3" x2="27" y2="29" gradientUnits="userSpaceOnUse"><stop stop-color="#FF8DA8"/><stop offset=".55" stop-color="#E14D72"/><stop offset="1" stop-color="#8A224B"/></linearGradient>
      <linearGradient id="c-scr" x1="9" y1="6" x2="23" y2="13" gradientUnits="userSpaceOnUse"><stop stop-color="#FFF2D6"/><stop offset="1" stop-color="#E7B97B"/></linearGradient>
      <linearGradient id="c-rim" x1="6" y1="3" x2="24" y2="28" gradientUnits="userSpaceOnUse"><stop stop-color="#FFFFFF" stop-opacity=".75"/><stop offset=".4" stop-color="#FFFFFF" stop-opacity=".12"/><stop offset="1" stop-color="#FFD1DC" stop-opacity=".35"/></linearGradient>
    </defs>
    <rect x="5.5" y="3" width="21" height="26" rx="6" fill="url(#c-bg)" stroke="url(#c-rim)" stroke-width="1.1"/>
    <rect x="8.8" y="6.5" width="14.4" height="6.2" rx="2.4" fill="url(#c-scr)"/>
    <path d="M18.5 8.6h2.8M19.9 7.6v2.1" stroke="#7A2444" stroke-width="1.3" stroke-linecap="round" opacity=".7"/>
    <circle cx="11.2" cy="17.1" r="1.75" fill="#FFF" fill-opacity=".92"/>
    <circle cx="16" cy="17.1" r="1.75" fill="#FFF" fill-opacity=".92"/>
    <circle cx="20.8" cy="17.1" r="1.75" fill="#FFE2B3"/>
    <circle cx="11.2" cy="22.1" r="1.75" fill="#FFF" fill-opacity=".85"/>
    <rect x="14.2" y="20.3" width="8.6" height="3.6" rx="1.8" fill="url(#c-scr)"/>
  </svg>`,

  // 2. Отчётность / Декларации — Небесный сапфир + Стеклянный лист + Золотая печать
  doc: `<svg aria-hidden="true" focusable="false" viewBox="0 0 32 32" fill="none">
    <defs>
      <linearGradient id="d-bk" x1="9" y1="2" x2="27" y2="27" gradientUnits="userSpaceOnUse"><stop stop-color="#818CF8"/><stop offset="1" stop-color="#4338CA"/></linearGradient>
      <linearGradient id="d-fr" x1="5" y1="5" x2="24" y2="29" gradientUnits="userSpaceOnUse"><stop stop-color="#E0E7FF" stop-opacity=".96"/><stop offset=".55" stop-color="#A5B4FC" stop-opacity=".88"/><stop offset="1" stop-color="#6366F1" stop-opacity=".92"/></linearGradient>
      <linearGradient id="d-ok" x1="18" y1="18" x2="29" y2="29" gradientUnits="userSpaceOnUse"><stop stop-color="#6EE7B7"/><stop offset="1" stop-color="#059669"/></linearGradient>
    </defs>
    <rect x="10" y="3" width="16.5" height="21.5" rx="4.5" fill="url(#d-bk)" opacity=".75"/>
    <rect x="5.5" y="6" width="17.5" height="22" rx="4.8" fill="url(#d-fr)" stroke="rgba(255,255,255,.65)" stroke-width="1"/>
    <rect x="9.5" y="11.5" width="9.5" height="2.2" rx="1.1" fill="#1E1B4B" fill-opacity=".62"/>
    <rect x="9.5" y="16" width="7" height="2.2" rx="1.1" fill="#1E1B4B" fill-opacity=".46"/>
    <rect x="9.5" y="20.5" width="5.2" height="2.2" rx="1.1" fill="#1E1B4B" fill-opacity=".34"/>
    <circle cx="22.8" cy="23.2" r="5.6" fill="url(#d-ok)" stroke="rgba(255,255,255,.7)" stroke-width="1"/>
    <path d="M20.3 23.3l1.7 1.7 3.4-3.6" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,

  // 3. Маркетплейсы и Честный ЗНАК — Аметистовый Data Matrix + Золотой лазерный луч
  qr: `<svg aria-hidden="true" focusable="false" viewBox="0 0 32 32" fill="none">
    <defs>
      <linearGradient id="q-a" x1="4" y1="4" x2="15" y2="15" gradientUnits="userSpaceOnUse"><stop stop-color="#F0ABFC"/><stop offset="1" stop-color="#A21CAF"/></linearGradient>
      <linearGradient id="q-b" x1="17" y1="4" x2="28" y2="15" gradientUnits="userSpaceOnUse"><stop stop-color="#FDE68A"/><stop offset="1" stop-color="#D97706"/></linearGradient>
      <linearGradient id="q-c" x1="4" y1="17" x2="15" y2="28" gradientUnits="userSpaceOnUse"><stop stop-color="#C4B5FD"/><stop offset="1" stop-color="#6D28D9"/></linearGradient>
      <linearGradient id="q-beam" x1="3" y1="16" x2="29" y2="16" gradientUnits="userSpaceOnUse"><stop stop-color="#F472B6" stop-opacity="0"/><stop offset=".5" stop-color="#FFF5D6"/><stop offset="1" stop-color="#F472B6" stop-opacity="0"/></linearGradient>
    </defs>
    <rect x="4" y="4" width="10.5" height="10.5" rx="3.2" fill="url(#q-a)" stroke="rgba(255,255,255,.55)" stroke-width="1"/>
    <rect x="7.3" y="7.3" width="3.9" height="3.9" rx="1.1" fill="#fff"/>
    <rect x="17.5" y="4" width="10.5" height="10.5" rx="3.2" fill="url(#q-b)" stroke="rgba(255,255,255,.6)" stroke-width="1"/>
    <rect x="20.8" y="7.3" width="3.9" height="3.9" rx="1.1" fill="#fff"/>
    <rect x="4" y="17.5" width="10.5" height="10.5" rx="3.2" fill="url(#q-c)" stroke="rgba(255,255,255,.55)" stroke-width="1"/>
    <rect x="7.3" y="20.8" width="3.9" height="3.9" rx="1.1" fill="#fff"/>
    <rect x="17.5" y="17.5" width="4.4" height="4.4" rx="1.3" fill="#F0ABFC"/>
    <rect x="23.6" y="17.5" width="4.4" height="4.4" rx="1.3" fill="#FDE68A"/>
    <rect x="17.5" y="23.6" width="4.4" height="4.4" rx="1.3" fill="#C4B5FD"/>
    <rect x="23.6" y="23.6" width="4.4" height="4.4" rx="1.3" fill="#FF8DA8"/>
    <rect x="2.5" y="15.1" width="27" height="1.8" rx=".9" fill="url(#q-beam)"/>
  </svg>`,

  // 4. Банки и 115-ФЗ — Изумрудный хрустальный банк + Платиновые колонны
  bank: `<svg aria-hidden="true" focusable="false" viewBox="0 0 32 32" fill="none">
    <defs>
      <linearGradient id="b-top" x1="4" y1="4" x2="28" y2="14" gradientUnits="userSpaceOnUse"><stop stop-color="#6EE7B7"/><stop offset="1" stop-color="#059669"/></linearGradient>
      <linearGradient id="b-col" x1="16" y1="12" x2="16" y2="25" gradientUnits="userSpaceOnUse"><stop stop-color="#FFFFFF" stop-opacity=".95"/><stop offset="1" stop-color="#A7F3D0" stop-opacity=".75"/></linearGradient>
      <linearGradient id="b-base" x1="4" y1="24" x2="28" y2="28" gradientUnits="userSpaceOnUse"><stop stop-color="#34D399"/><stop offset="1" stop-color="#047857"/></linearGradient>
    </defs>
    <path d="M15.1 4.1a1.8 1.8 0 0 1 1.8 0l10.6 6.2c.9.5.5 1.9-.5 1.9H5c-1 0-1.4-1.4-.5-1.9l10.6-6.2z" fill="url(#b-top)" stroke="rgba(255,255,255,.6)" stroke-width="1"/>
    <circle cx="16" cy="8.8" r="1.6" fill="#FEF3C7"/>
    <rect x="7" y="13.5" width="3.6" height="10" rx="1.4" fill="url(#b-col)"/>
    <rect x="14.2" y="13.5" width="3.6" height="10" rx="1.4" fill="url(#b-col)"/>
    <rect x="21.4" y="13.5" width="3.6" height="10" rx="1.4" fill="url(#b-col)"/>
    <rect x="4" y="24" width="24" height="4" rx="2" fill="url(#b-base)" stroke="rgba(255,255,255,.45)" stroke-width="1"/>
  </svg>`,

  // 5. ВЭД и импорт — 3D-сфера океан-лазурь + Золотая орбита
  globe: `<svg aria-hidden="true" focusable="false" viewBox="0 0 32 32" fill="none">
    <defs>
      <radialGradient id="gl-sp" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(11.5 10.5) rotate(50) scale(20)"><stop stop-color="#7DD3FC"/><stop offset=".52" stop-color="#0284C7"/><stop offset="1" stop-color="#1E3A8A"/></radialGradient>
      <linearGradient id="gl-orb" x1="3" y1="22" x2="29" y2="10" gradientUnits="userSpaceOnUse"><stop stop-color="#FEF08A"/><stop offset=".5" stop-color="#F59E0B"/><stop offset="1" stop-color="#FF9BB2"/></linearGradient>
    </defs>
    <circle cx="16" cy="16" r="11.5" fill="url(#gl-sp)" stroke="rgba(255,255,255,.55)" stroke-width="1.1"/>
    <ellipse cx="16" cy="16" rx="5.2" ry="11.3" stroke="rgba(255,255,255,.42)" stroke-width="1.3"/>
    <path d="M5 16h22M7 10.5h18M7 21.5h18" stroke="rgba(255,255,255,.32)" stroke-width="1.2"/>
    <path d="M3.5 20.5C6.5 24 14 23.2 21 19.3s10-8.8 7.5-11.3" stroke="url(#gl-orb)" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="24.8" cy="10.8" r="2.2" fill="#FEF08A"/>
  </svg>`,

  // 6. 1С Облако, Контур, ЭДО — 3D-облако индиго-стекло + Золотой маркер синхронизации
  cloud: `<svg aria-hidden="true" focusable="false" viewBox="0 0 32 32" fill="none">
    <defs>
      <linearGradient id="cl-bg" x1="6" y1="6" x2="26" y2="25" gradientUnits="userSpaceOnUse"><stop stop-color="#BAE6FD"/><stop offset=".48" stop-color="#38BDF8"/><stop offset="1" stop-color="#2563EB"/></linearGradient>
      <linearGradient id="cl-b" x1="12" y1="15" x2="21" y2="24" gradientUnits="userSpaceOnUse"><stop stop-color="#FEF08A"/><stop offset="1" stop-color="#F59E0B"/></linearGradient>
    </defs>
    <path d="M23.5 25H9.3a6 6 0 0 1-.8-11.94A7.8 7.8 0 0 1 23.6 14.3a5.4 5.4 0 0 1-.1 10.7z" fill="url(#cl-bg)" stroke="rgba(255,255,255,.68)" stroke-width="1.1"/>
    <circle cx="16" cy="19.2" r="4.8" fill="url(#cl-b)" stroke="rgba(255,255,255,.7)" stroke-width=".9"/>
    <path d="M13.9 19.3l1.4 1.5 2.9-3" stroke="#1E1B4B" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,

  // 7. Бесплатная регистрация (0 ₽) — Рубиново-золотой подарочный кристалл
  gift: `<svg aria-hidden="true" focusable="false" viewBox="0 0 32 32" fill="none">
    <defs>
      <linearGradient id="gf-box" x1="6" y1="12" x2="26" y2="28" gradientUnits="userSpaceOnUse"><stop stop-color="#FB7185"/><stop offset="1" stop-color="#BE123C"/></linearGradient>
      <linearGradient id="gf-lid" x1="4" y1="10" x2="28" y2="16" gradientUnits="userSpaceOnUse"><stop stop-color="#FDA4AF"/><stop offset="1" stop-color="#E11D48"/></linearGradient>
      <linearGradient id="gf-rib" x1="14" y1="4" x2="19" y2="28" gradientUnits="userSpaceOnUse"><stop stop-color="#FEF08A"/><stop offset="1" stop-color="#D97706"/></linearGradient>
    </defs>
    <path d="M16 11c-2.2-4.8-7.4-4.5-6.2-1 .8 2.2 4 1.5 6.2 1zm0 0c2.2-4.8 7.4-4.5 6.2-1-.8 2.2-4 1.5-6.2 1z" fill="url(#gf-rib)" stroke="rgba(255,255,255,.6)" stroke-width=".9"/>
    <rect x="6" y="15" width="20" height="13" rx="3.8" fill="url(#gf-box)" stroke="rgba(255,255,255,.45)" stroke-width="1"/>
    <rect x="4" y="10.5" width="24" height="5.4" rx="2.2" fill="url(#gf-lid)" stroke="rgba(255,255,255,.65)" stroke-width="1"/>
    <rect x="14.1" y="10.5" width="3.8" height="17.5" rx="1" fill="url(#gf-rib)"/>
  </svg>`,

  // 8. Юридические услуги — Литое золото + королевская слива (весы правосудия)
  scale: `<svg aria-hidden="true" focusable="false" viewBox="0 0 32 32" fill="none">
    <defs>
      <linearGradient id="sc-g" x1="6" y1="4" x2="26" y2="28" gradientUnits="userSpaceOnUse"><stop stop-color="#FEF08A"/><stop offset=".5" stop-color="#F59E0B"/><stop offset="1" stop-color="#B45309"/></linearGradient>
      <linearGradient id="sc-p" x1="4" y1="13" x2="12" y2="21" gradientUnits="userSpaceOnUse"><stop stop-color="#F9A8D4"/><stop offset="1" stop-color="#BE185D"/></linearGradient>
      <linearGradient id="sc-p2" x1="20" y1="13" x2="28" y2="21" gradientUnits="userSpaceOnUse"><stop stop-color="#C4B5FD"/><stop offset="1" stop-color="#6D28D9"/></linearGradient>
    </defs>
    <rect x="14.8" y="5" width="2.4" height="20.5" rx="1.2" fill="url(#sc-g)"/>
    <rect x="9.5" y="24.5" width="13" height="3.2" rx="1.6" fill="url(#sc-g)" stroke="rgba(255,255,255,.45)" stroke-width=".8"/>
    <rect x="5.5" y="8.2" width="21" height="2.4" rx="1.2" fill="url(#sc-g)"/>
    <circle cx="16" cy="9.4" r="2.7" fill="#FFFBEB" stroke="url(#sc-g)" stroke-width="1.3"/>
    <path d="M8.5 10.2L4.2 18.2a4.6 4.6 0 0 0 8.6 0L8.5 10.2z" fill="url(#sc-p)" stroke="rgba(255,255,255,.55)" stroke-width=".9"/>
    <path d="M23.5 10.2l-4.3 8a4.6 4.6 0 0 0 8.6 0l-4.3-8z" fill="url(#sc-p2)" stroke="rgba(255,255,255,.55)" stroke-width=".9"/>
  </svg>`,

  // 9. Торги ЭТП — Янтарное золото + розовое титановое стекло (молоток торгов)
  gavel: `<svg aria-hidden="true" focusable="false" viewBox="0 0 32 32" fill="none">
    <defs>
      <linearGradient id="gv-h" x1="12" y1="4" x2="28" y2="18" gradientUnits="userSpaceOnUse"><stop stop-color="#FDBA74"/><stop offset=".5" stop-color="#F97316"/><stop offset="1" stop-color="#C2410C"/></linearGradient>
      <linearGradient id="gv-s" x1="5" y1="24" x2="18" y2="12" gradientUnits="userSpaceOnUse"><stop stop-color="#FEF3C7"/><stop offset="1" stop-color="#D97706"/></linearGradient>
      <linearGradient id="gv-b" x1="14" y1="24" x2="29" y2="28" gradientUnits="userSpaceOnUse"><stop stop-color="#FF9BB2"/><stop offset="1" stop-color="#BE123C"/></linearGradient>
    </defs>
    <path d="M16.2 14.3L6.6 23.9a1.8 1.8 0 0 0 2.6 2.6l9.6-9.6-2.6-2.6z" fill="url(#gv-s)" stroke="rgba(255,255,255,.5)" stroke-width=".8"/>
    <rect x="18.2" y="3.6" width="11.2" height="7" rx="2.6" transform="rotate(45 18.2 3.6)" fill="url(#gv-h)" stroke="rgba(255,255,255,.65)" stroke-width="1"/>
    <rect x="14.5" y="24.2" width="14" height="3.8" rx="1.9" fill="url(#gv-b)" stroke="rgba(255,255,255,.5)" stroke-width=".9"/>
  </svg>`,

  // 10. Аудит и оптимизация — Изумрудно-золотые 3D-кристаллы роста
  chart: `<svg aria-hidden="true" focusable="false" viewBox="0 0 32 32" fill="none">
    <defs>
      <linearGradient id="ch-1" x1="6" y1="17" x2="11" y2="27" gradientUnits="userSpaceOnUse"><stop stop-color="#93C5FD"/><stop offset="1" stop-color="#2563EB"/></linearGradient>
      <linearGradient id="ch-2" x1="13" y1="12" x2="18" y2="27" gradientUnits="userSpaceOnUse"><stop stop-color="#F9A8D4"/><stop offset="1" stop-color="#DB2777"/></linearGradient>
      <linearGradient id="ch-3" x1="21" y1="6" x2="26" y2="27" gradientUnits="userSpaceOnUse"><stop stop-color="#6EE7B7"/><stop offset="1" stop-color="#059669"/></linearGradient>
    </defs>
    <rect x="4.5" y="17.5" width="5.8" height="10" rx="2.2" fill="url(#ch-1)" stroke="rgba(255,255,255,.5)" stroke-width=".9"/>
    <rect x="13.1" y="12.5" width="5.8" height="15" rx="2.2" fill="url(#ch-2)" stroke="rgba(255,255,255,.55)" stroke-width=".9"/>
    <rect x="21.7" y="7" width="5.8" height="20.5" rx="2.2" fill="url(#ch-3)" stroke="rgba(255,255,255,.65)" stroke-width=".9"/>
    <path d="M5.5 12.2L13.5 6.8l4.5 2.4 8-5.2" stroke="#FEF08A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="26" cy="4" r="2.2" fill="#FEF08A"/>
  </svg>`,

  // 11. Щит гарантий / 115-ФЗ — Гранёный хрустальный щит коралл-золото
  shield: `<svg aria-hidden="true" focusable="false" viewBox="0 0 32 32" fill="none">
    <defs>
      <linearGradient id="sh-bg" x1="6" y1="3" x2="26" y2="29" gradientUnits="userSpaceOnUse"><stop stop-color="#FF96AE"/><stop offset=".5" stop-color="#D94568"/><stop offset="1" stop-color="#6B1D4A"/></linearGradient>
      <linearGradient id="sh-hi" x1="16" y1="3" x2="27" y2="26" gradientUnits="userSpaceOnUse"><stop stop-color="#FFFFFF" stop-opacity=".35"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>
    </defs>
    <path d="M16 3.2L5.8 7.3v7.6c0 6.8 4.4 11.8 10.2 13.7 5.8-1.9 10.2-6.9 10.2-13.7V7.3L16 3.2z" fill="url(#sh-bg)" stroke="rgba(255,255,255,.62)" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M16 3.8v24.1c5.2-1.8 9.4-6.4 9.4-12.9V7.9L16 3.8z" fill="url(#sh-hi)"/>
    <path d="M11.6 15.8l3.1 3.1 6-6.3" stroke="#FEF3C7" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,

  // 12. Майнинг / ЦФА — Неоновый фиолетово-циан 3D-процессор
  cpu: `<svg aria-hidden="true" focusable="false" viewBox="0 0 32 32" fill="none">
    <defs>
      <linearGradient id="cp-bg" x1="7" y1="7" x2="25" y2="25" gradientUnits="userSpaceOnUse"><stop stop-color="#A78BFA"/><stop offset="1" stop-color="#5B21B6"/></linearGradient>
      <linearGradient id="cp-core" x1="11" y1="11" x2="21" y2="21" gradientUnits="userSpaceOnUse"><stop stop-color="#67E8F9"/><stop offset="1" stop-color="#0284C7"/></linearGradient>
    </defs>
    <path d="M12 3.5v4M20 3.5v4M12 24.5v4M20 24.5v4M3.5 12h4M3.5 20h4M24.5 12h4M24.5 20h4" stroke="#E6C79C" stroke-width="2.2" stroke-linecap="round"/>
    <rect x="7" y="7" width="18" height="18" rx="4.5" fill="url(#cp-bg)" stroke="rgba(255,255,255,.6)" stroke-width="1.1"/>
    <rect x="11.5" y="11.5" width="9" height="9" rx="2.4" fill="url(#cp-core)" stroke="rgba(255,255,255,.7)" stroke-width=".9"/>
    <circle cx="16" cy="16" r="1.8" fill="#FFF"/>
  </svg>`,

  // 13. Зарплата и кадры — Объёмная стеклянная команда коралл + золото
  team: `<svg aria-hidden="true" focusable="false" viewBox="0 0 32 32" fill="none">
    <defs>
      <linearGradient id="tm-1" x1="5" y1="6" x2="18" y2="26" gradientUnits="userSpaceOnUse"><stop stop-color="#FDA4AF"/><stop offset="1" stop-color="#E11D48"/></linearGradient>
      <linearGradient id="tm-2" x1="16" y1="7" x2="28" y2="26" gradientUnits="userSpaceOnUse"><stop stop-color="#FDE68A"/><stop offset="1" stop-color="#D97706"/></linearGradient>
    </defs>
    <circle cx="21.5" cy="11.2" r="3.8" fill="url(#tm-2)" stroke="rgba(255,255,255,.55)" stroke-width=".9"/>
    <path d="M16 25.5c0-3.4 2.5-6 5.8-6s5.7 2.6 5.7 6a1.5 1.5 0 0 1-1.5 1.5H17.5a1.5 1.5 0 0 1-1.5-1.5z" fill="url(#tm-2)" opacity=".88"/>
    <circle cx="12.2" cy="10.2" r="4.5" fill="url(#tm-1)" stroke="rgba(255,255,255,.65)" stroke-width="1"/>
    <path d="M4.5 25.5c0-4.2 3.4-7.4 7.7-7.4s7.7 3.2 7.7 7.4a1.5 1.5 0 0 1-1.5 1.5H6a1.5 1.5 0 0 1-1.5-1.5z" fill="url(#tm-1)" stroke="rgba(255,255,255,.55)" stroke-width="1"/>
  </svg>`,

  // 14. Часы / Сроки / Расписание — Премиальный хронометр золото + сапфир
  clock: `<svg aria-hidden="true" focusable="false" viewBox="0 0 32 32" fill="none">
    <defs>
      <linearGradient id="ck-bg" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse"><stop stop-color="#FDE68A"/><stop offset=".5" stop-color="#F59E0B"/><stop offset="1" stop-color="#B45309"/></linearGradient>
      <radialGradient id="ck-in" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(13 12) rotate(50) scale(16)"><stop stop-color="#3B2454"/><stop offset="1" stop-color="#170E24"/></radialGradient>
    </defs>
    <circle cx="16" cy="16" r="12" fill="url(#ck-bg)" stroke="rgba(255,255,255,.65)" stroke-width="1"/>
    <circle cx="16" cy="16" r="9.1" fill="url(#ck-in)"/>
    <path d="M16 10.2v6.1l4.4 2.6" stroke="#FEF08A" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="16" cy="16" r="1.8" fill="#FF8DA8"/>
  </svg>`,

  // 15. Награда / Главбух / 3-НДФЛ — Золотой орден с рубиновым центром
  award: `<svg aria-hidden="true" focusable="false" viewBox="0 0 32 32" fill="none">
    <defs>
      <linearGradient id="aw-r" x1="10" y1="16" x2="22" y2="29" gradientUnits="userSpaceOnUse"><stop stop-color="#FB7185"/><stop offset="1" stop-color="#9F1239"/></linearGradient>
      <linearGradient id="aw-g" x1="8" y1="3" x2="24" y2="20" gradientUnits="userSpaceOnUse"><stop stop-color="#FEF08A"/><stop offset=".55" stop-color="#F59E0B"/><stop offset="1" stop-color="#B45309"/></linearGradient>
    </defs>
    <path d="M11 17.5L9.2 28.6l6.8-3.5 6.8 3.5-1.8-11.1H11z" fill="url(#aw-r)" stroke="rgba(255,255,255,.4)" stroke-width=".9" stroke-linejoin="round"/>
    <circle cx="16" cy="12" r="8.2" fill="url(#aw-g)" stroke="rgba(255,255,255,.7)" stroke-width="1.1"/>
    <path d="M16 7.5l1.4 2.9 3.2.5-2.3 2.2.5 3.2-2.8-1.5-2.8 1.5.5-3.2-2.3-2.2 3.2-.5L16 7.5z" fill="#FFFBEB"/>
  </svg>`,

  // 16. Портфель / Бизнес — Аметистовый кейс с золотым замком
  briefcase: `<svg aria-hidden="true" focusable="false" viewBox="0 0 32 32" fill="none">
    <defs>
      <linearGradient id="br-bg" x1="4" y1="9" x2="28" y2="27" gradientUnits="userSpaceOnUse"><stop stop-color="#C084FC"/><stop offset="1" stop-color="#6B21A8"/></linearGradient>
      <linearGradient id="br-cl" x1="13" y1="15" x2="19" y2="20" gradientUnits="userSpaceOnUse"><stop stop-color="#FEF08A"/><stop offset="1" stop-color="#D97706"/></linearGradient>
    </defs>
    <path d="M11.5 9.5V7a2.5 2.5 0 0 1 2.5-2.5h4A2.5 2.5 0 0 1 20.5 7v2.5" stroke="#FDE68A" stroke-width="2.2" stroke-linecap="round"/>
    <rect x="4" y="9.5" width="24" height="17.5" rx="4.5" fill="url(#br-bg)" stroke="rgba(255,255,255,.58)" stroke-width="1.1"/>
    <path d="M4.5 16.5h23" stroke="rgba(255,255,255,.28)" stroke-width="1.4"/>
    <rect x="13" y="14.2" width="6" height="4.8" rx="1.6" fill="url(#br-cl)" stroke="rgba(255,255,255,.65)" stroke-width=".8"/>
  </svg>`,

  // 17. Геометка / Офис — Глянцевый коралловый пин с жемчужным ядром
  pin: `<svg aria-hidden="true" focusable="false" viewBox="0 0 32 32" fill="none">
    <defs>
      <linearGradient id="pn-bg" x1="7" y1="3" x2="25" y2="28" gradientUnits="userSpaceOnUse"><stop stop-color="#FF96AE"/><stop offset=".55" stop-color="#E11D48"/><stop offset="1" stop-color="#881337"/></linearGradient>
    </defs>
    <path d="M16 28.8s9.5-8.4 9.5-15.6a9.5 9.5 0 1 0-19 0c0 7.2 9.5 15.6 9.5 15.6z" fill="url(#pn-bg)" stroke="rgba(255,255,255,.6)" stroke-width="1.1" stroke-linejoin="round"/>
    <circle cx="16" cy="13" r="3.9" fill="#FFF7ED" stroke="rgba(255,255,255,.9)" stroke-width="1"/>
  </svg>`,

  // 18. Почта — Стеклянный конверт сапфир-золото
  mail: `<svg aria-hidden="true" focusable="false" viewBox="0 0 32 32" fill="none">
    <defs>
      <linearGradient id="ml-bg" x1="4" y1="6" x2="28" y2="26" gradientUnits="userSpaceOnUse"><stop stop-color="#7DD3FC"/><stop offset="1" stop-color="#2563EB"/></linearGradient>
      <linearGradient id="ml-fl" x1="5" y1="7" x2="27" y2="18" gradientUnits="userSpaceOnUse"><stop stop-color="#E0F2FE"/><stop offset="1" stop-color="#93C5FD"/></linearGradient>
    </defs>
    <rect x="3.8" y="6.5" width="24.4" height="19" rx="4.5" fill="url(#ml-bg)" stroke="rgba(255,255,255,.6)" stroke-width="1.1"/>
    <path d="M5.5 8.5l10.5 8 10.5-8" fill="url(#ml-fl)" fill-opacity=".35" stroke="#FEF08A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,

  // 19. Предупреждение / Риск — Янтарно-рубиновая призма
  alert: `<svg aria-hidden="true" focusable="false" viewBox="0 0 32 32" fill="none">
    <defs>
      <linearGradient id="al-bg" x1="16" y1="4" x2="27" y2="27" gradientUnits="userSpaceOnUse"><stop stop-color="#FDE047"/><stop offset=".5" stop-color="#F97316"/><stop offset="1" stop-color="#DC2626"/></linearGradient>
    </defs>
    <path d="M13.8 5.2L3.6 23.2A2.5 2.5 0 0 0 5.8 27h20.4a2.5 2.5 0 0 0 2.2-3.8L18.2 5.2a2.5 2.5 0 0 0-4.4 0z" fill="url(#al-bg)" stroke="rgba(255,255,255,.65)" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M16 12v6.2" stroke="#FFF" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="16" cy="22.1" r="1.6" fill="#FFF"/>
  </svg>`,

  // 20. Искра / Простыми словами — Золотой хрустальный кристалл
  sparkle: `<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none">
    <defs>
      <linearGradient id="sp-g" x1="4" y1="2" x2="20" y2="21" gradientUnits="userSpaceOnUse"><stop stop-color="#FFF7D6"/><stop offset=".5" stop-color="#FBBF24"/><stop offset="1" stop-color="#F472B6"/></linearGradient>
    </defs>
    <path d="M12 2.2l2.3 7.1 7.1 2.3-7.1 2.3L12 21l-2.3-7.1-7.1-2.3 7.1-2.3L12 2.2z" fill="url(#sp-g)"/>
    <circle cx="19.2" cy="5.2" r="1.5" fill="#FF9BB2"/>
  </svg>`,

  // 21. BI-Витрина 1С / OLAP-куб — Голографический 3D-куб сапфир + изумруд + аметист
  cube: `<svg aria-hidden="true" focusable="false" viewBox="0 0 32 32" fill="none">
    <defs>
      <linearGradient id="cb-t" x1="6" y1="4" x2="26" y2="15" gradientUnits="userSpaceOnUse"><stop stop-color="#7DD3FC"/><stop offset="1" stop-color="#0EA5E9"/></linearGradient>
      <linearGradient id="cb-l" x1="5" y1="11" x2="16" y2="28" gradientUnits="userSpaceOnUse"><stop stop-color="#6EE7B7"/><stop offset="1" stop-color="#059669"/></linearGradient>
      <linearGradient id="cb-r" x1="16" y1="11" x2="27" y2="28" gradientUnits="userSpaceOnUse"><stop stop-color="#C084FC"/><stop offset="1" stop-color="#6D28D9"/></linearGradient>
    </defs>
    <path d="M16 3.6L26.8 9.8 16 16 5.2 9.8 16 3.6z" fill="url(#cb-t)" stroke="rgba(255,255,255,.72)" stroke-width="1" stroke-linejoin="round"/>
    <path d="M5.2 9.8L16 16v12.4L5.2 22.2V9.8z" fill="url(#cb-l)" stroke="rgba(255,255,255,.55)" stroke-width="1" stroke-linejoin="round"/>
    <path d="M26.8 9.8L16 16v12.4l10.8-6.2V9.8z" fill="url(#cb-r)" stroke="rgba(255,255,255,.55)" stroke-width="1" stroke-linejoin="round"/>
    <circle cx="16" cy="16" r="2.7" fill="#FFF" fill-opacity=".92"/>
  </svg>`,
};

// Карта мягкого светового ореола для стеклянных плиток под каждую иконку
export const ICON_TONES = {
  calc: 'rgba(231, 103, 130, .28)',
  doc: 'rgba(99, 102, 241, .30)',
  qr: 'rgba(192, 132, 252, .30)',
  bank: 'rgba(16, 185, 129, .28)',
  globe: 'rgba(14, 165, 233, .30)',
  cloud: 'rgba(56, 189, 248, .28)',
  gift: 'rgba(244, 63, 94, .30)',
  scale: 'rgba(245, 158, 11, .28)',
  gavel: 'rgba(249, 115, 22, .30)',
  chart: 'rgba(16, 185, 129, .28)',
  shield: 'rgba(231, 103, 130, .30)',
  cpu: 'rgba(139, 92, 246, .30)',
  team: 'rgba(251, 113, 133, .28)',
  clock: 'rgba(245, 158, 11, .28)',
  award: 'rgba(245, 158, 11, .30)',
  briefcase: 'rgba(168, 85, 247, .28)',
  pin: 'rgba(244, 63, 94, .28)',
  mail: 'rgba(59, 130, 246, .28)',
  alert: 'rgba(249, 115, 22, .30)',
  sparkle: 'rgba(251, 191, 36, .30)',
  cube: 'rgba(56, 189, 248, .34)',
};

