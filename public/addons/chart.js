// Контракт v1: один снимок истории; при поступлении новой цены перемонтировать.
export default function mount(root, prices) {
  const values = prices.slice();
  const last = values.length - 1;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const change = (values[last] - values[0]) / values[0];
  const tint = change > 0 ? '#71f6bc' : change < 0 ? '#ff929e' : '#c1c6ff';

  const rubles = new Intl.NumberFormat('ru-RU', {
    style: 'currency', currency: 'RUB', maximumFractionDigits: 0
  });
  const compact = new Intl.NumberFormat('ru-RU', {
    notation: 'compact', maximumSignificantDigits: 3
  });
  const percent = new Intl.NumberFormat('ru-RU', {
    style: 'percent', signDisplay: 'exceptZero',
    ...(change >= 100 ? {notation: 'compact', maximumSignificantDigits: 3} : {minimumFractionDigits: 2})
  });

  // При очень больших суммах оставляем точное значение в подсказке и для скринридера.
  function showAmount(node, value, limit = 1e7) {
    const exact = rubles.format(value);
    node.textContent = value < limit ? exact : compact.format(value) + ' ₽';
    if (value >= limit) {
      node.title = exact;
      node.setAttribute('aria-label', exact);
    } else {
      node.removeAttribute('title');
      node.removeAttribute('aria-label');
    }
  }

  // Кадр и курсор используют одну шкалу 0…100. Размер SVG меняется вместе с телефоном.
  const x = i => last ? 100 * i / last : 50;
  const y = price => min === max ? 50 : 11 + 78 * (max - price) / (max - min);

  const host = root.ownerDocument.createElement('div');
  const view = host.attachShadow({mode: 'open'});
  view.innerHTML = `
    <style>
      :host { display:block; min-width:0; width:100%; }
      .card {
        box-sizing:border-box; height:166px; padding:8px 11px 9px;
        display:grid; grid-template-rows:41px 1fr 18px; gap:7px;
        color:#fff5e5; background:linear-gradient(#242743,#171a31 70%);
        border:1px solid #52567b; border-radius:14px;
        box-shadow:inset 0 1px #373b5b,inset 0 -3px #101226;
        font:600 12px/1.2 system-ui,sans-serif; font-variant-numeric:tabular-nums;
        white-space:nowrap; user-select:none;
      }
      .row { display:flex; align-items:center; justify-content:space-between; }
      .label { font-size:11px; color:#c6c9e6; }
      .now::before {
        content:""; display:inline-block; width:6px; height:6px;
        background:var(--pin); margin:0 6px 1px 0;
      }
      .price { display:block; font-size:21px; font-weight:800; }
      .large .price { font-size:17px; }
      .large .delta { font-size:12px; }
      .large .range b { font-size:12px; }
      .period { text-align:right; }
      .delta {
        display:block; padding:3px 7px; margin-top:2px; font-size:14px;
        color:var(--trend); background:#121528; border-radius:6px;
      }
      .plot {
        position:relative; border-radius:8px; color:var(--trend);
        background:#13162c; box-shadow:inset 0 1px 2px #090b19;
      }
      /* Половина ширины ползунка по краям: крайние точки совпадают с его ходом. */
      .track {
        position:absolute; inset:0 8px; pointer-events:none;
        background:linear-gradient(90deg,#363955 1px,transparent 1px) 0 0/25% 100%,
                   linear-gradient(#363955 1px,transparent 1px) 0 50%/100% 33.333%;
      }
      svg { display:block; width:100%; height:100%; }
      .cursor { position:absolute; inset:0 auto 0 var(--x); }
      .past .cursor { border-left:1px dashed #ffb452bb; }
      .pin, .end {
        position:absolute; transform:translate(-50%,-50%); border-radius:50%;
        width:6px; height:6px; background:currentColor;
      }
      .end { left:100%; border:1px solid #13162c; }
      .pin {
        top:var(--y); background:var(--pin); border:2px solid #fff5e5;
        box-shadow:0 0 0 2px #13162c;
      }
      input {
        position:absolute; inset:0; width:100%; height:100%; margin:0;
        appearance:none; opacity:0; cursor:crosshair; touch-action:pan-y pinch-zoom;
      }
      input::-webkit-slider-thumb { appearance:none; width:16px; height:16px; }
      input::-moz-range-thumb { border:0; width:16px; height:16px; }
      input:focus-visible + .track { outline:2px solid #ffb452; outline-offset:2px; }
      .range b { margin-left:2px; font-size:13px; }
    </style>
    <div class="card" role="group" aria-label="График цен" lang="ru" dir="ltr">
      <div class="row">
        <div><span class="label now"></span><b class="price"></b></div>
        <div class="period"><span class="label">За период</span><b class="delta"></b></div>
      </div>
      <div class="plot">
        <input type="range" min="1" step="1" aria-label="История цен">
        <div class="track" aria-hidden="true">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            <linearGradient id="fade" x2="0" y2="1">
              <stop stop-color="currentColor" stop-opacity=".32" />
              <stop offset="1" stop-color="currentColor" stop-opacity="0" />
            </linearGradient>
            <path fill="url(#fade)" />
            <polyline fill="none" stroke="currentColor" stroke-width="2.5"
              stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke" />
          </svg>
          <div class="end"></div>
          <div class="cursor"><div class="pin"></div></div>
        </div>
      </div>
      <div class="row range">
        <span><span class="label">Мин.</span> <b class="min"></b></span>
        <span><span class="label">Макс.</span> <b class="max"></b></span>
      </div>
    </div>`;

  const find = selector => view.querySelector(selector);
  const card = find('.card');
  const input = find('input');
  const track = find('.track');
  const label = find('.now');
  const price = find('.price');
  card.style.setProperty('--trend', tint);
  card.classList.toggle('large', max >= 1e7);
  showAmount(find('.min'), min);
  showAmount(find('.max'), max);
  find('.delta').textContent = change && Math.abs(change) < 0.00005
    ? (change > 0 ? '↑' : '↓') + ' <0,01 %' : percent.format(change);

  function select(index) {
    const current = index === last;
    const value = values[index];
    card.classList.toggle('past', !current);
    card.style.setProperty('--pin', current ? tint : '#ffb452');
    card.style.setProperty('--x', x(index) + '%');
    card.style.setProperty('--y', y(value) + '%');
    label.textContent = current ? 'Сейчас' : `Точка ${index + 1} из ${values.length}`;
    showAmount(price, value, 1e10);
    input.value = index + 1;
    input.setAttribute('aria-valuetext', `${index + 1} из ${values.length}, ${rubles.format(value)}`);
  }

  if (last) {
    const points = values.map((value, i) => x(i) + ',' + y(value)).join(' ');
    find('polyline').setAttribute('points', points);
    find('path').setAttribute('d', 'M' + points + ' L100,100 0,100 Z');
    find('.end').style.top = y(values[last]) + '%';

    // Нативный ползунок обрабатывает касания, перетаскивание и клавиатуру.
    // Мышью можно также просматривать историю без нажатия кнопки.
    input.max = values.length;
    input.oninput = () => select(input.valueAsNumber - 1);
    input.onpointermove = event => {
      if (event.pointerType !== 'mouse' || event.buttons) return;
      const {left, width} = track.getBoundingClientRect();
      if (!width) return;
      const ratio = Math.max(0, Math.min(1, (event.clientX - left) / width));
      const index = Math.round(ratio * last);
      if (index + 1 !== input.valueAsNumber) select(index);
    };
    input.onpointerleave = event => {
      if (event.pointerType === 'mouse' && !event.buttons) select(last);
    };
    input.onblur = () => select(last);
  } else {
    input.remove();
    find('.end').remove();
  }
  select(last);
  root.append(host);

  return () => {
    input.oninput = input.onpointermove = input.onpointerleave = input.onblur = null;
    host.remove();
  };
}
