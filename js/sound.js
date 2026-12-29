/* Short synthesised sounds. Every theme has its own waveform and base note. */

const SCALE = [1, 1.125, 1.25, 1.5, 1.667, 2, 2.25, 2.5, 3, 3.33, 4];

export function createSound() {
  let audio;

  const sound = {
    on: true,
    theme: null,

    // Browsers allow audio only after a gesture, and iOS interrupts it after calls and locks.
    wake() {
      if (!sound.on) return;
      try {
        audio ??= new (globalThis.AudioContext || globalThis.webkitAudioContext)();
        if (audio.state !== 'running') audio.resume().catch(() => {});
      } catch {
        // No audio here: play silently.
      }
    },

    tick: (count) =>
      tone(sound.theme.base * SCALE[Math.min(count, SCALE.length - 1)], 0, 0.12, { volume: 0.07 }),
    pop() {
      const { base, id } = sound.theme;
      tone(base, 0, 0.2, { volume: 0.12, glide: id === 'jelly' ? base * 2 : base * 0.6 });
    },
    chime(power) {
      for (let i = 0; i < 5 + Math.min(power, 5); i++)
        tone(sound.theme.base * SCALE[i], 0.1 + i * 0.055, 0.4, { volume: 0.1 });
    },
    reject: () => tone(140, 0, 0.15, { volume: 0.08, glide: 90 }),
    boom: () => tone(70, 0, 0.5, { wave: 'sawtooth', volume: 0.2, glide: 30 }),
    gameOver() {
      for (let i = 0; i < 4; i++) tone(330 / (1 + i * 0.2), i * 0.13, 0.25);
    },
  };

  function tone(frequency, delay, length, { wave = sound.theme.wave, volume = 0.09, glide } = {}) {
    if (!sound.on || !audio) return;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    const filter = audio.createBiquadFilter();
    const start = audio.currentTime + delay;
    const loudness = volume * (wave === 'sawtooth' || wave === 'square' ? 0.4 : 1);
    oscillator.type = wave;
    oscillator.frequency.setValueAtTime(frequency, start);
    if (glide) oscillator.frequency.exponentialRampToValueAtTime(glide, start + length);
    filter.type = 'lowpass';
    filter.frequency.value = 2400;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(loudness, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    oscillator.connect(filter).connect(gain).connect(audio.destination);
    oscillator.start(start);
    oscillator.stop(start + length + 0.02);
  }

  return sound;
}
