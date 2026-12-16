let ctx: AudioContext | null = null;

const getCtx = () => (ctx ??= new AudioContext());

export function unlockAudio() {
  void getCtx().resume();
}

function blip(freq: number, type: OscillatorType, volume: number, duration: number, delay = 0) {
  const c = getCtx();
  const start = c.currentTime + delay;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(c.destination);
  osc.start(start);
  osc.stop(start + duration + 0.01);
}

export function playTick() {
  blip(1400 + Math.random() * 200, "square", 0.035, 0.03);
}

export function playTease() {
  blip(660, "triangle", 0.08, 0.25);
  blip(990, "triangle", 0.08, 0.35, 0.12);
}

export function playPop() {
  blip(180, "triangle", 0.12, 0.18);
  blip(520, "sine", 0.08, 0.3, 0.06);
}

export function playChime() {
  blip(880, "sine", 0.09, 0.5);
  blip(1320, "sine", 0.09, 0.7, 0.12);
  blip(1760, "sine", 0.06, 0.9, 0.24);
}
