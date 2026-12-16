// Pixel accents over the people already painted into public/room.png.
// Reference coordinates are in the 1711 × 919 tier-1 art, not CSS pixels.
// The current room2/3 preserve the same character poses and station contact
// points (within a native pixel); unrelated anchors only receive safe accents.
const WIDTH = 1711;
const HEIGHT = 919;
const NS = 'http://www.w3.org/2000/svg';
const FACES = [[0.219, 0.446], [0.781, 0.432]];
const STATIONS = [[0.254, 0.503], [0.846, 0.536]];
const FRAME = 40; // 25 fps at most; no per-frame loop between short accents.
const TINT = { warm: '#ffcb8f', mint: '#b0f3db', violet: '#d8caff' };
const LID_SKIN = ['#f2a07b', '#f79870', '#fa9871'];
const EYE_PATH = [
  'M364 409h5v2h5v-1h3v3h-8v-1h-5ZM398 409h4v2h4v-1h3v2h-4v1h-5v-2h-2Z',
  'M1349 387h3v2h3v2h3v2h4v4h-3v3h-7v-2h-2Z',
];
const MOUTH_PATH = [
  'M376 429h4v1h6v-1h5v2h2v3h-3v2h-7v-1h-4v-2h-3Z',
  'M1350 415h2v1h3v2h2v3h-4v-1h-2v-2h-1Z',
];
const SLEEP_PIXEL = 'M0 0h8v2H6v2H4v2H2v1h6v2H0V7h2V5h2V3h2V2H0Z';
const BURST = [[-8,-34,5], [12,-25,4], [23,-13,4], [-18,-20,4], [-24,-7,4], [4,-45,3]];
const FOOD_DUST = [[0, 0, 4], [7, -4, 3], [12, 4, 2]];

function element(parent, name, attributes = {}) {
  const node = parent.ownerDocument.createElementNS(NS, name);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  parent.appendChild(node);
  return node;
}

function attr(node, key, value) {
  const string = String(value);
  if (node.getAttribute(key) !== string) node.setAttribute(key, string);
}

function light(node, opacity) {
  attr(node, 'opacity', Math.round(opacity * 100) / 100);
}

function position(node, point, reference) {
  if (point) {
    attr(node, 'display', 'inline');
    attr(node, 'transform',
      `translate(${(point[0] - reference[0]) * WIDTH} ${(point[1] - reference[1]) * HEIGHT})`);
  } else attr(node, 'display', 'none');
}

function coordinate(raw, fallback) {
  if (Array.isArray(raw) && [raw[0], raw[1]].every(n => Number.isFinite(n) && n >= 0 && n <= 1)) {
    return [raw[0], raw[1]];
  }
  return fallback;
}

function matchesArt(point, reference, tier) {
  return Boolean(point && [1, 2, 3].includes(tier) &&
    Math.abs(point[0] - reference[0]) * WIDTH <= 9 && Math.abs(point[1] - reference[1]) * HEIGHT <= 9);
}

function model(state) {
  const tier = state.tier ?? 1;
  const { faces, phone, desk } = state.anchors || {};
  const positions = [phone, desk];
  return {
    tier,
    day: state.day,
    night: state.minute >= 1080,
    stopped: Boolean(state.paused || state.reduced || state.over),
    lanes: [0, 1].map(i => {
      const p = state.players?.[i];
      const task = p?.task?.title || '';
      const mode = p?.ready || /^сон|спит/i.test(task) ? 'sleep'
        : /^отдых/i.test(task) ? 'rest'
        : /^ремонт/i.test(task) ? 'repair'
        : /переезд|совместн/i.test(task) ? 'team'
        : /перекус|обед|ужин|завтрак|^еда/i.test(task) ? 'eat'
        : task ? 'work' : 'idle';
      const face = coordinate(faces?.[i], tier === 1 ? FACES[i] : null);
      const station = coordinate(positions[i], tier === 1 ? STATIONS[i] : null);
      return { mode, task, food: p?.food, face, station,
        eyeArt: matchesArt(face, FACES[i], tier),
        deviceArt: matchesArt(station, STATIONS[i], tier),
      };
    }),
  };
}

function layer(svg, index) {
  const isPhone = index === 0;
  const face = element(svg, 'g', { 'data-part': isPhone ? 'vlad' : 'yulia' });
  const eye = element(face, 'g');
  const mouth = element(face, 'path', { d: MOUTH_PATH[index], fill: '#482a30', opacity: 0 });
  const bounce = element(face, 'g', { fill: '#ffd697' });
  const crumbs = FOOD_DUST.map(([, , r]) => element(bounce, 'rect', { width: r, height: r }));
  const sheen = isPhone ? element(face, 'path', {
    d: 'M404 417h3v8h-2v4h-3v-4h2ZM397 432h3v2h-3Z', fill: '#b5dbfb', opacity: 0,
  }) : null;
  let lid = null;
  if (isPhone) {
    // Reflected phone light glints inside the existing lower lashes.
    element(eye, 'path', { d: EYE_PATH[index], fill: '#f0b188' });
    element(eye, 'path', { d:'M370 411h2v2h-2ZM402 411h2v2h-2Z', fill:'#69525a' });
  } else {
    // The painted eye is open. Cover only the white and iris to close it.
    lid = element(eye, 'path', { d: EYE_PATH[index], fill: LID_SKIN[0] });
    element(eye, 'path', { d: 'M1349 386h4v2h4v2h3v2h4v2h-4v-1h-3v-2h-3v-1h-3v-2h-2Z', fill: '#3e2525' });
    element(eye, 'path', { d: 'M1352 397h2v2h4v1h-6Z', fill: '#cc6952' });
  }
  const cue = element(face, 'g', { transform: isPhone ? 'translate(419 308)' : 'translate(1388 299)' });
  const nap = element(cue, 'g');
  for (const [x, y, scale] of [[0, 11, 1.25], [14, 0, 1]]) {
    element(nap, 'path', { d: SLEEP_PIXEL, transform: `translate(${x + 2} ${y + 2}) scale(${scale})`, fill: '#26203d' });
    element(nap, 'path', { d: SLEEP_PIXEL, transform: `translate(${x} ${y}) scale(${scale})`, fill: '#d8cef4' });
  }
  const reaction = element(cue, 'g');
  element(reaction, 'path', {
    d: 'M8 2h3v5h5v3h-5v5H8v-5H3V7h5ZM4 18h4v3H4ZM16 13h3v3h-3Z', fill: 'currentColor',
  });

  const station = element(svg, 'g', { 'data-part': isPhone ? 'phone' : 'desk' });
  const trim = element(station, 'g', { fill: 'currentColor' });
  const near = STATIONS[index].map((n, d) => Math.round(n * (d === 0 ? WIDTH : HEIGHT)));
  const x = near[0] - 8, y = near[1] - 3;
  const genericTrim = element(station, 'path', {
    d: `M${x} ${y}h17v3h-17ZM${x + 4} ${y + 6}h11v2h-11Z`, fill: 'currentColor',
  });
  let monitors = null;
  if (isPhone) {
    element(trim, 'path', { d: 'M433 436h35v3h-31v5h-3v9h-3v9h-2v7h-3v-10h2v-8h2v-10h3Z' });
    element(trim, 'path', { d: 'M418 472h9v2h-9ZM449 469h8v2h-8ZM411 487h7v2h-7Z', opacity: .63 });
    element(trim, 'rect', { x: 440, y: 445, width: 3, height: 3, opacity: .35 });
  } else {
    element(trim, 'path', { d: 'M1379 488h10v2h-10ZM1400 495h13v2h-13ZM1426 501h16v3h-16ZM1430 497h6v8h-6ZM1450 492h9v2h-9Z' });
    element(trim, 'path', {
      d: 'M1458 375h17v-2h30v-1h26v-2h17v2h-16v2h-26v1h-29v2h-16v10h-2v9h-3v-10h2Z', opacity: .72,
    });
    element(trim, 'path', { d: 'M1408 467h3v4h2v4h-2v-3h-3Z', opacity: .6 });
    monitors = element(station, 'g', { fill: '#98edff' });
    element(monitors, 'path', {
      d: 'M1414 416h36v2h37v2h33v2h21v3h-22v-2h-31v-2h-38v-2h-36ZM1553 425h39v3h35v3h30v3h30v3h-31v-3h-31v-3h-34v-3h-38Z', opacity: .72,
    });
    element(monitors, 'path', {
      d: 'M1474 424h8v3h-8ZM1605 434h8v3h-8ZM1501 470h12v-2h20v2h-19v2h-13ZM1616 478h17v-2h15v2h-15v2h-17Z',
    });
  }
  const tap = element(station, 'g');
  if (isPhone) {
    element(tap, 'path', { d: 'M427 472h8v2h4v4h-3v-2h-7v1h-2Z', fill: '#d48a72' });
    element(tap, 'path', { d: 'M426 470h8v1h3v2h-6v-1h-5Z', fill: '#ffd0a1' });
  } else {
    element(tap, 'path', { d: 'M1419 498h15v2h-15ZM1446 499h7v2h-7Z', fill: 'currentColor' });
  }
  const sparks = element(station, 'g');
  const core = element(sparks, 'path', { d: 'M-2-9h4v7h6v4H2v4h-4V2h-5v-4h5Z', fill: '#fff2b7' });
  const flecks = BURST.map(([, , r], i) => element(sparks, 'rect', {
    width: r, height: r, opacity: 1 - i * .065, fill: i % 2 ? '#fdb35f' : '#ffeaba',
  }));
  return { face, station, eye, lid, mouth, bounce, crumbs, sheen, nap, reaction, trim, genericTrim, monitors, tap, sparks, core, flecks, near,
    nextBlink: Infinity, nextBeat: Infinity, blinkAt: -Infinity, beatAt: -Infinity, cueAt: -Infinity, cue: '' };
}

function sleep(mode) { return mode === 'sleep' || mode === 'rest'; }
function blinkGap(mode) { return (mode === 'rest' ? 5100 : 2950) + Math.random() * 2300; }
function beatGap(mode) {
  const ms = { repair: 1450, team: 1800, work: 2350, eat: 3200, idle: 4200 };
  return mode === 'team' ? 2090 : (ms[mode] || 4200) + Math.random() * 900;
}

export default function mount(root, initial) {
  const doc = root.ownerDocument;
  const win = doc.defaultView;
  const query = win.matchMedia?.('(prefers-reduced-motion: reduce)');
  // The host may defer its image swap until the moving curtain is closed.
  // Read only that image; never swap it or start a request from this module.
  const backdrop = root.parentElement?.querySelector(':scope > img');
  const svg = element(root, 'svg', {
    viewBox: `0 0 ${WIDTH} ${HEIGHT}`, preserveAspectRatio: 'none',
    'aria-hidden': 'true', focusable: 'false', 'shape-rendering': 'crispEdges',
    style: 'position:absolute;inset:0;width:100%;height:100%;display:block;overflow:hidden;pointer-events:none',
  });
  const lanes = [layer(svg, 0), layer(svg, 1)];
  let current = model(initial), timer = null, dead = false, running = false, lastFrame = -Infinity;

  function clearTimer() {
    if (timer !== null) win.clearTimeout(timer);
    timer = null;
  }

  function place() {
    for (let i = 0; i < lanes.length; i++) {
      const { face, station, eyeArt, deviceArt } = current.lanes[i];
      const lane = lanes[i];
      position(lane.face, face, FACES[i]);
      position(lane.station, station, STATIONS[i]);
      attr(lane.eye, 'display', eyeArt ? 'inline' : 'none');
      attr(lane.mouth, 'display', eyeArt ? 'inline' : 'none');
      if (lane.sheen) attr(lane.sheen, 'display', eyeArt ? 'inline' : 'none');
      attr(lane.trim, 'display', deviceArt ? 'inline' : 'none');
      attr(lane.tap, 'display', deviceArt ? 'inline' : 'none');
      if (lane.monitors) attr(lane.monitors, 'display', deviceArt && current.tier === 3 ? 'inline' : 'none');
      if (lane.lid) attr(lane.lid, 'fill', LID_SKIN[current.tier - 1] || LID_SKIN[0]);
    }
  }

  function reseed(now) {
    lanes.forEach((lane, i) => {
      const { eyeArt, station, mode } = current.lanes[i];
      lane.nextBlink = eyeArt && mode !== 'sleep' ? now + 730 + 940 * i : Infinity;
      lane.nextBeat = station && !sleep(mode) ? now + (mode === 'team' ? 700 : 960 + 1280 * i) : Infinity;
      lane.blinkAt = lane.beatAt = lane.cueAt = -Infinity;
      lane.cue = '';
    });
  }

  function paint(now, animate) {
    let wake = Infinity;
    lanes.forEach((lane, i) => {
      const { mode, face, station, eyeArt, deviceArt } = current.lanes[i];
      const resting = sleep(mode);
      if (animate && eyeArt && mode !== 'sleep' && now >= lane.nextBlink) {
        lane.blinkAt = now;
        lane.nextBlink = now + blinkGap(mode);
      }
      if (animate && station && !resting && now >= lane.nextBeat) {
        lane.beatAt = now;
        lane.nextBeat = now + beatGap(mode);
      }
      const blinkAge = animate ? now - lane.blinkAt : Infinity;
      const beatAge = animate ? now - lane.beatAt : Infinity;
      const cueAge = animate ? now - lane.cueAt : Infinity;
      const blinking = blinkAge < 165;
      const closed = mode === 'sleep' || blinkAge >= 35 && blinkAge < 135;
      const beat = beatAge < 660 && !resting;
      const pulse = beat ? Math.sin(Math.PI * beatAge / 660) : 0;
      const cue = cueAge < 1080;
      const eating = mode === 'eat' || cue && lane.cue === 'eat';
      const chew = eating && ((cueAge >= 125 && cueAge < 310) || (cueAge >= 460 && cueAge < 620));
      const crumbTime = cueAge - 155;
      const dropping = eating && crumbTime >= 0 && crumbTime < 360;
      const active = cue ? Math.min(1, cueAge / 100, (1080 - cueAge) / 230) : 0;
      const colour = mode === 'repair' ? TINT.warm : mode === 'team' ? TINT.mint : i === 0 ? TINT.violet : TINT.warm;
      const eyelid = i === 0 ? (closed ? 0 : mode === 'rest' ? .35 : .82) : Number(closed);
      light(lane.eye, eyeArt ? eyelid : 0);
      light(lane.mouth, eyeArt && chew ? .93 : 0);
      if (lane.sheen) light(lane.sheen, eyeArt && !resting ? pulse * .32 : 0);
      // The crumbs travel only a few art pixels from the existing mouth.
      light(lane.bounce, dropping ? 1 - crumbTime / 360 : 0);
      if (dropping) {
        const [x, y] = eyeArt ? (i === 0 ? [394, 431] : [1358, 417])
          : FACES[i].map((n, d) => Math.round(n * (d === 0 ? WIDTH : HEIGHT)));
        const t = crumbTime / 360;
        FOOD_DUST.forEach(([dx, dy], j) => {
          attr(lane.crumbs[j], 'x', x + Math.round(dx + (6 + j * 2) * t));
          attr(lane.crumbs[j], 'y', y + Math.round(dy - 14 * t + 21 * t * t));
        });
      }
      light(lane.nap, mode === 'sleep' ? .92 : mode === 'rest' ? .34 : 0);
      attr(lane.reaction, 'color', lane.cue === 'team' || lane.cue === 'done' ? TINT.mint : TINT.warm);
      light(lane.reaction, lane.cue === 'eat' ? 0 : active * (lane.cue === 'team' ? .85 : .55));

      attr(lane.station, 'color', colour);
      const ambient = current.night ? .24 : .16;
      const work = ['repair', 'work', 'team'].includes(mode);
      const trimLight = resting ? 0 : ambient + (work ? .17 : 0) + pulse * .36;
      const doubleScreen = deviceArt && current.tier === 3 && i === 1;
      light(lane.trim, deviceArt && !doubleScreen ? trimLight : 0);
      light(lane.genericTrim, deviceArt ? 0 : trimLight);
      if (lane.monitors) light(lane.monitors, doubleScreen ? trimLight * .78 : 0);
      attr(lane.tap, 'transform', i === 0 && pulse > .53 ? 'translate(3 1)' : 'translate(0 0)');
      light(lane.tap, deviceArt && beat && (i === 0 || mode !== 'repair') ? .86 * pulse : 0);

      const burstAge = beatAge - 115;
      const flying = i === 1 && mode === 'repair' && burstAge >= 0 && burstAge < 415;
      light(lane.sparks, flying ? 1 - burstAge / 415 : 0);
      if (flying) {
        const t = burstAge / 415;
        const [x, y] = deviceArt ? [1433, 502] : lane.near;
        attr(lane.core, 'transform', `translate(${x} ${y})`);
        light(lane.core, Math.max(0, 1 - burstAge / 140));
        for (let j = 0; j < lane.flecks.length; j++) {
          const [dx, dy] = BURST[j];
          attr(lane.flecks[j], 'x', x + Math.round(dx * (.2 + t)));
          attr(lane.flecks[j], 'y', y + Math.round(dy * t + 13 * t * t));
        }
      }

      if (animate) {
        if ((face && (blinking || cue)) || (station && beat)) wake = Math.min(wake, now + FRAME);
        if (eyeArt && mode !== 'sleep') wake = Math.min(wake, lane.nextBlink);
        if (station && !resting) wake = Math.min(wake, lane.nextBeat);
      }
    });
    return wake;
  }

  function schedule(when, now) {
    if (Number.isFinite(when)) timer = win.setTimeout(tick, Math.max(FRAME, when - now));
  }

  function backdropReady() {
    const src = backdrop?.getAttribute('src') || '';
    const art = /(?:^|\/)room([23])?\.(webp|png)(?:[?#].*)?$/i.exec(src);
    return !art || (Number(art[1] || 1) === current.tier && backdrop.complete && backdrop.naturalWidth > 0);
  }

  function playable() {
    return root.isConnected && !root.closest('[hidden]') && !doc.hidden &&
      !current.stopped && !query?.matches && backdropReady();
  }

  function tick() {
    clearTimer();
    if (dead || !running) return;
    if (!playable()) { sync(); return; }
    const now = win.performance.now();
    if (now - lastFrame < FRAME - 1) return schedule(lastFrame + FRAME, now);
    lastFrame = now;
    schedule(paint(now, true), now);
  }

  function sync(force = false) {
    if (dead) return;
    const play = playable();
    attr(svg, 'visibility', backdropReady() ? 'visible' : 'hidden');
    if (play === running && !force) return;
    clearTimer();
    const restarted = play !== running || force === 'tier';
    running = play;
    const now = win.performance.now();
    if (restarted) {
      reseed(now);
      lastFrame = -Infinity; // Never show new anchors with the previous tier's sprite.
    }
    if (play) tick();
    else paint(now, false);
  }

  function visibility() { sync(); }

  place();
  // Paint even for an initially hidden, paused or reduced-motion scene.
  sync('tier');
  doc.addEventListener('visibilitychange', visibility);
  backdrop?.addEventListener('load', visibility);
  backdrop?.addEventListener('error', visibility);
  if (query?.addEventListener) query.addEventListener('change', visibility);
  else query?.addListener?.(visibility);

  return {
    update(next, _prev) {
      // A local, read-only projection of the previous snapshot prevents a
      // repeated update from replaying a reaction on an ordinary timer sync.
      if (dead) return;
      const before = current;
      current = model(next);
      if (current.tier !== before.tier) { place(); sync('tier'); return; }
      const now = win.performance.now();
      let changed = current.night !== before.night || current.stopped !== before.stopped;
      let placementChanged = false;
      for (let i = 0; i < lanes.length; i++) {
        const a = before.lanes[i], b = current.lanes[i], lane = lanes[i];
        if (String(a.face) !== String(b.face) || String(a.station) !== String(b.station)) placementChanged = true;
        if (a.mode !== b.mode) {
          lane.nextBeat = sleep(b.mode) ? Infinity : now + (b.mode === 'team' ? 300 : 410 + 310 * i);
          lane.nextBlink = b.mode === 'sleep' ? Infinity : now + 680 + 510 * i;
          lane.beatAt = lane.blinkAt = -Infinity;
          changed = true;
        }
        const sameDay = current.day === before.day;
        const eat = sameDay && (b.food > a.food || b.mode === 'eat' && a.mode !== b.mode);
        const firstTask = sameDay && b.task && a.task !== b.task;
        const done = sameDay && a.task && !b.task && !sleep(a.mode) && !sleep(b.mode);
        if (!sameDay) { lane.cueAt = -Infinity; lane.cue = ''; changed = true; }
        if (running && !current.stopped && (eat || (firstTask && !sleep(b.mode)) || done)) {
          lane.cue = eat ? 'eat' : done ? 'done' : b.mode;
          lane.cueAt = now;
          changed = true;
        }
        if (a.station == null && b.station && !sleep(b.mode)) lane.nextBeat = now + 490 + 460 * i;
        if (!a.eyeArt && b.eyeArt && b.mode !== 'sleep') lane.nextBlink = now + 660 + 510 * i;
      }
      if (current.lanes.every(lane => lane.mode === 'team') && before.lanes.some(lane => lane.mode !== 'team')) {
        for (const lane of lanes) {
          lane.nextBeat = now + 300;
          lane.beatAt = -Infinity;
        }
      }
      if (placementChanged) place();
      if (changed || placementChanged || running !== playable()) sync(changed || placementChanged);
    },
    destroy() {
      if (dead) return;
      dead = true;
      clearTimer();
      doc.removeEventListener('visibilitychange', visibility);
      backdrop?.removeEventListener('load', visibility);
      backdrop?.removeEventListener('error', visibility);
      if (query?.removeEventListener) query.removeEventListener('change', visibility);
      else query?.removeListener?.(visibility);
      svg.remove();
    },
  };
}
