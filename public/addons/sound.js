// «Окна напротив». 72 BPM, 16 тактов. 12 кГц дают мягкий верх старого сэмплера.
// Ноты и хвосты на одной ленте: аудиопоток крутит её без таймеров JS.
const rate = 12000;
const beat = rate * 60 / 72;
const sin = cycles => Math.sin(2 * Math.PI * cycles);
const pitch = semitones => 2 ** (semitones / 12);

function sample(seconds, wave) {
  const pcm = new Float32Array(Math.round(rate * seconds));
  for (let i = 0; i < pcm.length; i++) pcm[i] = wave(i / rate);
  return pcm;
}

function track(context) {
  const loop = context.createBuffer(1, 16 * 4 * beat, rate);
  const tape = loop.getChannelData(0);

  // Тихое электропиано: звон молоточка гаснет быстрее основной ноты.
  const keys = sample(2.6, t => {
    const p = 261.63 * t + 0.006 * sin(1.2 * t);
    const bell = 0.28 * sin(3.01 * p) * Math.exp(-7 * t);
    return Math.min(t * 115, 1) * Math.exp(-2.8 * t) * (sin(p) + 0.1 * sin(2 * p) + bell);
  });
  const bass = sample(1.5, t => Math.min(t * 80, 1) * Math.exp(-5 * t)
    * (sin(110 * t) + 0.32 * sin(220 * t) + 0.13 * sin(330 * t)));
  const kick = sample(0.36, t => sin(52 * t + 1.65 * (1 - Math.exp(-46 * t))) * Math.exp(-20 * t));
  const noise = () => Math.random() * 2 - 1;
  let previous = 0;
  const hat = sample(0.09, t => {
    const next = noise();
    const high = next - previous;
    previous = next;
    return high * Math.exp(-90 * t);
  });
  const brush = sample(0.2, t => (noise() * 0.6 + sin(195 * t) * 0.4) * Math.exp(-34 * t));

  // Шорох за стеклом. Края перекрываются на стыках тактов.
  const rain = sample(3.5, t => {
    previous = 0.62 * previous + 0.38 * noise();
    return previous * Math.min(1, t * 8, (3.5 - t) * 8);
  });

  // Линейная интерполяция при транспонировании. Хвосты уходят в начало петли.
  function play(when, pcm, gain, speed = 1) {
    let pos = Math.round(when * beat) % tape.length;
    for (let x = 0; x < pcm.length - 1; x += speed) {
      const i = Math.floor(x);
      tape[pos] += gain * (pcm[i] + (pcm[i + 1] - pcm[i]) * (x - i));
      if (++pos === tape.length) pos = 0;
    }
  }

  // Бас, четыре голоса и ответ на верхних клавишах (номера MIDI).
  const bars = [
    [38, [53, 60, 64, 69], [76, 72]], // Dm9
    [43, [53, 59, 64, 69], [71]],
    [36, [52, 59, 62, 67], [74, 71]],
    [45, [55, 59, 60, 64], []],
    [41, [52, 57, 60, 67], [72, 76]],
    [40, [50, 55, 59, 64], [74]],
    [38, [53, 60, 64, 69], [72, 69]],
    [45, [55, 58, 61, 64], [73]],
  ];
  for (let bar = 0; bar < 16; bar++) {
    const [root, chord, reply] = bars[bar % bars.length];
    const start = bar * 4;
    play(start, rain, bar % 2 ? 0.003 : 0.004);
    chord.forEach((note, i) => play(start + 0.018 * i, keys, 0.035 - i * 0.003, pitch(note - 60)));
    play(start, bass, 0.067, pitch(root - 45));
    play(start + 2.56, bass, 0.043, pitch(root - 45 + (bar % 2 ? 7 : 0)));

    // Второй куплет отвечает раньше и в обратном порядке.
    const melody = bar < 8 ? reply : [...reply].reverse();
    melody.forEach((note, i) => {
      const at = start + (bar < 8 ? 2 : 1.56) + i * 0.56;
      play(at, keys, 0.035, pitch(note - 60));
      play(at + 0.75, keys, 0.009, pitch(note - 60));
    });

    if (bar === 0 || bar === 15) continue;
    play(start, kick, 0.078);
    play(start + (bar % 2 ? 2.56 : 2), kick, 0.05);
    for (const step of [1.035, 3.035]) play(start + step, brush, 0.026);
    for (let i = 0; i < 4; i++) play(start + i + 0.56, hat, i % 2 ? 0.009 : 0.014);
  }
  return loop;
}

// Частоты и длительность одной ноты. Сигналы не привязаны к доле музыки.
const cues = {
  click: [0.05, 780],
  cash: [0.17, 988, 1319],
  error: [0.21, 311, 220],
  day: [0.35, 392, 494, 587],
  win: [0.32, 523, 659, 784, 1047, 1319],
};

function cue(context, event) {
  const [duration, ...notes] = cues[event];
  const stride = duration * 0.41;
  const length = duration + stride * (notes.length - 1);
  const buffer = context.createBuffer(1, Math.ceil(rate * length), rate);
  const pcm = buffer.getChannelData(0);
  notes.forEach((hz, index) => {
    const offset = Math.round(index * stride * rate);
    for (let i = 0; i < duration * rate; i++) {
      const t = i / rate;
      const envelope = Math.min(1, t * 360) * (1 - t / duration) ** 3;
      const phase = hz * t * (event === 'click' ? 1 - 0.45 * t / duration : 1);
      pcm[offset + i] += 0.072 * envelope * (sin(phase) + 0.22 * sin(2 * phase));
    }
  });
  return buffer;
}

let player;

function voice(session, buffer, volume, loop = false) {
  const source = session.context.createBufferSource();
  const gain = session.context.createGain();
  source.buffer = buffer;
  source.loop = loop;
  gain.gain.value = volume;
  source.connect(gain);
  gain.connect(session.context.destination);
  source.onended = () => {
    source.disconnect();
    gain.disconnect();
    session.voices.delete(source);
  };
  session.voices.set(source, gain);
  source.start();
  return gain.gain;
}

function stop() {
  if (!player) return;
  const { context, voices } = player;
  player = undefined;
  for (const [source, gain] of voices) {
    source.onended = null;
    source.stop();
    source.disconnect();
    gain.disconnect();
  }
  voices.clear();
  if (context.state !== 'closed') context.close().catch(() => {});
}

// on вызывается прямо из обработчика клика. Повторный on меняет громкость.
export default function audio(event, volume) {
  if (volume === undefined) volume = 1;
  const level = Number.isFinite(volume) ? Math.min(1, Math.max(0, volume)) : 0;
  if (event === 'off') return stop();
  if (event === 'on') {
    const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Audio) return;
    if (!player || player.context.state === 'closed') {
      try {
        player = { context: new Audio(), voices: new Map(), sounds: new Map() };
      } catch {
        return; // Браузер запретил звук; остальная игра остаётся доступной.
      }
    }
    const { context } = player;
    if (context.state !== 'running') context.resume().catch(() => {
      if (player?.context === context) stop();
    });
    if (!player.music) player.music = voice(player, track(context), level, true);
    else {
      const now = context.currentTime;
      const gain = player.music;
      gain.cancelScheduledValues(now);
      gain.setValueAtTime(gain.value, now);
      gain.linearRampToValueAtTime(level, now + 0.012);
    }
    return;
  }
  // Быстрые повторы одного сигнала не заглушают остальные события.
  if (!player || !level || !Object.hasOwn(cues, event)) return;
  const { context, sounds } = player;
  if (!sounds.has(event)) sounds.set(event, { buffer: cue(context, event), next: 0 });
  const sound = sounds.get(event);
  if (context.currentTime < sound.next) return;
  sound.next = context.currentTime + sound.buffer.duration / 3;
  voice(player, sound.buffer, level);
}
