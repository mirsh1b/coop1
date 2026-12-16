// A read-only skin over the real balance. Keep animation state off the snapshots.
const milestones = [100_000, 250_000, 500_000, 1_000_000];
const palette = ["#ffb452", "#ffe4a0", "#71f6bc", "#fff5e5", "#c5a5ff"];
const interval = 1000 / 30;
const deltaTime = 890; // ms; after this point only the native HUD remains
const saluteTime = 840;

const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
const money = value => Number.isSafeInteger(value) ? value : null;
const ease = t => 1 - (1 - clamp(t, 0, 1)) ** 3;
const set = (node, props) => Object.assign(node.style, props);

function label(node, text) {
  if (node.textContent !== text) node.textContent = text;
}

function pixel(ctx, ink, x, y, w, h) {
  ctx.fillStyle = ink;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}

function coin(ctx, x, y, thin, earn) {
  const rim = earn ? "#613d2a" : "#6e4534";
  pixel(ctx, rim, x + 1, y - 3, 3, 7);
  pixel(ctx, rim, x, y - 2, 5, 5);
  pixel(ctx, earn ? "#ffc566" : "#ff9d67", x + (thin ? 2 : 1), y - 2, thin ? 1 : 3, 5);
  pixel(ctx, "#fff0a8", x + 2, y - 2, 1, 2);
}

function cashbox(ctx, x, y, color, small) {
  if (small) {
    pixel(ctx, "#121429", x - 5, y - 1, 10, 7);
    pixel(ctx, color, x - 4, y, 8, 2);
    pixel(ctx, "#9d764d", x - 4, y + 3, 8, 2);
    return;
  }
  pixel(ctx, "#121429", x - 8, y - 3, 16, 11);
  pixel(ctx, "#563e39", x - 7, y, 14, 7);
  pixel(ctx, color, x - 7, y - 2, 14, 2);
  pixel(ctx, "#ffe4a0", x - 1, y + 2, 2, 2);
}

export default function mount(root, initial) {
  const doc = root.ownerDocument;
  const win = doc.defaultView;
  const motion = win.matchMedia?.("(prefers-reduced-motion: reduce)");
  const format = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 });
  const rubles = n => format.format(n) + " ₽";
  const stage = doc.createElement("div");
  const counter = doc.createElement("span");
  const canvas = doc.createElement("canvas");
  const delta = doc.createElement("span");
  const milestone = doc.createElement("span");
  const ctx = canvas.getContext("2d");
  const common = {
    position: "absolute", boxSizing: "border-box", pointerEvents: "none",
    whiteSpace: "nowrap", userSelect: "none", overflow: "hidden",
    fontVariantNumeric: "tabular-nums", textAlign: "center",
  };
  stage.setAttribute("aria-hidden", "true");
  stage.dataset.rewardsLayer = "";
  counter.dataset.rewardsCounter = "";
  delta.dataset.rewardsDelta = "";
  milestone.dataset.rewardsMilestone = "";
  set(stage, {
    position: "absolute", inset: "0", overflow: "hidden", pointerEvents: "none",
    userSelect: "none", contain: "layout paint",
  });
  set(counter, {
    ...common, display: "grid", placeItems: "center",
    color: "#71f6bc", background: "#121429",
  });
  set(canvas, {
    position: "absolute", pointerEvents: "none", imageRendering: "pixelated",
  });
  for (const badge of [delta, milestone]) {
    set(badge, {
      ...common, font: "700 11px/1.2 'Segoe UI', sans-serif",
      width: "max-content", padding: "2px 6px", color: "#fff5e5",
      background: "#171a31", textShadow: "0 1px #080919",
    });
  }
  stage.append(counter, canvas, delta, milestone);
  root.append(stage);

  let last = money(initial?.money);
  let visual = last;
  let muted = Boolean(initial?.paused || initial?.reduced);
  let disposed = false;
  let change = null;
  let crossing = null;
  let raf = 0;
  let painted = -Infinity;
  let lastBox = null;
  const reached = new Set(milestones.filter(value => last !== null && last >= value));

  if (last !== null) label(counter, rubles(last));
  stage.hidden = true;

  const suppress = () => muted || motion?.matches || doc.hidden;
  function settle() {
    if (raf) win.cancelAnimationFrame(raf);
    raf = 0;
    visual = last;
    change = crossing = null;
    lastBox = null;
    stage.hidden = true;
    if (last !== null) label(counter, rubles(last));
  }

  function visibility() {
    if (suppress()) settle();
  }

  function draw(now) {
    if (change && now - change.at >= deltaTime) change = null;
    if (crossing && now - crossing.at >= saluteTime) crossing = null;
    if (!change && !crossing) {
      settle();
      return;
    }

    const balance = doc.getElementById("balance");
    const box = balance?.getBoundingClientRect();
    const area = root.getBoundingClientRect();
    if (!box || !box.width || !box.height || box.bottom <= area.top ||
        box.top >= area.bottom || box.right <= area.left || box.left >= area.right) {
      stage.hidden = true;
      return;
    }
    const x = box.left - area.left;
    const y = box.top - area.top;
    const w = Math.ceil(box.width);
    const h = Math.ceil(box.height);
    const compact = area.width <= 800 || area.width / area.height < 1.2 ||
      area.bottom - box.bottom < 64;
    const age = change ? Math.max(0, now - change.at) : deltaTime;
    const elapsed = crossing ? Math.max(0, now - crossing.at) : saluteTime;
    const earn = !change || change.by > 0;
    const hue = earn ? "#71f6bc" : "#ffb452";
    const showMilestone = Boolean(crossing && (!compact || !change || elapsed > 490));
    const showDelta = Boolean(change) && (!compact || !showMilestone);
    const dt = change ? ease(age / change.countTime) : 1;
    visual = change ? Math.round(change.from + (change.to - change.from) * dt) : last;
    stage.hidden = false;
    counter.style.display = compact || dt < 1 ? "grid" : "none";
    canvas.hidden = !ctx;
    delta.hidden = !showDelta;
    milestone.hidden = !showMilestone;
    const display = rubles(visual);
    label(counter, display);
    const boxKey = [x, y, w, h, compact].join(":");
    if (lastBox?.key !== boxKey || lastBox.node !== balance) {
      const shown = win.getComputedStyle(balance);
      const fontSize = Number.parseFloat(shown.fontSize) || 16;
      const nominal = compact ? Math.max(9, Math.min(fontSize - 2, h * 0.53)) : fontSize;
      set(counter, {
        left: x + "px", top: y + "px", width: box.width + "px", height: box.height + "px",
        borderRadius: shown.borderRadius,
        background: shown.backgroundColor === "rgba(0, 0, 0, 0)" ? "#121429" : shown.backgroundColor,
        fontFamily: shown.fontFamily, fontWeight: shown.fontWeight,
        fontSize: nominal + "px",
        lineHeight: "1.1",
        paddingBottom: compact ? Math.round(h * 0.33) + "px" : "0",
      });
      const height = compact ? h : 64;
      if (canvas.width !== w || canvas.height !== height) {
        canvas.width = w;
        canvas.height = height;
        if (ctx) ctx.imageSmoothingEnabled = false;
      }
      set(canvas, {
        left: x + "px", top: (compact ? y : y + h + 1) + "px",
        width: w + "px", height: height + "px",
      });
      lastBox = { key: boxKey, node: balance, nominal, fit: null };
    }
    if (ctx && counter.style.display !== "none" && lastBox.fit !== display) {
      const nominal = lastBox.nominal;
      ctx.font = counter.style.fontWeight + " " + nominal + "px " + counter.style.fontFamily;
      const textWidth = ctx.measureText(display).width;
      const available = Math.max(1, w - (compact ? 17 : 6));
      counter.style.fontSize = Math.max(7, nominal * Math.min(1, available / Math.max(1, textWidth))) + "px";
      lastBox.fit = display;
    }
    counter.style.color = hue;

    const badge = (node, ink, top, opacity) => {
      set(node, {
        left: (x + box.width / 2) + "px", top: top + "px",
        transform: "translateX(-50%)", maxWidth: w + "px",
        padding: compact ? "0 2px" : "2px 6px",
        lineHeight: compact ? "1" : "1.2",
        fontSize: (compact ? clamp(Math.round(h * 0.36), 8, 11) : 11) + "px",
        color: ink, opacity: String(clamp(opacity, 0, 1)),
        boxShadow: compact ? "none" : "0 2px #090b19, inset 0 -1px " + ink,
      });
    };
    if (showDelta) {
      const exit = age > deltaTime - 185 ? (deltaTime - age) / 185 : 1;
      badge(delta, hue, compact ? y + h * 0.6 : y + h + 25 - Math.min(7, age / 45), exit);
    }
    if (showMilestone) {
      badge(milestone, "#ffda85", compact ? y + h * 0.6 : y + h + 44, (saluteTime - elapsed) / 190);
    }

    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const originX = compact ? w - 7 : w / 2;
    const originY = compact ? Math.min(6, h / 4) : 8;
    if (change && age < 620 && w >= 34) {
      ctx.globalAlpha = Math.min(1, (620 - age) / 110);
      cashbox(ctx, originX, originY, hue, compact);
      const count = compact ? (Math.abs(change.by) < 1900 ? 2 : 3) :
        clamp(2 + Math.floor(Math.log10(Math.abs(change.by) + 1)), 3, 6);
      for (let i = 0; i < count; ++i) {
        const t = (age - i * 31) / 400;
        if (t <= 0 || t >= 1) continue;
        const p = earn ? 1 - ease(t) : ease(t);
        const dx = compact ? -(i % 2 + 1) * 2 : ((i % 2) * 2 - 1) * (i + 2) * Math.min(6, w / 17);
        const arc = compact ? (h - 10) * p : 42 * p - 28 * p * (1 - p);
        coin(ctx, originX + dx * p - 2, originY + arc, Math.floor(t * 11 + i) % 4 === 1, earn);
      }
    }
    if (crossing && w >= 34) {
      const level = milestones.indexOf(crossing.value);
      const count = compact ? 9 : 13 + level * 2;
      for (let i = 0; i < count; ++i) {
        const t = (elapsed - (i % 5) * 26) / 710;
        if (t < 0 || t >= 1) continue;
        const sign = i % 2 ? 1 : -1;
        const spread = ((i * 43) % 23) / 22;
        const cx = compact ? (sign > 0 ? w - 3 : 3) + sign * (spread * 3 - 1) :
          originX + sign * ease(t) * (w * (0.28 + spread * 0.16));
        const cy = compact ? 1 + ease(t) * (h - 4) : 12 - (20 + spread * 24) * t + 62 * t * t;
        const ink = palette[(i + level) % palette.length];
        ctx.globalAlpha = Math.min(1, (1 - t) * 2.2);
        pixel(ctx, ink, cx, cy, i % 3 === 0 ? 2 : 3, i % 3 === 0 ? 3 : 2);
        if (!compact && i % 4 === 0) pixel(ctx, ink, cx - 1, cy + 1, 4, 1);
      }
    }
    ctx.globalAlpha = 1;
  }

  function loop() {
    raf = 0;
    const now = win.performance.now();
    if (disposed || suppress()) {
      settle();
      return;
    }
    if (now - painted >= interval - 0.32) {
      painted = now;
      draw(now);
    }
    if (change || crossing) raf = win.requestAnimationFrame(loop);
  }

  function update(next, prev) {
    if (disposed) return;
    muted = Boolean(next?.paused || next?.reduced);
    const to = money(next?.money);
    const from = last;
    last = to;
    if (to === null) {
      settle();
      return;
    }
    if (to === from) {
      if (suppress()) settle();
      return;
    }

    // Rebase silently when a new room or nonconsecutive snapshot replaces the source.
    const chained = from !== null && from === money(prev?.money);
    const crossed = milestones.filter(value => to >= value && !reached.has(value));
    for (const value of crossed) reached.add(value);
    if (!chained || suppress()) {
      settle();
      return;
    }

    const by = to - from;
    const now = win.performance.now();
    change = {
      from: visual ?? from, to, by, at: now,
      countTime: clamp(350 + Math.log10(Math.abs(by) + 1) * 48, 390, 650),
    };
    label(delta, (by > 0 ? "+" : "−") + rubles(Math.abs(by)));
    if (by > 0 && crossed.length) {
      const value = crossed.at(-1);
      crossing = { value, at: now };
      label(milestone, "✦ " + rubles(value));
    }
    if (!raf) {
      painted = now;
      draw(now);
      raf = win.requestAnimationFrame(loop);
    }
  }

  doc.addEventListener("visibilitychange", visibility);
  motion?.addEventListener("change", visibility);
  return {
    update,
    destroy() {
      if (disposed) return;
      disposed = true;
      settle();
      doc.removeEventListener("visibilitychange", visibility);
      motion?.removeEventListener("change", visibility);
      stage.remove();
    },
  };
}
