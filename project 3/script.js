$(function () {
  /* ---------- helpers ---------- */
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { alert('Browser storage is full, so that could not be saved.'); } }
  };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const scrollTo = sel => $('html,body').animate({ scrollTop: $(sel).offset().top - 100 }, 400);

  /* ---------- hero dots + drawable faces ---------- */
  const COLORS = { y: '#FFDB94', b: '#6E91DD', m: '#6ACCAD', c: '#FF7566' };
  // [x %, y %, color, isFace]  (positions are percentages of the hero)
  const DOTS = [
    [7, 10, 'y'], [24, 13, 'b'], [36, 17, 'm'], [51, 12, 'c'], [72, 13, 'y'], [93, 17, 'y'],
    [61, 33, 'b'], [80, 32, 'm'], [96, 42, 'c'], [2, 45, 'm'], [4, 82, 'c'], [35, 78, 'm'],
    [62, 80, 'm'], [76, 79, 'y'], [17, 99, 'b'], [27, 99, 'c'], [40, 99, 'y'], [56, 99, 'b'],
    [70, 99, 'c'], [90, 99, 'm'],
    [15, 38, 'c', 1], [46, 32, 'y', 1], [15, 72, 'y', 1], [50, 88, 'c', 1], [90, 68, 'b', 1]
  ];
  const FACES = [
    '<path d="M20 40h14M52 40h14M22 54h42q-2 18-21 18t-21-18z"/><path d="M24 20q-8-8 0-12M42 14q-2-12 8-8M62 20q8-8 14 0M14 30q-8-2-6-10"/>',
    '<path d="M24 42q6-5 12 0M52 40q6-5 12 0M28 58q17 14 34 0"/><path d="M6 32l8-16 6 10 8-18 6 14 8-18 6 16 8-14 6 14 8-8 4 14"/>',
    '<path d="M24 46q6-5 12 0M52 46q6-5 12 0M28 62q17 12 34 0"/><path d="M10 34c-12-8 0-22 10-14s6 12-4 10M30 18c-4-12 10-16 16-8s-4 14-12 10M52 16c6-10 20-4 16 6"/>',
    '<path d="M26 44q6-4 12 0M52 44q6-4 12 0M32 62q13 12 26 0"/><path d="M18 28q27-26 54 0M16 34q-14 20 0 38t-6 20M74 34q14 20 0 38t6 20M8 86l-6-6v12zM8 86l8-6v12zM82 86l-8-6v12zM82 86l6-6v12z"/>',
    '<path d="M18 46h0M30 44a3 3 0 1 1 3 3a6 6 0 1 1-6-6M62 44a3 3 0 1 1 3 3a6 6 0 1 1-6-6M46 56l-2 6h5M34 70q12 8 24 0"/><path d="M6 32q4-22 40-20l38 6-4 10q-14-8-34-6-22 2-40 10z" fill="#000"/>'
  ];
  let faceN = 0, faces = store.get('thirdSpaceFaces', []);
  const plain = DOTS.map((d, i) => (d[3] ? -1 : i)).filter(i => i >= 0);

  DOTS.forEach((d, i) => {
    const pos = `left:${d[0]}%;top:${d[1]}%;background-color:${COLORS[d[2]]}`;
    $('#hero').append(d[3]
      ? `<button class="dot face" style="${pos}" aria-label="Draw your own face" title="Click to draw your own face"><svg viewBox="0 0 90 90">${FACES[faceN++ % FACES.length]}</svg></button>`
      : `<span class="dot" data-i="${i}" style="${pos}"></span>`);
  });

  /* ---------- bouncing faces + hover cards ---------- */
  // sample neighbors fill the first 14 circles; the last 6 are free for faces people draw
  const SEED_PEOPLE = [
    ['Maya', 'Echo Park', 'Stories Books & Cafe, Los Angeles Central Library', 'a study buddy'],
    ['Devon', 'Silver Lake', 'Echo Park Lake', 'pickup game players'],
    ['Priya', 'Downtown LA', 'Los Angeles Central Library', 'a writing group'],
    ['Sam', 'Mid-City', 'The Last Bookstore', 'board game rivals'],
    ['Lena', 'Los Feliz', 'Exposition Park Rose Garden', 'garden helpers'],
    ['Marcus', 'Echo Park', 'Grand Central Market', 'bike repair friends'],
    ['Noor', 'Downtown LA', 'Stories Books & Cafe', 'coffee chats'],
    ['Theo', 'Silver Lake', 'Echo Park Lake, Grand Central Market', 'running partners'],
    ['Ines', 'Mid-City', 'The Last Bookstore', 'a Sunday crew'],
    ['Jonah', 'Los Feliz', 'Exposition Park Rose Garden', 'new neighbors'],
    ['Aisha', 'Echo Park', 'Los Angeles Central Library', 'a book club'],
    ['Cal', 'Downtown LA', 'Grand Central Market', 'someone to sketch with'],
    ['Rosa', 'Silver Lake', 'Echo Park Lake', 'dog park friends'],
    ['Kai', 'Mid-City', 'Stories Books & Cafe', 'a study buddy']
  ];
  const people = {};
  const avatar = n => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 102 102" fill="none" stroke="#000" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${FACES[n % FACES.length]}</svg>`);
  SEED_PEOPLE.forEach((q, n) => {
    people[plain[n]] = { name: q[0], hood: q[1], spaces: q[2], looking: q[3] };
    $(`.dot[data-i="${plain[n]}"]`).css('background-image', `url("${avatar(n)}")`);
  });
  faces.forEach(f => {
    people[f.i] = f.who || { name: 'A neighbor' };
    $(`.dot[data-i="${f.i}"]`).css({ 'background-image': `url(${f.img})`, 'background-color': COLORS[f.color || DOTS[f.i][2]] });
  });
  const hero = document.getElementById('hero'), $pop = $('<div class="pop" hidden></div>').appendTo('#hero');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const balls = $('#hero .dot').get().map((el, k) => {
    const a = Math.random() * 6.283, sp = 60 + Math.random() * 60;
    return { el, k, x: 0, y: 0, r: 28, s: 1, held: false, below: false, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp };
  });
  let last = 0;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const put = b => { b.el.style.left = b.x + 'px'; b.el.style.top = b.y + 'px'; };

  function start() {
    const W = hero.clientWidth, H = hero.clientHeight;
    balls.forEach(b => {
      b.r = b.el.offsetWidth / 2;
      b.x = clamp(DOTS[b.k][0] / 100 * W, b.r, W - b.r);
      b.y = clamp(DOTS[b.k][1] / 100 * H, b.r, H - b.r);
      put(b);
    });
  }
  // the title and hint text are solid: faces bounce off them
  function obstacles() {
    const h = hero.getBoundingClientRect();
    return ['h1', '.hint'].map(s => {
      const a = hero.querySelector(s).getBoundingClientRect();
      return { l: a.left - h.left, t: a.top - h.top, r: a.right - h.left, b: a.bottom - h.top };
    });
  }
  function step(t) {
    const dt = Math.min(0.033, (t - last) / 1000 || 0); last = t;
    const W = hero.clientWidth, H = hero.clientHeight, obs = obstacles();
    balls.forEach(b => {
      // the face you're hovering eases to a stop and eases back to drifting when you leave; nobody else pauses
      b.s += ((b.held ? 0 : 1) - b.s) * (1 - Math.exp(-dt * (b.held ? 14 : 6)));
      b.x += b.vx * b.s * dt; b.y += b.vy * b.s * dt;
      if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx); }
      if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx); }
      if (b.y < b.r) { b.y = b.r; b.vy = Math.abs(b.vy); }
      if (b.y > H - b.r) { b.y = H - b.r; b.vy = -Math.abs(b.vy); }
      obs.forEach(o => {
        const cx = clamp(b.x, o.l, o.r), cy = clamp(b.y, o.t, o.b);
        let dx = b.x - cx, dy = b.y - cy, d = Math.hypot(dx, dy), nx, ny;
        if (d >= b.r) return;
        if (d > 0) { nx = dx / d; ny = dy / d; b.x += nx * (b.r - d); b.y += ny * (b.r - d); }
        else { // centre is inside the box: leave through the nearest side
          const s = [[b.x - o.l, -1, 0], [o.r - b.x, 1, 0], [b.y - o.t, 0, -1], [o.b - b.y, 0, 1]].sort((p, q) => p[0] - q[0])[0];
          nx = s[1]; ny = s[2];
          if (nx) b.x = nx < 0 ? o.l - b.r : o.r + b.r; else b.y = ny < 0 ? o.t - b.r : o.b + b.r;
        }
        const vn = b.vx * nx + b.vy * ny;
        if (vn < 0) { b.vx -= 2 * vn * nx; b.vy -= 2 * vn * ny; }
      });
    });
    for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) {
      const p = balls[i], q = balls[j], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy), m = p.r + q.r;
      if (d >= m || d === 0) continue;
      // the hovered face holds its ground: whatever bumps into it bounces off
      const ip = p.held ? 0 : 1, iq = q.held ? 0 : 1, tot = ip + iq;
      if (!tot) continue;
      const nx = dx / d, ny = dy / d, push = m - d;
      p.x -= nx * push * ip / tot; p.y -= ny * push * ip / tot; q.x += nx * push * iq / tot; q.y += ny * push * iq / tot;
      const rel = ((p.held ? 0 : p.vx) - (q.held ? 0 : q.vx)) * nx + ((p.held ? 0 : p.vy) - (q.held ? 0 : q.vy)) * ny;
      if (rel > 0) { const k = 2 * rel / tot; p.vx -= k * ip * nx; p.vy -= k * ip * ny; q.vx += k * iq * nx; q.vy += k * iq * ny; }
    }
    balls.forEach(b => { // keep everyone lively but not wild
      const sp = Math.hypot(b.vx, b.vy), f = sp < 45 ? 45 / (sp || 1) : sp > 170 ? 170 / sp : 1;
      b.vx *= f; b.vy *= f; put(b);
    });
    if (hov) placePop(hov);
    requestAnimationFrame(step);
  }
  start();
  if (!reduce) requestAnimationFrame(step);

  // hover card: only the face you're on settles down while you read; everyone else keeps drifting around it
  let hov = null, overDot = false, leaveT = 0;
  function placePop(b) {
    const W = hero.clientWidth, st = $pop[0].style;
    st.left = clamp(b.x, 125, W - 125) + 'px';
    st.top = (b.below ? b.y + b.r * 1.1 + 8 : b.y - b.r * 1.1 - 8) + 'px';
  }
  function release() {
    if (hov) { hov.held = false; $(hov.el).removeClass('lift'); hov = null; }
    $pop.prop('hidden', true);
  }
  $('#hero').on('mouseenter', '.dot:not(.face)', function () {
    const b = balls.find(x => x.el === this), p = people[b.k];
    if (!p) return;
    clearTimeout(leaveT);
    if (hov && hov !== b) { hov.held = false; $(hov.el).removeClass('lift'); }
    hov = b; overDot = true; b.held = true; b.below = b.y < 190; $(this).addClass('lift');
    $pop.html(`<h4 class="hand">${esc(p.name || '—')}</h4><p><b>Neighborhood:</b> ${esc(p.hood || '—')}</p><p><b>Favorite spaces:</b> ${esc(p.spaces || '—')}</p><p><b>Looking for:</b> ${esc(p.looking || '—')}</p>`)
      .toggleClass('below', b.below).prop('hidden', false);
    placePop(b);
  }).on('mouseleave', '.dot:not(.face)', () => {
    overDot = false; clearTimeout(leaveT);
    leaveT = setTimeout(() => { if (!overDot) release(); }, 120);
  });
  // touch screens have no mouseleave: tapping anywhere else lets the face go
  $(document).on('touchstart', e => { if (!$(e.target).closest('.dot').length) { overDot = false; release(); } });

  /* ---------- draw-a-face pop-up (p5.js, black pen only) ---------- */
  let sk = null, target = null, myColor = null;
  function openDraw() {
    const free = plain.filter(i => !people[i]);
    const pool = free.length ? free : plain.filter(i => faces.some(f => f.i === i));
    target = pool[Math.floor(Math.random() * pool.length)];
    $('#draw-holder').css('background', COLORS[DOTS[target][2]]);
    myColor = null; $('.vibe').removeClass('on');
    $('#draw-modal').addClass('open');
    sk = new p5(s => {
      let down = false;
      const inside = () => s.mouseX >= 0 && s.mouseX <= 320 && s.mouseY >= 0 && s.mouseY <= 320;
      s.setup = () => { s.createCanvas(320, 320); s.stroke(0); s.strokeWeight(5); s.strokeCap(s.ROUND); };
      s.mousePressed = () => { down = inside(); };
      s.mouseReleased = () => { down = false; };
      s.draw = () => { if (down) s.line(s.pmouseX, s.pmouseY, s.mouseX, s.mouseY); };
    }, 'draw-holder');
  }
  function closeModals() {
    $('.modal').removeClass('open');
    if (sk) { sk.remove(); sk = null; }
  }
  $('#hero').on('click', '.face', openDraw);
  $('#draw-clear').on('click', () => sk && sk.clear());
  $('#vibes').on('click', '.vibe', function () {
    myColor = $(this).data('k'); $('.vibe').removeClass('on'); $(this).addClass('on'); $('#draw-holder').css('background', COLORS[myColor]);
  });
  $('#draw-save').on('click', () => {
    const name = $('#d-name').val().trim();
    if (!name) { $('#d-name').focus(); return; }
    const small = document.createElement('canvas'); small.width = small.height = 200;
    small.getContext('2d').drawImage(sk.canvas, 0, 0, 200, 200);
    const img = small.toDataURL('image/png');
    const who = { name, hood: $('#d-hood').val().trim(), spaces: $('#d-spaces').val().trim(), looking: $('#d-looking').val().trim() };
    const color = myColor || DOTS[target][2];
    faces = faces.filter(f => f.i !== target).concat({ i: target, img, who, color });
    store.set('thirdSpaceFaces', faces);
    people[target] = who;
    $(`.dot[data-i="${target}"]`).css({ 'background-image': `url(${img})`, 'background-color': COLORS[color] });
    $('#draw-modal input').val('');
    closeModals();
  });
  $('[data-close]').on('click', closeModals);
  $('.modal').on('mousedown', e => { if (e.target === e.currentTarget) closeModals(); });
  $(document).on('keydown', e => { if (e.key === 'Escape') closeModals(); });

  /* ---------- space cards: search, tabs, share ---------- */
  const SEED = [
    { name: 'Stories Books & Cafe', type: 'Indoors, Quiet', place: 'Echo Park', perks: 'Coffee, Books, Drop-ins welcome', lat: 34.0777, lng: -118.2610 },
    { name: 'Los Angeles Central Library', type: 'Quiet, Indoors', place: 'Downtown LA', perks: 'Free Wi-Fi, Reading rooms', lat: 34.0509, lng: -118.2551 },
    { name: 'Echo Park Lake', type: 'Outdoors, Lively', place: 'Echo Park', perks: 'Free, Walking loop, Picnic spots', lat: 34.0727, lng: -118.2606 },
    { name: 'Grand Central Market', type: 'Lively, Indoors', place: 'Downtown LA', perks: 'Food stalls, Shared tables', lat: 34.0508, lng: -118.2489 },
    { name: 'Exposition Park Rose Garden', type: 'Outdoors, Quiet', place: 'Exposition Park', perks: 'Free, Benches, Walking paths', lat: 34.0172, lng: -118.2871 },
    { name: 'The Last Bookstore', type: 'Indoors, Lively', place: 'Downtown LA', perks: 'Books, Browsing, Drop-ins welcome', lat: 34.0469, lng: -118.2512 },
    { name: 'Barnsdall Art Park', type: 'Quiet, Outdoors', place: 'Los Feliz', perks: 'Free, Lawn, City views', lat: 34.0925, lng: -118.2957 },
    { name: 'Venice Beach Boardwalk', type: 'Lively, Outdoors', place: 'Venice', perks: 'Free, Street performers, Pickup games', lat: 33.9850, lng: -118.4730 }
  ];
  const CLR = ['mint', 'coral', 'blue', 'blue', 'yellow', 'coral'];
  const DECO = ['clip', 'tape', 'tape', 'tape', 'clip', 'clip'];
  const ROT = [-4, -1, 2.5, -3, 1, 3];
  const SX = ['12px 8px', '-12px 8px', '12px 8px', '12px 8px', '-12px 8px', '12px 8px'];
  let userCards = store.get('thirdSpaceCards', []), tab = 'All spaces';
  let favs = store.get('thirdSpaceFavs', []), popId = null;
  let nearDist = {}; // space id -> miles from the visitor, only filled after "Near me"
  const miles = (a, b) => {
    const R = 3958.8, rad = x => x * Math.PI / 180, dLa = rad(b[0] - a[0]), dLn = rad(b[1] - a[1]);
    return 2 * R * Math.asin(Math.sqrt(Math.sin(dLa / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLn / 2) ** 2));
  };
  const fmtMi = m => m < 0.1 ? 'steps away' : (m < 10 ? m.toFixed(1) : Math.round(m)) + ' mi away';
  const heartSVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>';
  const spaceId = c => c.id || c.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  // colour key: green = outdoors, blue = quiet, coral = lively, yellow = indoors (the first tag listed wins)
  const KIND = { outdoors: 'm', quiet: 'b', lively: 'c', indoors: 'y' }, KCLS = { m: 'mint', b: 'blue', c: 'coral', y: 'yellow' };
  const kindKey = t => { t = String(t || '').toLowerCase(); let best = '', at = 1e9; Object.keys(KIND).forEach(k => { const i = t.indexOf(k); if (i >= 0 && i < at) { best = k; at = i; } }); return best ? KIND[best] : ''; };
  // sample neighbors take the colour of their first favorite space
  plain.slice(0, SEED_PEOPLE.length).forEach(slot => {
    if (faces.some(f => f.i === slot)) return;
    const first = people[slot].spaces.split(',')[0].trim(), sp = SEED.find(c => c.name === first);
    if (sp && kindKey(sp.type)) $(`.dot[data-i="${slot}"]`).css('background-color', COLORS[kindKey(sp.type)]);
  });

  function renderCards() {
    const q = $('#q').val().toLowerCase().trim();
    const list = userCards.concat(SEED).filter(c =>
      [c.name, c.type, c.place, c.perks].join(' ').toLowerCase().includes(q) &&
      (tab === 'All spaces' || c.type.toLowerCase().includes(tab.toLowerCase())));
    if (Object.keys(nearDist).length) list.sort((a, b) => (nearDist[spaceId(a)] ?? 1e9) - (nearDist[spaceId(b)] ?? 1e9));
    $('#empty').prop('hidden', list.length > 0);
    $('#cards').html(list.map((c, i) => `
      <article class="card ${KCLS[kindKey(c.type)] || 'plain'} ${DECO[i % 6]}" style="--r:${ROT[i % 6]}deg;--sx:${SX[i % 6]}">
        <h3>${esc(c.name)}</h3><span class="tags">${c.type.split(',').map(t => t.trim()).filter(Boolean).map(t => `<span class="chip"><i style="background:${COLORS[kindKey(t)] || '#d9d2c3'}"></i>${esc(t)}</span>`).join('')}</span>
        <p class="where">${esc([c.place, nearDist[spaceId(c)] != null ? fmtMi(nearDist[spaceId(c)]) : c.dist].filter(Boolean).join(' • '))}</p>
        <p class="perks">${c.perks.split(',').map(t => t.trim()).filter(Boolean).map(t => `<span class="perk">${esc(t)}</span>`).join('')}</p>
        <div class="card-foot">
        <button class="heart-btn${favs.includes(spaceId(c)) ? ' on' : ''}${popId === spaceId(c) ? ' bump' : ''}" type="button" data-id="${spaceId(c)}" aria-pressed="${favs.includes(spaceId(c))}" aria-label="Save ${esc(c.name)} to favorites">${heartSVG}</button>
        <a class="view" href="#map" data-id="${spaceId(c)}">See on map →</a>
        </div>
      </article>`).join(''));
  }
  renderCards();

  $('#q').on('input', renderCards);
  $('#search-form').on('submit', e => { e.preventDefault(); renderCards(); scrollTo('#cards'); });
  $('.tab').on('click', function () {
    $('.tab').removeClass('on'); $(this).addClass('on');
    tab = $(this).text(); renderCards();
  });
  $('#share').on('submit', e => {
    e.preventDefault();
    const mine = { id: 'u' + Date.now(), name: $('#f-name').val().trim(), place: $('#f-loc').val().trim(), type: $('#f-type').val().trim(), perks: $('#f-other').val().trim() };
    userCards.unshift(mine);
    store.set('thirdSpaceCards', userCards);
    e.target.reset(); $('#q').val(''); tab = 'All spaces';
    $('.tab').removeClass('on').first().addClass('on');
    renderCards(); scrollTo('#map'); askPin(mine);
  });

  /* ---------- map: hearts, favorites, hover cards (Leaflet + OpenStreetMap) ---------- */
  let map = null, pending = null, onlyFavs = false, openId = null, overPin = false, overCard = false;
  const markers = {}, $mpop = $('<div class="pop" hidden></div>').appendTo('#map-wrap');
  const allSpaces = () => userCards.concat(SEED);
  const pinColor = c => COLORS[kindKey(c.type)] || '#d9d2c3';
  const mkIcon = (c, pop) => {
    const st = `style="--c:${pinColor(c)}"`;
    return favs.includes(spaceId(c))
      ? L.divIcon({ className: '', iconSize: [36, 36], iconAnchor: [18, 18], html: `<div class="mk-heart${pop ? ' bump' : ''}" ${st}>${heartSVG}</div>` })
      : L.divIcon({ className: '', iconSize: [30, 30], iconAnchor: [15, 15], html: `<div class="mk" ${st}></div>` });
  };
  const tip = h => $('#map-tip').html(h || '').prop('hidden', !h);
  const settleMap = () => setTimeout(() => { if (!overPin && !overCard) { $mpop.prop('hidden', true); openId = null; } }, 150);
  const updateFavLabel = () => $('#fav-toggle').html(`${heartSVG} My favorites (${favs.length})`);

  function showCard(c) {
    const id = spaceId(c), pt = map.latLngToContainerPoint([c.lat, c.lng]), W = map.getSize().x, below = pt.y < 230, on = favs.includes(id);
    const list = t => esc((t || '').split(',').map(x => x.trim()).filter(Boolean).join(' • '));
    openId = id;
    $mpop.html(`<h4 class="hand">${esc(c.name)}</h4><p>${list(c.type)}</p><p><b>Where:</b> ${esc(c.place || '—')}</p><p>${list(c.perks)}</p><button class="btn-dark save${on ? ' on' : ''}" type="button" data-id="${id}">${heartSVG} ${on ? 'Saved' : 'Save to favorites'}</button>`)
      .toggleClass('below', below).css({ left: Math.max(125, Math.min(W - 125, pt.x)), top: below ? pt.y + 26 : pt.y - 26 }).prop('hidden', false);
  }
  function drawMarkers() {
    if (!map) return;
    Object.keys(markers).forEach(k => { markers[k].remove(); delete markers[k]; });
    allSpaces().filter(c => c.lat != null && (!onlyFavs || favs.includes(spaceId(c)))).forEach(c => {
      markers[spaceId(c)] = L.marker([c.lat, c.lng], { icon: mkIcon(c), alt: c.name }).addTo(map)
        .on('mouseover click', () => { overPin = true; showCard(c); })
        .on('mouseout', () => { overPin = false; settleMap(); });
    });
    tip(onlyFavs && !Object.keys(markers).length ? 'No favorites yet. Save a space from its pin or card and it will show up here.' : '');
  }
  function toggleFav(id) {
    favs = favs.includes(id) ? favs.filter(x => x !== id) : favs.concat(id);
    store.set('thirdSpaceFavs', favs);
    popId = favs.includes(id) ? id : null; renderCards(); popId = null; updateFavLabel();
    const c = allSpaces().find(x => spaceId(x) === id);
    if (!map || !c || c.lat == null) return;
    if (onlyFavs) { drawMarkers(); $mpop.prop('hidden', true); return; }
    if (markers[id]) markers[id].setIcon(mkIcon(c, favs.includes(id)));
    if (openId === id) showCard(c);
  }
  function askPin(c) {
    if (!map) return;
    pending = c;
    tip(`Click the map to pin <b>${esc(c.name)}</b>. <button type="button" class="btn-plain" id="skip-pin">Skip</button>`);
  }
  function focusSpace(id) {
    const c = allSpaces().find(x => spaceId(x) === id);
    if (!map || !c) return;
    scrollTo('#map');
    if (c.lat == null) return askPin(c);
    if (onlyFavs && !favs.includes(id)) { onlyFavs = false; $('#fav-toggle').removeClass('on'); drawMarkers(); }
    map.flyTo([c.lat, c.lng], Math.max(map.getZoom(), 14), { duration: 1 });
    setTimeout(() => showCard(c), 1100);
  }

  if (window.L) {
    map = L.map('map-canvas', { scrollWheelZoom: false });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(map);
    map.fitBounds(SEED.map(c => [c.lat, c.lng]), { padding: [60, 60] }); // Los Angeles
    map.on('movestart zoomstart', () => $mpop.prop('hidden', true));
    map.on('click', e => {
      if (pending) {
        const c = pending; pending = null;
        c.lat = +e.latlng.lat.toFixed(5); c.lng = +e.latlng.lng.toFixed(5);
        store.set('thirdSpaceCards', userCards); tip(''); drawMarkers(); showCard(c);
      } else { $mpop.prop('hidden', true); overPin = overCard = false; }
    });
    drawMarkers();
  }
  updateFavLabel();
  $mpop.on('mouseenter', () => { overCard = true; }).on('mouseleave', () => { overCard = false; settleMap(); })
    .on('click', '.save', function () { toggleFav($(this).data('id')); });
  $('#map-tip').on('click', '#skip-pin', () => { pending = null; tip(''); });

  /* near me: show where the visitor is, list distances and put the closest spaces first */
  let meMark = null;
  const meIcon = L_ => L_.divIcon({ className: '', iconSize: [18, 18], iconAnchor: [9, 9], html: '<div class="me-dot"></div>' });
  function clearNear() {
    nearDist = {};
    if (meMark) { meMark.remove(); meMark = null; }
    if (!pending) tip('');
    renderCards();
    if (map) map.fitBounds(SEED.map(c => [c.lat, c.lng]), { padding: [60, 60] });
  }
  $('#near-me').on('click', function () {
    const $b = $(this), say = h => { if (!pending) tip(h); };
    if (!map) return;
    if (!navigator.geolocation) { say("This browser can't share your location. Try searching by ZIP code instead."); return; }
    $b.prop('disabled', true).text('Locating…');
    navigator.geolocation.getCurrentPosition(pos => {
      $b.prop('disabled', false).text('Near me');
      const here = [pos.coords.latitude, pos.coords.longitude];
      nearDist = {};
      allSpaces().forEach(c => { if (c.lat != null) nearDist[spaceId(c)] = miles(here, [c.lat, c.lng]); });
      const ids = Object.keys(nearDist).sort((a, b) => nearDist[a] - nearDist[b]),
        close = ids.slice(0, 3).map(id => allSpaces().find(c => spaceId(c) === id));
      if (meMark) meMark.remove();
      meMark = L.marker(here, { icon: meIcon(L), interactive: false, keyboard: false, zIndexOffset: -500 }).addTo(map);
      if (close.length) map.fitBounds([here].concat(close.map(c => [c.lat, c.lng])), { padding: [70, 70], maxZoom: 15 }); else map.setView(here, 14);
      renderCards();
      say(close.length ? `Closest space: <b>${esc(close[0].name)}</b>, ${fmtMi(nearDist[ids[0]])}. Cards are sorted nearest first. <button type="button" class="btn-plain" id="near-clear">Clear</button>` : 'You are on the map, but there are no pinned spaces yet.');
    }, err => {
      $b.prop('disabled', false).text('Near me');
      say(err.code === 1 ? 'Location is blocked for this site. Allow it in your browser settings, or search by ZIP code.' : "Couldn't find your location. Try again, or search by ZIP code.");
    }, { timeout: 10000, maximumAge: 60000 });
  });
  $('#map-tip').on('click', '#near-clear', clearNear);
  $('#fav-toggle').on('click', function () {
    onlyFavs = !onlyFavs; $(this).toggleClass('on', onlyFavs); $mpop.prop('hidden', true); drawMarkers();
  });
  $('#cards').on('click', '.heart-btn', function () { toggleFav($(this).data('id')); })
    .on('click', '.view', function (e) { e.preventDefault(); focusSpace($(this).data('id')); });

  /* ---------- community board: poster upload ---------- */
  // collage slots on the cork board: [x %, y %, width %, height %, rotation, pins]
  const SLOTS = [
    [3, 12, 15, 42, -3, 'c'], [20, 4, 13, 34, 5, 'lr'], [36, 6, 13, 42, -2, 'lr'], [51, 26, 17, 36, 3, 'c'], [74, 2, 20, 48, 2, 'lr'],
    [3, 56, 15, 42, 4, 'lr'], [22, 50, 17, 46, -1, 'c'], [41, 48, 16, 50, 5, 'c'], [60, 52, 15, 44, -2, 'lr'], [78, 56, 17, 40, 4, 'c']
  ];
  let posters = store.get('thirdSpacePosters', []);
  // sample posters, drawn as little SVG artworks so no image files are needed
  const art = (title, n) => {
    const [bg, fg] = [['#6ACCAD', '#215343'], ['#FF7566', '#FFF7E7'], ['#6E91DD', '#FFF7E7'], ['#FFDB94', '#215343']][n % 4];
    const lines = []; title.split(' ').forEach(w => { const l = lines[lines.length - 1]; if (l && (l + ' ' + w).length <= 11) lines[lines.length - 1] = l + ' ' + w; else lines.push(w); });
    const shape = [`<circle cx="210" cy="110" r="80" fill="${fg}" opacity=".25"/>`, `<rect x="40" y="40" width="120" height="120" fill="${fg}" opacity=".25" transform="rotate(12 100 100)"/>`, `<path d="M0 170q75-70 150 0t150 0v-40q-75-70-150 0t-150 0z" fill="${fg}" opacity=".25"/>`][n % 3];
    const text = lines.map((l, k) => `<text x="24" y="${250 + k * 46}" font-family="Lato,Arial,sans-serif" font-weight="900" font-size="40" fill="${fg}">${esc(l)}</text>`).join('');
    return 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400"><rect width="300" height="400" fill="${bg}"/>${shape}${text}</svg>`);
  };
  const day = n => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
  const SEED_POSTERS = [['Open Mic Night', 3, 'Stories Books & Cafe'], ['Rose Garden Walk', 5, 'Exposition Park Rose Garden'], ['Lake Picnic', 6, 'Echo Park Lake'], ['Book Swap', 9, 'The Last Bookstore'], ['Market Meetup', 10, 'Grand Central Market'], ['Zine Club', 12, 'Los Angeles Central Library'], ['Sketch in the Park', 14, 'Echo Park Lake'], ['Neighbor Potluck', 18, 'Echo Park']]
    .map((q, n) => ({ img: art(q[0], n), title: q[0], date: day(q[1]), loc: q[2], link: '' }));
  function renderBoard() {
    const all = posters.concat(SEED_POSTERS);
    $('#board').html(SLOTS.map((s, i) => {
      const p = all[i];
      const pins = s[5] === 'c' ? '<i class="pin" style="left:calc(50% - 7px)"></i>' : '<i class="pin" style="left:12%"></i><i class="pin" style="right:12%"></i>';
      let inner = '';
      if (p) {
        const href = p.link ? (/^https?:\/\//i.test(p.link) ? p.link : 'https://' + p.link) : '';
        const when = p.date ? new Date(p.date + 'T00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '';
        inner = `<img src="${p.img}" alt="${esc(p.title)} poster"><h4>${esc(p.title)}</h4><p>${esc([when, p.loc].filter(Boolean).join(' • '))}</p>` +
          (href ? `<p><a href="${esc(href)}" target="_blank" rel="noopener">More info →</a></p>` : '');
      }
      return `<article class="paper" style="--x:${s[0]}%;--y:${s[1]}%;--w:${s[2]}%;--h:${s[3]}%;--r:${s[4]}deg">${pins}${inner}</article>`;
    }).join(''));
  }
  renderBoard();

  function shrink(file, cb) {
    const r = new FileReader();
    r.onload = e => {
      const im = new Image();
      im.onload = () => {
        const k = Math.min(1, 600 / im.width), c = document.createElement('canvas');
        c.width = im.width * k; c.height = im.height * k;
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        cb(c.toDataURL('image/jpeg', 0.8));
      };
      im.src = e.target.result;
    };
    r.readAsDataURL(file);
  }
  $('#add-poster').on('click', () => $('#poster-modal').addClass('open'));
  $('#poster-form').on('submit', function (e) {
    e.preventDefault();
    shrink($('#p-img')[0].files[0], img => {
      posters.unshift({ img, title: $('#p-title').val().trim(), date: $('#p-date').val(), loc: $('#p-loc').val().trim(), link: $('#p-link').val().trim() });
      store.set('thirdSpacePosters', posters);
      this.reset(); closeModals(); renderBoard(); scrollTo('#events');
    });
  });
});