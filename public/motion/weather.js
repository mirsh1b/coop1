// Контуры сняты с public/room.png, room2.png и room3.png. Они защищают
// рамы, шторы, плафоны, растения, лица игроков и мониторы. Если ведущий
// передал не штатное окно, используем его прямоугольник без домыслов.
const starter = {
  ref: [.426, .048, .28, .393],
  size: [1260, 677],
  bounds: [514, 25, 382, 265],
  panes: [
    [[552,25],[697,25],[697,278],[678,278],[678,290],[624,290],
      [624,270],[628,270],[628,236],[601,216],[519,216]],
    [[727,25],[895,25],[894,191],[876,191],[814,192],[805,198],
      [805,213],[758,213],[741,224],[728,235]],
  ],
  horizon: [
    [[535,113],[555,113],[555,110],[572,110],[572,106],[590,106],[590,110],
      [630,110],[630,105],[640,105],[640,76],[648,76],[648,104],[658,104],
      [658,99],[671,99],[671,110],[697,110]],
    [[727,106],[757,106],[757,78],[768,78],[768,105],[786,105],[786,89],
      [792,89],[792,110],[806,110],[806,81],[814,81],[814,73],[831,73],
      [831,67],[843,67],[843,74],[857,74],[857,80],[865,80],[865,142],
      [871,142],[874,104],[884,104],[884,87],[896,87]],
  ],
  lamps: [
    [572,136,7,10],[606,136,10,9],[639,160,9,10],[670,160,10,10],
    [609,183,12,10],[643,185,7,9],[677,207,6,9],[610,235,8,8],
    [769,138,4,8],[782,138,8,9],[752,161,10,9],[775,185,8,7],
    [825,143,4,5],[843,141,4,5],[830,158,4,5],[846,162,4,4],
  ],
};

 const middle = {
  ref: [440 / 1100, 27 / 591, 346 / 1100, 244 / 591],
  live: [.406, .047, .305, .389],
  size: [1100, 591],
  bounds: [440, 27, 346, 244],
  panes: [
    [[445,27],[610,27],[610,242],[600,233],[590,228],[577,226],[565,229],[550,237],
      [547,244],[521,240],[530,230],[528,216],[516,203],[500,197],[491,191],[491,185],
      [477,179],[462,179],[443,187]],
    [[632,27],[785,27],[785,218],[777,214],[773,211],[773,194],[646,194],[646,269],[632,269]],
  ],
  holes: [
    // Тонкие кабели и светящиеся плафоны остаются перед уличным слоем.
    [[482,27],[489,27],[489,63],[495,65],[498,76],[506,84],[508,97],[502,109],
      [491,117],[480,118],[469,112],[463,103],[462,91],[467,81],[475,75],[478,65],[482,63]],
    [[518,27],[525,27],[529,31],[531,38],[539,43],[545,51],[547,64],[540,77],[530,85],
      [514,86],[503,80],[496,72],[493,62],[494,54],[500,44],[511,38],[512,31]],
  ],
  horizon: [
    [[441,102],[453,102],[454,114],[486,114],[486,125],[517,125],[518,109],[531,109],
      [532,104],[550,104],[550,78],[559,78],[559,101],[570,101],[570,105],[577,105],
      [577,95],[581,95],[581,105],[591,105],[591,111],[611,111]],
    [[631,114],[643,114],[643,107],[657,107],[657,74],[666,74],[666,105],[674,105],
      [674,89],[680,89],[680,109],[697,109],[698,74],[707,74],[707,67],[722,67],
      [722,56],[735,56],[735,66],[746,66],[746,69],[750,69],[750,119],[759,119],
      [759,84],[768,84],[768,77],[785,77]],
  ],
  lamps: [[525,123,7,9],[564,144,6,9],[587,143,10,9],[527,164,9,10],[560,168,7,9],
    [554,213,6,9],[584,188,11,8],[658,124,5,8],[673,122,6,8],[650,146,7,7],
    [702,135,4,5],[713,158,4,5],[729,133,4,5],[754,164,6,8],[770,173,6,6]],
};

const high = {
  ref: [248 / 1100, 3 / 591, 824 / 1100, 291 / 591],
  live: [.23, .09, .74, .38],
  size: [1100, 591],
  bounds: [248, 3, 824, 291],
  panes: [
    [[250,31],[282,41],[304,46],[347,51],[384,54],[424,55],[424,280],
      [382,270],[390,251],[390,226],[398,206],[411,188],[415,166],[418,143],
      [417,123],[413,103],[404,89],[389,82],[356,81],[326,65],[294,52],[269,56],[250,49]],
    [[435,58],[623,60],[623,293],[548,293],[547,238],[551,225],[541,209],
      [524,205],[508,191],[493,192],[476,201],[456,205],[445,216],[435,234]],
    [[632,60],[808,53],[808,181],[797,190],[784,204],[769,222],[754,249],
      [727,266],[714,269],[714,293],[632,293]],
    [[818,51],[942,29],[942,218],[900,218],[882,210],[868,204],[856,194],[843,183],[818,178]],
    [[953,28],[980,22],[1014,15],[1043,8],[1069,3],[1071,33],[1040,34],
      [1023,37],[1006,41],[994,51],[985,62],[987,78],[977,94],[967,115],[953,128]],
  ],
  horizon: [
    [[248,155],[322,155],[342,157],[365,151],[390,152],[408,146],[424,146]],
    [[434,154],[445,154],[447,113],[462,111],[462,103],[469,103],[469,112],
      [479,112],[483,86],[483,74],[489,74],[489,81],[508,90],[515,119],[522,119],
      [526,102],[536,98],[540,84],[546,84],[546,94],[556,106],[562,121],[569,121],
      [569,111],[577,111],[577,122],[583,135],[594,135],[597,127],[605,127],[605,135],[623,154]],
    [[632,156],[689,156],[695,143],[702,143],[702,152],[719,152],[727,146],[730,132],
      [737,129],[740,112],[747,112],[747,125],[754,132],[757,148],[767,148],
      [769,143],[774,143],[776,150],[808,151]],
    [[818,151],[829,151],[838,137],[845,137],[848,132],[855,132],[865,155],
      [874,126],[883,121],[883,110],[891,109],[896,124],[899,108],[902,97],
      [907,93],[912,101],[918,126],[921,130],[925,126],[933,130],[942,149]],
    [[952,145],[968,138],[989,143],[1033,136],[1071,124]],
  ],
  lamps: [[452,145,3,5],[473,156,3,4],[488,131,3,4],[498,149,3,5],[534,128,3,4],
    [548,146,4,5],[562,154,3,5],[578,166,3,4],[608,162,4,5],[670,190,3,4],
    [689,174,3,4],[697,154,3,5],[757,159,3,4],[783,161,4,4],[842,154,3,4],
    [883,152,3,5],[907,142,3,4],[929,157,3,5]],
};

const other = {
  bounds: [0, 0, 320, 200],
  panes: [[[2,2],[318,2],[318,198],[2,198]]],
  horizon: [[[0,76],[320,76]]],
  lamps: [
    [47,99,3,4],[62,119,4,4],[76,108,3,4],[91,130,4,4],[119,87,3,4],[130,119,4,4],
    [189,89,4,4],[205,100,3,4],[216,116,3,4],[240,133,4,4],[256,106,4,4],[274,96,4,4],
  ],
};

// Минуты дня, верх/горизонт неба, лёгкая подсветка фасадов.
const palette = [
  [ 480, [97,148,185], [255,201,146], [173,177,150], .33],
  [ 575, [110,164,203], [238,219,192], [165,181,183], .36],
  [ 760, [82,143,190], [192,220,226], [142,169,186], .38],
  [ 990, [96,137,186], [226,203,182], [144,158,177], .35],
  [1110, [88,115,171], [250,151,115], [187,143,150], .29],
  [1160, [61,76,133], [243,126,104], [160,106,140], .23],
  [1225, [38,46,99], [155,94,130], [109,89,144], .12],
  [1285, [24,36,82], [79,83,149], [93,104,181], .04],
  [1439, [20,29,69], [62,72,131], [78,95,162], .035],
];

const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const lerp = (a, b, t) => a + (b - a) * t;
const fade = (min, max, v) => {
  const x = clamp((v - min) / (max - min));
  return x * x * (3 - 2 * x);
};
const rgb = (c) => `rgb(${c.map(Math.round).join(",")})`;
const blend = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));

function noise(key) {
  key = Math.imul(key ^ (key >>> 16), 0x45d9f3b);
  key = Math.imul(key ^ (key >>> 16), 0x45d9f3b);
  return ((key ^ (key >>> 16)) >>> 0) / 4294967296;
}

function atmosphere(day, minute) {
  const index = palette.findIndex(entry => entry[0] >= minute);
  const a = palette[Math.max(0, index - 1)];
  const b = palette[Math.max(0, index)];
  const t = a === b ? 0 : (minute - a[0]) / (b[0] - a[0]);
  const wet = day === 1 || noise(day + 173) > .27;
  const rain = wet ? .28 * (1 - fade(485, 690, minute)) + .88 * fade(1020, 1240, minute) : .03;
  const night = fade(1150, 1320, minute);
  const top = blend(blend(a[1], b[1], t), [61, 88, 132], rain * .25);
  const horizon = blend(blend(a[2], b[2], t), [113, 107, 151], rain * .21);
  const tint = blend(a[3], b[3], t);
  const wash = lerp(a[4], b[4], t);
  return { rain, night, top, horizon, tint, wash, wet };
}

function addPolygon(path, points) {
  path.moveTo(...points[0]);
  for (let i = 1; i < points.length; i++) path.lineTo(...points[i]);
  path.closePath();
}

function geometry(view, tier, rect) {
  const known = [starter, middle, high][tier - 1];
  const match = candidate => candidate?.every((v, i) => Math.abs(v - rect[i]) <= .008);
  const guide = match(known?.ref) || match(known?.live) ? known : other;
  const [x0, y0, w, h] = guide.bounds;
  const panes = new view.Path2D();
  const sky = new view.Path2D();
  for (const pane of guide.panes) addPolygon(panes, pane);
  for (const cutout of guide.holes ?? []) addPolygon(panes, cutout);
  for (const edges of guide.horizon) {
    addPolygon(sky, [[edges[0][0], y0], [edges.at(-1)[0], y0], ...edges.slice().reverse()]);
  }
  let [x, y, width, height] = rect;
  if (guide.ref) {
    // Снимок квартиры всегда растянут на сцену. Если округлённые координаты
    // совпадают с её окном, не накапливаем эту погрешность на тонких рамах.
    x = x0 / guide.size[0];
    y = y0 / guide.size[1];
    width = w / guide.size[0];
    height = h / guide.size[1];
  }
  return { ...guide, panes, sky, css: [x, y, width, height], exact: Boolean(guide.ref) };
}

function clipWindow(ctx, shape, sky = false) {
  ctx.save();
  ctx.translate(-shape.bounds[0], -shape.bounds[1]);
  ctx.clip(shape.panes, "evenodd");
  if (sky) ctx.clip(shape.sky);
}

function pixelDisk(ctx, x, y, radius) {
  for (let dy = -radius; dy <= radius; dy++) {
    const half = Math.floor(Math.sqrt(radius * radius - dy * dy));
    ctx.fillRect(x - half, y + dy, half * 2 + 1, 1);
  }
}

function paintBackdrop(ctx, shape, air, day, minute, tier) {
  const [x0, y0, w, h] = shape.bounds;
  ctx.clearRect(0, 0, w, h);
  clipWindow(ctx, shape);
  ctx.globalAlpha = shape.exact ? air.wash : air.wash * .68;
  ctx.fillStyle = rgb(air.tint);
  ctx.fillRect(x0, y0, w, h);
  ctx.save();
  ctx.clip(shape.sky);
  // Сохранить оттенки старого арта у крыши, не заменять весь вид за окном.
  const ceiling = Math.ceil(y0 + h * .49);
  for (let y = y0; y <= ceiling; y += 4) {
    const t = clamp((y - y0) / (h * .33));
    ctx.globalAlpha = lerp(shape.exact ? .88 : .43, shape.exact ? .73 : .08, t) *
      lerp(1, tier === 3 ? .28 : .61, air.night);
    ctx.fillStyle = rgb(blend(air.top, air.horizon, t));
    ctx.fillRect(x0, y, w, 4);
  }

  if (minute < 1200) {
    const orbit = clamp((minute - 480) / 720);
    const sx = Math.round(x0 + (.21 + orbit * .57) * w);
    const sy = Math.round(y0 + (.36 - .24 * Math.sin(orbit * Math.PI)) * h);
    ctx.fillStyle = rgb(blend([255, 242, 193], [255, 185, 140], fade(990, 1170, minute)));
    ctx.globalAlpha = .17 * (1 - air.rain * .52);
    pixelDisk(ctx, sx, sy, 12);
    ctx.globalAlpha = .67 * (1 - air.rain * .62);
    pixelDisk(ctx, sx, sy, 8);
  }

  if (air.night > 0) {
    ctx.fillStyle = "#ebedff";
    for (let i = 0; i < 10; i++) {
      const fx = noise(day * 73 + i * 31);
      const fy = noise(day * 107 + i * 67);
      ctx.globalAlpha = air.night * (.22 + fy * .30) * (1 - air.rain * .92);
      ctx.fillRect(Math.floor(x0 + fx * w), Math.floor(y0 + 5 + fy * h * .27), 2, 1);
    }
  }
  ctx.restore();

  // Включение отдельных квартир, а не случайное мерцание всего фасада.
  for (let i = 0; i < shape.lamps.length; i++) {
    const [x, y, w, h] = shape.lamps[i];
    const seed = day * 127 + i * 53;
    if (noise(seed) < .24) continue;
    const on = 1160 + noise(seed + 13) * 212;
    const light = fade(on, on + 9, minute);
    if (!light) continue;
    const color = noise(seed + 5) > .67 ? "#a4dbf5" : "#ffd98e";
    ctx.fillStyle = color;
    ctx.globalAlpha = light * (shape.exact ? .12 : .08);
    ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
    ctx.globalAlpha = light * (shape.exact ? .72 : .38);
    ctx.fillRect(x, y, Math.ceil(w / 2) - 1, h);
    ctx.fillRect(x + Math.ceil(w / 2) + 1, y, Math.floor(w / 2) - 1, h);
    ctx.fillStyle = "#fff4ba";
    ctx.globalAlpha = light * .38;
    ctx.fillRect(x, y, w, 1);
  }
  ctx.restore();
}

const cloudBands = [
  // Полоска: [лево, высота, ширина, толщина, тон] в пикселях.
  [[14,0,9,2,2],[8,2,19,3,2],[31,2,10,3,2],[4,5,43,3,1],[0,8,50,3,1],[4,11,45,2,0],[12,13,28,1,0]],
  [[9,2,13,2,2],[26,1,12,2,2],[5,4,36,3,1],[1,7,48,3,1],[0,10,45,3,0],[8,13,27,1,0]],
  [[15,0,10,2,2],[11,2,18,3,2],[34,2,8,3,2],[3,5,42,3,1],[0,8,48,2,1],[5,10,39,2,0]],
];

function drawClouds(ctx, shape, air, day, elapsed) {
  const [x, y, w, h] = shape.bounds;
  clipWindow(ctx, shape, true);
  const light = blend(blend([255, 249, 229], air.horizon, .33), [129, 147, 195], air.night);
  const tones = [rgb(blend(light, air.top, .48)), rgb(blend(light, air.top, .20)), rgb(light)];
  ctx.globalAlpha = (.17 + .22 * (1 - air.night)) * (1 - .24 * air.rain);
  for (let i = 0; i < cloudBands.length; i++) {
    const base = noise(day + 67 * (i + 1));
    const dx = Math.floor((base * (w + 130) + elapsed * (1.7 + .75 * i)) % (w + 130) - 119);
    const dy = Math.floor((.045 + i * .084 + base * .036) * h);
    const scale = i === 1 ? 2 : 1;
    for (const [left, top, width, height, tone] of cloudBands[i]) {
      ctx.fillStyle = tones[tone];
      ctx.fillRect(x + dx + left * scale, y + dy + top * scale, width * scale, height * scale);
    }
  }
  ctx.restore();
}

function drawRain(ctx, shape, amount, t) {
  if (amount < .055) return;
  const [x0, y0, w, h] = shape.bounds;
  clipWindow(ctx, shape);
  ctx.lineWidth = 1;
  ctx.lineCap = "square";
  const n = Math.round(amount * 110);
  // Две глубины дождя: дальние нити и более светлые ближние капли.
  for (let layer = 0; layer < 2; layer++) {
    ctx.strokeStyle = layer ? "#ddedff" : "#9bc5fb";
    ctx.globalAlpha = layer ? .68 : .34;
    ctx.beginPath();
    for (let i = layer; i < n; i += 2) {
      const k = i * 19;
      const speed = 107 + noise(k + 3) * 115 + layer * 52;
      const length = (layer + 1) * 9 + noise(k + 5) * 14;
      const f = (noise(k + 7) + t * speed / (h + 60)) % 1;
      const y = Math.floor(f * (h + 60)) - 40;
      const x = Math.floor(noise(k + 9) * (w + 50) - y * .21);
      ctx.moveTo(x0 + x + .5, y0 + y + .5);
      ctx.lineTo(x0 + x - Math.round(length * .21) + .5, y0 + y + length + .5);
    }
    ctx.stroke();
  }
  // Налипшие капли двигаются медленнее; блик виден внизу потёка.
  for (let i = 0; i < 7; i++) {
    const u = noise(411 + i * 29);
    const v = (noise(604 + i * 31) + t * (.018 + u * .022)) % 1;
    const x = x0 + Math.floor(w * u);
    const y = y0 + Math.floor(h * v);
    const tail = Math.floor(7 + 11 * u);
    const alpha = clamp(Math.min(v, 1 - v) * 11) * Math.min(1, amount * 2);
    ctx.fillStyle = "#adccf1";
    ctx.globalAlpha = alpha * .24;
    ctx.fillRect(x, y - tail, 1, tail);
    ctx.globalAlpha = alpha * .42;
    ctx.fillRect(x - 1, y - 2, 2, 4);
    ctx.fillStyle = "#ecf5ff";
    ctx.globalAlpha = alpha * .67;
    ctx.fillRect(x - 1, y + 1, 2, 2);
  }
  ctx.restore();
}

function drawMeteor(ctx, shape, fraction) {
  const [x, y, w, h] = shape.bounds;
  const u = clamp(fraction);
  clipWindow(ctx, shape, true);
  const alpha = Math.min(1, u * 12, (1 - u) * 4);
  const cx = x + w * (.12 + .48 * u), cy = y + h * (.045 + .17 * u);
  for (let i = 15; i >= 0; i--) {
    ctx.fillStyle = i ? "#b1d1ff" : "#fff3d4";
    ctx.globalAlpha = (1 - i / 16) * alpha;
    ctx.fillRect(Math.floor(cx - i * 2.4), Math.floor(cy - i * .68), i ? 3 : 4, i ? 1 : 2);
  }
  ctx.restore();
}

function read(snapshot) {
  const { tier, anchors, paused, reduced, over } = snapshot;
  const day = Math.max(1, Math.floor(snapshot.day || 1));
  const minute = Number.isFinite(snapshot.minute) ? clamp(snapshot.minute, 480, 1439) : 480;
  const rect = anchors?.window;
  const on = Array.isArray(rect) && rect.length === 4 && rect.every(Number.isFinite) &&
    rect[0] >= 0 && rect[1] >= 0 && rect[2] > 0 && rect[3] > 0 &&
    rect[0] + rect[2] <= 1.001 && rect[1] + rect[3] <= 1.001;
  return { tier, day, minute, rect: on ? rect.slice() : null, paused, reduced, over };
}

export default function mount(root, initial) {
  const doc = root.ownerDocument;
  const view = doc.defaultView;
  const canvas = doc.createElement("canvas");
  const buffer = doc.createElement("canvas");
  const cx = canvas.getContext("2d");
  const bx = buffer.getContext("2d");
  // Не оставлять пустой слой, если Canvas недоступен.
  if (!cx || !bx) return { update(next, prev) {}, destroy() {} };
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:absolute;display:block;pointer-events:none;image-rendering:pixelated;";
  root.appendChild(canvas);

  // При переезде swap выполняет модуль 5. Читаем только соседний фон,
  // чтобы не наложить новые контуры на старую квартиру во время загрузки.
  const photo = root.parentElement?.querySelector(":scope > img");
  const preferences = view.matchMedia("(prefers-reduced-motion: reduce)");
  let shape = null, air = null, state = null, anchorKey = "";
  let timer = null, frame = -1, paintedAt = -Infinity, elapsed = 0;
  let meteor = -1, meteorDay = 0, disposed = false, backdropDirty = false;

  function matchesArt() {
    if (!shape?.exact || !photo) return true;
    const url = photo.currentSrc || photo.getAttribute("src") || "";
    const knownTier = /(?:^|\/)room([23]?)\.(?:png|webp)(?:$|[?#])/i.exec(url);
    return !knownTier || (Number(knownTier[1] || 1) === state.tier &&
      photo.complete && photo.naturalWidth > 0);
  }

  function canMove() {
    return shape && !disposed && !doc.hidden && matchesArt() && !state.paused &&
      !state.over && !state.reduced && !preferences.matches;
  }

  function paint() {
    if (!shape || disposed || doc.hidden || !matchesArt()) return;
    const now = view.performance.now();
    const moving = canMove();
    if (moving && frame >= 0) elapsed += clamp((now - frame) / 1000, 0, .10);
    frame = moving ? now : -1;
    paintedAt = now;
    if (backdropDirty) {
      paintBackdrop(bx, shape, air, state.day, state.minute, state.tier);
      backdropDirty = false;
    }
    cx.clearRect(0, 0, canvas.width, canvas.height);
    cx.drawImage(buffer, 0, 0);
    drawClouds(cx, shape, air, state.day, elapsed);
    drawRain(cx, shape, air.rain, elapsed);
    if (meteor >= 0) {
      if (elapsed - meteor < .92) drawMeteor(cx, shape, (elapsed - meteor) / .92);
      else meteor = -1;
    }
  }

  function step() {
    timer = null;
    if (!canMove()) {
      if (!matchesArt()) syncArt();
      return;
    }
    paint();
    synchronize();
  }

  function cancelFrame() {
    if (timer !== null) view.clearTimeout(timer);
    timer = null;
  }

  function synchronize() {
    if (!canMove()) {
      frame = meteor = -1;
      cancelFrame();
      return;
    }
    if (timer !== null) return;
    // 29,4 кадра в секунду во время дождя/звезды; медленным облакам достаточно 12.
    const ms = air.rain >= .055 || meteor >= 0 ? 34 : 84;
    timer = view.setTimeout(step, Math.max(1, Math.ceil(paintedAt + ms - view.performance.now())));
  }

  function syncArt() {
    canvas.style.display = shape && matchesArt() ? "block" : "none";
  }

  function activity() {
    if (disposed || !state) return;
    syncArt();
    cancelFrame();
    if (!canMove()) frame = meteor = -1;
    paint();
    synchronize();
  }

  function update(next, prev) {
    if (disposed) return;
    const last = state;
    state = read(next);
    const key = state.rect ? state.tier + ":" + state.rect.join(",") : "";
    const differentWindow = key !== anchorKey;
    if (differentWindow) {
      anchorKey = key;
      meteor = -1;
      shape = state.rect ? geometry(view, state.tier, state.rect) : null;
      syncArt();
      if (shape) {
        const [x, y, w, h] = shape.css;
        canvas.style.left = `${x * 100}%`;
        canvas.style.top = `${y * 100}%`;
        canvas.style.width = `${w * 100}%`;
        canvas.style.height = `${h * 100}%`;
        canvas.width = buffer.width = shape.bounds[2];
        canvas.height = buffer.height = shape.bounds[3];
      }
    }
    const differentTime = !last || state.day !== last.day || state.minute !== last.minute;
    if (shape && (differentWindow || differentTime)) {
      air = atmosphere(state.day, state.minute);
      backdropDirty = true;
      // Редкое событие по игровым часам, не повторяется от синхронизации.
      const starAt = 1295 + Math.floor(noise(state.day + 83) * 90);
      if (canMove() && !air.wet && noise(state.day * 37) < .64 && state.day !== meteorDay &&
          last?.day === state.day && last.minute < starAt && state.minute >= starAt &&
          state.minute - last.minute < 24 && !differentWindow) {
        meteor = elapsed;
        meteorDay = state.day;
      }
    }
    const differentActivity = state.paused !== last?.paused ||
      state.reduced !== last?.reduced || state.over !== last?.over;
    if (differentWindow || differentActivity || differentTime) {
      // Не запускать второй цикл от сетевых снимков. Кадр ждёт ближайший тик,
      // если предыдущий уже был нарисован, кроме смены квартиры или паузы.
      if (differentWindow || differentActivity || !canMove() || view.performance.now() - paintedAt >= 34) {
        cancelFrame();
        if (!canMove()) frame = meteor = -1;
        paint();
      } else if (meteor >= 0) {
        cancelFrame(); // У звезды меньше интервал, чем у сухого неба.
      }
    }
    synchronize();
  }

  preferences.addEventListener("change", activity);
  doc.addEventListener("visibilitychange", activity);
  photo?.addEventListener("load", activity);
  canvas.style.display = "none";
  update(initial);

  return {
    update,
    destroy() {
      if (disposed) return;
      disposed = true;
      synchronize();
      preferences.removeEventListener("change", activity);
      doc.removeEventListener("visibilitychange", activity);
      photo?.removeEventListener("load", activity);
      canvas.remove();
      canvas.width = buffer.width = 0;
      canvas.height = buffer.height = 0;
      shape = air = state = null;
    },
  };
}
