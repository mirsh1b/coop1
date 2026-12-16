// Пиксельная перебивка переезда. Растягивается вместе со сценой, не ловит ввод.
const W = 320, H = 176, DURATION = 2640, FRAME = 1000 / 30;
const night = '#111228', cream = '#fff1d2', mint = '#85e9bc', gold = '#ffbd72';
const mix = (a, b, t) => a + (b - a) * t;
const span = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const ease = t => t * t * (3 - 2 * t);

function rect(c, x, y, w, h, color) {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function city(c) {
  rect(c, 0, 0, W, H, '#282646');
  rect(c, 0, 0, W, 45, '#232239');
  rect(c, 0, 0, W, 23, '#1b1b32');
  rect(c, 0, 69, W, 57, '#302747');
  for (let i = 0; i < 38; i++) {
    rect(c, (i * 73 + 22) % W, 6 + (i * 23) % 70, i % 9 ? 1 : 2, 1, i % 3 ? '#514664' : '#9485ab');
  }
  // Ночной силуэт и луна как пиксельная вывеска.
  for (const [x, y, w, h] of [[255, 18, 12, 3], [252, 21, 18, 4], [250, 25, 22, 7], [252, 32, 18, 3], [255, 35, 12, 2]]) {
    rect(c, x, y, w, h, '#d0bff0');
  }
  rect(c, 263, 16, 11, 12, '#232239');
  rect(c, 267, 28, 8, 2, '#232239');
  for (let i = 0, x = -6; x < W; i++) {
    const w = 12 + (13 * i) % 23, top = 57 + (37 * i) % 44;
    rect(c, x, top, w, 121 - top, i % 2 ? '#373352' : '#413657');
    rect(c, x + 3, top - 4, w - 6, 4, '#433957');
    if (i % 3 === 1) rect(c, x + 7, top - 10, 1, 7, '#755782');
    for (let y = top + 5; y < 116; y += 8) for (let j = 0; j < (w - 5) / 6; j++) {
      const lit = (i * 3 + j * 2 + y * 7) % 9;
      rect(c, x + 3 + 6 * j, y, 2, 3, lit > 6 ? '#b67879' : '#2c2a43');
    }
    x += w + 3;
  }
  for (let i = 0, x = -10; x < W; i++, x += 29) {
    const top = 83 + (i * 17) % 27;
    rect(c, x, top, 23, 45, '#202139');
    rect(c, x - 1, top, 26, 2, '#192038');
    rect(c, x + 4, top + 4, 2, 38, '#282742');
    for (let y = top + 7; y < 118; y += 8) for (let j = 0; j < 3; j++) {
      rect(c, x + 7 + 4 * j, y, 2, 3, (y + i + j * 2) % 7 < 2 ? '#c88f73' : '#343754');
    }
  }
  rect(c, 0, 122, W, 9, '#211e35');
  rect(c, 0, 130, W, 14, '#32263e');
  rect(c, 0, 131, W, 1, '#5d4351');
  rect(c, 0, 144, W, 32, '#191a2d');
  // Небольшие пятна отблесков на мокрой дороге, без фильтров.
  for (const [x, y, w, h] of [[11, 150, 21, 1], [20, 152, 15, 2], [73, 147, 20, 1],
    [248, 148, 23, 1], [271, 150, 23, 1], [274, 152, 13, 2], [294, 151, 15, 1]]) {
    rect(c, x, y, w, h, h === 2 ? '#423344' : '#392d42');
  }
  rect(c, 0, 145, W, 2, '#433748');
  for (let x = 6; x < W; x += 25) {
    rect(c, x, 154, 11, 1, '#574352');
    rect(c, x + 3, 150, 5, 1, '#2c263a');
  }
  for (const x of [25, 287]) {
    rect(c, x - 5, 135, 18, 2, '#84514e');
    rect(c, x - 1, 99, 2, 38, '#30273e');
    rect(c, x - 1, 99, 10, 2, '#554155');
    rect(c, x + 5, 100, 8, 3, '#d3956c');
    rect(c, x + 7, 103, 4, 1, gold);
  }
}

function carton(c, x, y, s) {
  rect(c, x - 2, y + s, s + 6, 2, '#171426');
  rect(c, x, y, s, s + 1, '#412631');
  rect(c, x + 1, y + 1, s - 2, s - 2, '#b46f4c');
  rect(c, x + 1, y + 1, s - 2, 4, '#e1a172');
  rect(c, x + s - 5, y + 5, 4, s - 6, '#93503d');
  rect(c, x + s * .42, y + 1, 3, 7, '#edc591');
  rect(c, x + 3, y + s - 5, 4, 2, '#6d3d36');
  if (s >= 20) {
    rect(c, x + 3, y + s - 11, 7, 4, '#eab487');
    rect(c, x + 5, y + s - 10, 4, 1, '#a35f48');
  }
}

function wheel(c, x, y, spoke) {
  rect(c, x - 7, y - 5, 14, 11, night);
  rect(c, x - 5, y - 7, 10, 15, night);
  rect(c, x - 4, y - 4, 8, 8, '#5f5474');
  rect(c, x - 2, y - 2, 4, 4, '#b2a0a9');
  rect(c, x + (spoke ? 2 : -3), y + (spoke ? -3 : 2), 2, 2, '#e3b59b');
}

function truck(c, x, step, packed) {
  const y = 93 + (step > 0 && step < 1 ? Math.floor(step * 50) % 2 : 0);
  rect(c, x - 6, y + 46, 128, 4, '#171426');
  rect(c, x + 65, y + 12, 43, 26, '#263249');
  rect(c, x + 96, y + 15, 11, 5, '#263249');
  rect(c, x + 68, y + 14, 28, 20, '#49968e');
  rect(c, x + 87, y + 16, 13, 10, '#7dc9b7');
  rect(c, x + 89, y + 18, 11, 7, '#3c596c');
  rect(c, x + 91, y + 18, 2, 5, '#8eb8c2');
  rect(c, x + 105, y + 28, 9, 10, '#61b79c');
  rect(c, x + 109, y + 29, 4, 4, '#ffe2a0');
  rect(c, x + 114, y + 43, 16, 1, '#5e454b');
  rect(c, x + 110, y + 44, 13, 1, '#77544f');
  rect(c, x + 81, y + 27, 16, 1, '#7bb7a5');
  rect(c, x + 83, y + 28, 4, 1, '#253b49');
  rect(c, x + 3, y + 38, 113, 5, '#342638');
  rect(c, x + 1, y + 1, 74, 37, '#573b47');
  rect(c, x + 3, y + 3, 69, 32, '#edc0a0');
  rect(c, x + 3, y + 29, 69, 6, '#c28e80');
  rect(c, x + 3, y + 4, 69, 2, '#f4d0a4');
  rect(c, x + 4, y + 8, 6, 27, packed ? '#be9088' : '#49333c');
  // Маленькая эмблема домика на кузове.
  for (let i = 0; i < 4; i++) rect(c, x + 32 - i, y + 10 + i, 5 + i * 2, 1, '#66566d');
  rect(c, x + 30, y + 14, 9, 10, '#66566d');
  rect(c, x + 34, y + 19, 3, 5, '#edc0a0');
  rect(c, x + 44, y + 14, 18, 2, '#a47978');
  rect(c, x + 44, y + 19, 11, 2, '#a47978');
  rect(c, x + 2, y + 36, 4, 4, '#e1816f');
  wheel(c, x + 24, y + 42, Math.floor(step * 33) % 2);
  wheel(c, x + 95, y + 42, Math.floor(step * 33) % 2);
}

function entrance(c, p, tier) {
  const open = ease(span(p, .68, .84));
  const facade = tier === 3 ? '#694961' : '#57536a';
  rect(c, 94, 50, 132, 93, '#232135');
  rect(c, 98, 53, 124, 89, facade);
  rect(c, 97, 52, 126, 4, tier === 3 ? '#ae7881' : '#8b7890');
  for (let y = 61; y < 142; y += 9) {
    rect(c, 100, y, 120, 1, '#493b57');
    for (let x = 105 + (y % 2) * 7; x < 222; x += 15) rect(c, x, y, 1, 8, '#4e3d54');
  }
  if (tier === 3) {
    for (const x of [104, 214]) {
      rect(c, x, 56, 4, 86, '#302941');
      rect(c, x + 1, 56, 1, 86, '#b58a78');
    }
  }
  rect(c, 128, 57, 64, 86, '#37283b');
  rect(c, 131, 60, 58, 81, '#94605a');
  rect(c, 135, 63, 50, 77, '#302438');
  if (open > 0) {
    rect(c, 137, 65, 46, 74, '#b47c55');
    rect(c, 140, 65, 37, 71, '#f4bb77');
    rect(c, 144, 68, 28, 64, '#df9b66');
    rect(c, 145, 71, 23, 38, '#f6c887');
    rect(c, 146, 128, 25, 1, '#ffd79c');
    rect(c, 139, 137, 45, 3, '#ecab6b');
  }
  const door = Math.round(46 * (1 - open));
  if (door > 0) {
    rect(c, 137, 65, door, 74, '#694050');
    rect(c, 137, 65, 2, 74, '#956370');
    if (door > 10) {
      rect(c, 142, 70, door - 10, 27, '#75485a');
      rect(c, 142, 107, door - 10, 26, '#75485a');
    }
    if (door > 11) {
      rect(c, 130 + door, 99, 5, 4, '#452e42');
      rect(c, 131 + door, 100, 3, 2, gold);
    }
  }
  rect(c, 126, 141, 68, 3, '#8f655b');
  rect(c, 121, 145, 77, 3, '#594657');
  rect(c, 199, 75, 15, 20, '#362c43');
  rect(c, 201, 77, 11, 1, '#aa8091');
  c.font = 'bold 11px monospace';
  c.textAlign = 'center';
  c.fillStyle = cream;
  c.fillText(String(tier), 206, 90);
  c.textAlign = 'start';
}

function key(c, p) {
  const arrival = ease(span(p, .51, .605));
  const twist = ease(span(p, .616, .681));
  const leave = ease(span(p, .695, .755));
  if (arrival === 0 || leave === 1) return;
  c.save();
  c.globalAlpha = 1 - leave;
  // Вращаем вокруг кончика в замке, а не вокруг кольца ключа.
  c.translate(Math.round(mix(225, 178, arrival) + leave * 25), Math.round(mix(122, 101, arrival)));
  c.rotate(mix(-.27, 0, arrival) + twist * .64);
  const shaft = 18;
  rect(c, 0, -3, shaft + 4, 6, '#573442');
  rect(c, 1, -2, shaft + 3, 4, gold);
  rect(c, 2, 1, 3, 4, gold);
  rect(c, 8, 1, 3, 3, '#dc9261');
  rect(c, shaft + 1, -7, 12, 14, '#5d3c4b');
  rect(c, shaft + 2, -6, 10, 12, '#e4a365');
  rect(c, shaft + 4, -6, 6, 1, cream);
  rect(c, shaft + 5, -2, 4, 4, '#5b3e50');
  c.restore();
}

function badge(c, p, tier) {
  const departing = p < .5;
  const label = departing ? 'ПЕРЕЕЗД' : 'КВАРТИРА ' + tier;
  rect(c, 104, 13, 112, 23, '#171528');
  rect(c, 106, 15, 108, 19, '#372e4b');
  rect(c, 106, 15, 108, 1, '#644c63');
  rect(c, 110, 21, 3, 6, departing ? gold : mint);
  rect(c, 207, 21, 3, 6, departing ? gold : mint);
  c.font = 'bold 11px monospace';
  c.textAlign = 'center';
  c.fillStyle = cream;
  c.fillText(label, W / 2, 28);
  c.textAlign = 'start';
  rect(c, 128, 160, 64, 4, '#282139');
  rect(c, 129, 161, 62 * p, 2, departing ? gold : mint);
}

function draw(c, backdrop, p, tier) {
  c.clearRect(0, 0, W, H);
  c.drawImage(backdrop, 0, 0);
  if (p < .5) {
    const trip = ease(span(p, .22, .505));
    for (const [i, x, y, s] of [[0, 55, 116, 22], [1, 80, 110, 27], [2, 108, 121, 16]]) {
      const q = ease(span(p, .05 + i * .038, .175 + i * .024));
      if (q < 1) carton(c, mix(x, 133, q), mix(y, 108, q) - Math.sin(Math.PI * q) * 15, s);
    }
    truck(c, Math.round(133 + trip * 203), trip, p >= .205);
  } else {
    entrance(c, p, tier);
    key(c, p);
  }
  badge(c, p, tier);

  // Кадр смены фона полностью перекрыт; затем ключ открывает новое помещение.
  const shutter = p < .5 ? span(p, .445, .5) : 1 - span(p, .5, .55);
  if (shutter >= 1) rect(c, 0, 0, W, H, night);
  else if (shutter > 0) {
    for (let i = 0; i < W / 16; i++) {
      const delay = Math.abs(i - 9.5) * .03;
      const edge = Math.ceil(span(shutter, delay, 1) * H / 4) * 2;
      rect(c, i * 16, 0, 16, edge, night);
      rect(c, i * 16, H - edge, 16, edge, night);
    }
  }
  const slit = ease(span(p, .79, .85));
  const reveal = ease(span(p, .852, 1));
  if (slit > 0) {
    c.globalCompositeOperation = 'destination-out';
    // Центр совпадает с дверью. Кромка растёт ступенями по два пикселя.
    const cx = 160, cy = mix(103, H / 2, reveal);
    const halfWidth = Math.ceil((22 * slit + 140 * reveal) / 2) * 2;
    const halfHeight = Math.ceil((36 + 54 * reveal) / 2) * 2;
    rect(c, cx - halfWidth, cy - halfHeight + 2, halfWidth * 2, halfHeight * 2 - 4, '#000');
    rect(c, cx - halfWidth + 2, cy - halfHeight, halfWidth * 2 - 4, halfHeight * 2, '#000');
    c.globalCompositeOperation = 'source-over';
  }
}

export default function mount(root, initial) {
  const doc = root.ownerDocument, view = doc.defaultView;
  const layer = doc.createElement('canvas');
  layer.width = W;
  layer.height = H;
  layer.hidden = true;
  layer.setAttribute('aria-hidden', 'true');
  Object.assign(layer.style, {
    position: 'absolute', inset: '0', width: '100%', height: '100%',
    pointerEvents: 'none', imageRendering: 'pixelated'
  });
  const c = layer.getContext('2d');
  const backdrop = doc.createElement('canvas');
  backdrop.width = W;
  backdrop.height = H;
  const background = backdrop.getContext('2d');
  if (background) city(background);
  root.appendChild(layer);
  const preference = view.matchMedia('(prefers-reduced-motion: reduce)');
  const queued = [];
  let latest = initial, active, animation = null, draining = false, disposed = false;

  function skip() {
    return latest.reduced || latest.paused || doc.hidden || preference.matches || !c || !background;
  }

  function exchange(move) {
    if (move.swapped) return;
    move.swapped = true; // Запоминаем до вызова: swap может синхронно вызвать update.
    try {
      move.snapshot.swap();
    } catch (error) {
      if (view.reportError) view.reportError(error);
      else view.console.error(error);
    }
  }

  function stopFrame() {
    if (animation !== null) view.cancelAnimationFrame(animation);
    animation = null;
  }

  function finishNow() {
    if (draining || disposed) return;
    draining = true;
    stopFrame();
    layer.hidden = true;
    if (active) queued.unshift(active);
    active = undefined;
    try {
      while (queued.length && !disposed) exchange(queued.shift());
    } finally {
      draining = false;
    }
  }

  function paint(progress, tier) {
    draw(c, backdrop, progress, tier);
    layer.style.opacity = String(ease(span(progress, 0, .08)) * (1 - ease(span(progress, .91, 1))));
  }

  function tick(now) {
    animation = null;
    const move = active;
    if (!move || disposed) return;
    if (skip()) return finishNow();
    const progress = span(now - move.start, 0, DURATION);
    if (!move.swapped && progress >= .5) {
      // Даже при позднем кадре игрок не увидит подмену комнаты.
      paint(.5, move.snapshot.tier);
      move.painted = now;
      exchange(move);
    } else if (now - move.painted >= FRAME - .5) {
      paint(progress, move.snapshot.tier);
      move.painted = now;
    }
    if (disposed || active !== move) return;
    if (progress === 1) {
      layer.hidden = true;
      active = undefined;
      pump();
    } else {
      animation = view.requestAnimationFrame(tick);
    }
  }

  function pump() {
    if (disposed || draining) return;
    if (skip()) return finishNow();
    if (active || !queued.length) return;
    active = queued.shift();
    active.start = active.painted = view.performance.now();
    paint(0, active.snapshot.tier);
    layer.hidden = false;
    animation = view.requestAnimationFrame(tick);
  }

  const check = () => { if (skip()) finishNow(); };
  doc.addEventListener('visibilitychange', check);
  if (preference.addEventListener) preference.addEventListener('change', check);
  else preference.addListener(check);

  return {
    update(next, prev) {
      if (disposed) return;
      const changed = next.tier !== latest.tier && next.tier !== prev.tier;
      latest = next;
      if (changed) queued.push({ snapshot: next, swapped: false });
      pump();
    },
    destroy() {
      if (disposed) return;
      disposed = true;
      stopFrame();
      queued.length = 0;
      active = undefined;
      latest = undefined;
      doc.removeEventListener('visibilitychange', check);
      if (preference.removeEventListener) preference.removeEventListener('change', check);
      else preference.removeListener(check);
      layer.remove();
      backdrop.width = 0;
      layer.width = 0;
    }
  };
}
