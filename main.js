(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const isDesktop = () => innerWidth > 980;
  const fmt = n => Math.round(n).toLocaleString('hu-HU');
  const NS = 'http://www.w3.org/2000/svg';

  /* ---------- Műszer-skálák (szög: fentről, óramutató szerint) ---------- */
  const pt = (cx, cy, r, deg) => {
    const a = deg * Math.PI / 180;
    return [cx + r * Math.sin(a), cy - r * Math.cos(a)];
  };
  const arcD = (cx, cy, r, a0, a1) => {
    const [x0, y0] = pt(cx, cy, r, a0), [x1, y1] = pt(cx, cy, r, a1);
    return `M${x0.toFixed(2)} ${y0.toFixed(2)} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
  };
  const ticks = (g, cx, cy, r, a0, a1, n, majorEvery, labels) => {
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, major = i % majorEvery === 0;
      const [x0, y0] = pt(cx, cy, r, a), [x1, y1] = pt(cx, cy, r - (major ? 12 : 6), a);
      const l = document.createElementNS(NS, 'line');
      l.setAttribute('x1', x0); l.setAttribute('y1', y0); l.setAttribute('x2', x1); l.setAttribute('y2', y1);
      if (major) l.classList.add('major');
      g.appendChild(l);
      if (labels && major) {
        const [tx, ty] = pt(cx, cy, r - 24, a);
        const t = document.createElementNS(NS, 'text');
        t.setAttribute('x', tx); t.setAttribute('y', ty); t.textContent = i / majorEvery;
        g.appendChild(t);
      }
    }
  };
  // fordulatszámmérő
  $('.tach-arc').setAttribute('d', arcD(100, 100, 80, -135, 135));
  $('.tach-red').setAttribute('d', arcD(100, 100, 80, 101, 135));
  ticks($('.tach-ticks'), 100, 100, 80, -135, 135, 32, 4, true);
  // statisztika órák
  $$('.gauge').forEach(g => {
    const d = arcD(100, 100, 78, -119, 119);
    $$('.g-track, .g-fill', g).forEach(p => p.setAttribute('d', d));
    $('.g-fill', g).setAttribute('pathLength', '100');
    ticks($('.g-ticks', g), 100, 100, 64, -119, 119, 20, 5, false);
  });

  /* ---------- Betöltő ---------- */
  const loader = $('#loader');
  const start = () => {
    document.body.classList.remove('is-loading');
    requestAnimationFrame(() => document.body.classList.add('ready'));
  };
  let seen = false;
  try { seen = sessionStorage.getItem('sba-rev') === '1'; } catch (e) {}
  if (seen || reduce) {
    loader.remove();
    start();
  } else {
    requestAnimationFrame(() => loader.classList.add('rev'));
    setTimeout(() => { loader.classList.add('done'); start(); }, 1350);
    setTimeout(() => loader.remove(), 2400);
    try { sessionStorage.setItem('sba-rev', '1'); } catch (e) {}
  }

  /* ---------- Cím betűkre bontása ---------- */
  $$('[data-split]').forEach(el => {
    let i = 0;
    el.innerHTML = el.textContent.trim().split(' ').map(w =>
      `<span class="word">${[...w].map(c => `<span class="ch" style="transition-delay:${200 + (i++) * 40}ms">${c}</span>`).join('')}</span>`
    ).join(' ');
  });

  /* ---------- Egyedi kurzor + mágneses gombok + dönthető kártyák ---------- */
  if (fine && !reduce) {
    document.body.classList.add('has-cursor');
    const cur = $('.cursor'), dot = $('.cursor-dot'), ring = $('.cursor-ring');
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });
    const loop = () => {
      rx = lerp(rx, mx, 0.18); ry = lerp(ry, my, 0.18);
      dot.style.transform = `translate3d(${mx}px,${my}px,0)`;
      ring.style.transform = `translate3d(${rx}px,${ry}px,0)`;
      requestAnimationFrame(loop);
    };
    loop();
    document.addEventListener('mouseover', e => cur.classList.toggle('hover', !!e.target.closest('a, button, input')));

    $$('.magnetic').forEach(b => {
      b.addEventListener('mousemove', e => {
        const r = b.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
        b.style.transform = `translate(${x * 0.28}px, ${y * 0.38}px)`;
      });
      b.addEventListener('mouseleave', () => { b.style.transform = ''; });
    });

    $$('.tilt').forEach(c => {
      c.addEventListener('mousemove', e => {
        const r = c.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.transform = `rotateX(${(0.5 - y) * 8}deg) rotateY(${(x - 0.5) * 10}deg)`;
        c.style.setProperty('--mx', `${x * 100}%`);
        c.style.setProperty('--my', `${y * 100}%`);
      });
      c.addEventListener('mouseleave', () => { c.style.transform = ''; });
    });
  }

  /* ---------- Mobil menü ---------- */
  const header = $('.site-header'), burger = $('.burger'), nav = $('.main-nav');
  const setMenu = open => {
    nav.classList.toggle('open', open);
    header.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  $$('.has-sub > a').forEach(a => a.addEventListener('click', e => {
    if (isDesktop()) return;
    e.preventDefault();
    a.parentElement.classList.toggle('open');
  }));
  $$('.main-nav a').forEach(a => a.addEventListener('click', () => {
    if (!isDesktop() && !a.parentElement.classList.contains('has-sub')) setMenu(false);
  }));

  /* ---------- Megjelenés görgetésre ---------- */
  const animateGauge = g => {
    const v = +g.dataset.value, max = +g.dataset.max, suf = g.dataset.suffix || '';
    const f = clamp(v / max);
    $('.g-fill', g).style.strokeDashoffset = 100 - f * 100;
    $('.g-needle', g).style.transform = `rotate(${-119 + 238 * f}deg)`;
    const num = $('.g-num', g);
    if (reduce) { num.textContent = fmt(v) + suf; return; }
    const t0 = performance.now(), dur = 2200;
    const tick = t => {
      const p = clamp((t - t0) / dur);
      const e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      num.textContent = fmt(v * e) + (p === 1 ? suf : '');
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    const el = en.target;
    if (el.classList.contains('reveal')) {
      const sibs = $$(':scope > .reveal', el.parentElement);
      el.style.transitionDelay = `${Math.min(Math.max(sibs.indexOf(el), 0), 6) * 110}ms`;
    }
    el.classList.add('in');
    if (el.classList.contains('gauge')) animateGauge(el);
    io.unobserve(el);
  }), { threshold: 0.2, rootMargin: '0px 0px -60px 0px' });
  $$('.reveal, .gauge, .finale-title').forEach(el => io.observe(el));

  /* ---------- Útvonal-térkép (vászon) ---------- */
  const canvas = $('.routes'), ctx = canvas.getContext('2d');
  const hub = [47.09, 17.91]; // Veszprém
  const cities = [[52.52, 13.4], [48.14, 11.58], [53.55, 9.99], [48.21, 16.37], [52.37, 4.9], [50.85, 4.35], [48.86, 2.35], [45.46, 9.19], [41.9, 12.5], [40.42, -3.7], [47.37, 8.54], [55.68, 12.57], [59.33, 18.07], [52.23, 21.01], [50.08, 14.44], [46.06, 14.51], [49.61, 6.13]];
  let W, H, dpr, proj, routes = [], mapVisible = false;
  const sizeCanvas = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const k = Math.cos(48 * Math.PI / 180);
    const desk = W > 980;
    const boxW = desk ? W * 0.52 : W * 0.9, boxH = desk ? Math.min(H * 0.62, 640) : H * 0.32;
    const s = Math.min(boxW / (28 * k), boxH / 20);
    const ox = desk ? W - 28 * k * s - W * 0.05 : (W - 28 * k * s) / 2;
    const oy = desk ? 140 : 70;
    proj = ([lat, lon]) => [ox + (lon + 5) * k * s, oy + (60 - lat) * s];
    const h = proj(hub);
    routes = cities.map((c, i) => {
      const a = proj(c);
      const mx = (a[0] + h[0]) / 2, my = (a[1] + h[1]) / 2;
      const d = Math.hypot(h[0] - a[0], h[1] - a[1]);
      return { a, h, c: [mx, my - d * 0.35], off: i / cities.length, speed: 0.08 + (i % 5) * 0.015 };
    });
  };
  const qp = (r, t) => {
    const u = 1 - t;
    return [u * u * r.a[0] + 2 * u * t * r.c[0] + t * t * r.h[0], u * u * r.a[1] + 2 * u * t * r.c[1] + t * t * r.h[1]];
  };
  const drawMap = now => {
    if (!mapVisible) return requestAnimationFrame(drawMap);
    const t = now / 1000;
    ctx.clearRect(0, 0, W, H);
    // halvány fokhálózat
    ctx.strokeStyle = 'rgba(255,255,255,.035)'; ctx.lineWidth = 1;
    for (let lon = -5; lon <= 23; lon += 4) { const [x0, y0] = proj([60, lon]), [x1, y1] = proj([40, lon]); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
    for (let lat = 40; lat <= 60; lat += 4) { const [x0, y0] = proj([lat, -5]), [x1, y1] = proj([lat, 23]); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
    routes.forEach(r => {
      ctx.strokeStyle = 'rgba(140,192,69,.16)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(r.a[0], r.a[1]); ctx.quadraticCurveTo(r.c[0], r.c[1], r.h[0], r.h[1]); ctx.stroke();
      const p = reduce ? 0.6 : (t * r.speed + r.off) % 1;
      for (let j = 0; j < 14; j++) {
        const tt = p - j * 0.012; if (tt < 0) break;
        const [x, y] = qp(r, tt);
        ctx.fillStyle = `rgba(140,192,69,${(1 - j / 14) * 0.9})`;
        ctx.beginPath(); ctx.arc(x, y, 2.4 - j * 0.12, 0, 7); ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.beginPath(); ctx.arc(r.a[0], r.a[1], 2.6, 0, 7); ctx.fill();
    });
    const [hx, hy] = routes[0].h;
    const pulse = reduce ? 0.5 : (t % 1.8) / 1.8;
    ctx.strokeStyle = `rgba(140,192,69,${1 - pulse})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(hx, hy, 6 + pulse * 30, 0, 7); ctx.stroke();
    ctx.fillStyle = '#8cc045'; ctx.beginPath(); ctx.arc(hx, hy, 6, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '700 13px "Roboto Condensed", sans-serif';
    ctx.fillText('VESZPRÉM', hx + 14, hy + 4);
    requestAnimationFrame(drawMap);
  };
  new IntersectionObserver(([e]) => { mapVisible = e.isIntersecting; }).observe(canvas);
  sizeCanvas();
  requestAnimationFrame(drawMap);

  /* ---------- Kalkulátor + kilométeróra számláló ---------- */
  const price = $('#price'), down = $('#down'), term = $('#term'), odo = $('#monthly');
  const huf = n => fmt(Math.round(n / 100) * 100) + ' Ft';
  const setOdo = value => {
    const str = fmt(Math.round(value / 100) * 100);
    const chars = [...str];
    if (odo.dataset.len !== String(chars.length)) {
      odo.innerHTML = chars.map(c => /\d/.test(c)
        ? `<span class="d"><span>${'0123456789'.split('').map(n => `<i>${n}</i>`).join('')}</span></span>`
        : '<span class="sep"></span>').join('') + '<span class="cur">Ft</span>';
      odo.dataset.len = chars.length;
    }
    const cols = $$('.d > span', odo);
    let k = 0;
    chars.forEach(c => { if (/\d/.test(c)) { cols[k].style.transform = `translateY(${-+c}em)`; k++; } });
    odo.setAttribute('aria-label', str + ' Ft');
  };
  const paint = i => {
    const pct = (i.value - i.min) / (i.max - i.min) * 100;
    i.style.background = `linear-gradient(90deg, #8cc045 ${pct}%, #343a40 ${pct}%)`;
  };
  const calc = () => {
    const P = +price.value, d = +down.value, n = +term.value;
    const loan = P * (1 - d / 100), r = 0.099 / 12;
    const m = loan * r / (1 - Math.pow(1 + r, -n));
    $('#o-price').textContent = huf(P);
    $('#o-down').textContent = `${d}%`;
    $('#o-term').textContent = `${n} hónap`;
    $('#loan').textContent = huf(loan);
    $('#downamt').textContent = huf(P * d / 100);
    setOdo(m);
    [price, down, term].forEach(paint);
  };
  [price, down, term].forEach(i => i.addEventListener('input', () => {
    if (i === price) $$('.presets button').forEach(b => b.classList.remove('on'));
    calc();
  }));
  $$('.presets button').forEach(b => b.addEventListener('click', () => {
    $$('.presets button').forEach(x => x.classList.toggle('on', x === b));
    price.value = b.dataset.price;
    calc();
  }));
  calc();

  /* ---------- Görgetés-vezérelt jelenetek ---------- */
  const heroWrap = $('.hero-wrap'), media = $('.hero-media'), video = $('.hero-media video');
  const heroTitle = $('.hero-title'), heroAfter = $('.hero-after'), hint = $('.scroll-hint');
  const velo = $('.velo-track');
  const hs = $('.hscroll'), track = $('.hs-track'), hsBar = $('.hs-bar span');
  const drive = $('.drive'), cars = $('.drive-cars'), road = $('.road'), lines = $('.speedlines');
  const driveText = $('.drive-text'), driveBg = $('.drive-bg'), driveCta = $('.drive-cta');
  const bar = $('.progress span'), badge = $('.szechenyi');

  const prog = el => {
    const r = el.getBoundingClientRect();
    const total = r.height - innerHeight;
    return total > 0 ? clamp(-r.top / total) : 0;
  };
  const sizeH = () => {
    hs.style.height = isDesktop() ? `${track.scrollWidth - innerWidth + innerHeight}px` : '';
  };

  let lastY = scrollY, vel = 0, vx = 0, lastCarX = null, dirty = true, blurred = false;
  const frame = () => {
    const y = scrollY, dy = y - lastY;
    lastY = y;
    vel = lerp(vel, dy, 0.12);
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;

    // sebességfüggő szalag (mindig fut, csak transform)
    if (!reduce) {
      vx -= 1.4 + Math.min(Math.abs(vel), 60) * 0.5;
      const half = velo.scrollWidth / 2;
      if (-vx >= half) vx += half;
      velo.style.transform = `translate3d(${vx}px,0,0) skewX(${clamp(-vel * 0.5, -18, 18)}deg)`;
    }

    // a többi csak görgetéskor frissül
    if (dy === 0 && !dirty) {
      if (blurred) { cars.style.filter = 'none'; lines.style.opacity = 0; blurred = false; lastCarX = null; }
      return requestAnimationFrame(frame);
    }
    dirty = false;

    // fejléc
    header.classList.toggle('scrolled', y > 40);
    if (!nav.classList.contains('open')) header.classList.toggle('away', dy > 2 && y > innerHeight * 0.9 ? true : dy < -2 ? false : header.classList.contains('away'));
    badge.classList.toggle('hide', y > 300);

    // hero
    const p = prog(heroWrap), q = easeOut(clamp(p / 0.7));
    if (!reduce) {
      media.style.clipPath = `inset(${q * 12}% ${q * 9}% ${q * 12}% ${q * 9}% round ${q * 26}px)`;
      video.style.transform = `scale(${1.12 - q * 0.12})`;
      heroTitle.style.transform = `translateY(calc(-50% - ${q * 90}px))`;
      heroTitle.style.opacity = 1 - clamp(p / 0.35);
      const a = clamp((p - 0.4) / 0.25);
      heroAfter.style.opacity = a;
      heroAfter.style.transform = `scale(${0.92 + a * 0.08})`;
      hint.style.opacity = 1 - clamp(p / 0.1);
    }

    // vízszintes szolgáltatások
    if (isDesktop()) {
      const hp = prog(hs);
      track.style.transform = `translate3d(${-hp * (track.scrollWidth - innerWidth)}px,0,0)`;
      hsBar.style.transform = `scaleX(${hp})`;
    }

    // begördülő flotta
    const dp = prog(drive);
    const c = easeOut(clamp(dp / 0.55));
    const carX = lerp(-115, 0, c);
    const speed = lastCarX === null ? 0 : Math.abs(carX - lastCarX);
    lastCarX = carX;
    cars.style.transform = `translate3d(${carX}%,0,0)`;
    const bl = reduce ? 0 : Math.min(speed * 1.6, 6);
    cars.style.filter = bl > 0.05 ? `blur(${bl.toFixed(2)}px)` : 'none';
    blurred = bl > 0.05;
    lines.style.opacity = clamp(speed * 0.8);
    road.style.setProperty('--road', `${-dp * 5000}px`);
    driveBg.style.transform = `translate3d(${-dp * 6}%,0,0) scale(1.15)`;
    driveText.style.transform = `translateY(${(1 - c) * 40}px)`;
    driveText.style.opacity = clamp(dp / 0.2);
    driveCta.classList.toggle('on', dp > 0.45);

    requestAnimationFrame(frame);
  };

  addEventListener('resize', () => { sizeCanvas(); sizeH(); dirty = true; });
  addEventListener('load', sizeH);
  sizeH();
  requestAnimationFrame(frame);

  /* ---------- Nyitvatartás ---------- */
  const openEl = $('#open-now');
  const hours = { 1: [9, 17], 2: [9, 17], 3: [9, 17], 4: [9, 17], 5: [9, 17], 6: [9, 13] };
  const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Budapest' }));
  const h = hours[now.getDay()], t = now.getHours() + now.getMinutes() / 60;
  if (h && t >= h[0] && t < h[1]) { openEl.textContent = `Most nyitva – ${h[1]}:00-ig`; openEl.classList.add('is-open'); }
  else openEl.textContent = 'Most zárva';

  /* ---------- Cookie ---------- */
  const cookie = $('#cookie');
  try { if (localStorage.getItem('sba-cookie') === '1') cookie.classList.add('hidden'); } catch (e) {}
  $('#cookie-ok').addEventListener('click', () => {
    cookie.classList.add('hidden');
    try { localStorage.setItem('sba-cookie', '1'); } catch (e) {}
  });
})();
