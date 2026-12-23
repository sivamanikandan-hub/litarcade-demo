/**
 * The design's sounds (prototype v2), made with Web Audio at play time: no sound files to
 * download. Each sound is a few short tones or a burst of filtered noise.
 */
type Tone = { type?: OscillatorType; to?: number; gain?: number; attack?: number };
type Noise = { filter?: BiquadFilterType; q?: number; from?: number; to?: number; gain?: number; attack?: number };

export type SoundName = "tap" | "key" | "tab" | "sheet" | "close" | "ok" | "win" | "beep" | "go" | "nope" | "toggle";

let context: AudioContext | null = null;
let output: GainNode | null = null;
let noiseBuffer: AudioBuffer | null = null;

/** Browsers only allow sound after the player has touched the page, so this is made on first use. */
function audio(): { ctx: AudioContext; out: GainNode } | null {
  if (typeof window === "undefined" || typeof window.AudioContext === "undefined") return null;
  if (context === null) {
    try {
      context = new window.AudioContext();
      output = context.createGain();
      output.gain.value = 0.9;
      output.connect(context.destination);
    } catch {
      context = null;
      return null;
    }
  }
  if (context.state === "suspended") void context.resume().catch(() => undefined);
  return output === null ? null : { ctx: context, out: output };
}

function tone(a: { ctx: AudioContext; out: GainNode }, freq: number, delay: number, length: number, o: Tone = {}) {
  const t0 = a.ctx.currentTime + delay;
  const osc = a.ctx.createOscillator();
  const gain = a.ctx.createGain();
  osc.type = o.type ?? "sine";
  osc.frequency.setValueAtTime(freq, t0);
  if (o.to !== undefined) osc.frequency.exponentialRampToValueAtTime(o.to, t0 + length);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.linearRampToValueAtTime(o.gain ?? 0.06, t0 + (o.attack ?? 0.004));
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
  osc.connect(gain).connect(a.out);
  osc.start(t0);
  osc.stop(t0 + length + 0.03);
}

function noise(a: { ctx: AudioContext; out: GainNode }, delay: number, length: number, o: Noise = {}) {
  if (noiseBuffer === null) {
    noiseBuffer = a.ctx.createBuffer(1, a.ctx.sampleRate * 0.5, a.ctx.sampleRate);
    const samples = noiseBuffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  }
  const t0 = a.ctx.currentTime + delay;
  const source = a.ctx.createBufferSource();
  const filter = a.ctx.createBiquadFilter();
  const gain = a.ctx.createGain();
  source.buffer = noiseBuffer;
  filter.type = o.filter ?? "bandpass";
  filter.Q.value = o.q ?? 1;
  filter.frequency.setValueAtTime(o.from ?? 2000, t0);
  if (o.to !== undefined) filter.frequency.exponentialRampToValueAtTime(o.to, t0 + length);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.linearRampToValueAtTime(o.gain ?? 0.05, t0 + (o.attack ?? 0.01));
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
  source.connect(filter).connect(gain).connect(a.out);
  source.start(t0);
  source.stop(t0 + length + 0.03);
}

const SOUNDS: Record<SoundName, (a: { ctx: AudioContext; out: GainNode }) => void> = {
  tap: (a) => tone(a, 1320, 0, 0.05, { to: 880, gain: 0.05 }),
  key: (a) => {
    noise(a, 0, 0.035, { from: 3800, q: 1.2, gain: 0.07 });
    tone(a, 300, 0, 0.05, { type: "triangle", gain: 0.035 });
  },
  tab: (a) => tone(a, 880, 0, 0.07, { to: 1175, gain: 0.045 }),
  sheet: (a) => {
    tone(a, 260, 0, 0.16, { to: 420, gain: 0.07 });
    noise(a, 0, 0.14, { from: 900, to: 1800, gain: 0.02, attack: 0.04 });
  },
  close: (a) => tone(a, 420, 0, 0.12, { to: 260, gain: 0.05 }),
  ok: (a) => [1047, 1319, 1568, 2093].forEach((f, i) => tone(a, f, i * 0.075, 0.32, { type: "triangle", gain: 0.055 })),
  win: (a) => {
    [784, 988, 1175, 1568, 1976].forEach((f, i) => tone(a, f, i * 0.07, 0.45, { type: "triangle", gain: 0.06 }));
    noise(a, 0.3, 0.6, { from: 6000, q: 0.5, gain: 0.025, attack: 0.02 });
  },
  beep: (a) => tone(a, 660, 0, 0.14, { gain: 0.08 }),
  go: (a) => {
    tone(a, 988, 0, 0.34, { gain: 0.08 });
    tone(a, 1480, 0, 0.34, { gain: 0.04 });
  },
  nope: (a) => {
    tone(a, 196, 0, 0.09, { type: "square", gain: 0.03 });
    tone(a, 165, 0.1, 0.12, { type: "square", gain: 0.03 });
  },
  toggle: (a) => {
    tone(a, 1500, 0, 0.03, { gain: 0.04 });
    tone(a, 1100, 0.035, 0.03, { gain: 0.03 });
  },
};

export function playSound(name: SoundName) {
  const a = audio();
  if (a === null) return;
  try {
    SOUNDS[name](a);
  } catch {
    // A sound that fails to play must never break the game.
  }
}
