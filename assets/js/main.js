/* AXIOMA — интерактив сайта 2026: калькулятор, симулятор налогов 2026, светофор 115-ФЗ, 3D-карта, поиск Ctrl+K, квиз, темы, формы */
(() => {
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const fmt = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const escHtml = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const plural = (n, one, few, many) => {
    const m100 = Math.abs(n) % 100;
    const m10 = m100 % 10;
    if (m100 > 10 && m100 < 20) return many;
    if (m10 > 1 && m10 < 5) return few;
    if (m10 === 1) return one;
    return many;
  };
  const storeGet = (k) => { try { return localStorage.getItem(k); } catch (_) { return null; } };
  const storeSet = (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} };
  const prefersReduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scrollBehavior = () => (prefersReduced() ? 'auto' : 'smooth');
  const canHover = matchMedia('(hover: hover)').matches;

  // 1. Переключение темы (Тёмный люксовый финтех <-> Светлый редакционный камень)
  const root = document.documentElement;
  const savedTheme = storeGet('axioma-theme');
  if (savedTheme === 'light' || savedTheme === 'dark') root.dataset.theme = savedTheme;
  $$('[data-theme-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = root.dataset.theme === 'light' ? 'dark' : 'light';
      root.dataset.theme = next;
      storeSet('axioma-theme', next);
    });
  });

  // 2. Тень шапки, верхняя линия прогресса чтения, «Наверх» и раскрытие .reveal при якорных переходах
  const header = $('.header');
  const progressEl = $('[data-scroll-progress]');
  const backTopBtn = $('[data-back-top]');
  const ringCircle = backTopBtn && $('circle', backTopBtn);
  const RING_C = 125.66;
  const revealEls = $$('.reveal');

  const revealVisibleAndAbove = () => {
    const limit = window.innerHeight * 1.02;
    revealEls.forEach((el) => {
      if (el.classList.contains('is-visible')) return;
      if (el.getBoundingClientRect().top <= limit) el.classList.add('is-visible');
    });
  };

  let scrollRaf = 0;
  const updateScroll = () => {
    scrollRaf = 0;
    const y = window.scrollY;
    header && header.classList.toggle('is-scrolled', y > 10);
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, y / max));
    if (progressEl) progressEl.style.transform = `scaleX(${ratio.toFixed(4)})`;
    if (backTopBtn) {
      backTopBtn.classList.toggle('is-show', y > 380);
      if (ringCircle) ringCircle.style.strokeDashoffset = String((RING_C * (1 - ratio)).toFixed(2));
    }
    revealVisibleAndAbove();
  };
  const onScroll = () => {
    if (!scrollRaf) scrollRaf = requestAnimationFrame(updateScroll);
  };
  updateScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('hashchange', () => setTimeout(revealVisibleAndAbove, 80));
  backTopBtn && backTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: scrollBehavior() }));
  $$('[data-back-top-link]').forEach((b) => b.addEventListener('click', () => window.scrollTo({ top: 0, behavior: scrollBehavior() })));

  // 2b. Минималистичная плашка согласия (в стиле stihiarest.ru)
  const cookieBar = $('#cookie-bar');
  if (cookieBar && !storeGet('axioma-cookie-ok')) {
    cookieBar.hidden = false;
    $('[data-cookie-ok]', cookieBar)?.addEventListener('click', () => {
      storeSet('axioma-cookie-ok', '1');
      cookieBar.hidden = true;
    });
  }

  // Единый менеджер оверлеев (фокус-трап, возврат фокуса, взаимоисключение)
  const menu = $('#mobile-menu');
  const modal = $('#modal-call');
  const cmd = $('#cmd-palette');
  let lastFocusEl = null;

  const syncScrollLock = () => {
    const anyOpen = Boolean(
      (menu && menu.classList.contains('is-open')) ||
      (modal && modal.classList.contains('is-open')) ||
      (cmd && cmd.classList.contains('is-open'))
    );
    document.body.classList.toggle('no-scroll', anyOpen);
  };
  const focusablesIn = (el) => $$(
    'a[href]:not([hidden]):not([tabindex="-1"]), button:not([disabled]):not([hidden]), input:not([disabled]):not([type="hidden"]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
    el
  ).filter((n) => n.offsetParent !== null);

  const trapFocusIn = (container, e) => {
    if (e.key !== 'Tab' || !container) return;
    const list = focusablesIn(container);
    if (!list.length) return;
    const first = list[0];
    const last = list[list.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };

  // 3. Мобильное меню
  const toggleMenu = (open, restoreFocus = true) => {
    if (!menu) return;
    const wasOpen = menu.classList.contains('is-open');
    if (open && !wasOpen) {
      closeModal(false);
      closeCmd(false);
      lastFocusEl = document.activeElement;
    }
    menu.classList.toggle('is-open', open);
    $$('[data-menu-open]').forEach((b) => b.setAttribute('aria-expanded', String(open)));
    syncScrollLock();
    if (open) setTimeout(() => $('[data-menu-close]', menu)?.focus(), 80);
    else if (wasOpen && restoreFocus && lastFocusEl && lastFocusEl.focus) { lastFocusEl.focus(); lastFocusEl = null; }
  };
  $$('[data-menu-open]').forEach((b) => b.addEventListener('click', () => toggleMenu(true)));
  $$('[data-menu-close]').forEach((b) => b.addEventListener('click', () => toggleMenu(false)));
  menu && $$('a', menu).forEach((a) => a.addEventListener('click', () => toggleMenu(false, false)));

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
    prev && prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: scrollBehavior() }));
    next && next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: scrollBehavior() }));
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  });

  // 6. Интерактивный 360° Контур защиты бизнеса (синхронизация точек и списка)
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

  // 7. РЕАЛЬНЫЙ калькулятор стоимости бухгалтерии (точные тарифы uchetaxioma.ru + проверки 2026)
  const calc = $('[data-calc]');
  if (calc) {
    const RATES = {
      ip: [
        { code: 'patent', name: 'Патент', base: 2000, mp: 0 },
        { code: 'usn6', name: 'УСН 6%', base: 3500, mp: 2000 },
        { code: 'usn15', name: 'УСН 15%', base: 4500, mp: 2500 },
        { code: 'osno', name: 'ОСНО', base: 5500, mp: 4000 },
        { code: 'usn6_nds5', name: 'УСН 6% + НДС 5/7%', base: 4500, mp: 3000 },
        { code: 'usn15_nds5', name: 'УСН 15% + НДС 5/7%', base: 6500, mp: 3500 },
        { code: 'usn6_nds22', name: 'УСН 6% + НДС 22%', base: 5500, mp: 4000 },
        { code: 'usn15_nds22', name: 'УСН 15% + НДС 22%', base: 7700, mp: 4500 },
        { code: 'ausn8', name: 'АУСН 8%', base: 3500, mp: 2000 },
        { code: 'ausn20', name: 'АУСН 20%', base: 4500, mp: 2500 },
        { code: 'usn6_patent', name: 'УСН 6% + Патент', base: 5500, mp: 2000 },
        { code: 'usn15_patent', name: 'УСН 15% + Патент', base: 6500, mp: 2500 },
        { code: 'osno_patent', name: 'ОСНО + Патент', base: 7500, mp: 4000 }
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
    const mpBtns = $$('[data-calc-mp]', calc);
    const mpNote = $('[data-calc-mp-note]', calc);
    const annualRow = $('[data-calc-annual-row]', calc);
    const annualCb = $('[data-calc-annual]', calc);
    const annualNote = $('[data-calc-annual-note]', calc);
    const self1cRow = $('[data-calc-self1c-row]', calc);
    const self1cCb = $('[data-calc-self1c]', calc);
    const self1cNote = $('[data-calc-self1c-note]', calc);

    const syncPressed = (list, activeBtn) => list.forEach((x) => {
      const on = x === activeBtn;
      x.classList.toggle('is-active', on);
      x.setAttribute('aria-pressed', String(on));
    });

    const renderRegimes = () => {
      const list = RATES[state.entity];
      if (!list.some((r) => r.code === state.regime)) state.regime = list[0].code;
      regWrap.innerHTML = list.map((r) => {
        const on = r.code === state.regime;
        return `<button type="button" data-regime="${r.code}" class="${on ? 'is-active' : ''}" aria-pressed="${on}">${r.name}</button>`;
      }).join('');
      const regBtns = $$('button', regWrap);
      regBtns.forEach((b) => b.addEventListener('click', () => {
        state.regime = b.dataset.regime;
        syncPressed(regBtns, b);
        recalc();
      }));
    };

    const recalc = () => {
      const reg = RATES[state.entity].find((r) => r.code === state.regime) || RATES[state.entity][0];
      const isPurePatent = state.regime === 'patent';
      if (isPurePatent && state.mp > 0) state.mp = 0;
      mpBtns.forEach((b) => {
        const val = Number(b.dataset.calcMp);
        b.disabled = isPurePatent && val > 0;
        const on = val === state.mp;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      if (mpNote) mpNote.hidden = !isPurePatent;

      const docsText = state.docs >= 110 ? '100+ док.' : `${state.docs} док.`;
      const staffText = state.staff === 0 ? 'Без штата' : `${state.staff} чел.`;
      docsOut.textContent = docsText;
      staffOut.textContent = staffText;
      if (docsInput) docsInput.setAttribute('aria-valuetext', docsText);
      if (staffInput) staffInput.setAttribute('aria-valuetext', staffText);

      const extraBlocks = Math.max(0, Math.ceil((state.docs - 15) / 15));
      const baseCost = reg.base;
      const docsCost = extraBlocks * (reg.base * 0.5);
      const staffCost = state.staff * 1500;
      const mpCost = state.mp * reg.mp;
      const kassaCost = state.kassa * 1500;
      const czCost = state.cz ? 10000 : 0;

      const subtotal = baseCost + docsCost + staffCost + mpCost + kassaCost + czCost;
      const isVip = state.docs > 100 || state.staff > 15;
      const isQuarterly = state.staff === 0 && state.docs <= 15 && state.mp === 0 && state.kassa === 0 && !state.cz;

      const lines = [
        [`База (${state.entity === 'ooo' ? 'ООО' : 'ИП'} · ${reg.name}, до 15 док.)`, `${fmt(baseCost)} ₽`]
      ];
      if (docsCost > 0) lines.push([`Доп. документы (+${extraBlocks * 15} шт., скидка 50%)`, `+${fmt(docsCost)} ₽`]);
      if (staffCost > 0) lines.push([`Зарплата и кадры (${state.staff} × 1 500 ₽)`, `+${fmt(staffCost)} ₽`]);
      if (mpCost > 0) lines.push([`Маркетплейсы (${state.mp} × ${fmt(reg.mp)} ₽)`, `+${fmt(mpCost)} ₽`]);
      if (kassaCost > 0) lines.push([`Онлайн-кассы (${state.kassa} × 1 500 ₽)`, `+${fmt(kassaCost)} ₽`]);
      if (czCost > 0) lines.push(['Ведение «Честного ЗНАКа»', `+${fmt(czCost)} ₽`]);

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

      const annualDisabled = state.staff === 0 || isVip;
      if (annualCb) annualCb.disabled = annualDisabled;
      if (annualRow) annualRow.classList.toggle('is-disabled', annualDisabled);
      if (annualNote) {
        annualNote.textContent = isVip
          ? 'На VIP-тарифе уже действует максимальная скидка −30%'
          : state.staff === 0
            ? 'Доступно при наличии от 1 сотрудника в штате'
            : 'Фиксируем цену на 12 месяцев вперёд';
      }
      if (self1cCb) self1cCb.disabled = isVip;
      if (self1cRow) self1cRow.classList.toggle('is-disabled', isVip);
      if (self1cNote) {
        self1cNote.textContent = isVip
          ? 'На VIP-тарифе уже применяется максимальная скидка −30%'
          : 'Отдельная база 1С включена бесплатно (до −30% по договору)';
      }

      const total = Math.max(2000, subtotal - discount);
      const inHouse = 75000 + Math.max(0, state.staff - 5) * 4500;
      const saved = inHouse - total;

      modeEl.textContent = isVip
        ? 'VIP-тариф (−30%)'
        : isQuarterly
          ? 'Подходит и Квартальный (от 1 500 ₽)'
          : 'Ежемесячный «Под ключ» + 1С бесплатно';

      sumEl.textContent = `${fmt(total)} ₽ / мес`;
      saveEl.textContent = saved > 0
        ? `Экономия ≈ ${fmt(saved)} ₽/мес по сравнению со штатным бухгалтером и налогами на ФОТ`
        : 'Персональное корпоративное сопровождение под ключ с финансовыми гарантиями';

      const ihEl = $('[data-calc-inhouse]', calc);
      const ourEl = $('[data-calc-ours]', calc);
      const barEl = $('[data-calc-bar]', calc);
      const yrEl = $('[data-calc-year]', calc);
      if (ihEl) ihEl.textContent = `${fmt(inHouse)} ₽`;
      if (ourEl) ourEl.textContent = `${fmt(total)} ₽`;
      if (barEl) barEl.style.width = `${Math.max(8, Math.min(100, Math.round((total / inHouse) * 100)))}%`;
      if (yrEl) yrEl.textContent = saved > 0 ? `≈ ${fmt(saved * 12)} ₽ / год` : 'Индивидуальный расчёт';
      linesEl.innerHTML = lines.map(([k, v, isDisc]) =>
        `<div class="calc-res__line${isDisc ? ' calc-res__line--disc' : ''}"><span>${k}</span><b>${v}</b></div>`
      ).join('');

      const mpLbl = state.mp ? `, ${state.mp} ${plural(state.mp, 'маркетплейс', 'маркетплейса', 'маркетплейсов')}` : '';
      const kassaLbl = state.kassa ? `, ${state.kassa} ${plural(state.kassa, 'касса', 'кассы', 'касс')}` : '';
      const staffLbl = `${state.staff} ${plural(state.staff, 'сотрудник', 'сотрудника', 'сотрудников')}`;
      const summary = `${state.entity === 'ooo' ? 'ООО' : 'ИП'}, ${reg.name}, ${state.docs} док./мес, ${staffLbl}${mpLbl}${kassaLbl}${state.cz ? ', Честный ЗНАК' : ''} → расчёт ${fmt(total)} ₽/мес`;
      if (ctaBtn) {
        ctaBtn.dataset.modal = 'Зафиксировать расчёт стоимости';
        ctaBtn.dataset.context = summary;
      }
    };

    const entBtns = $$('[data-calc-entity]', calc);
    entBtns.forEach((b) => b.addEventListener('click', () => {
      state.entity = b.dataset.calcEntity;
      syncPressed(entBtns, b);
      renderRegimes();
      recalc();
    }));
    mpBtns.forEach((b) => b.addEventListener('click', () => {
      if (b.disabled) return;
      state.mp = Number(b.dataset.calcMp);
      syncPressed(mpBtns, b);
      recalc();
    }));
    const kassaBtns = $$('[data-calc-kassa]', calc);
    kassaBtns.forEach((b) => b.addEventListener('click', () => {
      state.kassa = Number(b.dataset.calcKassa);
      syncPressed(kassaBtns, b);
      recalc();
    }));
    docsInput && docsInput.addEventListener('input', () => { state.docs = Number(docsInput.value); recalc(); });
    staffInput && staffInput.addEventListener('input', () => { state.staff = Number(staffInput.value); recalc(); });
    $('[data-calc-cz]', calc)?.addEventListener('change', (e) => { state.cz = e.target.checked; recalc(); });
    self1cCb?.addEventListener('change', (e) => { state.self1c = e.target.checked; recalc(); });
    annualCb?.addEventListener('change', (e) => { state.annual = e.target.checked; recalc(); });

    renderRegimes();
    recalc();
  }

  // 7b. WOW #2 — Живой Симулятор налогов 2026 (#tax-sim)
  const tsim = $('[data-tax-sim]');
  if (tsim) {
    const revInput = $('[data-tsim-rev]', tsim);
    const expInput = $('[data-tsim-exp]', tsim);
    const staffInput = $('[data-tsim-staff]', tsim);
    const inVatCb = $('[data-tsim-in-vat]', tsim);
    const revVal = $('[data-tsim-rev-val]', tsim);
    const expVal = $('[data-tsim-exp-val]', tsim);
    const staffVal = $('[data-tsim-staff-val]', tsim);
    const alarmEl = $('[data-tsim-alarm]', tsim);
    const bestName = $('[data-tsim-best-name]', tsim);
    const bestSub = $('[data-tsim-best-sub]', tsim);
    const bestTax = $('[data-tsim-best-tax]', tsim);
    const bestRate = $('[data-tsim-best-rate]', tsim);
    const saveEl = $('[data-tsim-save]', tsim);
    const barsEl = $('[data-tsim-bars]', tsim);
    const ctaEl = $('[data-tsim-cta]', tsim);
    const presetBtns = $$('[data-tsim-preset]', tsim);

    const PRESETS = {
      seller: { rev: 32, exp: 60, staff: 2, inVat: false },
      service: { rev: 18, exp: 20, staff: 3, inVat: false },
      trade: { rev: 65, exp: 75, staff: 8, inVat: true }
    };

    const renderSim = () => {
      const revM = Number(revInput.value);
      const expPct = Number(expInput.value);
      const staff = Number(staffInput.value);
      const inVat = Boolean(inVatCb.checked);

      const R = revM * 1_000_000;
      const E = R * (expPct / 100);
      const over20 = revM > 20;
      const ins = 57_390 + staff * 165_000; // фиксированные взносы ИП 2026 + взносы за штат с учётом льгот МСП

      revVal.textContent = `${revM} млн ₽ / год`;
      expVal.textContent = `${expPct}% (${(E / 1_000_000).toFixed(1).replace('.', ',')} млн ₽)`;
      staffVal.textContent = staff === 0 ? 'Без штата' : `${staff} чел.`;
      revInput.setAttribute('aria-valuetext', `${revM} миллионов рублей в год`);
      expInput.setAttribute('aria-valuetext', `${expPct} процентов расходов`);
      staffInput.setAttribute('aria-valuetext', staff === 0 ? 'Без сотрудников' : `${staff} ${plural(staff, 'сотрудник', 'сотрудника', 'сотрудников')}`);

      if (alarmEl) {
        alarmEl.classList.toggle('is-warn', over20);
        alarmEl.classList.toggle('is-ok', !over20);
        const span = $('span', alarmEl);
        if (span) {
          span.innerHTML = over20
            ? '<b>Порог 20 млн ₽ превышен:</b> в 2026 году на УСН возникает обязанность платить НДС (5%, 7% или 22%). Выбор режима напрямую решает, сколько миллионов останется в бизнесе.'
            : '<b>До 20 млн ₽:</b> освобождение от НДС на УСН в 2026 году сохраняется. Сравните выгоду УСН 6%, УСН 15% и АУСН 8% с учётом взносов.';
        }
      }

      // 1. АУСН 8% (до 60 млн и до 5 сотрудников — без НДС и без страховых взносов)
      const ausnOk = revM <= 60 && staff <= 5;
      const ausnTax = R * 0.08 + 2_959;

      // 2. УСН 6% (+ НДС 5% если >20 млн)
      const usn6Cap = staff > 0 ? 0.5 : 1.0;
      const usn6Main = Math.max(R * 0.06 * (1 - usn6Cap), R * 0.06 - ins);
      const usn6Vat = over20 ? R * 0.05 : 0;
      const usn6Tax = usn6Main + usn6Vat + ins;

      // 3. УСН 15% (+ НДС 5% если >20 млн)
      const usn15Profit = Math.max(0, R - E - ins);
      const usn15Main = Math.max(R * 0.01, usn15Profit * 0.15);
      const usn15Vat = over20 ? R * 0.05 : 0;
      const usn15Tax = usn15Main + usn15Vat + ins;

      // 4. УСН 15% + НДС 22% (с правом вычета входящего НДС)
      const outVat22 = R * (22 / 122);
      const inVat22 = inVat ? E * 0.85 * (22 / 122) : 0;
      const usn22Vat = over20 ? Math.max(0, outVat22 - inVat22) : 0;
      const rNet = over20 ? R - outVat22 : R;
      const eNet = over20 ? E - inVat22 : E;
      const usn22Main = Math.max(rNet * 0.01, Math.max(0, rNet - eNet - ins) * 0.15);
      const usn22Tax = usn22Main + usn22Vat + ins;

      // 5. ОСНО (НДС 22% + Налог на прибыль 25%)
      const osnoVat = Math.max(0, outVat22 - inVat22);
      const osnoProfit = Math.max(0, (R - outVat22) - (E - inVat22) - ins);
      const osnoTax = osnoProfit * 0.25 + osnoVat + ins;

      const list = [
        {
          id: 'ausn',
          name: 'АУСН «Доходы» 8%',
          sub: ausnOk ? 'Без НДС и без страховых взносов за сотрудников (лимит 60 млн и 5 чел.)' : 'Недоступен: превышен лимит 60 млн ₽ или 5 сотрудников',
          detail: ausnOk ? 'НДС: 0 ₽ · Взносы: ~3 тыс. ₽' : 'Ограничение по ст. 3 ФЗ № 17-ФЗ',
          tax: ausnTax,
          eligible: ausnOk
        },
        {
          id: 'usn6',
          name: over20 ? 'УСН 6% + НДС 5%' : 'УСН «Доходы» 6% (без НДС)',
          sub: over20 ? 'Пониженная ставка НДС 5% без вычетов + вычет страховых взносов' : 'Простой учёт без НДС с уменьшением налога на страховые взносы',
          detail: `УСН: ${fmt(usn6Main)} ₽ · НДС: ${fmt(usn6Vat)} ₽`,
          tax: usn6Tax,
          eligible: true
        },
        {
          id: 'usn15',
          name: over20 ? 'УСН 15% + НДС 5%' : 'УСН «Доходы − Расходы» 15%',
          sub: over20 ? 'Открытый перечень расходов 2026 + льготный НДС 5%' : 'Выгодно при расходах от 60% и открытом перечне 2026 года',
          detail: `УСН: ${fmt(usn15Main)} ₽ · НДС: ${fmt(usn15Vat)} ₽`,
          tax: usn15Tax,
          eligible: true
        },
        {
          id: 'usn22',
          name: over20 ? 'УСН 15% + НДС 22% (вычет)' : 'УСН 15% (добровольный НДС 22%)',
          sub: inVat ? 'Входящий НДС 22% от поставщиков принимается к вычету' : 'Без закупок с НДС ставка 22% проигрывает льготным 5%',
          detail: `УСН: ${fmt(usn22Main)} ₽ · НДС: ${fmt(usn22Vat)} ₽`,
          tax: usn22Tax,
          eligible: over20
        },
        {
          id: 'osno',
          name: 'ОСНО (НДС 22% + прибыль 25%)',
          sub: inVat ? 'Полный вычет входящего НДС для работы с крупными B2B-заказчиками' : 'Максимальная нагрузка при отсутствии входящего НДС',
          detail: `Прибыль: ${fmt(osnoProfit * 0.25)} ₽ · НДС: ${fmt(osnoVat)} ₽`,
          tax: osnoTax,
          eligible: true
        }
      ];

      const eligible = list.filter((x) => x.eligible).sort((a, b) => a.tax - b.tax);
      const ineligible = list.filter((x) => !x.eligible);
      const sorted = [...eligible, ...ineligible];
      const best = eligible[0];
      const worst = eligible[eligible.length - 1];
      const maxTax = Math.max(...eligible.map((x) => x.tax), 1);
      const savedYr = Math.max(0, worst.tax - best.tax);
      const effPct = ((best.tax / R) * 100).toFixed(1).replace('.', ',');

      bestName.textContent = best.name;
      bestSub.textContent = best.sub;
      bestTax.innerHTML = `${fmt(best.tax)} ₽<span>/ год</span>`;
      bestRate.textContent = `Нагрузка ${effPct}%`;
      saveEl.textContent = `Экономия до ${fmt(savedYr)} ₽ / год по сравнению с «${worst.name}»`;

      barsEl.innerHTML = sorted.map((item, idx) => {
        const isBest = item === best;
        const pct = item.eligible ? Math.max(10, Math.min(100, Math.round((item.tax / maxTax) * 100))) : 0;
        const share = ((item.tax / R) * 100).toFixed(1).replace('.', ',');
        return `
        <div class="tsim__bar${isBest ? ' is-best' : ''}${!item.eligible ? ' is-off' : ''}">
          <div class="tsim__bar-top">
            <span class="tsim__bar-title"><span class="tsim__bar-rank">${item.eligible ? idx + 1 : '—'}</span>${escHtml(item.name)}</span>
            <span class="tsim__bar-val tnum">${item.eligible ? `${fmt(item.tax)} ₽` : 'Недоступен'}</span>
          </div>
          <div class="tsim__bar-track"><i class="tsim__bar-fill" style="width:${pct}%"></i></div>
          <div class="tsim__bar-meta"><span>${escHtml(item.detail)}</span><span class="tnum">${item.eligible ? `${share}% от выручки` : ''}</span></div>
        </div>`;
      }).join('');

      if (ctaEl) {
        ctaEl.dataset.context = `Симулятор 2026: выручка ${revM} млн ₽, расходы ${expPct}%, штат ${staff}, закупки с НДС: ${inVat ? 'да' : 'нет'} → оптимум «${best.name}» (${fmt(best.tax)} ₽/год, экономия до ${fmt(savedYr)} ₽/год)`;
      }
    };

    const clearPresetActive = () => presetBtns.forEach((b) => b.classList.remove('is-active'));
    presetBtns.forEach((b) => b.addEventListener('click', () => {
      const p = PRESETS[b.dataset.tsimPreset];
      if (!p) return;
      revInput.value = p.rev;
      expInput.value = p.exp;
      staffInput.value = p.staff;
      inVatCb.checked = p.inVat;
      presetBtns.forEach((x) => x.classList.toggle('is-active', x === b));
      renderSim();
    }));
    [revInput, expInput, staffInput].forEach((el) => el && el.addEventListener('input', () => { clearPresetActive(); renderSim(); }));
    inVatCb && inVatCb.addEventListener('change', () => { clearPresetActive(); renderSim(); });
    renderSim();
  }

  // 7c. WOW #3 — Светофор рисков 115-ФЗ и ФНС (#risk-radar)
  const radar = $('[data-risk-radar]');
  if (radar) {
    const checks = $$('input[data-risk-pts]', radar);
    const arcEl = $('[data-radar-arc]', radar);
    const needleEl = $('[data-radar-needle]', radar);
    const scoreEl = $('[data-radar-score]', radar);
    const zoneEl = $('[data-radar-zone]', radar);
    const verdictEl = $('[data-radar-verdict]', radar);
    const ariaEl = $('[data-radar-aria]', radar);
    const ctaEl = $('[data-radar-cta]', radar);
    const ARC_LEN = 396;

    const updateRadar = () => {
      let score = 10;
      const flags = [];
      checks.forEach((cb) => {
        if (cb.checked) {
          score += Number(cb.dataset.riskPts || 0);
          flags.push(cb.dataset.riskLabel);
        }
      });
      score = Math.min(100, score);

      if (arcEl) arcEl.style.strokeDashoffset = String((ARC_LEN * (1 - score / 100)).toFixed(1));
      if (needleEl) needleEl.style.transform = `rotate(${(-90 + (score / 100) * 180).toFixed(1)}deg)`;
      if (scoreEl) scoreEl.textContent = String(score);

      let zoneCls = 'is-green';
      let zoneTxt = 'Зелёная зона · Низкий риск';
      let verdict = 'Базовые показатели в норме. Рекомендуем раз в квартал сверять ЕНС и налоговую нагрузку, чтобы сохранить «зелёный» статус в системе ЦБ «ЗСК».';
      if (score >= 60) {
        zoneCls = 'is-red';
        zoneTxt = 'Красная зона · Риск блокировки 115-ФЗ';
        verdict = 'Высокая вероятность приостановки ДБО банком или выездной/камеральной проверки ФНС. Нужен срочный аудит счетов, договоров и подготовка защитного пакета документов.';
      } else if (score >= 30) {
        zoneCls = 'is-amber';
        zoneTxt = 'Жёлтая зона · Повышенный контроль';
        verdict = 'Обнаружены триггеры внимания банка и ФНС. Сейчас самое время скорректировать налоговую нагрузку (>1%), договоры с самозанятыми и лимит НДС 2026 до получения запроса.';
      }

      if (zoneEl) {
        zoneEl.classList.remove('is-green', 'is-amber', 'is-red');
        zoneEl.classList.add(zoneCls);
        const span = $('span', zoneEl);
        if (span) span.textContent = zoneTxt;
      }
      if (verdictEl) verdictEl.textContent = verdict;
      if (ariaEl) ariaEl.setAttribute('aria-label', `Индекс риска ${score} из 100: ${zoneTxt}`);
      if (ctaEl) {
        ctaEl.dataset.context = flags.length
          ? `Светофор 115-ФЗ: индекс ${score}/100 (${zoneTxt}). Отмечено: ${flags.join('; ')}`
          : `Светофор 115-ФЗ: индекс ${score}/100 (профилактическая проверка ЕНС и комплаенса)`;
      }
    };
    checks.forEach((cb) => cb.addEventListener('change', updateRadar));
    updateRadar();
  }

  // 8. Маска российского телефона +7 (___) ___-__-__ (без застревания на Backspace и с чистой вставкой)
  const formatPhone = (raw) => {
    let d = String(raw).replace(/\D/g, '');
    if (!d) return '';
    if (d.startsWith('8')) d = '7' + d.slice(1);
    else if (d.length === 10 && /^[9348]/.test(d)) d = '7' + d;
    else if (!d.startsWith('7')) d = '7' + d;
    d = d.slice(0, 11);
    const p = d.slice(1);
    if (!p.length) return '+7 (';
    let out = '+7 (' + p.slice(0, 3);
    if (p.length > 3) out += ') ' + p.slice(3, 6);
    if (p.length > 6) out += '-' + p.slice(6, 8);
    if (p.length > 8) out += '-' + p.slice(8, 10);
    return out;
  };
  $$('input[type="tel"]').forEach((input) => {
    input.addEventListener('focus', () => { if (!input.value) input.value = '+7 ('; });
    input.addEventListener('blur', () => { if (input.value.replace(/\D/g, '').length <= 1) input.value = ''; });
    input.addEventListener('keydown', (e) => {
      if (e.key !== 'Backspace') return;
      const pos = input.selectionStart;
      if (pos !== input.selectionEnd || pos === null) return;
      const before = input.value.slice(0, pos);
      if (/[)\-\s(]$/.test(before)) {
        e.preventDefault();
        const digits = input.value.replace(/\D/g, '');
        if (digits.length <= 1) { input.value = ''; return; }
        input.value = formatPhone(digits.slice(0, -1));
      }
    });
    input.addEventListener('input', () => {
      const digits = input.value.replace(/\D/g, '');
      input.value = digits.length ? formatPhone(digits) : '';
      input.classList.remove('is-invalid');
      input.removeAttribute('aria-invalid');
      const err = $('.form-err', input.closest('form') || document);
      if (err) err.textContent = '';
    });
  });

  // 9. Формы (валидация с видимыми ошибками и контекстом расчётов)
  $$('form[data-form]').forEach((form) => {
    const errEl = $('.form-err', form);
    const setErr = (msg) => { if (errEl) errEl.textContent = msg; };
    const consent = $('input[name="consent"]', form);
    consent && consent.addEventListener('change', () => setErr(''));

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const tel = $('input[type="tel"]', form);
      if (tel && tel.value.replace(/\D/g, '').length < 11) {
        tel.classList.add('is-invalid');
        tel.setAttribute('aria-invalid', 'true');
        setErr('Введите корректный номер телефона из 11 цифр, например +7 (930) 341-82-12.');
        tel.focus();
        return;
      }
      if (consent && !consent.checked) {
        setErr('Подтвердите согласие на обработку персональных данных, чтобы отправить заявку.');
        consent.focus();
        return;
      }
      setErr('');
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
  const modalCtx = $('#modal-ctx');
  const modalNoteInput = $('#modal-note');
  const openModal = (title, context = '') => {
    if (!modal) return;
    closeCmd(false);
    toggleMenu(false, false);
    lastFocusEl = document.activeElement;
    if (title) $('h3', modal).textContent = title;
    if (modalCtx) {
      modalCtx.textContent = context;
      modalCtx.classList.toggle('is-visible', Boolean(context));
    }
    const form = $('form', modal);
    if (form) {
      form.reset();
      form.classList.remove('is-sent');
      $$('.is-invalid', form).forEach((el) => { el.classList.remove('is-invalid'); el.removeAttribute('aria-invalid'); });
      const err = $('.form-err', form);
      if (err) err.textContent = '';
    }
    if (modalNoteInput) modalNoteInput.value = context || title || '';
    modal.classList.add('is-open');
    syncScrollLock();
    setTimeout(() => $('input[name="name"], input[type="tel"]', modal)?.focus(), 110);
  };
  const closeModal = (restoreFocus = true) => {
    if (!modal || !modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    syncScrollLock();
    if (restoreFocus && lastFocusEl && lastFocusEl.focus) { lastFocusEl.focus(); lastFocusEl = null; }
  };
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-modal]');
    if (!btn) return;
    e.preventDefault();
    openModal(btn.dataset.modal, btn.dataset.context || '');
  });
  modal && modal.addEventListener('click', (e) => { if (e.target === modal || e.target.closest('[data-close]')) closeModal(); });

  // 10b. Командная палитра мгновенного поиска (Ctrl+K) с ленивой загрузкой индекса
  const cmdInput = $('#cmd-input');
  const cmdList = $('#cmd-list');
  const cmdEmpty = $('#cmd-empty');
  let cmdItems = [];
  let cmdLoaded = false;
  let cmdLoading = null;
  let cmdIdx = 0;

  const CMD_GLYPH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>';

  const loadCmdIndex = async () => {
    if (cmdLoaded || !cmdList) return;
    if (cmdLoading) return cmdLoading;
    const src = cmdList.dataset.searchSrc || 'assets/js/search-index.json';
    const prefix = src.replace(/assets\/js\/search-index\.json.*$/, '');
    const resolveUrl = (target) => {
      if (!target || /^(https?:|tel:|mailto:|#)/.test(target)) return target;
      if (target === '/') return prefix || './';
      if (target.startsWith('/#')) return (prefix || './') + target.slice(1);
      return prefix + target.replace(/^\/+/, '');
    };
    cmdLoading = fetch(src)
      .then((r) => (r.ok ? r.json() : []))
      .then((rows) => {
        if (!Array.isArray(rows) || !rows.length) return;
        const frag = document.createDocumentFragment();
        rows.forEach((it) => {
          const a = document.createElement('a');
          a.className = 'cmd__item';
          a.href = resolveUrl(it.url);
          a.dataset.q = it.q || '';
          a.innerHTML = `<span class="cmd__item-ic">${CMD_GLYPH}</span><span class="cmd__item-txt"><b>${escHtml(it.title)}</b><small>${escHtml(it.sub)}</small></span><span class="cmd__item-cat">${escHtml(it.cat)}</span>`;
          a.addEventListener('click', () => closeCmd(false));
          frag.appendChild(a);
        });
        cmdList.insertBefore(frag, cmdEmpty || null);
        cmdItems = $$('.cmd__item', cmdList);
        cmdLoaded = true;
      })
      .catch(() => {})
      .finally(() => { cmdLoading = null; });
    return cmdLoading;
  };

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
    if (cmdEmpty) cmdEmpty.hidden = !cmdLoaded || shown > 0;
    cmdIdx = 0;
    highlightCmd();
  };
  const openCmd = async () => {
    if (!cmd) return;
    closeModal(false);
    toggleMenu(false, false);
    lastFocusEl = document.activeElement;
    cmd.classList.add('is-open');
    syncScrollLock();
    setTimeout(() => cmdInput && cmdInput.focus(), 70);
    await loadCmdIndex();
    filterCmd(cmdInput ? cmdInput.value : '');
  };
  const closeCmd = (restoreFocus = true) => {
    if (!cmd || !cmd.classList.contains('is-open')) return;
    cmd.classList.remove('is-open');
    syncScrollLock();
    if (restoreFocus && lastFocusEl && lastFocusEl.focus) { lastFocusEl.focus(); lastFocusEl = null; }
  };
  $$('[data-search-open]').forEach((b) => b.addEventListener('click', openCmd));
  $$('[data-search-close]').forEach((b) => b.addEventListener('click', () => closeCmd()));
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
  cmd && $$('[data-cmd-tag]', cmd).forEach((t) => t.addEventListener('click', async () => {
    if (!cmdInput) return;
    await loadCmdIndex();
    cmdInput.value = t.dataset.cmdTag;
    filterCmd(cmdInput.value);
    cmdInput.focus();
  }));

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmd && cmd.classList.contains('is-open')) closeCmd();
      else openCmd();
      return;
    }
    if (e.key === 'Escape') { closeModal(); toggleMenu(false); closeCmd(); return; }
    if (modal && modal.classList.contains('is-open')) trapFocusIn(modal, e);
    else if (cmd && cmd.classList.contains('is-open')) trapFocusIn(cmd, e);
    else if (menu && menu.classList.contains('is-open')) trapFocusIn(menu, e);
  });

  // 11. Квиз подбора формата (защита от гонок таймеров + поддержка клавиатуры)
  $$('[data-quiz]').forEach((quiz) => {
    const steps = $$('.quiz__step', quiz);
    const bars = $$('.quiz__progress span', quiz);
    const back = $('[data-quiz-back]', quiz);
    const nextBtn = $('[data-quiz-next]', quiz);
    const nav = $('.quiz__nav', quiz);
    let i = 0;
    let advTimer = null;
    let fromPointer = false;

    const clearAdv = () => { if (advTimer) { clearTimeout(advTimer); advTimer = null; } };
    const answers = () => steps.slice(0, -1).map((s) => $('input:checked', s)?.value).filter(Boolean);
    const render = () => {
      clearAdv();
      steps.forEach((s, k) => { s.hidden = k !== i; });
      bars.forEach((b, k) => b.classList.toggle('is-done', k <= i));
      back.style.visibility = i === 0 ? 'hidden' : 'visible';
      const last = i === steps.length - 1;
      nav.style.display = last ? 'none' : '';
      nextBtn.disabled = !$('input:checked', steps[i]);
      if (last) {
        const list = answers();
        quiz.dataset.answers = list.join(' · ');
        $('.quiz__summary', quiz).innerHTML = list.map((a) => `<span>${escHtml(a)}</span>`).join('');
      }
    };
    quiz.addEventListener('pointerdown', (e) => { fromPointer = Boolean(e.target.closest('.option')); });
    quiz.addEventListener('keydown', () => { fromPointer = false; });
    quiz.addEventListener('change', (e) => {
      if (!e.target.matches('input[type="radio"]')) return;
      nextBtn.disabled = false;
      clearAdv();
      if (fromPointer && i < steps.length - 1) {
        advTimer = setTimeout(() => { i++; render(); }, 220);
      }
      fromPointer = false;
    });
    nextBtn.addEventListener('click', () => { clearAdv(); if (i < steps.length - 1) { i++; render(); } });
    back.addEventListener('click', () => { clearAdv(); if (i > 0) { i--; render(); } });
    $('[data-quiz-restart]', quiz)?.addEventListener('click', () => {
      clearAdv();
      $$('input[type="radio"]', quiz).forEach((r) => { r.checked = false; });
      const form = $('form', quiz);
      if (form) { form.reset(); form.classList.remove('is-sent'); }
      i = 0; render();
    });
    render();
  });

  // 12. Плавное появление при скролле + WOW #4 анимированные счётчики KPI
  const animateStat = (el) => {
    if (prefersReduced()) return;
    const span = $('.accent', el);
    if (!span || span.dataset.counted) return;
    const raw = span.textContent.trim();
    const m = raw.match(/^([−\-]?)(\d[\d\s\u00A0]*)(.*)$/);
    if (!m) return;
    const target = Number(m[2].replace(/[\s\u00A0]/g, ''));
    if (!target || target <= 0) return;
    span.dataset.counted = '1';
    const prefix = m[1];
    const suffix = m[3];
    const hasSpace = /[\s\u00A0]/.test(m[2]);
    const dur = 950;
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = Math.round(target * eased);
      const numStr = hasSpace ? val.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0') : String(val);
      span.textContent = `${prefix}${numStr}${suffix}`;
      if (p < 1) requestAnimationFrame(step);
      else span.textContent = raw;
    };
    requestAnimationFrame(step);
  };

  const io = 'IntersectionObserver' in window && new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add('is-visible');
      const cnt = en.target.matches('[data-stat-count]') ? en.target : $('[data-stat-count]', en.target);
      if (cnt) animateStat(cnt);
      io.unobserve(en.target);
    });
  }, { rootMargin: '0px 0px -6% 0px' });
  revealEls.forEach((el) => (io ? io.observe(el) : el.classList.add('is-visible')));
  $$('[data-stat-count]').forEach((el) => { if (io && !el.closest('.reveal')) io.observe(el); });
  revealVisibleAndAbove();

  // 13. WOW #1 — 3D-голографическая карта AXIOMA Private + деликатный spotlight карточек (rAF)
  if (canHover && !prefersReduced()) {
    const vip = $('[data-vip-card]');
    if (vip) {
      let vipRaf = 0;
      vip.addEventListener('pointermove', (e) => {
        if (vipRaf) return;
        const cx = e.clientX; const cy = e.clientY;
        vipRaf = requestAnimationFrame(() => {
          vipRaf = 0;
          const r = vip.getBoundingClientRect();
          const px = (cx - r.left) / r.width;
          const py = (cy - r.top) / r.height;
          vip.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
          vip.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
          vip.style.setProperty('--rx', `${((py - 0.5) * -14).toFixed(2)}deg`);
          vip.style.setProperty('--ry', `${((px - 0.5) * 16).toFixed(2)}deg`);
        });
      });
      vip.addEventListener('pointerleave', () => {
        vip.style.setProperty('--rx', '0deg');
        vip.style.setProperty('--ry', '0deg');
        vip.style.setProperty('--mx', '72%');
        vip.style.setProperty('--my', '24%');
      });
    }

    $$('a.gcard, .gcard--interactive, .svc').forEach((card) => {
      let cardRaf = 0;
      card.addEventListener('pointermove', (e) => {
        if (cardRaf) return;
        const cx = e.clientX; const cy = e.clientY;
        cardRaf = requestAnimationFrame(() => {
          cardRaf = 0;
          const r = card.getBoundingClientRect();
          const x = cx - r.left;
          const y = cy - r.top;
          card.style.setProperty('--mx', `${x}px`);
          card.style.setProperty('--my', `${y}px`);
          card.style.setProperty('--rx', `${(((y / r.height) - 0.5) * -4.2).toFixed(2)}deg`);
          card.style.setProperty('--ry', `${(((x / r.width) - 0.5) * 4.2).toFixed(2)}deg`);
        });
      });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }

  // 14. Живой кинематографичный фон Canvas (шёлковые волны + созвездие + параллакс + реакция на курсор)
  const fxCanvas = $('[data-fx-canvas]');
  if (fxCanvas && fxCanvas.getContext) {
    const ctx = fxCanvas.getContext('2d', { alpha: true });
    const reduced = prefersReduced();
    let W = 0; let H = 0; let dpr = 1;
    let rafId = 0;
    let nodes = [];
    let sparks = [];
    const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999, active: false };
    let scrollY = window.scrollY;
    let smoothScroll = scrollY;

    const palette = () => {
      const light = root.dataset.theme === 'light';
      return light
        ? {
            waves: [
              'rgba(204, 58, 91, 0.16)',
              'rgba(122, 68, 168, 0.14)',
              'rgba(176, 128, 62, 0.14)',
            ],
            nodes: ['rgba(204, 58, 91, 0.55)', 'rgba(116, 62, 158, 0.48)', 'rgba(176, 124, 52, 0.52)'],
            line: [130, 72, 146],
            lineMaxA: 0.20,
            mouseLine: [204, 58, 91],
            glowA: 'rgba(204, 58, 91, 0.10)',
            glowB: 'rgba(128, 72, 178, 0.06)',
            spark: 'rgba(204, 58, 91, 0.45)',
          }
        : {
            waves: [
              'rgba(231, 103, 130, 0.24)',
              'rgba(164, 96, 240, 0.20)',
              'rgba(234, 210, 172, 0.22)',
            ],
            nodes: ['rgba(255, 146, 172, 0.85)', 'rgba(234, 210, 172, 0.85)', 'rgba(186, 134, 255, 0.78)'],
            line: [234, 210, 172],
            lineMaxA: 0.22,
            mouseLine: [255, 138, 163],
            glowA: 'rgba(231, 103, 130, 0.15)',
            glowB: 'rgba(234, 210, 172, 0.07)',
            spark: 'rgba(234, 210, 172, 0.72)',
          };
    };

    const seed = () => {
      const mobile = W < 760;
      const count = mobile ? 22 : Math.min(58, Math.max(36, Math.round((W * H) / 26000)));
      nodes = Array.from({ length: count }, (_, i) => {
        // Распределяем чуть больше частиц ближе к боковым полям, чтобы края экрана красиво дышали
        let x = Math.random() * W;
        if (!mobile && i % 3 !== 0) {
          x = Math.random() < 0.5 ? Math.random() * (W * 0.26) : W - Math.random() * (W * 0.26);
        }
        return {
          x,
          y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.34,
          vy: (Math.random() - 0.5) * 0.28,
          r: 1.3 + Math.random() * 2.1,
          z: 0.35 + Math.random() * 0.85, // слой глубины для параллакса
          phase: Math.random() * Math.PI * 2,
          ci: i % 3,
        };
      });
      const sparkCount = mobile ? 10 : 22;
      sparks = Array.from({ length: sparkCount }, () => ({
        x: Math.random() < 0.5 ? Math.random() * (W * 0.24) : W - Math.random() * (W * 0.24),
        y: Math.random() * H,
        vy: -(0.18 + Math.random() * 0.42),
        drift: Math.random() * Math.PI * 2,
        r: 0.9 + Math.random() * 1.5,
        a: 0.25 + Math.random() * 0.65,
      }));
    };

    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      fxCanvas.width = Math.round(W * dpr);
      fxCanvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
      if (reduced) drawFrame(0);
    };

    const drawWaves = (t, pal) => {
      const specs = [
        { yBase: H * 0.26, amp: 46, freq: 0.0022, speed: 0.00055, width: 1.6, color: pal.waves[0], shift: 0 },
        { yBase: H * 0.54, amp: 58, freq: 0.0018, speed: -0.00042, width: 1.4, color: pal.waves[1], shift: 2.1 },
        { yBase: H * 0.78, amp: 42, freq: 0.0025, speed: 0.00038, width: 1.3, color: pal.waves[2], shift: 4.2 },
      ];
      const parallax = (smoothScroll * 0.06) % (H * 0.4);
      for (let s = 0; s < specs.length; s++) {
        const w = specs[s];
        ctx.beginPath();
        const step = Math.max(18, Math.round(W / 44));
        for (let x = -step; x <= W + step; x += step) {
          const y = w.yBase - parallax * (0.25 + s * 0.12)
            + Math.sin(x * w.freq + t * w.speed + w.shift) * w.amp
            + Math.cos(x * w.freq * 0.55 - t * w.speed * 1.3) * (w.amp * 0.45);
          if (x === -step) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = w.color;
        ctx.lineWidth = w.width;
        ctx.stroke();
      }
    };

    const drawFrame = (t) => {
      ctx.clearRect(0, 0, W, H);
      const pal = palette();

      smoothScroll += (scrollY - smoothScroll) * 0.08;
      if (mouse.active) {
        mouse.x += (mouse.tx - mouse.x) * 0.1;
        mouse.y += (mouse.ty - mouse.y) * 0.1;
      }

      // 1. Мягкий ореол за курсором
      if (mouse.active && canHover) {
        const g = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 260);
        g.addColorStop(0, pal.glowA);
        g.addColorStop(0.5, pal.glowB);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, 260, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Плавные шёлковые финтех-волны
      drawWaves(t, pal);

      // 3. Обновляем и рисуем живое созвездие с 3D-параллаксом
      const linkDist = W < 760 ? 115 : 168;
      const pts = [];
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (!reduced) {
          n.x += n.vx * n.z;
          n.y += n.vy * n.z;
          if (n.x < -30) n.x = W + 30;
          else if (n.x > W + 30) n.x = -30;
          if (n.y < -30) n.y = H + 30;
          else if (n.y > H + 30) n.y = -30;
        }
        const py = ((n.y - smoothScroll * 0.14 * n.z) % (H + 60) + (H + 60)) % (H + 60) - 30;
        pts.push({ x: n.x, y: py, n });
      }

      // Соединительные нити между близкими узлами
      ctx.lineWidth = 0.85;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        for (let j = i + 1; j < pts.length; j++) {
          const b = pts[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < linkDist * linkDist) {
            const alpha = (1 - Math.sqrt(d2) / linkDist) * pal.lineMaxA;
            ctx.strokeStyle = `rgba(${pal.line[0]},${pal.line[1]},${pal.line[2]},${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
        // Тонкое притяжение нитями к курсору
        if (mouse.active && canHover) {
          const mdx = a.x - mouse.x;
          const mdy = a.y - mouse.y;
          const md2 = mdx * mdx + mdy * mdy;
          if (md2 < 210 * 210) {
            const ma = (1 - Math.sqrt(md2) / 210) * 0.36;
            ctx.strokeStyle = `rgba(${pal.mouseLine[0]},${pal.mouseLine[1]},${pal.mouseLine[2]},${ma.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
          }
        }
      }

      // Светящиеся точки-звёзды
      for (let i = 0; i < pts.length; i++) {
        const { x, y, n } = pts[i];
        const pulse = 0.72 + 0.28 * Math.sin(t * 0.0018 + n.phase);
        const rad = n.r * pulse;
        ctx.fillStyle = pal.nodes[n.ci];
        ctx.beginPath();
        ctx.arc(x, y, rad, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Восходящие золотистые искры вдоль боковых полей
      ctx.fillStyle = pal.spark;
      for (let i = 0; i < sparks.length; i++) {
        const sp = sparks[i];
        if (!reduced) {
          sp.y += sp.vy;
          sp.x += Math.sin(t * 0.001 + sp.drift) * 0.22;
          if (sp.y < -12) {
            sp.y = H + 12;
            sp.x = Math.random() < 0.5 ? Math.random() * (W * 0.24) : W - Math.random() * (W * 0.24);
          }
        }
        const flick = sp.a * (0.55 + 0.45 * Math.sin(t * 0.003 + sp.drift));
        ctx.globalAlpha = flick;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const loop = (t) => {
      drawFrame(t);
      rafId = requestAnimationFrame(loop);
    };

    const start = () => {
      if (reduced || rafId) return;
      rafId = requestAnimationFrame(loop);
    };
    const stop = () => {
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    };

    resize();
    if (!reduced) start();

    let resizeTimer = 0;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 160);
    }, { passive: true });
    window.addEventListener('scroll', () => { scrollY = window.scrollY; }, { passive: true });
    if (canHover) {
      window.addEventListener('pointermove', (e) => {
        mouse.tx = e.clientX;
        mouse.ty = e.clientY;
        if (!mouse.active) { mouse.x = e.clientX; mouse.y = e.clientY; mouse.active = true; }
      }, { passive: true });
      window.addEventListener('pointerleave', () => { mouse.active = false; });
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop();
      else start();
    });
  }

})();
