/* PadScreen site. Tek saat: tüm sürekli hareket `clock` üzerinden. */
(function () {
  const cfg = window.PADBRIDGE || {};
  const root = document.documentElement;
  const motion = root.classList.contains('motion');
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));

  /* ---------- tek saat ---------- */
  const clock = {
    tasks: new Set(), raf: 0, t: 0,
    add(fn) { this.tasks.add(fn); this.start(); return () => this.tasks.delete(fn); },
    start() { if (!this.raf && this.tasks.size && !document.hidden) this.raf = requestAnimationFrame(this.tick); },
    tick: (now) => {
      clock.raf = 0;
      const dt = Math.min(64, now - (clock.t || now)); clock.t = now;
      clock.tasks.forEach((fn) => fn(now, dt));
      clock.start();
    }
  };
  document.addEventListener('visibilitychange', () => { clock.t = 0; clock.start(); });

  /* ---------- dil ---------- */
  const text = {
    tr: {
      version: (v, m) => `Sürüm ${v}, macOS ${m} ve üstü, ücretsiz`,
      mac: 'Mac için indir', ipad: 'iPad uygulaması', iphone: 'iPhone uygulaması', soon: 'Çok yakında burada', soonIos: "Çok yakında App Store'da", ios: "App Store'dan indir",
      toggle: 'Switch to English', title: "PadScreen: Mac uygulamaların iPad ve iPhone'unda"
    },
    en: {
      version: (v, m) => `Version ${v}, macOS ${m} or later, free`,
      mac: 'Download for Mac', ipad: 'iPad app', iphone: 'iPhone app', soon: 'Coming very soon', soonIos: 'Coming soon to the App Store', ios: 'Get it on the App Store',
      toggle: 'Türkçeye geç', title: 'PadScreen: Your Mac apps on your iPad and iPhone'
    }
  };
  // öncelik: ?lang=tr|en (App Store bağlantıları için), sonra kayıtlı seçim; birincil dil İngilizce
  // iPhone'dan girilince iOS düğmesi "iPhone uygulaması" der (iPad'ler masaüstü UA'sı da gönderebilir; onlar iPad kalır).
  const isIPhone = /iPhone|iPod/.test(navigator.userAgent);
  const qlang = new URLSearchParams(location.search).get('lang');
  if (qlang === 'tr' || qlang === 'en') localStorage.setItem('pb-lang', qlang);
  const saved = localStorage.getItem('pb-lang');
  let lang = saved || 'en';
  const toggle = $('#langToggle');

  function applyLang() {
    const t = text[lang];
    root.lang = lang;
    if ($('.hero')) document.title = t.title;
    else if (root.dataset.titleTr) document.title = lang === 'tr' ? root.dataset.titleTr : root.dataset.titleEn;
    $$('[data-lang]').forEach((el) => { el.hidden = el.dataset.lang !== lang; });
    $$('[data-tr]').forEach((el) => { el.textContent = el.dataset[lang]; });
    $$('[data-aria-tr]').forEach((el) => el.setAttribute('aria-label', el.dataset[lang === 'tr' ? 'ariaTr' : 'ariaEn']));
    if (toggle) { const v = lang === 'tr' ? 'EN' : 'TR'; toggle.textContent = v; toggle.setAttribute('aria-label', `${v}, ${t.toggle}`); }
    $$('.js-version').forEach((el) => { el.textContent = t.version(cfg.version || '1.0.0', cfg.minMacOS || '26'); });
    $$('.js-mac').forEach((a) => { a.href = cfg.macDownloadURL || '#indir'; $('.btn__label', a).textContent = t.mac; });
    $$('.js-ios').forEach((a) => { a.href = cfg.appStoreURL || '#indir'; $('.js-ios-label', a).textContent = cfg.appStoreURL ? t.ios : (isIPhone ? t.iphone : t.ipad); });
  }
  if (toggle) toggle.addEventListener('click', () => { lang = lang === 'tr' ? 'en' : 'tr'; localStorage.setItem('pb-lang', lang); applyLang(); });
  $$('.js-support').forEach((a) => { if (cfg.supportURL) { a.href = cfg.supportURL; a.hidden = false; } });
  const year = $('#year'); if (year) year.textContent = new Date().getFullYear();
  applyLang();

  /* ---------- bağlantı henüz yoksa: tıklayınca "çok yakında" balonu ---------- */
  const live = document.createElement('p'); live.className = 'sr-only'; live.setAttribute('aria-live', 'polite'); document.body.appendChild(live);
  $$('.js-mac, .js-ios').forEach((a) => a.addEventListener('click', (e) => {
    const isIos = a.classList.contains('js-ios');
    if (isIos ? cfg.appStoreURL : cfg.macDownloadURL) return;
    e.preventDefault();
    const msg = isIos ? text[lang].soonIos : text[lang].soon;
    live.textContent = ''; setTimeout(() => { live.textContent = msg; }, 30);
    $$('.soon-tip').forEach((t) => t.remove());
    const r = a.getBoundingClientRect(), tip = document.createElement('div');
    tip.className = 'soon-tip'; tip.setAttribute('aria-hidden', 'true'); tip.textContent = msg;
    tip.style.left = `${r.left + r.width / 2 + scrollX}px`; tip.style.top = `${r.top + scrollY - 14}px`;
    document.body.appendChild(tip);
    a.animate([{ scale: 1 }, { scale: .95 }, { scale: 1.03 }, { scale: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
    if (!motion) { setTimeout(() => tip.remove(), 1800); return; }
    tip.animate([{ opacity: 0, translate: '0 14px', scale: .9 }, { opacity: 1, translate: '0 -4px', scale: 1.02, offset: .6 }, { opacity: 1, translate: '0 0', scale: 1 }], { duration: 450, easing: 'cubic-bezier(.2,.8,.2,1)' });
    setTimeout(() => tip.animate([{ opacity: 1 }, { opacity: 0, translate: '0 -10px' }], { duration: 300, fill: 'forwards' }).onfinish = () => tip.remove(), 1700);
  }));

  /* ---------- düğmeler: dolgu imlecin girdiği yerden başlar ---------- */
  $$('.btn').forEach((b) => {
    b.addEventListener('pointerenter', (e) => {
      const r = b.getBoundingClientRect();
      b.style.setProperty('--x', `${e.clientX - r.left}px`); b.style.setProperty('--y', `${e.clientY - r.top}px`);
    });
  });

  /* ---------- tema: ekranın ortasındaki bölüm ---------- */
  const themed = $$('[data-theme]').filter((el) => el !== root);
  if (themed.length) {
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) root.dataset.theme = e.target.dataset.theme; });
    }, { rootMargin: '-50% 0px -50% 0px' });
    themed.forEach((el) => io.observe(el));
  }

  /* ---------- nav: aşağı kayınca çekilir, yukarıda döner ---------- */
  const nav = $('#nav');
  if (nav) {
    let lastY = scrollY;
    const links = $$('.nav__link');
    const targets = links.map((a) => $(a.getAttribute('href'))).filter(Boolean);
    clock.add(() => {
      const y = scrollY;
      if (Math.abs(y - lastY) < 2) return;
      nav.classList.toggle('is-scrolled', y > 10);
      if (!nav.contains(document.activeElement)) nav.classList.toggle('is-hidden', y > lastY && y > 400);
      lastY = y;
      let cur = -1;
      targets.forEach((t, i) => { if (t.getBoundingClientRect().top < innerHeight * .4) cur = i; });
      links.forEach((a, i) => { a.classList.toggle('is-current', i === cur); if (i === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    });
    nav.addEventListener('focusin', () => nav.classList.remove('is-hidden'));
  }

  /* ---------- reveal ---------- */
  const rio = new IntersectionObserver((es) => {
    es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); rio.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -12% 0px' });
  $$('[data-reveal]').forEach((el) => {
    const sib = el.parentElement ? Array.from(el.parentElement.children).filter((c) => c.hasAttribute('data-reveal')) : [];
    const i = sib.indexOf(el); if (i > 0) el.style.setProperty('--d', `${i * 0.07}s`);
    rio.observe(el);
  });

  /* ---------- HERO: iPad penceresini boyutlandır, Mac penceresi izlesin ---------- */
  const stage = $('#stage');
  if (stage) {
    const ipadScreen = $('#ipadScreen'), ipadWin = $('#ipadWin'), macWin = $('#macWin'), grip = $('#grip');
    const devices = $('.stage__devices'), svg = $('#link'), path = $('#linkPath'), flow = $('#linkFlow');
    const ro1 = $('#ro1'), ro2 = $('#ro2');
    const LIM = { w: [40, 90], h: [40, 86] };
    const target = { w: 70, h: 72 };          // iPad penceresi, ekranın yüzdesi
    const mac = { w: target.w, h: target.h };  // Mac penceresi gecikmeyle izler
    let touched = false, dragging = false, visible = true, idleSince = performance.now();
    const clamp = (v, [a, b]) => Math.max(a, Math.min(b, v));
    const toMac = (v, lim, lo, hi) => lo + (v - lim[0]) / (lim[1] - lim[0]) * (hi - lo);

    function setIpad() {
      ipadWin.style.setProperty('--iw', target.w.toFixed(2));
      ipadWin.style.setProperty('--ih', target.h.toFixed(2));
      grip.setAttribute('aria-valuenow', Math.round(target.w));
      const pw = Math.round(1180 * target.w / 100 / 4) * 4, ph = Math.round(820 * target.h / 100 / 4) * 4;
      grip.setAttribute('aria-valuetext', `${pw} × ${ph} pt`);
      ro1.textContent = `${pw} × ${ph}`;
    }
    function setMac() {
      macWin.style.width = toMac(mac.w, LIM.w, 30, 58).toFixed(2) + '%';
      macWin.style.height = toMac(mac.h, LIM.h, 44, 80).toFixed(2) + '%';
      const pw = Math.round(1180 * mac.w / 100 / 4) * 4, ph = Math.round(820 * mac.h / 100 / 4) * 4;
      ro2.textContent = `${pw} × ${ph}`;
    }
    setIpad(); setMac();

    function drawLink(now) {
      const d = devices.getBoundingClientRect(), a = macWin.getBoundingClientRect(), b = ipadWin.getBoundingClientRect();
      const stacked = getComputedStyle(devices).flexDirection === 'column';
      let x1, y1, x2, y2, c1, c2;
      if (stacked) {
        x1 = a.left + a.width * .5 - d.left; y1 = a.bottom - d.top;
        x2 = b.left + b.width * .3 - d.left; y2 = b.top - d.top;
        c1 = `${x1} ${y1 + 50}`; c2 = `${x2} ${y2 - 50}`;
      } else {
        x1 = a.right - d.left; y1 = a.top + a.height * .5 - d.top;
        x2 = b.left - d.left; y2 = b.top + b.height * .5 - d.top;
        const mx = (x2 - x1) * .5;
        c1 = `${x1 + mx} ${y1 - 40}`; c2 = `${x2 - mx} ${y2 - 40}`;
      }
      const dAttr = `M${x1} ${y1} C${c1} ${c2} ${x2} ${y2}`;
      path.setAttribute('d', dAttr); flow.setAttribute('d', dAttr);
      if (motion) flow.style.strokeDashoffset = String(-((now / 18) % 100));
    }

    // sürükleme
    let start = null;
    grip.addEventListener('pointerdown', (e) => {
      e.preventDefault(); grip.setPointerCapture(e.pointerId); dragging = touched = true;
      grip.classList.remove('is-hint'); stage.classList.add('is-dragging');
      const r = ipadScreen.getBoundingClientRect();
      start = { x: e.clientX, y: e.clientY, w: target.w, h: target.h, rw: r.width, rh: r.height };
    });
    grip.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      target.w = clamp(start.w + (e.clientX - start.x) / start.rw * 100, LIM.w);
      target.h = clamp(start.h + (e.clientY - start.y) / start.rh * 100, LIM.h);
      setIpad();
    });
    const end = () => { dragging = false; stage.classList.remove('is-dragging'); idleSince = performance.now(); };
    grip.addEventListener('pointerup', end); grip.addEventListener('pointercancel', end);
    grip.addEventListener('keydown', (e) => {
      const step = e.shiftKey ? 10 : 3;
      const k = { ArrowRight: ['w', step], ArrowLeft: ['w', -step], ArrowDown: ['h', step], ArrowUp: ['h', -step] }[e.key];
      if (!k) return;
      e.preventDefault(); touched = true; grip.classList.remove('is-hint');
      target[k[0]] = clamp(target[k[0]] + k[1], LIM[k[0]]); setIpad(); idleSince = performance.now();
    });

    // giriş: Mac penceresi kalkar, iPad'e iner
    function intro() {
      if (!motion) { root.classList.add('is-ready'); grip.classList.add('is-hint'); return; }
      void root.offsetWidth; // başlangıç durumunu boyat, sonra geçişi başlat
      root.classList.add('is-ready');
      setTimeout(() => {
        const s = stage.getBoundingClientRect(), a = macWin.getBoundingClientRect(), b = ipadWin.getBoundingClientRect();
        const ghost = macWin.cloneNode(true); ghost.removeAttribute('id'); ghost.className = 'mwin lift';
        Object.assign(ghost.style, { left: `${a.left - s.left}px`, top: `${a.top - s.top}px`, width: `${a.width}px`, height: `${a.height}px`, outline: '2px solid #8ED4FF' });
        stage.style.position = 'relative'; stage.appendChild(ghost);
        ipadWin.style.opacity = '0';
        const dx = b.left - a.left, dy = b.top - a.top, sx = b.width / a.width, sy = b.height / a.height;
        ghost.style.transformOrigin = '0 0';
        const anim = ghost.animate([
          { transform: 'translate(0,0) scale(1,1)', boxShadow: '0 0 0 rgba(0,0,0,0)' },
          { transform: 'translate(0,-14px) scale(1.04,1.04)', boxShadow: '0 30px 50px -20px rgba(0,0,0,.6)', offset: .25 },
          { transform: `translate(${dx}px,${dy}px) scale(${sx},${sy})`, boxShadow: '0 18px 40px -18px rgba(0,0,0,.6)' }
        ], { duration: 1150, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' });
        anim.onfinish = () => {
          ipadWin.style.transition = 'opacity .25s'; ipadWin.style.opacity = '1';
          ghost.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: 'forwards' }).onfinish = () => ghost.remove();
          grip.classList.add('is-hint');
        };
      }, 900);
    }
    if (document.readyState === 'complete') intro(); else addEventListener('load', intro, { once: true });

    // görünürlük: ekran dışında saat görevi durur
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) clock.start(); }, { threshold: 0 }).observe(stage);

    clock.add((now, dt) => {
      if (!visible) return;
      // boşta: ziyaretçi dokunmadıysa pencere yavaşça nefes alır (ürünün davranışını gösterir)
      if (motion && !dragging && !touched && now - idleSince > 2600) {
        const p = (now - idleSince - 2600) / 1000;
        target.w = 70 + Math.sin(p * .9) * 12; target.h = 72 + Math.sin(p * .9 + .8) * 8; setIpad();
      }
      const k = motion ? 1 - Math.pow(1 - .14, dt / 16.7) : 1;
      const dw = target.w - mac.w, dh = target.h - mac.h;
      if (Math.abs(dw) > .01 || Math.abs(dh) > .01) { mac.w += dw * k; mac.h += dh * k; setMac(); }
      drawLink(now);
    });
    addEventListener('resize', () => clock.start());
  }

  /* ---------- özellik sahnesi ---------- */
  const fstage = $('#fstage');
  if (fstage) {
    const chapters = $$('.chapter');
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => {
        if (!e.isIntersecting) return;
        chapters.forEach((c) => c.classList.toggle('is-active', c === e.target));
        fstage.dataset.ch = e.target.dataset.ch;
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    chapters.forEach((c) => io.observe(c));
    chapters[0].classList.add('is-active');
  }

  /* ---------- eşleştirme kodu ---------- */
  const pin = $('#pin');
  if (pin) {
    const cells = $$('i', pin), digits = ['4', '8', '2', '0', '7', '5'];
    let on = false, last = 0, n = 0;
    new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) clock.start(); }).observe(pin);
    const show = (count) => cells.forEach((c, i) => { c.textContent = i < count ? digits[i] : ''; c.classList.toggle('on', i < count); });
    if (!motion) show(6);
    else clock.add((now) => {
      if (!on || now - last < (n === 6 ? 2200 : n === 0 ? 700 : 260)) return;
      last = now; n = n === 6 ? 0 : n + 1; show(n);
    });
  }

  /* ---------- kapanış: wordmark genişliğe sığar, sayfa sonunda tamamen dolar ---------- */
  const wm = $('.wordmark');
  if (wm) {
    const fit = () => {
      wm.style.fontSize = '';
      const avail = root.clientWidth * 0.97, w = wm.scrollWidth;
      if (w > 0) wm.style.fontSize = `${parseFloat(getComputedStyle(wm).fontSize) * avail / w}px`;
    };
    fit(); addEventListener('resize', fit); if (document.fonts) document.fonts.ready.then(fit);
    if (!motion) wm.style.setProperty('--fill', '100%');
    else clock.add(() => {
      const r = wm.getBoundingClientRect();
      if (r.top > innerHeight) { wm.style.setProperty('--fill', '0%'); return; }
      const maxY = root.scrollHeight - innerHeight, remaining = Math.max(0, maxY - scrollY);
      const finalTop = r.top - remaining;                 // sayfanın en altındayken wordmark'ın üstü
      const span = Math.max(1, innerHeight - finalTop);   // ekrana girişten sayfa sonuna kadar yol
      const p = Math.max(0, Math.min(1, (innerHeight - r.top) / span));
      wm.style.setProperty('--fill', `${(p * 100).toFixed(1)}%`);
    });
  }

  /* ---------- SSS: tek soru açık, açılış ve kapanış animasyonlu ---------- */
  const faqs = $$('.faq details');
  const ease = 'cubic-bezier(.2,.8,.2,1)';
  function closeFaq(d) {
    if (!d.open || d.classList.contains('is-closing')) return;
    const a = $('.faq__a', d);
    if (!motion) { d.open = false; return; }
    d.classList.add('is-closing');
    a.animate([{ height: `${a.offsetHeight}px`, opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 380, easing: ease })
      .onfinish = () => { d.open = false; d.classList.remove('is-closing'); };
  }
  function openFaq(d) {
    d.open = true;
    if (!motion) return;
    const a = $('.faq__a', d);
    a.animate([{ height: '0px' }, { height: `${a.scrollHeight}px` }], { duration: 520, easing: ease });
  }
  faqs.forEach((d) => $('summary', d).addEventListener('click', (e) => {
    e.preventDefault();
    if (d.open && !d.classList.contains('is-closing')) closeFaq(d);
    else { faqs.forEach((o) => { if (o !== d) closeFaq(o); }); openFaq(d); }
  }));
  /* ---------- yukarı çık: ilk ekrandan sonra belirir, halka sayfa ilerlemesini gösterir ---------- */
  const top = $('#toTop');
  if (top) {
    top.hidden = false;
    const foot = $('.foot');
    clock.add(() => {
      const max = root.scrollHeight - innerHeight, y = scrollY;
      top.classList.toggle('is-on', y > innerHeight * .8);
      top.style.setProperty('--p', max > 0 ? (y / max * 100).toFixed(1) : '0');
      // footer görünürken üstüne binmesin
      const lift = foot ? Math.max(0, innerHeight - foot.getBoundingClientRect().top) : 0;
      top.style.setProperty('--lift', `${Math.round(lift)}px`);
    });
    top.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: motion ? 'smooth' : 'auto' });
      const first = $('.skip') ? $('#main') : null;
      setTimeout(() => { (first || document.body).setAttribute('tabindex', '-1'); (first || document.body).focus({ preventScroll: true }); }, motion ? 600 : 0);
    });
  }
})();
