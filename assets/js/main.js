/* AXIOMA — интерактив сайта (калькулятор, 360° контур, квиз, темы, формы, модалка) */
(() => {
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const fmt = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

  // 1. Переключение темы (Тёмный люксовый финтех <-> Светлый редакционный камень)
  const root = document.documentElement;
  const savedTheme = localStorage.getItem('axioma-theme');
  if (savedTheme === 'light' || savedTheme === 'dark') root.dataset.theme = savedTheme;
  $$('[data-theme-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = root.dataset.theme === 'light' ? 'dark' : 'light';
      root.dataset.theme = next;
      localStorage.setItem('axioma-theme', next);
    });
  });

  // 2. Тень шапки, верхняя линия прогресса чтения и кнопка «Наверх» с кольцом
  const header = $('.header');
  const progressEl = $('[data-scroll-progress]');
  const backTopBtn = $('[data-back-top]');
  const ringCircle = backTopBtn && $('circle', backTopBtn);
  const RING_C = 125.66;
  const onScroll = () => {
    const y = window.scrollY;
    header && header.classList.toggle('is-scrolled', y > 10);
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, y / max));
    if (progressEl) progressEl.style.transform = `scaleX(${ratio.toFixed(4)})`;
    if (backTopBtn) {
      backTopBtn.classList.toggle('is-show', y > 380);
      if (ringCircle) ringCircle.style.strokeDashoffset = String((RING_C * (1 - ratio)).toFixed(2));
    }
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  backTopBtn && backTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  $$('[data-back-top-link]').forEach((b) => b.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' })));

  // 2b. Минималистичная плашка согласия (в стиле stihiarest.ru)
  const cookieBar = $('#cookie-bar');
  if (cookieBar && !localStorage.getItem('axioma-cookie-ok')) {
    cookieBar.hidden = false;
    $('[data-cookie-ok]', cookieBar)?.addEventListener('click', () => {
      localStorage.setItem('axioma-cookie-ok', '1');
      cookieBar.hidden = true;
    });
  }

  // 3. Мобильное меню
  const menu = $('#mobile-menu');
  const toggleMenu = (open) => {
    if (!menu) return;
    menu.classList.toggle('is-open', open);
    document.body.classList.toggle('no-scroll', open);
    $$('[data-menu-open]').forEach((b) => b.setAttribute('aria-expanded', String(open)));
  };
  $$('[data-menu-open]').forEach((b) => b.addEventListener('click', () => toggleMenu(true)));
  $$('[data-menu-close]').forEach((b) => b.addEventListener('click', () => toggleMenu(false)));
  menu && $$('a', menu).forEach((a) => a.addEventListener('click', () => toggleMenu(false)));

  // 4. Табы
  $$('[data-tabs]').forEach((tabs) => {
    const buttons = $$('[role="tab"]', tabs);
    buttons.forEach((btn) => btn.addEventListener('click', () => {
      buttons.forEach((b) => {
        const active = b === btn;
        b.setAttribute('aria-selected', String(active));
        const panel = document.getElementById(b.getAttribute('aria-controls'));
        if (panel) panel.hidden = !active;
      });
    }));
  });

  // 4b. Фильтр новостей законодательства (/news/)
  const nf = $('[data-news-filters]');
  const ng = $('[data-news-grid]');
  if (nf && ng) {
    const btns = $$('button[data-filter]', nf);
    const cards = $$('[data-news-cat]', ng);
    btns.forEach((b) => b.addEventListener('click', () => {
      const f = b.dataset.filter;
      btns.forEach((x) => x.classList.toggle('is-active', x === b));
      cards.forEach((c) => { c.hidden = f !== 'all' && c.dataset.newsCat !== f; });
    }));
  }

  // 4c. Кнопка паузы / запуска в плавающей ленте новостей законодательства
  $$('[data-news-ticker]').forEach((tk) => {
    const btn = $('[data-ticker-toggle]', tk);
    btn && btn.addEventListener('click', () => {
      const paused = tk.classList.toggle('is-paused');
      btn.setAttribute('aria-pressed', String(paused));
    });
  });

  // 5. Слайдер отзывов
  $$('[data-slider]').forEach((slider) => {
    const sec = slider.closest('section') || slider;
    const track = $('.slider__track', sec);
    const prev = $('[data-prev]', sec);
    const next = $('[data-next]', sec);
    if (!track) return;
    const step = () => (track.firstElementChild?.getBoundingClientRect().width || 320) + 16;
    const update = () => {
      if (prev) prev.disabled = track.scrollLeft <= 4;
      if (next) next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    };
    prev && prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
    next && next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  });

  // 6. Интерактивный 360° Контур защиты бизнеса (синхронизация точек и списка)
  const canHover = matchMedia('(hover: hover)').matches;
  const setPin = (id, on) => $$(`[data-pin="${id}"]`).forEach((el) => el.classList.toggle('is-active', on));
  $$('.hotspot').forEach((spot) => {
    spot.addEventListener('click', (e) => {
      if (canHover || spot.classList.contains('is-active')) return;
      e.preventDefault();
      $$('.hotspot.is-active, .contour-item.is-active').forEach((el) => el.classList.remove('is-active'));
      setPin(spot.dataset.pin, true);
    });
  });
  $$('.hotspot, .contour-item').forEach((el) => {
    el.addEventListener('mouseenter', () => setPin(el.dataset.pin, true));
    el.addEventListener('mouseleave', () => setPin(el.dataset.pin, false));
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.hotspot')) $$('.hotspot.is-active').forEach((s) => s.classList.remove('is-active'));
  });

  // 7. РЕАЛЬНЫЙ калькулятор стоимости бухгалтерии (точные тарифы uchetaxioma.ru)
  const calc = $('[data-calc]');
  if (calc) {
    const RATES = {
      ip: [
        { code: 'patent', name: 'Патент', base: 2000, mp: 2000 },
        { code: 'usn6', name: 'УСН 6%', base: 3500, mp: 2000 },
        { code: 'usn15', name: 'УСН 15%', base: 4500, mp: 2500 },
        { code: 'osno', name: 'ОСНО', base: 5500, mp: 4000 },
        { code: 'usn6_nds5', name: 'УСН 6% + НДС 5/7%', base: 4500, mp: 3000 },
        { code: 'usn15_nds5', name: 'УСН 15% + НДС 5/7%', base: 6500, mp: 3500 },
        { code: 'usn6_nds22', name: 'УСН 6% + НДС 22%', base: 5500, mp: 4000 },
        { code: 'usn15_nds22', name: 'УСН 15% + НДС 22%', base: 7700, mp: 4500 },
        { code: 'ausn8', name: 'АУСН 8%', base: 3500, mp: 2000 },
        { code: 'ausn20', name: 'АУСН 20%', base: 4500, mp: 2500 },
        { code: 'usn6_patent', name: 'УСН 6% + Патент', base: 5500, mp: 2000 }
      ],
      ooo: [
        { code: 'usn6', name: 'УСН 6%', base: 4000, mp: 2000 },
        { code: 'usn15', name: 'УСН 15%', base: 5500, mp: 2500 },
        { code: 'osno', name: 'ОСНО', base: 6500, mp: 4000 },
        { code: 'usn6_nds5', name: 'УСН 6% + НДС 5/7%', base: 5500, mp: 3000 },
        { code: 'usn15_nds5', name: 'УСН 15% + НДС 5/7%', base: 7500, mp: 3500 },
        { code: 'usn6_nds22', name: 'УСН 6% + НДС 22%', base: 6500, mp: 4000 },
        { code: 'usn15_nds22', name: 'УСН 15% + НДС 22%', base: 8700, mp: 4500 },
        { code: 'ausn8', name: 'АУСН 8%', base: 4000, mp: 2000 },
        { code: 'ausn20', name: 'АУСН 20%', base: 5500, mp: 2500 }
      ]
    };

    const state = {
      entity: 'ip',
      regime: 'usn6',
      docs: 15,
      staff: 2,
      mp: 0,
      kassa: 0,
      cz: false,
      self1c: false,
      annual: false
    };

    const regWrap = $('[data-calc-regimes]', calc);
    const docsInput = $('[data-calc-docs]', calc);
    const staffInput = $('[data-calc-staff]', calc);
    const docsOut = $('[data-calc-docs-val]', calc);
    const staffOut = $('[data-calc-staff-val]', calc);
    const linesEl = $('[data-calc-lines]', calc);
    const sumEl = $('[data-calc-sum]', calc);
    const modeEl = $('[data-calc-mode]', calc);
    const saveEl = $('[data-calc-save]', calc);
    const ctaBtn = $('[data-calc-submit]', calc);
    const annualRow = $('[data-calc-annual-row]', calc);

    const renderRegimes = () => {
      const list = RATES[state.entity];
      if (!list.some((r) => r.code === state.regime)) state.regime = list[0].code;
      regWrap.innerHTML = list.map((r) =>
        `<button type="button" data-regime="${r.code}" class="${r.code === state.regime ? 'is-active' : ''}">${r.name}</button>`
      ).join('');
      $$('button', regWrap).forEach((b) => b.addEventListener('click', () => {
        state.regime = b.dataset.regime;
        $$('button', regWrap).forEach((x) => x.classList.toggle('is-active', x === b));
        recalc();
      }));
    };

    const recalc = () => {
      const reg = RATES[state.entity].find((r) => r.code === state.regime) || RATES[state.entity][0];
      docsOut.textContent = state.docs >= 110 ? '100+ док.' : `${state.docs} док.`;
      staffOut.textContent = state.staff === 0 ? 'Без штата' : `${state.staff} чел.`;

      // Базовый тариф (первые 15 док.) + каждые следующие 15 док. со скидкой 50%
      const extraBlocks = Math.max(0, Math.ceil((state.docs - 15) / 15));
      const baseCost = reg.base;
      const docsCost = extraBlocks * (reg.base * 0.5);
      const staffCost = state.staff * 1500;
      const mpCost = state.mp * reg.mp;
      const kassaCost = state.kassa * 1500;
      const czCost = state.cz ? 10000 : 0;

      let subtotal = baseCost + docsCost + staffCost + mpCost + kassaCost + czCost;
      const isVip = state.docs > 100 || state.staff > 15;
      const isQuarterly = state.staff === 0 && state.docs <= 15 && state.mp === 0 && !state.cz;

      const lines = [
        [`База (${state.entity === 'ooo' ? 'ООО' : 'ИП'} · ${reg.name}, до 15 док.)`, `${fmt(baseCost)} ₽`]
      ];
      if (docsCost > 0) lines.push([`Доп. документы (+${extraBlocks * 15} шт., скидка 50%)`, `+${fmt(docsCost)} ₽`]);
      if (staffCost > 0) lines.push([`Зарплата и кадры (${state.staff} × 1 500 ₽)`, `+${fmt(staffCost)} ₽`]);
      if (mpCost > 0) lines.push([`Маркетплейсы (${state.mp} × ${fmt(reg.mp)} ₽)`, `+${fmt(mpCost)} ₽`]);
      if (kassaCost > 0) lines.push([`Онлайн-кассы (${state.kassa} × 1 500 ₽)`, `+${fmt(kassaCost)} ₽`]);
      if (czCost > 0) lines.push([`Ведение «Честного ЗНАКа»`, `+${fmt(czCost)} ₽`]);

      let discount = 0;
      if (isVip) {
        const d = subtotal * 0.30;
        discount += d;
        lines.push(['VIP-скидка (>100 док. или >15 чел.)', `−${fmt(d)} ₽`, true]);
      } else {
        if (state.self1c) {
          const d = (baseCost + docsCost) * 0.15;
          discount += d;
          lines.push(['Ввод первички в 1С (−15%)', `−${fmt(d)} ₽`, true]);
        }
        if (state.annual && state.staff > 0) {
          const d = (subtotal - discount) * 0.15;
          discount += d;
          lines.push(['Акция: оплата за год (−15%)', `−${fmt(d)} ₽`, true]);
        }
      }

      if (annualRow) annualRow.style.opacity = state.staff > 0 ? '1' : '.55';
      const total = Math.max(1500, subtotal - discount);
      const inHouse = 75000 + (state.staff > 10 ? 25000 : 0);
      const saved = Math.max(15000, inHouse - total);

      modeEl.textContent = isVip
        ? 'VIP-тариф (−30%)'
        : isQuarterly
          ? 'Подходит и Квартальный (от 1 500 ₽)'
          : 'Ежемесячный «Под ключ» + 1С бесплатно';

      sumEl.textContent = `${fmt(total)} ₽ / мес`;
      saveEl.textContent = `Экономия ≈ ${fmt(saved)} ₽/мес по сравнению со штатным бухгалтером и налогами на ФОТ`;
      const ihEl = $('[data-calc-inhouse]', calc);
      const ourEl = $('[data-calc-ours]', calc);
      const barEl = $('[data-calc-bar]', calc);
      const yrEl = $('[data-calc-year]', calc);
      if (ihEl) ihEl.textContent = `${fmt(inHouse)} ₽`;
      if (ourEl) ourEl.textContent = `${fmt(total)} ₽`;
      if (barEl) barEl.style.width = `${Math.max(8, Math.min(100, Math.round((total / inHouse) * 100)))}%`;
      if (yrEl) yrEl.textContent = `≈ ${fmt(saved * 12)} ₽ / год`;
      linesEl.innerHTML = lines.map(([k, v, isDisc]) =>
        `<div class="calc-res__line${isDisc ? ' calc-res__line--disc' : ''}"><span>${k}</span><b>${v}</b></div>`
      ).join('');

      const summary = `${state.entity === 'ooo' ? 'ООО' : 'ИП'}, ${reg.name}, ${state.docs} док./мес, ${state.staff} сотр.${state.mp ? `, ${state.mp} маркетплейс(а)` : ''}${state.kassa ? `, ${state.kassa} касс(ы)` : ''}${state.cz ? ', Честный ЗНАК' : ''} → расчёт ${fmt(total)} ₽/мес`;
      if (ctaBtn) {
        ctaBtn.dataset.modal = 'Зафиксировать расчёт стоимости';
        ctaBtn.dataset.context = summary;
      }
    };

    $$('[data-calc-entity]', calc).forEach((b) => b.addEventListener('click', () => {
      state.entity = b.dataset.calcEntity;
      $$('[data-calc-entity]', calc).forEach((x) => x.classList.toggle('is-active', x === b));
      renderRegimes();
      recalc();
    }));
    $$('[data-calc-mp]', calc).forEach((b) => b.addEventListener('click', () => {
      state.mp = Number(b.dataset.calcMp);
      $$('[data-calc-mp]', calc).forEach((x) => x.classList.toggle('is-active', x === b));
      recalc();
    }));
    $$('[data-calc-kassa]', calc).forEach((b) => b.addEventListener('click', () => {
      state.kassa = Number(b.dataset.calcKassa);
      $$('[data-calc-kassa]', calc).forEach((x) => x.classList.toggle('is-active', x === b));
      recalc();
    }));
    docsInput && docsInput.addEventListener('input', () => { state.docs = Number(docsInput.value); recalc(); });
    staffInput && staffInput.addEventListener('input', () => { state.staff = Number(staffInput.value); recalc(); });
    $('[data-calc-cz]', calc)?.addEventListener('change', (e) => { state.cz = e.target.checked; recalc(); });
    $('[data-calc-self1c]', calc)?.addEventListener('change', (e) => { state.self1c = e.target.checked; recalc(); });
    $('[data-calc-annual]', calc)?.addEventListener('change', (e) => { state.annual = e.target.checked; recalc(); });

    renderRegimes();
    recalc();
  }

  // 8. Маска российского телефона +7 (___) ___-__-__
  const formatPhone = (value) => {
    let d = value.replace(/\D/g, '');
    if (d.startsWith('8')) d = '7' + d.slice(1);
    if (!d.startsWith('7')) d = '7' + d;
    d = d.slice(0, 11);
    const p = d.slice(1);
    let out = '+7';
    if (p.length) out += ' (' + p.slice(0, 3);
    if (p.length >= 3) out += ')';
    if (p.length > 3) out += ' ' + p.slice(3, 6);
    if (p.length > 6) out += '-' + p.slice(6, 8);
    if (p.length > 8) out += '-' + p.slice(8, 10);
    return out;
  };
  $$('input[type="tel"]').forEach((input) => {
    input.addEventListener('focus', () => { if (!input.value) input.value = '+7 ('; });
    input.addEventListener('blur', () => { if (input.value.replace(/\D/g, '').length <= 1) input.value = ''; });
    input.addEventListener('input', () => { input.value = formatPhone(input.value); input.classList.remove('is-invalid'); });
  });

  // 9. Формы (с контекстом из калькулятора/квиза/тарифа)
  $$('form[data-form]').forEach((form) => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const tel = $('input[type="tel"]', form);
      if (tel && tel.value.replace(/\D/g, '').length < 11) {
        tel.classList.add('is-invalid');
        tel.focus();
        return;
      }
      const consent = $('input[name="consent"]', form);
      if (consent && !consent.checked) { consent.focus(); return; }
      const data = Object.fromEntries(new FormData(form));
      const quiz = form.closest('[data-quiz]');
      if (quiz) data.quiz = quiz.dataset.answers || '';
      data.page = location.pathname;
      const endpoint = form.dataset.endpoint;
      try {
        if (endpoint) await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      } catch (_) { /* не блокируем UX */ }
      form.classList.add('is-sent');
    });
  });

  // 10. Модальное окно с контекстом выбранной услуги / расчёта
  const modal = $('#modal-call');
  const modalCtx = $('#modal-ctx');
  const modalNoteInput = $('#modal-note');
  const openModal = (title, context = '') => {
    if (!modal) return;
    if (title) $('h3', modal).textContent = title;
    if (modalCtx) {
      modalCtx.textContent = context;
      modalCtx.classList.toggle('is-visible', Boolean(context));
    }
    if (modalNoteInput) modalNoteInput.value = context || title || '';
    const form = $('form', modal);
    form && form.classList.remove('is-sent');
    modal.classList.add('is-open');
    document.body.classList.add('no-scroll');
    setTimeout(() => $('input[name="name"], input[type="tel"]', modal)?.focus(), 140);
  };
  const closeModal = () => {
    if (!modal) return;
    modal.classList.remove('is-open');
    document.body.classList.remove('no-scroll');
  };
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-modal]');
    if (!btn) return;
    e.preventDefault();
    openModal(btn.dataset.modal, btn.dataset.context || '');
  });
  modal && modal.addEventListener('click', (e) => { if (e.target === modal || e.target.closest('[data-close]')) closeModal(); });
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openCmd();
      return;
    }
    if (e.key === 'Escape') { closeModal(); toggleMenu(false); closeCmd(); }
  });

  // 10b. Командная палитра мгновенного поиска (Ctrl+K)
  const cmd = $('#cmd-palette');
  const cmdInput = $('#cmd-input');
  const cmdItems = cmd ? $$('.cmd__item', cmd) : [];
  const cmdEmpty = $('#cmd-empty');
  let cmdIdx = 0;

  const visibleCmdItems = () => cmdItems.filter((el) => !el.hidden);
  const highlightCmd = () => {
    const vis = visibleCmdItems();
    cmdItems.forEach((el) => el.classList.remove('is-sel'));
    if (vis.length) {
      cmdIdx = ((cmdIdx % vis.length) + vis.length) % vis.length;
      vis[cmdIdx].classList.add('is-sel');
      vis[cmdIdx].scrollIntoView({ block: 'nearest' });
    }
  };
  const filterCmd = (val = '') => {
    const words = val.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let shown = 0;
    cmdItems.forEach((el) => {
      const hay = el.dataset.q || '';
      const ok = !words.length || words.every((w) => hay.includes(w));
      el.hidden = !ok;
      if (ok) shown++;
    });
    if (cmdEmpty) cmdEmpty.hidden = shown > 0;
    cmdIdx = 0;
    highlightCmd();
  };
  const openCmd = () => {
    if (!cmd) return;
    cmd.classList.add('is-open');
    document.body.classList.add('no-scroll');
    filterCmd(cmdInput ? cmdInput.value : '');
    setTimeout(() => cmdInput && cmdInput.focus(), 70);
  };
  const closeCmd = () => {
    if (!cmd || !cmd.classList.contains('is-open')) return;
    cmd.classList.remove('is-open');
    document.body.classList.remove('no-scroll');
  };
  $$('[data-search-open]').forEach((b) => b.addEventListener('click', openCmd));
  $$('[data-search-close]').forEach((b) => b.addEventListener('click', closeCmd));
  cmd && cmd.addEventListener('click', (e) => { if (e.target === cmd) closeCmd(); });
  cmdInput && cmdInput.addEventListener('input', () => filterCmd(cmdInput.value));
  cmdInput && cmdInput.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); cmdIdx++; highlightCmd(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); cmdIdx--; highlightCmd(); }
    else if (e.key === 'Enter') {
      const vis = visibleCmdItems();
      if (vis[cmdIdx]) { e.preventDefault(); vis[cmdIdx].click(); }
    }
  });
  cmd && $$('[data-cmd-tag]', cmd).forEach((t) => t.addEventListener('click', () => {
    if (!cmdInput) return;
    cmdInput.value = t.dataset.cmdTag;
    filterCmd(cmdInput.value);
    cmdInput.focus();
  }));

  // 11. Квиз подбора формата
  $$('[data-quiz]').forEach((quiz) => {
    const steps = $$('.quiz__step', quiz);
    const bars = $$('.quiz__progress span', quiz);
    const back = $('[data-quiz-back]', quiz);
    const nextBtn = $('[data-quiz-next]', quiz);
    const nav = $('.quiz__nav', quiz);
    let i = 0;
    const answers = () => steps.slice(0, -1).map((s) => $('input:checked', s)?.value).filter(Boolean);
    const render = () => {
      steps.forEach((s, k) => { s.hidden = k !== i; });
      bars.forEach((b, k) => b.classList.toggle('is-done', k <= i));
      back.style.visibility = i === 0 ? 'hidden' : 'visible';
      const last = i === steps.length - 1;
      nav.style.display = last ? 'none' : '';
      nextBtn.disabled = !$('input:checked', steps[i]);
      if (last) {
        const list = answers();
        quiz.dataset.answers = list.join(' · ');
        $('.quiz__summary', quiz).innerHTML = list.map((a) => `<span>${a}</span>`).join('');
      }
    };
    quiz.addEventListener('change', (e) => {
      if (!e.target.matches('input[type="radio"]')) return;
      nextBtn.disabled = false;
      if (i < steps.length - 1) setTimeout(() => { i++; render(); }, 220);
    });
    nextBtn.addEventListener('click', () => { if (i < steps.length - 1) { i++; render(); } });
    back.addEventListener('click', () => { if (i > 0) { i--; render(); } });
    $('[data-quiz-restart]', quiz)?.addEventListener('click', () => {
      $$('input[type="radio"]', quiz).forEach((r) => { r.checked = false; });
      i = 0; render();
    });
    render();
  });

  // 12. Плавное появление при скролле
  const io = 'IntersectionObserver' in window && new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -6% 0px' });
  $$('.reveal').forEach((el) => (io ? io.observe(el) : el.classList.add('is-visible')));

  // 13. Стеклянное отражение под курсором и деликатный 3D-наклон карточек (desktop hover)
  if (canHover && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    $$('.gcard, .svc').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        card.style.setProperty('--mx', `${x}px`);
        card.style.setProperty('--my', `${y}px`);
        if (card.matches('a.gcard, .gcard--interactive, .svc')) {
          const rx = (((y / r.height) - 0.5) * -4.2).toFixed(2);
          const ry = (((x / r.width) - 0.5) * 4.2).toFixed(2);
          card.style.setProperty('--rx', `${rx}deg`);
          card.style.setProperty('--ry', `${ry}deg`);
        }
      });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }
})();
