/** Relaxing background music synthesised in the browser: no files, no licences, works offline. */

export const TRACKS = ["pads", "bamboo", "rain", "sea"] as const;
export type Track = (typeof TRACKS)[number];

const midi = (note: number) => 440 * 2 ** ((note - 69) / 12);

function noiseBuffer(ctx: BaseAudioContext, seconds: number, brown = false): AudioBuffer {
  const buffer = ctx.createBuffer(2, ctx.sampleRate * seconds, ctx.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const data = buffer.getChannelData(channel);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = brown ? last * 3.5 : white;
    }
  }
  return buffer;
}

function reverb(ctx: BaseAudioContext, seconds: number): ConvolverNode {
  const impulse = noiseBuffer(ctx, seconds);
  for (let channel = 0; channel < 2; channel++) {
    const data = impulse.getChannelData(channel);
    for (let i = 0; i < data.length; i++) data[i] *= (1 - i / data.length) ** 3;
  }
  const node = ctx.createConvolver();
  node.buffer = impulse;
  return node;
}

/** One enveloped oscillator, optionally detuned and panned. */
function tone(ctx: BaseAudioContext, to: AudioNode, at: number, freq: number, peak: number, attack: number, length: number, type: OscillatorType = "sine", pan = 0) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const panner = ctx.createStereoPanner();
  osc.type = type;
  osc.frequency.value = freq;
  panner.pan.value = pan;
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(peak, at + attack);
  gain.gain.setTargetAtTime(0, at + attack, (length - attack) / 4);
  osc.connect(gain).connect(panner).connect(to);
  osc.start(at);
  osc.stop(at + length * 1.5);
}

function loop(ctx: BaseAudioContext, buffer: AudioBuffer, to: AudioNode) {
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  source.connect(to);
  source.start();
  return source;
}

function filter(ctx: BaseAudioContext, type: BiquadFilterType, frequency: number, q = 0.7): BiquadFilterNode {
  const node = ctx.createBiquadFilter();
  node.type = type;
  node.frequency.value = frequency;
  node.Q.value = q;
  return node;
}

function gainNode(ctx: BaseAudioContext, value: number): GainNode {
  const node = ctx.createGain();
  node.gain.value = value;
  return node;
}

/** Slow sine movement added to a parameter. */
function lfo(ctx: BaseAudioContext, param: AudioParam, frequency: number, depth: number) {
  const osc = ctx.createOscillator();
  osc.frequency.value = frequency;
  osc.connect(gainNode(ctx, depth)).connect(param);
  osc.start();
}

export interface Player {
  /** create everything that should sound before this context time */
  schedule: (until: number) => void;
}

export function createTrack(ctx: BaseAudioContext, out: AudioNode, track: Track): Player {
  const room = reverb(ctx, 4);
  room.connect(gainNode(ctx, 0.5)).connect(out);
  // evens out how loud the tracks feel
  const bus = gainNode(ctx, track === "pads" ? 1.9 : track === "bamboo" ? 1.5 : 1);
  bus.connect(out);
  bus.connect(room);

  if (track === "pads") {
    const chords = [[48, 55, 64, 71], [45, 52, 60, 67], [41, 48, 57, 64], [43, 50, 59, 69]];
    const soft = filter(ctx, "lowpass", 1100);
    soft.connect(bus);
    let next = ctx.currentTime + 0.1;
    let index = 0;
    return {
      schedule(until) {
        for (; next < until; next += 9, index++) {
          chords[index % chords.length].forEach((note, voice) => {
            const pan = (voice - 1.5) / 3;
            tone(ctx, soft, next, midi(note), 0.075, 3.5, 11, "triangle", pan);
            tone(ctx, soft, next, midi(note) * 1.004, 0.045, 4, 11, "sine", -pan);
          });
        }
      },
    };
  }

  if (track === "bamboo") {
    const scale = [62, 64, 66, 69, 71, 74, 76, 78, 81];
    let next = ctx.currentTime + 0.1;
    let drone = next;
    let position = 3;
    return {
      schedule(until) {
        for (; drone < until; drone += 12) {
          tone(ctx, bus, drone, midi(38), 0.14, 4, 15);
          tone(ctx, bus, drone, midi(45), 0.08, 5, 15);
        }
        while (next < until) {
          position = Math.max(0, Math.min(scale.length - 1, position + Math.floor(Math.random() * 5) - 2));
          const freq = midi(scale[position]);
          const pan = Math.random() * 0.8 - 0.4;
          tone(ctx, bus, next, freq, 0.16, 0.012, 3.2, "sine", pan);
          tone(ctx, bus, next, freq * 2.01, 0.035, 0.008, 1.2, "sine", pan);
          next += [1.1, 1.65, 2.2, 3.3][Math.floor(Math.random() * 4)];
        }
      },
    };
  }

  if (track === "rain") {
    const noise = noiseBuffer(ctx, 5);
    const high = filter(ctx, "highpass", 500);
    const low = filter(ctx, "lowpass", 5200);
    high.connect(low).connect(gainNode(ctx, 0.12)).connect(out);
    loop(ctx, noise, high);
    const rumble = filter(ctx, "lowpass", 320);
    rumble.connect(gainNode(ctx, 0.35)).connect(out);
    loop(ctx, noiseBuffer(ctx, 7, true), rumble);
    let next = ctx.currentTime + 0.1;
    return {
      schedule(until) {
        for (; next < until; next += 0.06 + Math.random() * 0.22) {
          tone(ctx, bus, next, 900 + Math.random() * 2600, 0.008 + Math.random() * 0.025, 0.002, 0.07, "sine", Math.random() * 1.6 - 0.8);
        }
      },
    };
  }

  // sea: two swells of filtered noise drifting against each other
  for (const [period, level, pan] of [[11, 0.45, -0.35], [14, 0.38, 0.35]] as const) {
    const soft = filter(ctx, "lowpass", 620);
    const swell = gainNode(ctx, level / 2);
    const panner = ctx.createStereoPanner();
    panner.pan.value = pan;
    loop(ctx, noiseBuffer(ctx, period - 2, true), soft);
    soft.connect(swell).connect(panner).connect(out);
    lfo(ctx, swell.gain, 1 / period, level * 0.42);
    lfo(ctx, soft.frequency, 1 / period, 380);
  }
  return { schedule: () => {} };
}

// ---------------------------------------------------------------- the one live player
export interface MusicState {
  track: Track;
  on: boolean;
  volume: number;
}

const KEY = "cviceni_music";
const listeners = new Set<() => void>();
let state: MusicState = { track: "pads", on: false, volume: 0.6, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") };
let context: AudioContext | null = null;
let master: GainNode | null = null;
let voice: { out: GainNode; timer: number; track: Track } | null = null;

function fadeOut() {
  if (!voice || !context) return;
  const { out, timer } = voice;
  clearInterval(timer);
  out.gain.setTargetAtTime(0, context.currentTime, 0.25);
  setTimeout(() => out.disconnect(), 1500);
  voice = null;
}

function apply() {
  if (!state.on) {
    fadeOut();
    return;
  }
  context ??= new AudioContext();
  if (!master) {
    master = context.createGain();
    master.connect(context.destination);
  }
  context.resume();
  master.gain.setTargetAtTime(state.volume, context.currentTime, 0.1);
  if (voice?.track === state.track) return;
  fadeOut();
  const out = context.createGain();
  out.gain.setValueAtTime(0, context.currentTime);
  out.gain.linearRampToValueAtTime(1, context.currentTime + 2);
  out.connect(master);
  const player = createTrack(context, out, state.track);
  // look far enough ahead to survive throttled timers in a background tab
  const schedule = () => player.schedule(context!.currentTime + 4);
  schedule();
  voice = { out, timer: window.setInterval(schedule, 1000), track: state.track };
}

export function setMusic(change: Partial<MusicState>) {
  state = { ...state, ...change };
  localStorage.setItem(KEY, JSON.stringify(state));
  apply();
  listeners.forEach((listener) => listener());
}

export const musicStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  get: () => state,
};

// browsers only allow sound after a tap, so music left on starts with the first one
window.addEventListener("pointerdown", () => state.on && apply(), { once: true });
