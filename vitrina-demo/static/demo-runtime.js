/* Runtime статической демо-витрины для GitHub Pages */
(function () {
  var BASE = window.__DEMO_BASE || './';
  var apiData = null;
  var apiPromise = null;
  var simTick = 0;

  function loadApi() {
    if (apiData) return Promise.resolve(apiData);
    if (!apiPromise) {
      apiPromise = fetch(BASE + 'static/demo-api.json')
        .then(function (r) { return r.json(); })
        .then(function (d) { apiData = d || {}; return apiData; })
        .catch(function () { apiData = {}; return apiData; });
    }
    return apiPromise;
  }

  function normUrl(raw) {
    if (!raw) return '';
    var s = String(raw).split('#')[0].trim();
    if (s.indexOf('http://') === 0 || s.indexOf('https://') === 0) {
      try { var u = new URL(s); s = u.pathname + u.search; } catch (e) { return ''; }
    }
    if (s.charAt(0) !== '/') return '';
    var qi = s.indexOf('?');
    var path = qi >= 0 ? s.slice(0, qi) : s;
    var q = qi >= 0 ? s.slice(qi + 1) : '';
    try { path = decodeURIComponent(path); } catch (e) {}
    if (path.length > 1 && path.charAt(path.length - 1) === '/') path = path.slice(0, -1);
    if (!q) return path;
    var sp = new URLSearchParams(q);
    var pairs = [];
    sp.forEach(function (v, k) {
      if (v !== '' && k !== 'tenant') pairs.push([k, v]);
    });
    pairs.sort(function (a, b) {
      return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0);
    });
    if (!pairs.length) return path;
    var out = new URLSearchParams();
    pairs.forEach(function (p) { out.append(p[0], p[1]); });
    return path + '?' + out.toString();
  }

  function resolveUrl(raw) {
    if (!apiData || !apiData.url_map) return '';
    var canon = normUrl(raw);
    if (!canon) return '';
    var frag = '';
    var hi = String(raw).indexOf('#');
    if (hi >= 0) frag = String(raw).slice(hi);
    if (apiData.url_map[canon]) return BASE + apiData.url_map[canon] + frag;
    var baseOnly = canon.split('?')[0];
    if (apiData.url_map[baseOnly]) return BASE + apiData.url_map[baseOnly] + frag;
    if (baseOnly.indexOf('/pos/check') === 0) return BASE + 'pos-checks.html';
    if (baseOnly.indexOf('/doc') === 0) return BASE + 'docs.html';
    if (baseOnly.indexOf('/sales') === 0) return BASE + 'sales.html';
    if (baseOnly.indexOf('/osv') === 0) return BASE + 'osv.html';
    if (baseOnly.indexOf('/expenses') === 0) return BASE + 'expenses.html';
    if (baseOnly.indexOf('/auctions') === 0) return BASE + 'auctions.html';
    if (baseOnly.indexOf('/olap/excel/report.xlsx') === 0) return BASE + 'downloads/olap-workbook.xlsx';
    return '';
  }

  function jsonResp(obj) {
    return Promise.resolve(new Response(JSON.stringify(obj), {
      status: 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8' }
    }));
  }

  function nowHMS() {
    var d = new Date();
    function p(n) { return n < 10 ? '0' + n : '' + n; }
    return p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
  }

  var origFetch = window.fetch ? window.fetch.bind(window) : null;
  if (origFetch) {
    window.fetch = function (input, init) {
      var url = typeof input === 'string' ? input : (input && input.url ? input.url : '');
      if (url.indexOf('/api/director/live-pos') >= 0) {
        return loadApi().then(function (d) {
          var lp = JSON.parse(JSON.stringify(d.live_pos || {}));
          simTick += 1;
          var force = url.indexOf('force=1') >= 0;
          var step = force ? simTick + 1 : Math.floor(simTick / 2);
          if (step > 0 && lp.recent && lp.recent.length) {
            var pick = lp.recent[step % lp.recent.length];
            var addAmt = Number(pick.amount || 4950);
            lp.rev_today = Math.round((Number(lp.rev_today || 0) + addAmt * Math.min(step, 8)) * 100) / 100;
            lp.checks_cnt = Number(lp.checks_cnt || 0) + step;
            lp.avg_check = lp.checks_cnt ? Math.round(lp.rev_today / lp.checks_cnt) : lp.avg_check;
            var rotated = lp.recent.slice();
            var head = JSON.parse(JSON.stringify(pick));
            head.time = nowHMS();
            rotated.unshift(head);
            lp.recent = rotated.slice(0, 8);
          }
          lp.updated = nowHMS();
          return jsonResp(lp);
        });
      }
      if (url.indexOf('/api/olap/pivot') >= 0) {
        return loadApi().then(function (d) {
          var q = url.indexOf('?') >= 0 ? url.slice(url.indexOf('?') + 1) : '';
          var sp = new URLSearchParams(q);
          var cube = sp.get('cube') || 'all';
          var r1 = sp.get('row1') || '';
          var r2 = sp.get('row2') || '';
          var col = sp.get('col') || '';
          var msr = sp.get('measure') || 'amount';
          var bySpec = d.olap_pivots_by_spec || {};
          var specKey = [cube, r1, r2 === '__none__' ? '' : r2, col === '__none__' ? '' : col, msr].join('|');
          var payload = bySpec[specKey] || (d.olap_pivots && d.olap_pivots[cube]) || (d.olap_pivots && d.olap_pivots.all) || {};
          return jsonResp(payload);
        });
      }
      if (url.indexOf('/api/olap/drill') >= 0) {
        return loadApi().then(function (d) {
          var q = url.indexOf('?') >= 0 ? url.slice(url.indexOf('?') + 1) : '';
          var sp = new URLSearchParams(q);
          var cube = sp.get('cube') || 'all';
          var rows = ((d.olap_drills || {})[cube] || (d.olap_drills || {}).all || []).slice();
          var r1 = sp.get('row1') || '', r1v = sp.get('row1_val') || '';
          var r2 = sp.get('row2') || '', r2v = sp.get('row2_val') || '';
          var cl = sp.get('col') || '', clv = sp.get('col_val') || '';
          rows = rows.filter(function (r) {
            if (r1 && r1v && String(r[r1] || '—') !== r1v) return false;
            if (r2 && r2v && String(r[r2] || '—') !== r2v) return false;
            if (cl && clv && String(r[cl] || '—') !== clv) return false;
            return true;
          });
          var sum = rows.reduce(function (acc, r) { return acc + Number(r.amount || 0); }, 0);
          var ps = parseInt(sp.get('page_size') || '100', 10) || 100;
          return jsonResp({
            total: rows.length,
            sum_fmt: Math.round(sum).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' '),
            rows: rows.slice(0, ps)
          });
        });
      }
      if (url.indexOf('/director/order') >= 0 || url.indexOf('/director/params') >= 0 || url.indexOf('/director/econ-metrics') >= 0) {
        return jsonResp({ ok: true, demo: true });
      }
      if (url.indexOf('/api/ml/predict') >= 0) {
        return loadApi().then(function (d) {
          return jsonResp((d.live_pos && d.live_pos.ml_live) ? { ok: true, ml: d.live_pos.ml_live } : { ok: true });
        });
      }
      return origFetch(input, init);
    };
  }

  // Предзагружаем карту URL сразу
  loadApi();

  // Перехват динамических ссылок (/pos/check/..., /doc?doc=..., /olap/excel/report.xlsx?...)
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (href.charAt(0) !== '/') return;
    e.preventDefault();
    loadApi().then(function () {
      var target = resolveUrl(href);
      if (target) {
        location.href = target;
      }
    });
  }, true);

  // Перехват GET-форм фильтров периодов (отправляем на предвыгруженную страницу или ближайшую)
  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form || !form.getAttribute) return;
    var method = (form.getAttribute('method') || 'get').toLowerCase();
    var act = form.getAttribute('action') || '';
    if (method === 'get' && act.charAt(0) === '/') {
      e.preventDefault();
      var fd = new FormData(form);
      var sp = new URLSearchParams();
      fd.forEach(function (v, k) { if (v) sp.append(k, String(v)); });
      var full = act + (sp.toString() ? ('?' + sp.toString()) : '');
      loadApi().then(function () {
        var target = resolveUrl(full);
        if (target) location.href = target;
      });
    }
  }, true);
})();
