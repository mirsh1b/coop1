// A tile is a bit mask of its contacts, clockwise from the top.
const N = 1, E = 2, S = 4, W = 8;
const sides = [N, E, S, W];
const point = { [N]: '24 0', [E]: '48 24', [S]: '24 48', [W]: '0 24' };
const sideName = { [N]: 'сверху', [E]: 'справа', [S]: 'снизу', [W]: 'слева' };
const rotate = mask => ((mask << 1) & 15) | (mask >> 3);
const opposite = side => rotate(rotate(side));
const pick = list => list[Math.floor(Math.random() * list.length)];

function neighbor(i, side, size) {
  if (side === E) return i % size === size - 1 ? -1 : i + 1;
  if (side === W) return i % size === 0 ? -1 : i - 1;
  return side === N ? i - size : i + size;
}

// Start with a path to the opposite corner. On larger boards replace short
// stretches with detours around unused squares, never crossing another wire.
function route(size) {
  const end = size * size - 1;
  const path = [0];
  while (path.at(-1) !== end) {
    const at = path.at(-1);
    const options = [neighbor(at, E, size), neighbor(at, S, size)];
    path.push(pick(options.filter(i => i >= 0 && i <= end)));
  }
  for (let bend = 0; bend < size - 3; bend++) {
    const options = [];
    for (let k = 1; k < path.length; k++) {
      const a = path[k - 1], b = path[k];
      const offset = Math.abs(b - a) === 1 ? [N, S] : [W, E];
      for (const side of offset) {
        const x = neighbor(a, side, size), y = neighbor(b, side, size);
        if (x >= 0 && x <= end && y >= 0 && y <= end && !path.includes(x) && !path.includes(y)) {
          options.push([k, x, y]);
        }
      }
    }
    if (!options.length) break;
    const [k, x, y] = pick(options);
    path.splice(k, 0, x, y);
  }
  return path;
}

function puzzle(size) {
  const wires = Array.from({ length: size * size }, () =>
    pick([N | S, E | W, N | E, E | S, S | W, W | N]));
  const path = route(size);
  const last = path.length - 1;
  for (let k = 0; k <= last; k++) {
    const i = path[k];
    const contact = target => sides.find(side => neighbor(i, side, size) === target);
    const input = k ? contact(path[k - 1]) : 0;
    const output = k < last ? contact(path[k + 1]) : 0;
    const solved = input | output;

    // Fixed terminals and a live first wire teach the colour cue. Break the
    // next contact AND the chip input, so no board starts solved or one tap away.
    if (k < 2 || k === last) {
      wires[i] = solved;
    } else {
      const blocked = k === 2 ? input : k === last - 1 ? output : 0;
      const turns = [solved, rotate(solved), opposite(solved), rotate(opposite(solved))];
      wires[i] = pick(turns.filter(mask => !(mask & blocked)));
    }
  }
  return wires;
}

// Walk only reciprocal contacts, not the generated solution. A shortcut
// through the spare tiles is a valid repair too.
function powered(wires, size) {
  const live = new Set([0]);
  let at = 0, entry = 0;
  while (wires[at] !== entry) {
    const exit = wires[at] ^ entry;
    const next = neighbor(at, exit, size);
    entry = opposite(exit);
    if (live.has(next) || !(wires[next] & entry)) break;
    live.add(next);
    at = next;
  }
  return live;
}

const battery = `
  <path fill="#101426" d="M9 13H35V18H39V30H35V35H9Z"/>
  <path fill="#ffb452" d="M11 15H33V20H37V28H33V33H11Z"/>
  <path fill="#302537" d="M14 18H30V30H14Z"/>
  <path fill="#71f6bc" d="M16 20H19V28H16ZM21 20H24V28H21ZM26 20H28V28H26Z"/>`;
const chip = `
  <path stroke="currentColor" stroke-width="3" d="M15 7V41M24 7V41M33 7V41M7 15H41M7 24H41M7 33H41"/>
  <path fill="#101426" stroke="currentColor" stroke-width="2" d="M12 12H36V36H12Z"/>
  <path fill="currentColor" d="M24 16H30L25 22H30L20 33L22 26H18Z"/>`;

function sprite(mask, icon) {
  const d = sides.filter(side => mask & side).map(side => 'M24 24L' + point[side]).join('');
  return `<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
    <g fill="none" stroke-linecap="square">
      <path d="${d}" stroke="#0f1427" stroke-width="12"/>
      <path d="${d}" stroke="currentColor" stroke-width="7"/>
      <path d="${d}" stroke="#fff" stroke-opacity=".28" stroke-width="1.5"/>
    </g>
    ${icon || '<circle cx="24" cy="24" r="4.5" stroke="currentColor" stroke-width="2.5" fill="#14182b"/>'}
  </svg>`;
}

const styles = `
.lm-repair {
  box-sizing:border-box; width:100%; max-width:308px; margin:0 auto; padding:8px;
  background:#171a31; color:#fff5e5; border:1px solid #525574; border-radius:14px;
  text-align:left; font:600 12px/16px system-ui,sans-serif; font-variant-numeric:tabular-nums;
}
.lm-repair .lr-row {display:flex; align-items:center; gap:7px; justify-content:space-between}
.lm-repair .lr-title {font-size:16px; line-height:24px; font-weight:800; letter-spacing:-.3px}
.lm-repair .lr-level {display:flex; gap:2px; align-items:end; margin-right:auto}
.lm-repair .lr-level i {display:block; width:4px; background:#4d5271; border-radius:1px}
.lm-repair .lr-level .lr-on {background:#ffb452}
.lm-repair .lr-clock {
  padding:0 7px; color:#71f6bc; font:bold 15px/23px monospace;
  border-radius:6px; background:#0f1123; box-shadow:inset 0 0 0 1px #343953;
}
.lm-repair .lr-warn {color:#ffb452}
.lm-repair .lr-hint {margin-top:2px; color:#cdd0e9}
.lm-repair .lr-board {
  display:grid; grid-template-columns:repeat(var(--lr-size),1fr);
  grid-template-rows:repeat(var(--lr-size),1fr);
  width:100%; aspect-ratio:1; max-width:256px; margin:8px auto;
  box-sizing:border-box; padding:3px; border-radius:10px;
  background:#0d1021; box-shadow:0 0 0 1px #454968;
}
.lm-repair .lr-tile {
  all:unset; display:block; position:relative; box-sizing:border-box; min-width:0; overflow:hidden;
  border-radius:7px; color:#aab1d1; background:linear-gradient(#333958,#262a46);
  box-shadow:inset 0 0 0 1px #11142a,inset 0 2px 0 #515979,inset 0 -3px 0 #1c2035;
  user-select:none; -webkit-user-select:none; -webkit-tap-highlight-color:transparent;
}
.lm-repair .lr-tile svg {
  display:block; position:absolute; inset:0; width:100%; height:100%;
  pointer-events:none; transition:transform 120ms ease-out;
}
.lm-repair .lr-live {
  color:#71f6bc; background:linear-gradient(#1b494b,#173338);
  box-shadow:inset 0 0 0 1px #11142a,inset 0 2px 0 #398679,inset 0 -3px 0 #132c34;
}
.lm-repair .lr-end {background:#101426; box-shadow:inset 0 0 0 2px #434968}
.lm-repair .lr-end.lr-live {box-shadow:inset 0 0 0 2px #367664}
.lm-repair button.lr-tile:enabled {cursor:pointer; touch-action:manipulation}
.lm-repair button.lr-tile:active {filter:brightness(.85)}
.lm-repair button.lr-tile:focus-visible {outline:2px solid #ffb452; outline-offset:-3px; z-index:1}
.lm-repair .lr-foot {color:#cdd0e9; line-height:18px}
.lm-repair .lr-state {color:#ffb452}
.lm-repair .lr-solved {color:#71f6bc}
@media (hover:hover) { .lm-repair button.lr-tile:enabled:hover {filter:brightness(1.25)} }
@media (prefers-reduced-motion:reduce) { .lm-repair .lr-tile svg {transition:none} }
`;

export default function mount(root, { level, seconds, finish }) {
  if (![1, 2, 3].includes(level)) level = 1;
  const size = level + 2;
  const wires = puzzle(size);
  const end = wires.length - 1;
  const panel = root.ownerDocument.createElement('section');
  panel.className = 'lm-repair';
  panel.setAttribute('aria-label', 'Ремонт электроники');
  panel.innerHTML = `
    <style>${styles}</style>
    <div class="lr-row">
      <span class="lr-title">Подай ток на плату</span>
      <span class="lr-level" role="img" aria-label="Сложность ${level} из 3">
        ${[1, 2, 3].map(n => `<i class="${level >= n ? 'lr-on' : ''}" style="height:${4 * n}px"></i>`).join('')}
      </span>
      <span class="lr-clock" role="timer"></span>
    </div>
    <div class="lr-hint">Нажми на провод, чтобы повернуть</div>
    <div class="lr-board" role="group" aria-label="Цепь от батареи к плате" style="--lr-size:${size}">
      ${wires.map((mask, i) => {
        if (i === 0 || i === end) return `<div class="lr-tile lr-end" role="img">${sprite(mask, i ? chip : battery)}</div>`;
        return `<button type="button" class="lr-tile" data-cell="${i}">${sprite(mask)}</button>`;
      }).join('')}
    </div>
    <div class="lr-row lr-foot">
      <span class="lr-state" role="status">Цепь разомкнута</span>
      <span>Поворотов: <span class="lr-count">0</span></span>
    </div>`;
  const board = panel.querySelector('.lr-board');
  const clock = panel.querySelector('.lr-clock');
  const state = panel.querySelector('.lr-state');
  const counter = panel.querySelector('.lr-count');
  const rotations = wires.map(() => 0);
  let turns = 0, done = false, timer;

  function paint() {
    const live = powered(wires, size);
    wires.forEach((mask, i) => {
      const cell = board.children[i];
      const name = i === 0 ? 'Батарея' : i === end ? 'Плата' : 'Провод';
      const contacts = sides.filter(s => mask & s).map(s => sideName[s]).join(', ');
      const power = live.has(i) ? 'под током' : 'без тока';
      cell.classList.toggle('lr-live', live.has(i));
      cell.setAttribute('aria-label',
        `${name}, ряд ${Math.floor(i / size) + 1}, столбец ${i % size + 1}. Контакты: ${contacts}. ${power}.`);
    });
    return live.has(end);
  }

  function stop() {
    done = true;
    clearTimeout(timer);
    board.removeEventListener('click', turn);
  }

  function complete(won) {
    if (done) return;
    stop();
    for (const button of board.querySelectorAll('button')) button.disabled = true;
    state.textContent = won ? 'Есть контакт!' : 'Время вышло';
    state.classList.toggle('lr-solved', won);
    finish(won ? 1 : 0);
  }

  function turn(event) {
    const cell = event.target.closest('button[data-cell]');
    if (!cell || done) return;
    if (performance.now() >= deadline) return tick();
    const i = Number(cell.dataset.cell);
    wires[i] = rotate(wires[i]);
    cell.firstElementChild.style.transform = `rotate(${++rotations[i] * 90}deg)`;
    counter.textContent = String(++turns);
    if (paint()) complete(true);
  }

  function tick() {
    if (done) return;
    const ms = Math.max(0, deadline - performance.now());
    const left = Math.ceil(ms / 1000);
    clock.textContent = '00:' + String(left).padStart(2, '0');
    clock.classList.toggle('lr-warn', left <= 5);
    if (!left) return complete(false);
    timer = setTimeout(tick, Math.ceil(ms - (left - 1) * 1000));
  }

  paint();
  board.addEventListener('click', turn);
  root.appendChild(panel);
  const deadline = performance.now() + seconds * 1000;
  tick();
  return () => {
    stop();
    panel.remove();
  };
}
