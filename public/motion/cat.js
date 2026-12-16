// The starter already has a cat. Move small areas of those very pixels;
// don't stick a new sprite over the rug or fetch another image.
const W = 192
const H = 108
const PAD_X = 15
const PAD_Y = 30
// Measured on the three shipped backdrops, not on the design mockup.
const BACKDROPS = new Map([
  ['room.webp',  [1711, 919, 869, 723]],
  ['room2.webp', [1711, 919, 870, 723]],
  ['room3.webp', [1710, 919, 868, 723]]
])
const FRAME_MS = 1000 / 30
const WAKE_MS = 5700

const clamp = (n, min, max) => Math.max(min, Math.min(max, n))
const unit = n => clamp(n, 0, 1)
const ease = n => n * n * (3 - 2 * n)
const readRect = a => Array.isArray(a) && a.length === 4 &&
  a.every(Number.isFinite) && a[0] >= 0 && a[1] >= 0 && a[2] > 0 && a[3] > 0 &&
  a[0] + a[2] <= 1.00001 && a[1] + a[3] <= 1.00001 ? a.slice() : null
const sameRect = (a, b) => a === b || !!(a && b && a.every((v, i) => v === b[i]))

// Taper each movement to zero at the rug and at neighbouring joints.
function falloff(x, y, cx, cy, rx, ry) {
  return ease(unit(1 - ((x - cx) / rx) ** 2 - ((y - cy) / ry) ** 2))
}

function makeRig(pixels, ctx) {
  const size = W * H
  const body = new Float32Array(size)
  const earL = new Float32Array(size)
  const earR = new Float32Array(size)
  const tail = new Float32Array(size)
  for (let y = 0, i = 0; y < H; ++y) {
    for (let x = 0; x < W; ++x, ++i) {
      const edge = unit(Math.min(x, W - 1 - x, y, H - 1 - y) / 5)
      body[i] = edge * falloff(x, y, 113, 12, 72, 62)
      earL[i] = edge * falloff(x, y, 14, 38, 21, 21)
      earR[i] = edge * falloff(x, y, 78, 35, 18, 19)
      tail[i] = edge * falloff(x, y, 80, 99, 56, 22)
    }
  }
  return {pixels, frame: ctx.createImageData(W, H), body, earL, earR, tail}
}

function bend(rig, ctx, breath, left, right, flick) {
  const {pixels, frame, body, earL, earR, tail} = rig
  const dst = frame.data
  for (let y = 0, i = 0; y < H; ++y) {
    for (let x = 0; x < W; ++x, ++i) {
      const eL = earL[i] * left, eR = earR[i] * right, swish = tail[i] * flick
      // Nearest source pixel: keep fur stripes and outlines crisp while moving.
      const sx = clamp(x + Math.round(-eL + eR + swish * .36), 0, W - 1)
      const sy = clamp(y + Math.round(body[i] * breath + (eL + eR) * .28 + swish), 0, H - 1)
      const to = i * 4
      if (sx === x && sy === y) {
        dst[to + 3] = 0
        continue
      }
      const from = (sy * W + sx) * 4
      dst[to] = pixels[from]
      dst[to + 1] = pixels[from + 1]
      dst[to + 2] = pixels[from + 2]
      dst[to + 3] = 255
    }
  }
  ctx.putImageData(frame, PAD_X, PAD_Y)
}

const pixels = (ctx, color, x, y, w, h) => {
  ctx.fillStyle = color
  ctx.fillRect(PAD_X + Math.round(x), PAD_Y + Math.round(y), w, h)
}

function openEye(ctx, x, y, openness, look) {
  const height = Math.round(8 * openness)
  if (height < 2) return
  const top = y - Math.round(height * .77)
  const pupil = x + 7 + look
  // The strokes sit on the two original dark sleeping lids.
  pixels(ctx, '#361a1b', x + 2, top, 12, height + 1)
  pixels(ctx, '#361a1b', x, top + 2, 16, Math.max(2, height - 2))
  pixels(ctx, '#d6a94f', x + 3, top + 2, 10, Math.max(1, height - 3))
  pixels(ctx, '#f8cc6e', x + 4, top + height - 2, 8, 1)
  pixels(ctx, '#311a1c', pupil, top + 1, 3, Math.max(1, height - 2))
  if (height > 4) pixels(ctx, '#fff3bc', pupil - 1, top + 2, 2, 2)
}

function tuft(ctx, x, y, size, alpha) {
  ctx.globalAlpha = alpha
  const grid = [[' # ', '###', ' # '], ['###', '  #', ' # ', '#  ', '###']]
  for (let row = 0; row < grid[size].length; ++row) {
    const line = grid[size][row]
    for (let col = 0; col < line.length; ++col) if (line[col] === '#') {
      pixels(ctx, size ? '#ffe4ac' : '#f9bc73', x + col * 2, y + row * 2, 2, 2)
    }
  }
  ctx.globalAlpha = 1
}

function yarn(ctx, x, y, roll) {
  pixels(ctx, '#24151c', x - 9, y + 9, 21, 3)
  pixels(ctx, '#341f4b', x - 7, y - 5, 14, 15)
  pixels(ctx, '#341f4b', x - 9, y - 2, 18, 9)
  pixels(ctx, '#7b699e', x - 6, y - 4, 12, 13)
  pixels(ctx, '#a08fc7', x - 8, y - 1, 16, 7)
  const offset = (roll % 5 + 5) % 5
  for (let i = 0; i < 3; ++i) {
    pixels(ctx, '#d0b6e2', x - 6 + i * 4, y - 2 + (offset + i * 3) % 7, 4, 1)
    pixels(ctx, '#51416c', x - 5 + i * 4, y + 2 + (offset + i) % 6, 3, 1)
  }
  pixels(ctx, '#ad98c1', x + 7, y + 6, 7, 2)
  pixels(ctx, '#ad98c1', x + 12, y + 8, 4, 1)
}

export default function mount(root, initial) {
  const doc = root.ownerDocument
  const view = doc.defaultView
  const host = doc.createElement('div')
  host.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden'
  const own = host.attachShadow({mode: 'open'})
  const style = doc.createElement('style')
  style.textContent = `
    canvas {position:absolute;display:block;pointer-events:none}
    button {all:unset;box-sizing:border-box;position:absolute;pointer-events:auto;
      cursor:pointer;border-radius:40%;touch-action:manipulation;user-select:none;
      -webkit-tap-highlight-color:transparent}
    button[hidden] {display:none}
    button:disabled {pointer-events:none}
    button:focus-visible {outline:2px solid #ffdc99;outline-offset:1px}
  `
  const canvas = doc.createElement('canvas')
  canvas.width = W + 2 * PAD_X
  canvas.height = H + 2 * PAD_Y
  canvas.setAttribute('aria-hidden', 'true')
  const hit = doc.createElement('button')
  hit.type = 'button'
  hit.hidden = canvas.hidden = true
  own.append(style, canvas, hit)
  root.append(host)
  const ctx = canvas.getContext('2d', {alpha: true})

  const media = view.matchMedia('(prefers-reduced-motion: reduce)')
  let state = initial
  let rect = null
  let painting = null
  let paintingSrc = ''
  let rig = null
  let raf = 0
  let lastFrame = 0
  let alive = 0
  let awakeAt = -Infinity
  let toyAt = -Infinity
  let staticAwake = false
  let disposed = false
  const bounds = host.getBoundingClientRect()
  let visible = bounds.width > 0 && bounds.height > 0
  let onScreen = true
  let previousAwake = null
  let previousFilter = ''

  const reduced = () => media.matches || !!state?.reduced
  const interactive = () => !disposed && !!rect && visible && onScreen && host.isConnected &&
    !doc.hidden && !state?.paused && !state?.over
  const isAwake = () => reduced() ? staticAwake : alive - toyAt < WAKE_MS

  function label() {
    const awake = isAwake()
    if (awake === previousAwake) return
    const caption = awake ? 'Поиграть с рыжим котом' : 'Разбудить рыжего кота'
    hit.setAttribute('aria-label', caption)
    hit.title = caption
    previousAwake = awake
  }

  function place(element, x, y, width, height) {
    Object.assign(element.style, {
      left: x * 100 + '%', top: y * 100 + '%',
      width: width * 100 + '%', height: height * 100 + '%'
    })
  }

  function placeCanvas(box) {
    const [x, y, w, h] = box
    place(canvas, x - w * PAD_X / W, y - h * PAD_Y / H,
      w * canvas.width / W, h * canvas.height / H)
  }

  function setRect(next) {
    if (sameRect(rect, next)) return false
    rect = next
    hit.hidden = !rect
    canvas.hidden = !rect
    if (rect) {
      place(hit, ...rect)
      placeCanvas(rect)
    }
    return true
  }

  function syncSource(force = false) {
    // Read the already-loaded scene backdrop. Nothing outside our own root
    // is written; rebind if the scene wrapper swaps its image.
    const image = root.parentElement?.querySelector(':scope > img') ?? null
    if (image !== painting) {
      painting?.removeEventListener('load', onBackdrop)
      painting?.removeEventListener('error', onBackdrop)
      painting = image
      painting?.addEventListener('load', onBackdrop)
      painting?.addEventListener('error', onBackdrop)
      force = true
    }
    const source = image?.currentSrc || image?.src || ''
    if (!force && source === paintingSrc) return
    paintingSrc = source
    rig = null
    if (!rect || !ctx) return
    placeCanvas(rect)
    const file = source.split(/[?#]/, 1)[0].split('/').pop()
    const art = BACKDROPS.get(file)
    if (!art || !image?.complete) return
    const [iw, ih, x, y] = art
    const measured = [x / iw, y / ih, W / iw, H / ih]
    // The host's rectangle always wins for hit testing. The measured crop
    // is only used for art whose posture and placement were verified.
    if (image.naturalWidth !== iw || image.naturalHeight !== ih ||
        rect.some((n, i) => Math.abs(n - measured[i]) > .004)) return
    try {
      const crop = doc.createElement('canvas')
      crop.width = W
      crop.height = H
      const sample = crop.getContext('2d')
      sample.drawImage(image, x, y, W, H, 0, 0, W, H)
      rig = makeRig(sample.getImageData(0, 0, W, H).data, ctx)
      placeCanvas(measured)
    } catch {
      // Canvas taint or a just-replaced image: use cues only, not a second cat.
    }
  }

  function draw() {
    if (!ctx) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    if (!rect) return
    const awake = isAwake(), staticPose = reduced()
    const waking = alive - awakeAt, play = alive - toyAt
    if (rig) {
      const filter = view.getComputedStyle(painting).filter
      if (filter !== previousFilter) {
        canvas.style.filter = filter
        previousFilter = filter
      }
      if (!staticPose || awake) {
        const idleTwitch = n => (n >= 0 && n < 320 ? 3.4 * Math.sin(Math.PI * n / 320) : 0)
        const twitch = staticPose ? 0 : idleTwitch(alive % 7300 - 1570) +
          idleTwitch(play) * 1.65 + idleTwitch(play - 470) * .65
        const breath = staticPose ? 0 : (1 - Math.cos(alive / 540)) * (awake ? .85 : 1.45)
        const tail = staticPose ? 0 : awake
          ? Math.sin(play / 116) * 4.7 * unit(1 - play / 2000)
          : idleTwitch(alive % 8300 - 4100)
        if (!staticPose) bend(rig, ctx, breath, twitch * .66, twitch, tail)
        if (awake) {
          const eyes = staticPose ? 1 :
            ease(unit(waking / 260)) * ease(unit((WAKE_MS - play) / 580)) *
            (1 - .86 * Math.max(0, 1 - Math.abs(waking - 2980) / 120))
          const follow = staticPose ? -1 : play < 760 ? 1 : -2
          openEye(ctx, 25, 77, eyes, follow)
          openEye(ctx, 57, 77, eyes, follow)
        }
      }
    } else if (previousFilter) {
      canvas.style.removeProperty('filter')
      previousFilter = ''
    }

    if (awake) {
      const settle = staticPose ? 1 : unit(play / 800)
      const fade = staticPose ? 1 : ease(unit((WAKE_MS - play) / 500))
      // Ball rolls on the rug under the muzzle, not in another control's hit area.
      ctx.globalAlpha = fade
      yarn(ctx, rig ? 17 + 27 * settle : W * (.2 + .14 * settle),
        H - 3 - (staticPose ? 0 : 7 * Math.sin(Math.PI * settle)), Math.round(settle * 19))
      ctx.globalAlpha = 1
      if (!rig || (!staticPose && play < 450)) {
        const rise = staticPose ? 0 : unit(play / 450)
        tuft(ctx, rig ? 45 : W * .46, -9 - 5 * rise, 0, staticPose ? .8 : 1 - rise)
      }
    } else if (!staticPose) {
      const t = alive % 7400
      if (!rig) {
        const breath = (1 - Math.cos(alive / 540)) * .5
        tuft(ctx, W * .63, -3 - 4 * breath, 0, .14 + breath * .36)
      }
      if (t > 1300 && t < 3400) {
        const drift = (t - 1300) / 2100
        const opacity = .74 * Math.sin(Math.PI * drift)
        tuft(ctx, (rig ? 42 : W * .48) + 10 * drift,
          (rig ? 14 : 0) - 25 * drift, 1, opacity)
        if (!rig && drift > .27) tuft(ctx, W * .62, -23 * drift, 1, opacity * .55)
      }
    }
    label()
  }

  function frame(now) {
    raf = 0
    if (!interactive() || reduced()) { lastFrame = 0; return }
    if (!lastFrame || now - lastFrame >= FRAME_MS - .08) {
      if (lastFrame) alive += Math.min(96, now - lastFrame)
      lastFrame = now
      draw()
    }
    raf = view.requestAnimationFrame(frame)
  }

  function stop() {
    if (raf) view.cancelAnimationFrame(raf)
    raf = 0
    lastFrame = 0
  }

  function sync(redraw = false) {
    if (disposed) return
    const enabled = interactive()
    hit.disabled = !enabled
    if (!enabled || reduced() || !ctx) stop()
    else if (!raf) raf = view.requestAnimationFrame(frame)
    if (redraw && !doc.hidden && visible && onScreen) draw()
  }

  function onBackdrop() {
    if (disposed) return
    syncSource(true)
    sync(true)
  }

  function onClick() {
    if (!interactive()) return
    if (reduced()) staticAwake = !staticAwake
    else {
      if (!isAwake()) awakeAt = alive
      toyAt = alive
    }
    draw()
  }

  function onPolicy() {
    if (disposed) return
    sync(true)
  }

  const size = new view.ResizeObserver(([entry]) => {
    if (disposed) return
    visible = entry.contentRect.width > 0 && entry.contentRect.height > 0
    sync(true)
  })
  size.observe(host)
  const intersection = view.IntersectionObserver && new view.IntersectionObserver(([entry]) => {
    if (disposed || entry.isIntersecting === onScreen) return
    onScreen = entry.isIntersecting
    sync(true)
  })
  intersection?.observe(host)
  hit.addEventListener('click', onClick)
  doc.addEventListener('visibilitychange', onPolicy)
  media.addEventListener('change', onPolicy)
  setRect(readRect(initial?.anchors?.cat))
  syncSource(true)
  sync(true)

  return {
    update(next, prev) {
      if (disposed) return
      const old = state
      state = next
      const shifted = setRect(readRect(next?.anchors?.cat))
      const tierChanged = next?.tier !== old?.tier
      if (tierChanged || shifted) {
        awakeAt = toyAt = -Infinity
        staticAwake = false
        alive = 0
      }
      syncSource(tierChanged || shifted)
      sync(tierChanged || shifted || next?.reduced !== old?.reduced ||
        next?.paused !== old?.paused || next?.over !== old?.over)
    },
    destroy() {
      if (disposed) return
      disposed = true
      stop()
      size.disconnect()
      intersection?.disconnect()
      hit.removeEventListener('click', onClick)
      doc.removeEventListener('visibilitychange', onPolicy)
      media.removeEventListener('change', onPolicy)
      painting?.removeEventListener('load', onBackdrop)
      painting?.removeEventListener('error', onBackdrop)
      rig = painting = state = null
      host.remove()
    }
  }
}

