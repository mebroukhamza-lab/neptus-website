{
  // The email and form address come from tools/site.config.json, written into the page by tools/build.mjs
  const meta = n => { const m = document.querySelector(`meta[name="neptus-${n}"]`); return m ? m.content : ''; };
  const CONFIG = { email: meta('email'), formEndpoint: meta('form') };
  const LINKEDIN = 'https://www.linkedin.com/company/neptus0';
  const { I18N, FAQ } = window.NEPTUS;

  const LANGS = ['en', 'fr', 'ar'];
  const NAMES = { en: ['English', 'EN'], fr: ['Français', 'FR'], ar: ['العربية', 'ع'] };

  let lang = 'en', product = 'med', formProductTouched = false;
  const t = k => { const v = (!CONFIG.email && I18N[k + '@li']) || I18N[k]; return v ? (v[LANGS.indexOf(lang)] || v[0]) : k; };
  const store = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const load = k => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
  const forget = k => { try { localStorage.removeItem(k); } catch (e) {} };
  let consent = load('neptus-cookies');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- tagline ---------- */
  const tag = document.getElementById('tagline');
  let ticking = false;
  const updateTag = () => {
    const line = innerHeight * 0.65;
    tag.querySelectorAll('.w').forEach((w, i) => { if (!w.classList.contains('on') && w.getBoundingClientRect().top < line) setTimeout(() => w.classList.add('on'), i * 40); });
    ticking = false;
  };
  const renderTagline = () => {
    tag.innerHTML = [t('tag.1'), t('tag.2')].map(l => l.split(' ').map(w => `<span class="w">${w}</span>`).join(' ')).join('<br>');
    if (reduce) tag.querySelectorAll('.w').forEach(w => w.classList.add('on')); else updateTag();
  };
  if (!reduce) addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(updateTag); } }, { passive: true });

  const renderFaq = () => {
    document.getElementById('faq-list').innerHTML = FAQ[lang].map(([q, a], n) =>
      `<div class="acc-item"><h3><button class="acc-btn title-3" type="button" aria-expanded="false" aria-controls="faq-${n}"><span>${q}</span><i class="ph ph-caret-down"></i></button></h3><div class="acc-body" id="faq-${n}"><div><p class="body-3">${a}</p></div></div></div>`).join('');
  };

  /* ---------- form rules (declared early: language changes re-check fields) ---------- */
  const form = document.getElementById('form');
  const rules = {
    name: v => v.trim() ? '' : t('e.name'),
    company: v => v.trim() ? '' : t('e.company'),
    email: v => !v.trim() ? t('e.email1') : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : t('e.email2'),
    phone: v => !v.trim() || v.replace(/\D/g, '').length >= 9 ? '' : t('e.phone')
  };
  const check = el => {
    const msg = rules[el.name](el.value);
    document.getElementById('e-' + el.name).textContent = msg;
    el.setAttribute('aria-invalid', !!msg);
    return !msg;
  };

  /* ---------- accordions: one open at a time, the picture follows ---------- */
  document.querySelectorAll('[data-acc]').forEach(acc => acc.addEventListener('click', e => {
    const btn = e.target.closest('.acc-btn');
    if (!btn) return;
    const isRules = acc.id === 'rules-acc';
    const open = isRules || btn.getAttribute('aria-expanded') !== 'true';
    acc.querySelectorAll('.acc-btn').forEach((b, i) => {
      const on = b === btn && open;
      b.setAttribute('aria-expanded', on);
      document.getElementById(b.getAttribute('aria-controls')).classList.toggle('open', on);
      if (isRules && on) {
        document.getElementById('rule-art').dataset.k = i;
        document.querySelectorAll('.art').forEach((a, k) => a.classList.toggle('on', k === i));
      }
    });
  }));

  /* ---------- dropdowns (products menu, language menu) ---------- */
  const dds = [...document.querySelectorAll('[data-dd]')];
  const closeDds = except => dds.forEach(d => {
    if (d === except) return;
    d.querySelector('button').setAttribute('aria-expanded', 'false');
    d.querySelector('.dd-panel').classList.remove('open');
  });
  dds.forEach(d => {
    const b = d.querySelector('button'), p = d.querySelector('.dd-panel');
    b.addEventListener('click', e => {
      e.stopPropagation();
      const open = b.getAttribute('aria-expanded') !== 'true';
      closeDds(d);
      b.setAttribute('aria-expanded', open); p.classList.toggle('open', open);
      if (open) { const first = p.querySelector('[aria-checked=true]') || p.querySelector('a,button'); first && first.focus({ preventScroll: true }); }
    });
  });
  document.addEventListener('click', e => { if (!e.target.closest('[data-dd]')) closeDds(); });

  /* ---------- language ---------- */
  const nodes = [...document.querySelectorAll('[data-i18n]')];
  const setLang = l => {
    lang = LANGS.includes(l) ? l : 'en';
    const root = document.documentElement;
    root.lang = lang; root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    nodes.forEach(n => { n.textContent = t(n.dataset.i18n); });
    document.querySelectorAll('[data-i18n-aria]').forEach(n => n.setAttribute('aria-label', t(n.dataset.i18nAria)));
    document.getElementById('lang-name').textContent = NAMES[lang][0];
    document.getElementById('lang-code').textContent = NAMES[lang][1];
    document.querySelectorAll('.lang-opt').forEach(b => b.setAttribute('aria-checked', b.dataset.l === lang));
    document.querySelectorAll('.foot-lang a').forEach(b => b.dataset.l === lang ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
    document.querySelectorAll('[data-legal]').forEach(a => { a.href = a.dataset.legal + (lang === 'en' ? '' : '-' + lang) + '.html'; });
    NeptusShots.setLang(lang);
    renderFaq(); renderTagline();
    form.querySelectorAll('[aria-invalid=true]').forEach(check);
    if (!document.getElementById('done-mail').hidden) buildMail();
    document.querySelectorAll('#direct [aria-invalid=true]').forEach(el => directCheck(el.name));
    if (consent === 'yes') store('neptus-lang', lang);
  };
  /* Each language has its own address (/, /fr, /ar). Keep it in step without a page load. */
  const PATHS = { en: './', fr: 'fr', ar: 'ar' };
  const local = /^(localhost|127\.)/.test(location.hostname);
  const setPath = l => {
    if (window.top !== window) return;
    try { history.replaceState({ lang: l }, '', (local && l !== 'en' ? PATHS[l] + '.html' : PATHS[l]) + location.hash); } catch (e) {}
  };
  document.querySelectorAll('.lang-opt, .foot-lang a').forEach(b => b.addEventListener('click', e => {
    e.preventDefault();
    setPath(b.dataset.l);
    if (b.dataset.l !== lang) {
      if (reduce) setLang(b.dataset.l);
      else { document.body.classList.add('swap'); setTimeout(() => { setLang(b.dataset.l); document.body.classList.remove('swap'); }, 200); }
    }
    if (b.classList.contains('lang-opt')) { closeDds(); document.querySelector('.lang-btn').focus({ preventScroll: true }); }
  }));

  /* ---------- product switching (hero, products section, menus, form) ---------- */
  const stage = document.getElementById('stage');
  const setProduct = (p, focusTab) => {
    product = p === 'food' ? 'food' : 'med';
    stage.dataset.p = product;
    NeptusShots.setProduct(product);
    document.querySelectorAll('[data-show]').forEach(el => { el.hidden = el.dataset.show !== product; if (!el.hidden) el.classList.add('in'); });
    document.querySelectorAll('.sw[data-p]').forEach(b => {
      const on = b.dataset.p === product;
      b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1;
    });
    if (!formProductTouched) form.querySelector(`input[name=product][value=${product}]`).checked = true;
    if (focusTab) focusTab.focus();
  };
  document.querySelectorAll('.switch').forEach(sw => {
    const tabs = [...sw.querySelectorAll('.sw')];
    tabs.forEach((b, i) => {
      b.addEventListener('click', () => setProduct(b.dataset.p));
      b.addEventListener('keydown', e => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        const next = tabs[(i + 1) % tabs.length];
        setProduct(next.dataset.p, next);
      });
    });
  });
  document.querySelectorAll('a[data-product]').forEach(a => a.addEventListener('click', () => {
    setProduct(a.dataset.product);
    if (a.getAttribute('href') === '#contact') { formProductTouched = true; form.querySelector(`input[name=product][value=${a.dataset.product}]`).checked = true; }
    closeDds(); setMenu(false);
  }));
  form.querySelectorAll('input[name=product]').forEach(r => r.addEventListener('change', () => { formProductTouched = true; }));

  /* ---------- mobile menu ---------- */
  const menuBtn = document.querySelector('.menu-btn'), sheet = document.getElementById('sheet');
  const sheetItems = [...sheet.children];
  function setMenu(open) {
    menuBtn.setAttribute('aria-expanded', open);
    sheet.classList.toggle('open', open); sheet.setAttribute('aria-hidden', !open);
    sheetItems.forEach((a, i) => a.style.transitionDelay = open ? Math.min(i * 60, 400) + 'ms' : '0ms');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  menuBtn.addEventListener('click', () => { closeDds(); setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'); });
  sheet.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') { setMenu(false); closeDds(); } });

  /* ---------- nav line, counting numbers ---------- */
  const nav = document.querySelector('.nav');
  new IntersectionObserver(([e]) => nav.classList.toggle('scrolled', !e.isIntersecting), { rootMargin: '-1px 0px 0px 0px', threshold: 1 }).observe(document.getElementById('top-mark'));
  if (!reduce) {
    const countObs = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      countObs.unobserve(e.target);
      const end = +e.target.dataset.count, t0 = performance.now(), ms = 1400;
      const step = now => {
        const k = Math.min(1, (now - t0) / ms);
        e.target.textContent = Math.round(end * (1 - Math.pow(1 - k, 4)));
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }), { threshold: 0.6 });
    document.querySelectorAll('[data-count]').forEach(n => countObs.observe(n));
  }

  /* ---------- reveals and current nav item ---------- */
  const revealObs = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); revealObs.unobserve(e.target); }
  }), { rootMargin: '0px 0px -10% 0px' });
  document.querySelectorAll('.reveal').forEach(el => reduce ? el.classList.add('in') : revealObs.observe(el));
  const navLinks = [...document.querySelectorAll('.nav-links > a')];
  const navObs = new IntersectionObserver(es => es.forEach(e => {
    const link = navLinks.find(a => a.getAttribute('href') === '#' + e.target.id);
    if (link) link.setAttribute('aria-current', e.isIntersecting);
  }), { rootMargin: '-45% 0px -50% 0px' });
  ['security', 'company', 'faq', 'contact'].forEach(id => navObs.observe(document.getElementById(id)));

  /* ---------- demo request ---------- */
  const mailShown = CONFIG.email;
  const copyNow = text => {
    // the old way works at once, before a new tab takes the focus
    const a = Object.assign(document.createElement('textarea'), { value: text });
    a.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.append(a); a.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
    a.remove(); return ok;
  };
  const copyText = async text => {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) { return copyNow(text); }
  };
  Object.keys(rules).forEach(n => form.elements[n].addEventListener('blur', () => check(form.elements[n])));
  const donePanels = { sent: document.getElementById('done-sent'), mail: document.getElementById('done-mail') };
  const sendErr = document.getElementById('send-err');
  const submitBtn = document.getElementById('submit');
  let body = '', data = null;

  const optText = (name) => {
    const el = form.elements[name];
    if (el.tagName === 'SELECT') return el.value ? el.options[el.selectedIndex].textContent : '';
    const r = form.querySelector(`input[name=${name}]:checked`);
    return r ? r.closest('label').querySelector('[data-i18n]').textContent : '';
  };
  const productName = () => {
    const v = form.querySelector('input[name=product]:checked').value;
    return v === 'med' ? 'Neptus Med' : v === 'food' ? 'Neptus Food' : t('f.unsure');
  };
  function buildMail() {
    const rows = [
      ['m.product', productName()], ['m.name', data.name], ['m.company', data.company], ['m.email', data.email],
      ['m.phone', data.phone], ['m.city', data.city], ['m.size', optText('size')], ['m.when', optText('when')]
    ].filter(r => r[1]).map(([k, v]) => `${t(k)}${lang === 'fr' ? ' : ' : ': '}${v}`);
    body = [t('m.hello'), '', t('m.intro'), '', ...rows].concat(data.msg ? ['', t('m.msg') + (lang === 'fr' ? ' :' : ':'), data.msg] : []).join('\n');
    document.getElementById('msg-out').textContent = body;
    const subject = `${t('m.subject')} · ${productName()} · ${data.company}`;
    if (CONFIG.email) document.getElementById('mailto').href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }
  const show = which => {
    form.hidden = !!which;
    Object.entries(donePanels).forEach(([k, el]) => { el.hidden = k !== which; });
    if (which) donePanels[which].querySelector('h3').setAttribute('tabindex', '-1'), donePanels[which].querySelector('h3').focus({ preventScroll: true });
    document.querySelector('.form-card').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
  };

  form.addEventListener('submit', async e => {
    e.preventDefault();
    sendErr.hidden = true;
    const fields = Object.keys(rules).map(n => form.elements[n]);
    if (!fields.map(check).every(Boolean)) { fields.find(el => el.getAttribute('aria-invalid') === 'true').focus(); return; }
    const f = Object.fromEntries(new FormData(form));
    data = { product: f.product, name: f.name.trim(), company: f.company.trim(), email: f.email.trim(), phone: (f.phone || '').trim(), city: (f.city || '').trim(), size: f.size || '', when: f.when || '', msg: (f.msg || '').trim(), lang };

    if (CONFIG.formEndpoint) {
      submitBtn.setAttribute('aria-busy', 'true');
      const label = submitBtn.querySelector('span'); label.textContent = t('f.sending');
      try {
        const res = await fetch(CONFIG.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(data) });
        if (!res.ok) throw new Error(res.status);
        document.getElementById('sent-email').textContent = data.email;
        show('sent');
      } catch (err) {
        sendErr.textContent = `${t('e.send')} ${mailShown}`.trim();
        sendErr.hidden = false;
      } finally {
        submitBtn.removeAttribute('aria-busy'); label.textContent = t('f.submit');
      }
      return;
    }
    buildMail();
    show('mail');
  });
  document.querySelectorAll('[data-again]').forEach(b => b.addEventListener('click', () => { show(null); form.elements.name.focus(); }));
  document.getElementById('mailto').addEventListener('click', () => { if (!CONFIG.email) copyNow(body); });
  const copyBtn = document.getElementById('copy'), copyLabel = document.getElementById('copy-label');
  copyBtn.addEventListener('click', async () => {
    copyLabel.textContent = t(await copyText(body) ? 'done.copied' : 'done.fail');
    setTimeout(() => { copyLabel.textContent = t('done.copy'); }, 2400);
  });

  /* ---------- direct email: a short message that opens in the visitor's email app ---------- */
  const ways = ['form', 'mail'].map(k => document.getElementById('way-' + k));
  const setWay = (btn, focus) => {
    ways.forEach(b => {
      const on = b === btn;
      b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1;
      document.getElementById(b.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) btn.focus();
  };
  ways.forEach((b, i) => {
    b.addEventListener('click', () => setWay(b));
    b.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); setWay(ways[1 - i], true); } });
  });
  const direct = document.getElementById('direct');
  const directRules = { name: 'e.name', msg: 'dm.e' };
  const directCheck = n => {
    const el = direct.elements[n], ok = !!el.value.trim();
    el.setAttribute('aria-invalid', !ok);
    document.getElementById('ed-' + n).textContent = ok ? '' : t(directRules[n]);
    return ok;
  };
  const directOk = () => {
    const bad = Object.keys(directRules).filter(n => !directCheck(n));
    if (bad.length) direct.elements[bad[0]].focus();
    return !bad.length;
  };
  const directText = () => [t('m.hello'), '', direct.elements.msg.value.trim(), '', direct.elements.name.value.trim()].join('\n');
  const directLink = () => `mailto:${CONFIG.email}?subject=${encodeURIComponent(`${t('dm.subject')} ${direct.elements.name.value.trim()}`)}&body=${encodeURIComponent(directText())}`;
  Object.keys(directRules).forEach(n => direct.elements[n].addEventListener('input', () => { if (direct.elements[n].getAttribute('aria-invalid') === 'true') directCheck(n); }));
  direct.addEventListener('submit', e => { e.preventDefault(); if (!directOk()) return;
    if (CONFIG.email) { location.href = directLink(); return; }
    copyNow(directText()); window.open(LINKEDIN, '_blank', 'noopener');
  });
  document.getElementById('d-copy').addEventListener('click', async e => {
    const label = e.currentTarget.querySelector('span');
    if (!directOk()) return;
    label.textContent = t(await copyText(directText()) ? 'dm.copied' : 'done.fail');
    setTimeout(() => { label.textContent = t('dm.copy'); }, 2400);
  });

  /* ---------- cookie notice: nothing optional is saved before a yes ---------- */
  const cookie = document.getElementById('cookie'), ckOpen = document.getElementById('ck-open');
  forget('neptus-product');
  if (!consent) cookie.hidden = false;
  cookie.querySelectorAll('[data-ck]').forEach(b => b.addEventListener('click', () => {
    consent = b.dataset.ck;
    store('neptus-cookies', consent);
    if (consent === 'yes') store('neptus-lang', lang); else forget('neptus-lang');
    cookie.hidden = true;
    if (cookie.dataset.reopened) ckOpen.focus({ preventScroll: true });
  }));
  ckOpen.addEventListener('click', () => { cookie.hidden = false; cookie.dataset.reopened = '1'; cookie.focus({ preventScroll: true }); });

  if (consent !== 'yes') forget('neptus-lang');
  // /fr and /ar say their language. On / use the visitor's last pick, their saved choice, then their browser.
  const pageLang = document.documentElement.lang;
  let startLang = pageLang;
  if (pageLang === 'en') {
    const picked = (history.state && history.state.lang) || load('neptus-lang') || (navigator.language || 'en').slice(0, 2);
    startLang = LANGS.includes(picked) ? picked : 'en';
  }
  setLang(startLang);
  document.documentElement.classList.remove('wait');
  setProduct('med');
}
