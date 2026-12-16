// Длина обоих этапов вместе; запас можно потратить на объезды и ошибки.
const levels = [
  { cols: 5, rows: 4, jams: 3, min: 7,  max: 11, spare: 6 },
  { cols: 6, rows: 5, jams: 6, min: 10, max: 14, spare: 4 },
  { cols: 6, rows: 6, jams: 9, min: 12, max: 16, spare: 2 },
];

function distance(a, b, cols) {
  return Math.abs(a % cols - b % cols) + Math.abs(Math.floor(a / cols) - Math.floor(b / cols));
}

function makeMap({ cols, rows, jams, min, max }) {
  const size = cols * rows;
  for (let attempt = 0; attempt < 48; attempt++) {
    const cells = Array.from({ length: size }, (_, i) => i);
    for (let i = size - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [cells[i], cells[j]] = [cells[j], cells[i]];
    }

    const [start, parcel, home] = cells;
    if (distance(start, home, cols) < 3) continue;
    const traffic = new Set(cells.slice(3, 3 + jams));

    // Из посылки одним обходом в ширину проверяем оба плеча маршрута.
    const steps = Array(size).fill(Infinity);
    steps[parcel] = 0;
    const queue = [parcel];
    for (const cell of queue) {
      for (const next of [cell - cols, cell + cols, cell - 1, cell + 1]) {
        if (steps[next] !== Infinity || traffic.has(next) || distance(cell, next, cols) !== 1) continue;
        steps[next] = steps[cell] + 1;
        queue.push(next);
      }
    }
    const best = steps[start] + steps[home];
    if (Math.min(steps[start], steps[home]) >= 3 && best >= min && best <= max) {
      return { start, parcel, home, traffic, best };
    }
  }

  // Даже при повторяющемся генераторе маршрут по краю карты всегда свободен.
  const inside = Array.from({ length: size }, (_, i) => i)
    .filter(i => i >= cols && i < size - cols && i % cols > 0 && i % cols < cols - 1);
  return {
    start: size - cols, parcel: 0, home: size - 1,
    traffic: new Set(inside.slice(0, jams)), best: 2 * (rows - 1) + cols - 1,
  };
}

// Пиксельные значки и кварталы в сетке 24 × 24. Внешние картинки не нужны.
const art = {
  parcel: `
    <path fill="#291b31" d="M2 7h2V5h2V3h12v2h2v2h2v14H2z"/>
    <path fill="#ffb452" d="M4 9h16v10H4z"/>
    <path fill="#ffe397" d="M5 8V7h2V5h10v2h2v1zM4 9h16v1H4z"/>
    <path fill="#d37439" d="M4 17h16v2H4zM10 5h4v3h-4z"/>
    <path fill="#fff5da" d="M10 9h4v5h-4zM6 14h3v2H6z"/>`,
  home: `
    <path fill="#271c37" d="M1 11h2V9h2V7h3V5h2V3h4v2h2v1h2V4h3v7h2v3h-3v8H4v-8H1z"/>
    <path fill="#ff866c" d="M3 11h2V9h2V8h2V6h2V5h2v1h2v2h2v1h2v2h2v1H3z"/>
    <path fill="#ffcf8a" d="M6 13h12v7H6zM9 10h6v2H9z"/>
    <path fill="#664161" d="M7 14h5v5H7zM13 14h4v6h-4z"/>
    <path fill="#fff4b4" d="M8 15h3v3H8zM14 16h1v1h-1zM18 5h2v2h-2z"/>`,
  car: `
    <path fill="#211935" d="M2 10h2V8h2V5h12v3h2v2h2v4h-1v6h-4v-2H7v2H3v-6H2z"/>
    <path fill="#ff6d79" d="M4 12h2V9h2V7h8v2h2v3h2v4H4z"/>
    <path fill="#463e63" d="M7 12V9h10v3zM9 14h6v2H9z"/>
    <path fill="#ffdda0" d="M5 13h3v2H5zM16 13h3v2h-3z"/>
    <path fill="#ffa8ae" d="M8 7h8v1H8zM9 10h3v1H9z"/>`,
  rider: `
    <path fill="#10182b" d="M1 16h2v-3h4v-3h2V6h2V3h6v2h2v5h-2v2h3v3h2v2h1v4h-2v1h-4v-2h-7v1H8v1H4v-1H2v-2H1z"/>
    <path fill="#afbecd" d="M4 17h4v3H4zM17 17h4v3h-4z"/>
    <path fill="#1e3755" d="M5 18h2v1H5zM18 18h2v1h-2z"/>
    <path fill="#2fbe9c" d="M3 15h6v-4h5v5h2v-3h2v5H9v-2H3zM11 6h6v2h-6z"/>
    <path fill="#71f6bc" d="M12 5h4v1h2v1h-7V6h1zM9 11h4v2H9zM3 14h7v1H3zM16 13h3v3h-3z"/>
    <path fill="#ffc48e" d="M13 8h4v2h-4zM13 12h3v1h-3z"/>
    <path fill="#fff5c9" d="M19 13h2v2h-2zM12 5h2v1h-2z"/>`,
  cargo: `<path fill="#2b2036" d="M1 7h8v7H1z"/><path fill="#ffb452" d="M2 8h6v5H2z"/><path fill="#fff0b8" d="M4 8h2v3H4z"/>`,
  flats: `
    <path fill="#252944" d="M1 19h22v2H1zM4 19V9h6V4h9v15z"/>
    <path fill="#575880" d="M5 11h6v8H5zM11 6h6v13h-6z"/>
    <path fill="#8280a8" d="M4 9h6v1H4zM10 4h9v1h-9z"/>
    <path fill="#ffc780" d="M6 12h2v2H6zM12 7h2v2h-2zM15 11h1v2h-1zM12 15h2v2h-2z"/>`,
  towers: `
    <path fill="#232842" d="M1 19h22v2H1zM3 19V5h8v6h3V8h7v11z"/>
    <path fill="#595984" d="M4 7h6v12H4zM14 10h6v9h-6z"/>
    <path fill="#8a84ac" d="M3 5h8v1H3zM14 8h7v1h-7z"/>
    <path fill="#f3b3a5" d="M5 8h2v2H5zM8 11h1v2H8zM15 15h2v2h-2z"/>
    <path fill="#89c4d2" d="M5 15h2v2H5zM17 11h2v2h-2z"/>`,
  park: `
    <path fill="#232840" d="M2 19h21v2H2zM6 13h2v6H6zM15 11h2v8h-2z"/>
    <path fill="#326170" d="M3 10h2V8h4v2h2v5H3zM11 9h2V6h2V4h3v2h2v3h1v5H11z"/>
    <path fill="#6faa9c" d="M5 8h4v2H5zM3 10h3v2H3zM13 6h5v2h-5zM15 4h3v2h-3zM11 9h2v2h-2z"/>`,
  shop: `
    <path fill="#2b2947" d="M1 19h22v2H1zM3 8h18v11H3zM5 6h14v2H5z"/>
    <path fill="#9d7192" d="M3 9h18v3H3zM6 7h12v1H6z"/>
    <path fill="#6c6487" d="M5 13h14v6H5z"/>
    <path fill="#ffcf8b" d="M6 14h6v3H6zM15 14h2v5h-2z"/>
    <path fill="#e1a3a5" d="M5 9h3v3H5zM11 9h3v3h-3zM17 9h3v3h-3z"/>`,
};

function icon(name) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${art[name]}</svg>`;
}

const style = `
  :host { display:block; width:100%; max-width:420px; margin:auto; }
  * { box-sizing:border-box; }
  section {
    --mint:#71f6bc; --gold:#ffb452; --pink:#ff8c95;
    display:grid; gap:5px; padding:8px; border-radius:14px; background:#171a31; color:#fff5e5;
    box-shadow:inset 0 0 0 1px #505575;
    font:600 13px/1.1 system-ui,sans-serif; font-variant-numeric:tabular-nums;
    container-type:inline-size; user-select:none;
  }
  header, footer, .stats, time, .jam-key { display:flex; align-items:center; gap:6px; }
  header { height:28px; font-size:clamp(14px,5.6cqw,17px); font-weight:800; }
  svg { display:block; height:100%; flex:none; shape-rendering:crispEdges; }
  time {
    margin-left:auto; background:#101229; color:var(--mint); font-weight:750;
    padding:5px 8px; border-radius:7px; font-size:13px;
  }
  .stats { height:23px; font-size:12px; }
  .jam-key { height:23px; gap:2px; color:#ffb0b7; }
  .bar {
    position:relative; flex:1; height:11px; border:2px solid #0e1126; border-radius:5px;
    background:#2b304b; overflow:hidden; box-shadow:0 0 0 1px #4c5373; margin:0 3px;
  }
  .bar::after {
    content:""; position:absolute; inset:0;
    background:linear-gradient(to right,transparent calc(100% - 1px),#151931 0) 0 0 / calc(100% / var(--limit)) 100%;
  }
  .bar span { display:block; height:100%; background:var(--mint); transition:width .15s ease; }
  .low, .warn { color:var(--pink); }
  .low + .bar span { background:var(--pink); }
  footer { justify-content:center; height:18px; font-size:clamp(12px,4.2cqw,14px); color:#d5d9f9; }
  .good { color:var(--mint); }
  .map {
    display:grid; grid-template-columns:repeat(var(--w),1fr); grid-template-rows:repeat(var(--h),1fr);
    position:relative; isolation:isolate; height:248px; overflow:hidden;
    background:#0f1126; border-radius:9px; touch-action:manipulation;
  }
  button {
    appearance:none; padding:0; border:0; background:none; position:relative;
    display:grid; place-items:center; min-width:0; min-height:0;
    -webkit-tap-highlight-color:transparent;
  }
  button::before {
    content:""; position:absolute; inset:2px; border:1px solid #464967; border-radius:6px;
    background:linear-gradient(#333851,#262a46); box-shadow:inset 0 -3px #15193170;
  }
  button svg { position:absolute; width:85%; height:85%; opacity:.73; pointer-events:none; }
  button.visited svg { opacity:.28; }
  button.jam::before { border-color:#914860; background:repeating-linear-gradient(135deg,#4c2741 0 5px,#592b48 5px 10px); }
  button.jam svg, button.landmark svg { opacity:1; z-index:2; }
  button[aria-disabled=false] { cursor:pointer; }
  button[aria-disabled=false]::before { background:#23454d; border:2px solid var(--mint); }
  button.target::before { background:#684431; border:2px solid var(--gold); box-shadow:inset 0 0 10px #ffb4524d; }
  button.here::before { border-color:#409d91; background:#255d60; }
  button.here:not(.delivered) svg { visibility:hidden; }
  button.delivered::before { border:2px solid var(--mint); }
  button.delivered::after {
    content:"✓"; position:absolute; z-index:3; top:3px; right:3px; width:16px; height:16px;
    background:var(--mint); color:#122637; border-radius:50%; font:900 13px/16px system-ui;
  }
  button:focus-visible { outline:2px solid white; outline-offset:-2px; border-radius:7px; z-index:3; }
  @media (hover:hover) { button[aria-disabled=false]:hover::before { filter:brightness(1.35); } }
  .route, .rider { position:absolute; inset:0; width:100%; pointer-events:none; z-index:1; }
  .route { shape-rendering:auto; }
  .rider { width:calc(100% / var(--w)); height:calc(100% / var(--h)); z-index:4; transition:transform .13s ease-out; }
  .rider svg { position:absolute; width:100%; }
  .rider.left svg { transform:scaleX(-1); }
  @media (prefers-reduced-motion:reduce) { .rider, .bar span { transition:none; } }
`;

export default function mount(root, { level, seconds, finish }) {
  const rules = levels[level - 1];
  const { cols, rows, spare } = rules;
  const { start, parcel, home, traffic, best } = makeMap(rules);
  const limit = best + spare;
  let left = limit;
  let at = start;
  let carrying = false;
  let ended = false;
  let timer;

  const host = root.ownerDocument.createElement("div");
  const ui = host.attachShadow({ mode: "open" });
  ui.innerHTML = `
    <style>${style}</style>
    <section aria-label="Курьер">
      <header>${icon("parcel")}<span aria-live="polite">Заберите посылку</span><time role="timer"></time></header>
      <div class="map" role="group" aria-label="Карта. Нажмите соседний квартал или используйте стрелки."
           style="--w:${cols};--h:${rows}">
        <svg class="route" viewBox="0 0 ${cols * 40} ${rows * 40}" preserveAspectRatio="none" aria-hidden="true">
          <polyline fill="none" stroke="#71f6bc" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 7"/>
        </svg>
        <div class="rider">${icon("rider")}</div>
      </div>
      <div class="stats">
        <span class="moves"></span>
        <div class="bar" aria-hidden="true" style="--limit:${limit}"><span></span></div>
        <span class="jam-key">${icon("car")}Пробка</span>
      </div>
      <footer role="status"></footer>
    </section>`;
  root.append(host);

  const board = ui.querySelector(".map");
  const title = ui.querySelector("header span");
  const time = ui.querySelector("time");
  const hint = ui.querySelector("footer");
  const rider = ui.querySelector(".rider");
  const path = ui.querySelector("polyline");
  const moves = ui.querySelector(".moves");
  const meter = ui.querySelector(".bar span");
  const squares = Array.from({ length: rows * cols }, (_, i) => {
    const button = root.ownerDocument.createElement("button");
    button.type = "button";
    button.value = i;
    const x = i % cols, y = Math.floor(i / cols);
    const place = ["flats", "shop", "park", "towers"][(x + 2 * y + Math.floor(y / 2) + parcel) % 4];
    button.innerHTML = icon(traffic.has(i) ? "car" : i === parcel ? "parcel" : i === home ? "home" : place);
    button.classList.toggle("jam", traffic.has(i));
    button.classList.toggle("landmark", i === parcel || i === home);
    board.append(button);
    return button;
  });

  function tell(message, tone = "") {
    hint.textContent = message;
    hint.className = tone;
  }

  function draw() {
    const x = at % cols, y = Math.floor(at / cols);
    rider.style.transform = `translate(${x * 100}%,${y * 100}%)`;
    squares[at].classList.add("visited");
    moves.textContent = `Ходы: ${left} / ${limit}`;
    moves.classList.toggle("low", left <= 3 && !ended);
    meter.style.width = `${100 * left / limit}%`;
    squares.forEach((button, i) => {
      const target = !ended && i === (carrying ? home : parcel);
      const canMove = !ended && !traffic.has(i) && distance(i, at, cols) === 1;
      button.tabIndex = canMove ? 0 : -1;
      button.setAttribute("aria-disabled", String(!canMove));
      button.classList.toggle("here", i === at);
      button.classList.toggle("target", target);
      const place = traffic.has(i) ? "пробка" : i === at ? "курьер" : i === home ? "дом" :
        i === parcel && !carrying ? "посылка" : "квартал";
      button.setAttribute("aria-label", `Ряд ${1 + Math.floor(i / cols)}, столбец ${1 + i % cols}: ${place}${target ? ", цель" : ""}`);
    });
  }

  function stop() {
    ended = true;
    clearTimeout(timer);
    board.removeEventListener("click", click);
    board.removeEventListener("keydown", key);
  }

  function end(delivered) {
    if (ended) return;
    stop();
    draw();
    if (delivered) {
      rider.hidden = true;
      squares[home].classList.add("delivered");
      squares[home].setAttribute("aria-label", "Дом: посылка доставлена");
    }
    title.textContent = delivered ? "Доставлено!" : left ? "Время вышло" : "Ходы кончились";
    // Половина за доставку, вторая половина — за сэкономленные ходы.
    const score = delivered ? 0.5 + 0.5 * left / spare : 0;
    tell(delivered ? `За маршрут: ${Math.round(score * 100)} из 100` : "Заказ не доставлен", delivered ? "good" : "warn");
    finish(score);
  }

  const deadline = performance.now() + seconds * 1000;
  function tick() {
    if (ended) return;
    const ms = deadline - performance.now();
    const sec = Math.max(0, Math.ceil(ms / 1000));
    time.textContent = `00:${String(sec).padStart(2, "0")}`;
    time.classList.toggle("warn", sec <= 5);
    if (!sec) end(false);
    else timer = setTimeout(tick, Math.ceil(ms - (sec - 1) * 1000));
  }

  function move(next) {
    if (ended) return;
    if (performance.now() >= deadline) return tick();
    if (!squares[next] || distance(at, next, cols) !== 1) return tell("Только на соседний квартал", "warn");
    if (traffic.has(next)) return tell("Пробка! Её нужно объехать", "warn");

    if (Math.abs(next - at) === 1) rider.classList.toggle("left", next < at);
    at = next;
    left--;
    path.setAttribute("points", `${path.getAttribute("points")} ${point(at)}`);
    tell("Меньше ходов — больше очков");
    if (carrying && at === home) return end(true);
    if (left === 0) return end(false);
    if (!carrying && at === parcel) {
      carrying = true;
      squares[parcel].replaceChildren();
      squares[parcel].classList.remove("landmark");
      rider.insertAdjacentHTML("beforeend", icon("cargo"));
      ui.querySelector("header svg").outerHTML = icon("home");
      title.textContent = "Доставьте к дому";
      tell("Посылка с вами. Теперь к дому!", "good");
    } else if (at === home) {
      tell("Сначала заберите посылку", "warn");
    }
    draw();
  }

  function point(i) {
    return `${(i % cols) * 40 + 20},${Math.floor(i / cols) * 40 + 20}`;
  }
  function click(event) {
    const button = event.target.closest("button");
    if (button) move(Number(button.value));
  }
  function key(event) {
    const step = { ArrowUp: -cols, ArrowDown: cols, ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    move(at + step);
    if (!ended) squares[at].focus({ preventScroll: true });
  }

  path.setAttribute("points", point(at));
  tell("Нажмите на соседний квартал");
  draw();
  board.addEventListener("click", click);
  board.addEventListener("keydown", key);
  tick();

  return () => {
    stop();
    host.remove();
  };
}
