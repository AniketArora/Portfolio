const key = "portfolio-sound";
let context: AudioContext | undefined;
let enabled = false;

export function soundEnabled() {
  try {
    enabled = localStorage.getItem(key) === "on";
  } catch {
    // The preference still works for this page when storage is disabled.
  }
  return enabled;
}

export function enableSound(value: boolean) {
  enabled = value;
  try {
    localStorage.setItem(key, value ? "on" : "off");
  } catch {
    // Use the in-memory preference.
  }
  if (value) playCue("driver");
  return value;
}

const cues = {
  tick: [740, 330, 0.045],
  driver: [700, 1250, 0.085],
  light: [440, 440, 0.12],
  go: [880, 960, 0.26],
  open: [160, 500, 0.19],
  complete: [480, 1150, 0.23],
  copy: [900, 1450, 0.105],
};

export function playCue(name: keyof typeof cues) {
  if (
    !enabled ||
    document.hidden ||
    !window.AudioContext ||
    !Object.hasOwn(cues, name)
  )
    return;
  context ??= new AudioContext();
  if (context.state === "suspended") void context.resume();
  const [from, to, duration] = cues[name];
  const now = context.currentTime;
  const tone = context.createOscillator();
  const gain = context.createGain();
  tone.frequency.setValueAtTime(from, now);
  tone.frequency.exponentialRampToValueAtTime(to, now + duration);
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.048, now + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  tone.connect(gain).connect(context.destination);
  tone.start(now);
  tone.stop(now + duration);
}
