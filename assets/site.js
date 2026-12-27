// praisetc.com: the live OpenStrut frame, the day and night street, QR buttons, the image viewer and
// the visit counter. The pages read and link the same without this script.
(() => {
  const d = document, R = d.documentElement;
  const $ = (s, e = d) => e.querySelector(s), $$ = (s, e = d) => [...e.querySelectorAll(s)];

  // Live app: nothing is asked of its site until a demo starts. On a wide screen the [data-auto] demo
  // starts by itself when the panel is in view; on a phone it waits for a tap.
  $$('[data-app]').forEach(app => {
    const base = app.dataset.src, fr = $('.app-frame', app), face = $('.app-face', app), bar = $('.app-bar', app), ext = $('.ext', bar);
    const frame = () => $('iframe', fr);
    let src = base, started = false;
    const launch = b => {
      started = true;
      src = base + b.dataset.demo;
      $('.hint', bar).textContent = b.textContent;
      ext.href = src.replace(/[?&]embed=1$/, ''); // the external tab is the full app, not the embedded mode
      if (!frame()) {
        const f = d.createElement('iframe');
        f.title = 'OpenStrut live app'; f.allow = 'fullscreen; clipboard-write; xr-spatial-tracking'; f.referrerPolicy = 'no-referrer';
        fr.append(f);
      }
      frame().src = src;
      bar.hidden = false; face.hidden = true;
    };
    $$('[data-demo]', app).forEach(b => (b.onclick = () => launch(b)));
    const auto = $('[data-auto]', app);
    if (auto && matchMedia('(min-width:801px) and (prefers-reduced-motion:no-preference)').matches) {
      new IntersectionObserver((es, o) => es.some(e => e.isIntersecting) && (o.disconnect(), started || launch(auto)), { rootMargin: '-30% 0px' }).observe(app);
    }
    if (!d.fullscreenEnabled) $('[data-act=fs]', bar).hidden = true; // iPhone Safari has no element fullscreen
    $('[data-act=fs]', bar).onclick = () => app.requestFullscreen().catch(() => {});
    $('[data-act=close]', bar).onclick = () => { if (d.fullscreenElement) d.exitFullscreen(); frame().remove(); bar.hidden = true; face.hidden = false; $('[data-demo]', face).focus(); };
  });

  // The same street by day and by night: a range input over the picture moves the cut.
  $$('.dn').forEach(dn => { const i = $('input', dn), set = () => dn.style.setProperty('--x', i.value + '%'); i.oninput = set; set(); });

  // QR buttons beside links that open on a phone (tools/qr.mjs; site.css shows them only with a mouse or
  // trackpad). Hovering shows the QR through CSS, keyboard focus shows it ("peek"), and a click pins it
  // open until a second click, Esc or an outside click. A QR that would leave the window opens on the left.
  const qrs = $$('.qr');
  if (qrs.length) {
    const pin = (q, on) => { q.classList.toggle('pin', on); $('.qr-btn', q).setAttribute('aria-expanded', on); };
    // Closes q; "shut" keeps it closed while the pointer is still on it.
    const close = q => { pin(q, false); q.classList.toggle('peek', false); if (q.matches(':hover')) q.classList.add('shut'); };
    const place = q => q.classList.toggle('qr-flip', R.clientWidth - q.getBoundingClientRect().right < $('.qr-pop', q).offsetWidth + 24);
    qrs.forEach(q => {
      const btn = $('.qr-btn', q);
      q.addEventListener('mouseenter', () => place(q));
      q.addEventListener('mouseleave', () => q.classList.toggle('shut', false));
      btn.addEventListener('focus', () => { place(q); if (btn.matches(':focus-visible')) q.classList.add('peek'); });
      btn.addEventListener('blur', () => q.classList.toggle('peek', false));
      btn.addEventListener('click', () => {
        if (q.classList.contains('pin')) return close(q);
        qrs.forEach(o => o != q && close(o));
        q.classList.toggle('shut', false);
        pin(q, true);
        place(q);
      });
    });
    d.addEventListener('click', e => qrs.forEach(q => !q.contains(e.target) && q.classList.contains('pin') && close(q)));
    d.addEventListener('keydown', e => e.key == 'Escape' && qrs.forEach(q => q.matches('.pin, .peek, :hover') && close(q)));
  }

  // Image viewer: <button data-zoom="caption"> wraps the image. Esc or an outside click closes it.
  $$('[data-zoom]').forEach(btn => (btn.onclick = () => {
    const src = $('img', btn), dlg = d.createElement('dialog');
    dlg.className = 'lb';
    dlg.setAttribute('aria-label', 'Image viewer');
    dlg.innerHTML = '<button class="x" type="button">Close</button><figure><img><figcaption></figcaption></figure>';
    Object.assign($('img', dlg), { src: src.currentSrc || src.src, alt: src.alt });
    $('figcaption', dlg).textContent = btn.dataset.zoom;
    $('.x', dlg).onclick = () => dlg.close();
    dlg.onclick = e => (e.target == dlg || e.target.tagName == 'FIGURE') && dlg.close();
    dlg.onclose = () => dlg.remove();
    d.body.append(dlg);
    dlg.showModal();
  }));

  // Visit and link-click counter, first party (pulse.praisetc.com), shared with the studio's other
  // sites. No cookie, no stored id, no IP kept; HTTPS only, so local previews send nothing.
  if (location.protocol == 'https:' && navigator.sendBeacon) {
    const q = new URLSearchParams(location.search);
    const base = {
      page: location.pathname, lang: R.lang, ref: d.referrer,
      utm_source: q.get('utm_source') || q.get('s') || '', utm_medium: q.get('utm_medium') || q.get('m') || '',
      utm_campaign: q.get('utm_campaign') || q.get('c') || '', who: q.get('who') || q.get('w') || '',
    };
    const send = extra => { try { navigator.sendBeacon('https://pulse.praisetc.com/e', new Blob([JSON.stringify({ ...base, ...extra })], { type: 'text/plain' })); } catch {} };
    // A short name for a link: own pages by section, known sites by name, the rest by host.
    const name = a => {
      if (a.protocol == 'mailto:') return 'email';
      if (!/^https?:$/.test(a.protocol)) return null;
      const h = a.hostname.replace(/^www\./, ''), p = a.pathname;
      if (h == location.hostname.replace(/^www\./, '')) { const m = p.match(/\/projects\/([a-z0-9-]+)/); return m && m[1] != location.pathname.match(/\/projects\/([a-z0-9-]+)/)?.[1] ? 'nav_' + m[1] : null; }
      if (h == 'gmunaro.github.io') return (p.split('/')[1] || 'pages') + '_app';
      if (h == 'dawnbringergame.com') return 'dawnbringer' + (p.length > 1 ? '_' + p.replace(/\//g, '') : '');
      return h.split('.').slice(-2, -1)[0] || h;
    };
    send({ kind: 'pageview' });
    d.addEventListener('click', e => {
      const b = e.target.closest && e.target.closest('[data-demo]');
      if (b && e.isTrusted) return send({ kind: 'click', target: 'demo_' + (b.dataset.label || b.textContent).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') });
      const a = e.target.closest && e.target.closest('a[href]'), t = a && name(a);
      if (t) send({ kind: 'click', target: t });
    }, true);
  }
})();
