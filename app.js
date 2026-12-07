/*!
 * Compound Interest & Investment Calculator
 * 100% client-side. No network requests other than loading CDN libraries.
 */
(function () {
  'use strict';

  // ------------------------------------------------------------------
  // i18n dictionary
  // ------------------------------------------------------------------
  var I18N = {
    ja: {
      metaTitle: '複利計算シミュレーター｜新NISA・積立の資産運用シミュレーション',
      metaDesc: '初期投資額・毎月の積立額・年利・期間を入力するだけで将来の資産額をグラフで表示する無料の複利計算シミュレーター。新NISAの資産運用シミュレーションやインフレ調整にも対応。データはブラウザ内のみで処理されます。',
      appName: '複利計算シミュレーター',
      privacyBadge: 'ブラウザ内で完結・データ送信なし',
      heroTitle: '複利計算・資産運用シミュレーター',
      heroSub: '初期投資・毎月の積立・想定年利から、将来の資産額をリアルタイムで試算。新NISAの積立計画にも。',
      inputsTitle: '運用プラン',
      reset: 'リセット',
      initial: '初期投資額',
      monthly: '毎月の積立額',
      rate: '想定年利',
      years: '運用期間',
      yearsUnit: '年',
      inflationToggle: 'インフレ率で調整する',
      inflationRate: '年間インフレ率',
      share: '共有リンクをコピー',
      copied: '共有リンクをコピーしました',
      copyFail: 'コピーできませんでした。URLを手動でコピーしてください',
      resultsTitle: 'シミュレーション結果',
      finalLabel: '{n}年後の資産総額',
      multiple: '元本の {x} 倍',
      totalPrincipal: '元本合計',
      totalGains: '運用益合計',
      doubling: '資産が2倍になる目安（72の法則）',
      doublingValue: '約 {n} 年',
      notApplicable: '—',
      realValue: '実質価値（インフレ調整後）',
      realNote: '※実質価値は年{r}%のインフレを想定し、{n}年後の資産総額を現在の貨幣価値に換算した金額です。',
      realOff: '※インフレ率調整をオンにすると、現在の貨幣価値に換算した資産額を表示します。',
      chartTitle: '資産推移グラフ',
      chartBar: '棒グラフ',
      chartLine: '折れ線',
      principal: '元本',
      gains: '運用益',
      realLine: '実質価値',
      total: '資産総額',
      yearLabel: '{n}年',
      tableToggle: '年ごとの詳細を見る',
      colYear: '経過年数',
      colPrincipal: '元本累計',
      colInterest: '年間利息',
      colTotal: '資産総額',
      colReal: '実質価値',
      nisaOverTsumitate: '月10万円はつみたて投資枠の上限です。超える分は成長投資枠（年240万円）との併用が必要です。',
      nisaOverTotal: '新NISAの年間投資枠（合計360万円＝月30万円）を超えています。超過分は課税口座での運用になります。',
      appDesc: '初期投資額・毎月の積立額・想定年利・運用期間・インフレ率から将来の資産額を計算する無料の複利計算シミュレーター。',
      chartAria: '元本と運用益の推移グラフ'
    },
    en: {
      metaTitle: 'Compound Interest Calculator | Investment Growth Calculator',
      metaDesc: 'Free compound interest & investment growth calculator. Enter your initial investment, monthly contribution, annual return and years to see interactive charts and a yearly table. Inflation adjustment included. 100% in-browser.',
      appName: 'Compound Calc',
      privacyBadge: '100% in-browser · No data sent',
      heroTitle: 'Compound Interest Calculator',
      heroSub: 'See how your money grows with compound interest, monthly contributions and inflation — in real time.',
      inputsTitle: 'Your plan',
      reset: 'Reset',
      initial: 'Initial investment',
      monthly: 'Monthly contribution',
      rate: 'Expected annual return',
      years: 'Investment period',
      yearsUnit: 'years',
      inflationToggle: 'Adjust for inflation',
      inflationRate: 'Annual inflation rate',
      share: 'Copy share link',
      copied: 'Share link copied to clipboard',
      copyFail: 'Could not copy. Please copy the URL manually.',
      resultsTitle: 'Results',
      finalLabel: 'Future value after {n} years',
      multiple: '{x}× your contributions',
      totalPrincipal: 'Total contributions',
      totalGains: 'Total interest earned',
      doubling: 'Years to double (Rule of 72)',
      doublingValue: '≈ {n} years',
      notApplicable: '—',
      realValue: 'Inflation-adjusted value',
      realNote: '* Real value converts the balance after {n} years into today\'s money, assuming {r}% annual inflation.',
      realOff: '* Turn on inflation adjustment to see your balance in today\'s money.',
      chartTitle: 'Growth over time',
      chartBar: 'Bar',
      chartLine: 'Line',
      principal: 'Contributions',
      gains: 'Interest',
      realLine: 'Real value',
      total: 'Total',
      yearLabel: 'Yr {n}',
      tableToggle: 'Year-by-year breakdown',
      colYear: 'Year',
      colPrincipal: 'Total contributions',
      colInterest: 'Interest this year',
      colTotal: 'Total balance',
      colReal: 'Real value',
      nisaOverTsumitate: '',
      nisaOverTotal: '',
      appDesc: 'Free compound interest and investment growth calculator with monthly contributions, inflation adjustment, charts and a yearly breakdown.',
      chartAria: 'Chart of contributions and interest over time'
    }
  };

  var CURRENCY = {
    JPY: { symbol: '¥', defaults: { principal: 1000000, monthly: 30000 }, principalRange: [0, 30000000, 100000], monthlyRange: [0, 300000, 1000] },
    USD: { symbol: '$', defaults: { principal: 10000, monthly: 500 }, principalRange: [0, 500000, 1000], monthlyRange: [0, 5000, 50] }
  };
  var COMMON_DEFAULTS = { rate: 5, years: 20, inflation: 2, inflationOn: false };

  // ------------------------------------------------------------------
  // State & DOM
  // ------------------------------------------------------------------
  var $ = function (id) { return document.getElementById(id); };
  var el = {
    principal: $('principal'), principalRange: $('principalRange'),
    monthly: $('monthly'), monthlyRange: $('monthlyRange'),
    rate: $('rate'), rateRange: $('rateRange'),
    years: $('years'), yearsRange: $('yearsRange'),
    inflation: $('inflation'), inflationRange: $('inflationRange'),
    inflationOn: $('inflationOn'), inflationFields: $('inflationFields'),
    resTotal: $('resTotal'), resPrincipal: $('resPrincipal'), resGains: $('resGains'),
    resDouble: $('resDouble'), resReal: $('resReal'), resMultiple: $('resMultiple'),
    finalLabel: $('finalLabel'), realNote: $('realNote'), realStat: $('realStat'),
    tableBody: $('tableBody'), tablePanel: $('tablePanel'), tableToggle: $('tableToggle'), tableChevron: $('tableChevron'),
    nisaHint: $('nisaHint'), toast: $('toast'), chartCanvas: $('growthChart')
  };

  var state = {
    lang: document.documentElement.lang === 'ja' ? 'ja' : 'en',
    currency: null,
    chartType: 'bar'
  };
  var chart = null;
  var lastResult = null;

  function t(key, vars) {
    var s = (I18N[state.lang] && I18N[state.lang][key]);
    if (s == null) s = I18N.en[key] || key;
    if (vars) Object.keys(vars).forEach(function (k) { s = s.split('{' + k + '}').join(vars[k]); });
    return s;
  }

  function num(v, fallback) {
    var n = parseFloat(v);
    return isFinite(n) ? n : fallback;
  }
  function clamp(v, min, max) { return Math.min(max, Math.max(min, v)); }

  // ------------------------------------------------------------------
  // Formatting
  // ------------------------------------------------------------------
  function locale() { return state.lang === 'ja' ? 'ja-JP' : 'en-US'; }
  function fmtMoney(v) {
    return new Intl.NumberFormat(locale(), { style: 'currency', currency: state.currency, maximumFractionDigits: 0 }).format(Math.round(v));
  }
  function fmtCompact(v) {
    return new Intl.NumberFormat(locale(), { style: 'currency', currency: state.currency, notation: 'compact', maximumFractionDigits: 1 }).format(v);
  }
  function fmtNum(v, digits) {
    return new Intl.NumberFormat(locale(), { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(v);
  }

  // ------------------------------------------------------------------
  // Calculation — monthly compounding, contribution at end of month
  // ------------------------------------------------------------------
  function readInputs() {
    return {
      principal: Math.max(0, num(el.principal.value, 0)),
      monthly: Math.max(0, num(el.monthly.value, 0)),
      rate: clamp(num(el.rate.value, 0), -20, 50),
      years: clamp(Math.round(num(el.years.value, 1)), 1, 100),
      inflation: clamp(num(el.inflation.value, 0), 0, 30),
      inflationOn: el.inflationOn.checked
    };
  }

  function calculate(inp) {
    var i = inp.rate / 100 / 12;
    var balance = inp.principal;
    var contributed = inp.principal;
    var rows = [{ year: 0, principal: contributed, interest: 0, total: balance, real: balance }];
    for (var y = 1; y <= inp.years; y++) {
      var start = balance;
      for (var m = 0; m < 12; m++) {
        balance = balance * (1 + i) + inp.monthly;
      }
      contributed += inp.monthly * 12;
      var interest = balance - start - inp.monthly * 12;
      var real = inp.inflationOn ? balance / Math.pow(1 + inp.inflation / 100, y) : balance;
      rows.push({ year: y, principal: contributed, interest: interest, total: balance, real: real });
    }
    var last = rows[rows.length - 1];
    return { rows: rows, total: last.total, principal: last.principal, gains: last.total - last.principal, real: last.real };
  }

  // ------------------------------------------------------------------
  // Rendering
  // ------------------------------------------------------------------
  function render() {
    var inp = readInputs();
    var res = calculate(inp);
    lastResult = { inp: inp, res: res };

    el.finalLabel.textContent = t('finalLabel', { n: inp.years });
    el.resTotal.textContent = fmtMoney(res.total);
    el.resPrincipal.textContent = fmtMoney(res.principal);
    el.resGains.textContent = fmtMoney(res.gains);
    el.resMultiple.textContent = res.principal > 0 ? t('multiple', { x: fmtNum(res.total / res.principal, 2) }) : '';

    el.resDouble.textContent = inp.rate > 0 ? t('doublingValue', { n: fmtNum(72 / inp.rate, 1) }) : t('notApplicable');

    if (inp.inflationOn) {
      el.resReal.textContent = fmtMoney(res.real);
      el.realStat.classList.remove('is-off');
      el.realNote.textContent = t('realNote', { n: inp.years, r: fmtNum(inp.inflation, 1) });
    } else {
      el.resReal.textContent = '—';
      el.realStat.classList.add('is-off');
      el.realNote.textContent = t('realOff');
    }

    renderNisaHint(inp);
    renderTable(res, inp);
    renderChart(res, inp);
  }

  function renderNisaHint(inp) {
    var msg = '';
    if (state.lang === 'ja' && state.currency === 'JPY') {
      if (inp.monthly > 300000) msg = t('nisaOverTotal');
      else if (inp.monthly > 100000) msg = t('nisaOverTsumitate');
    }
    el.nisaHint.textContent = msg;
    el.nisaHint.classList.toggle('hidden', !msg);
  }

  function renderTable(res, inp) {
    var table = el.tableBody.closest('table');
    table.classList.toggle('hide-real', !inp.inflationOn);
    var html = '';
    for (var k = 1; k < res.rows.length; k++) {
      var r = res.rows[k];
      html += '<tr class="hover:bg-emerald-50/40">' +
        '<td class="px-4 py-2.5 text-left font-medium text-navy-900">' + escapeHtml(t('yearLabel', { n: r.year })) + '</td>' +
        '<td class="px-4 py-2.5 text-right">' + fmtMoney(r.principal) + '</td>' +
        '<td class="px-4 py-2.5 text-right text-emerald-600">' + fmtMoney(r.interest) + '</td>' +
        '<td class="px-4 py-2.5 text-right font-semibold text-navy-900">' + fmtMoney(r.total) + '</td>' +
        '<td class="px-4 py-2.5 text-right text-amber-700 col-real">' + fmtMoney(r.real) + '</td>' +
        '</tr>';
    }
    el.tableBody.innerHTML = html;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }

  var COLORS = { principal: '#1b3766', gains: '#10b981', real: '#f59e0b' };

  function renderChart(res, inp) {
    if (typeof window.Chart === 'undefined') return; // CDN not yet loaded
    el.chartCanvas.setAttribute('aria-label', t('chartAria'));
    var labels = res.rows.map(function (r) { return t('yearLabel', { n: r.year }); });
    var principalData = res.rows.map(function (r) { return Math.round(r.principal); });
    var gainsData = res.rows.map(function (r) { return Math.round(r.total - r.principal); });
    var realData = res.rows.map(function (r) { return Math.round(r.real); });
    var isLine = state.chartType === 'line';

    var datasets = [
      {
        type: isLine ? 'line' : 'bar', label: t('principal'), data: principalData, stack: 'balance',
        backgroundColor: isLine ? 'rgba(27,55,102,.75)' : COLORS.principal, borderColor: COLORS.principal,
        fill: isLine ? 'origin' : false, pointRadius: 0, tension: .25, borderWidth: isLine ? 2 : 0, borderRadius: 3, order: 2
      },
      {
        type: isLine ? 'line' : 'bar', label: t('gains'), data: gainsData, stack: 'balance',
        backgroundColor: isLine ? 'rgba(16,185,129,.55)' : COLORS.gains, borderColor: COLORS.gains,
        fill: isLine ? '-1' : false, pointRadius: 0, tension: .25, borderWidth: isLine ? 2 : 0, borderRadius: 3, order: 2
      }
    ];
    if (inp.inflationOn) {
      datasets.push({
        type: 'line', label: t('realLine'), data: realData, stack: 'real',
        borderColor: COLORS.real, backgroundColor: COLORS.real, borderDash: [6, 4], borderWidth: 2.5,
        pointRadius: 0, pointHoverRadius: 4, tension: .25, fill: false, order: 1
      });
    }

    var config = {
      type: 'bar',
      data: { labels: labels, datasets: datasets },
      options: {
        responsive: true, maintainAspectRatio: false, animation: { duration: 300 },
        interaction: { mode: 'index', intersect: false },
        scales: {
          x: { stacked: true, grid: { display: false }, ticks: { color: '#64748b', maxRotation: 0, autoSkip: true, maxTicksLimit: 11 } },
          y: { stacked: true, beginAtZero: true, grid: { color: '#eef2f7' }, border: { display: false },
               ticks: { color: '#64748b', callback: function (v) { return fmtCompact(v); } } }
        },
        plugins: {
          legend: { position: 'bottom', labels: { usePointStyle: true, pointStyle: 'rectRounded', color: '#334155', padding: 16 } },
          tooltip: {
            backgroundColor: '#0f1f3d', padding: 12, titleFont: { weight: '700' },
            callbacks: {
              label: function (ctx) { return ' ' + ctx.dataset.label + ': ' + fmtMoney(ctx.parsed.y); },
              footer: function (items) {
                var idx = items[0].dataIndex;
                return t('total') + ': ' + fmtMoney(res.rows[idx].total);
              }
            }
          }
        }
      }
    };

    if (chart) chart.destroy();
    chart = new window.Chart(el.chartCanvas, config);
  }

  // ------------------------------------------------------------------
  // Inputs <-> sliders
  // ------------------------------------------------------------------
  var PAIRS = [
    ['principal', 'principalRange'], ['monthly', 'monthlyRange'], ['rate', 'rateRange'],
    ['years', 'yearsRange'], ['inflation', 'inflationRange']
  ];

  function updateRangeFill(range) {
    var min = num(range.min, 0), max = num(range.max, 100), v = num(range.value, 0);
    var pct = max > min ? ((clamp(v, min, max) - min) / (max - min)) * 100 : 0;
    range.style.setProperty('--pct', pct + '%');
  }
  function syncRangeFromInput(inputId, rangeId) {
    el[rangeId].value = clamp(num(el[inputId].value, 0), num(el[rangeId].min, 0), num(el[rangeId].max, 100));
    updateRangeFill(el[rangeId]);
  }

  var renderQueued = false;
  function scheduleRender() {
    if (renderQueued) return;
    renderQueued = true;
    requestAnimationFrame(function () { renderQueued = false; render(); });
  }

  function bindInputs() {
    PAIRS.forEach(function (p) {
      var input = el[p[0]], range = el[p[1]];
      input.addEventListener('input', function () { syncRangeFromInput(p[0], p[1]); scheduleRender(); });
      input.addEventListener('change', function () {
        // normalise on blur
        var min = num(input.min, -Infinity), max = num(input.max, Infinity);
        var v = clamp(num(input.value, min > -Infinity ? min : 0), min, max);
        if (p[0] === 'years') v = Math.round(v);
        input.value = v;
        syncRangeFromInput(p[0], p[1]); scheduleRender();
      });
      range.addEventListener('input', function () { input.value = range.value; updateRangeFill(range); scheduleRender(); });
    });
    el.inflationOn.addEventListener('change', function () {
      el.inflationFields.classList.toggle('hidden', !el.inflationOn.checked);
      scheduleRender();
    });
  }

  function applyCurrencyRanges() {
    var c = CURRENCY[state.currency];
    [['principalRange', c.principalRange], ['monthlyRange', c.monthlyRange]].forEach(function (x) {
      el[x[0]].min = x[1][0]; el[x[0]].max = x[1][1]; el[x[0]].step = x[1][2];
    });
    Array.prototype.forEach.call(document.querySelectorAll('.cur-sym'), function (s) { s.textContent = c.symbol; });
  }

  function setValues(v) {
    el.principal.value = v.principal;
    el.monthly.value = v.monthly;
    el.rate.value = v.rate;
    el.years.value = v.years;
    el.inflation.value = v.inflation;
    el.inflationOn.checked = !!v.inflationOn;
    el.inflationFields.classList.toggle('hidden', !v.inflationOn);
    PAIRS.forEach(function (p) { syncRangeFromInput(p[0], p[1]); });
  }

  function defaultsFor(currency) {
    var d = CURRENCY[currency].defaults;
    return {
      principal: d.principal, monthly: d.monthly, rate: COMMON_DEFAULTS.rate, years: COMMON_DEFAULTS.years,
      inflation: COMMON_DEFAULTS.inflation, inflationOn: COMMON_DEFAULTS.inflationOn
    };
  }

  // ------------------------------------------------------------------
  // Currency & language
  // ------------------------------------------------------------------
  function setCurrency(cur, opts) {
    if (!CURRENCY[cur]) return;
    var prev = state.currency;
    if (prev && prev !== cur && !(opts && opts.keepValues)) {
      // If amounts are still the previous currency's defaults, swap to the new defaults.
      var pd = CURRENCY[prev].defaults, nd = CURRENCY[cur].defaults;
      if (num(el.principal.value) === pd.principal) el.principal.value = nd.principal;
      if (num(el.monthly.value) === pd.monthly) el.monthly.value = nd.monthly;
    }
    state.currency = cur;
    applyCurrencyRanges();
    syncRangeFromInput('principal', 'principalRange');
    syncRangeFromInput('monthly', 'monthlyRange');
    Array.prototype.forEach.call(document.querySelectorAll('[data-currency]'), function (b) {
      var on = b.getAttribute('data-currency') === cur;
      b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', on);
    });
    if (!(opts && opts.silent)) render();
  }

  function setLang(lang, opts) {
    if (!I18N[lang]) return;
    state.lang = lang;
    document.documentElement.lang = lang;
    try { localStorage.setItem('cic_lang', lang); } catch (e) {}

    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n]'), function (n) {
      n.textContent = t(n.getAttribute('data-i18n'));
    });
    document.title = t('metaTitle');
    setMeta('name', 'description', t('metaDesc'));
    setMeta('property', 'og:title', t('metaTitle'));
    setMeta('property', 'og:description', t('metaDesc'));
    setMeta('property', 'og:locale', lang === 'ja' ? 'ja_JP' : 'en_US');

    Array.prototype.forEach.call(document.querySelectorAll('[data-lang-btn]'), function (b) {
      var on = b.getAttribute('data-lang-btn') === lang;
      b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', on);
    });

    // Language switch is linked to currency (ja → JPY, en → USD) unless told otherwise.
    if (!(opts && opts.keepCurrency)) setCurrency(lang === 'ja' ? 'JPY' : 'USD', { silent: true });

    buildJsonLd();
    if (!(opts && opts.silent)) render();
  }

  function setMeta(attr, key, content) {
    var m = document.head.querySelector('meta[' + attr + '="' + key + '"]');
    if (!m) { m = document.createElement('meta'); m.setAttribute(attr, key); document.head.appendChild(m); }
    m.setAttribute('content', content);
  }

  // ------------------------------------------------------------------
  // Structured data (JSON-LD) — generated from the visible FAQ of the current language
  // ------------------------------------------------------------------
  function buildJsonLd() {
    var canon = document.querySelector('link[rel="canonical"]');
    var url = canon ? canon.href : location.origin + location.pathname;
    var app = {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: t('heroTitle'),
      alternateName: state.lang === 'ja' ? 'Compound Interest Calculator' : '複利計算シミュレーター',
      url: url,
      description: t('appDesc'),
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Requires JavaScript',
      inLanguage: ['ja', 'en'],
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: state.currency || 'USD' }
    };
    var items = Array.prototype.map.call(
      document.querySelectorAll('article[data-lang="' + state.lang + '"] .faq-item'),
      function (d) {
        return {
          '@type': 'Question',
          name: d.querySelector('summary').textContent.trim(),
          acceptedAnswer: { '@type': 'Answer', text: d.querySelector('.faq-answer').textContent.trim() }
        };
      }
    );
    var faq = { '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: state.lang, mainEntity: items };
    upsertJsonLd('ld-webapp', app);
    upsertJsonLd('ld-faq', faq);
  }
  function upsertJsonLd(id, data) {
    var s = document.getElementById(id);
    if (!s) { s = document.createElement('script'); s.type = 'application/ld+json'; s.id = id; document.head.appendChild(s); }
    s.textContent = JSON.stringify(data);
  }

  // ------------------------------------------------------------------
  // URL sharing (state lives entirely in query parameters)
  // ------------------------------------------------------------------
  function buildShareUrl() {
    var inp = readInputs();
    var p = new URLSearchParams();
    p.set('p', inp.principal);
    p.set('m', inp.monthly);
    p.set('r', inp.rate);
    p.set('y', inp.years);
    if (inp.inflationOn) p.set('inf', inp.inflation);
    p.set('cur', state.currency);
    p.set('lang', state.lang);
    return location.origin + location.pathname + '?' + p.toString();
  }

  function readUrlParams() {
    var q = new URLSearchParams(location.search);
    if (![].some.call(['p', 'm', 'r', 'y', 'inf', 'cur'], function (k) { return q.has(k); })) return null;
    var cur = (q.get('cur') || '').toUpperCase();
    cur = CURRENCY[cur] ? cur : null;
    var base = defaultsFor(cur || (state.lang === 'ja' ? 'JPY' : 'USD'));
    return {
      currency: cur,
      values: {
        principal: Math.max(0, num(q.get('p'), base.principal)),
        monthly: Math.max(0, num(q.get('m'), base.monthly)),
        rate: clamp(num(q.get('r'), base.rate), -20, 50),
        years: clamp(Math.round(num(q.get('y'), base.years)), 1, 100),
        inflation: clamp(num(q.get('inf'), base.inflation), 0, 30),
        inflationOn: q.has('inf')
      }
    };
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy') ? resolve() : reject(); } catch (e) { reject(e); }
      document.body.removeChild(ta);
    });
  }

  var toastTimer;
  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.toast.classList.remove('show'); }, 2400);
  }

  // ------------------------------------------------------------------
  // Init
  // ------------------------------------------------------------------
  function init() {
    $('year').textContent = new Date().getFullYear();
    bindInputs();

    var fromUrl = readUrlParams();
    setLang(state.lang, { silent: true, keepCurrency: true });
    var cur = (fromUrl && fromUrl.currency) || (state.lang === 'ja' ? 'JPY' : 'USD');
    state.currency = null;
    setCurrency(cur, { silent: true, keepValues: true });
    setValues(fromUrl ? fromUrl.values : defaultsFor(cur));
    buildJsonLd();

    // Header controls
    Array.prototype.forEach.call(document.querySelectorAll('[data-lang-btn]'), function (b) {
      b.addEventListener('click', function () { setLang(b.getAttribute('data-lang-btn')); });
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-currency]'), function (b) {
      b.addEventListener('click', function () { setCurrency(b.getAttribute('data-currency')); buildJsonLd(); });
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-chart]'), function (b) {
      b.addEventListener('click', function () { setChartType(b.getAttribute('data-chart')); });
    });

    $('resetBtn').addEventListener('click', function () {
      setValues(defaultsFor(state.currency));
      if (location.search) history.replaceState(null, '', location.pathname);
      render();
    });

    $('shareBtn').addEventListener('click', function () {
      var url = buildShareUrl();
      history.replaceState(null, '', url);
      copyText(url).then(function () { showToast(t('copied')); }, function () { showToast(t('copyFail')); });
    });

    el.tableToggle.addEventListener('click', function () {
      var open = el.tableToggle.getAttribute('aria-expanded') !== 'true';
      el.tableToggle.setAttribute('aria-expanded', open);
      el.tablePanel.hidden = !open;
      el.tableChevron.style.transform = open ? 'rotate(180deg)' : '';
    });

    setChartType('bar', true);
    render();

    // Chart.js is loaded with `defer`; render the chart once it is available.
    if (typeof window.Chart === 'undefined') {
      window.addEventListener('load', function () { render(); });
    }
  }

  function setChartType(type, silent) {
    state.chartType = type === 'line' ? 'line' : 'bar';
    Array.prototype.forEach.call(document.querySelectorAll('[data-chart]'), function (b) {
      var on = b.getAttribute('data-chart') === state.chartType;
      b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', on);
    });
    if (!silent) render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
