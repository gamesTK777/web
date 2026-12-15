const OUTPUT_LEVEL = .38;
const SEMITONES = [0, 2, 4, 7, 9];

export class ArcadeSound {
  #context = null;
  #output = null;
  #noise = null;
  #muted = false;
  #resumePending = null;
  #introQueued = false;
  #lastHit = -Infinity;
  #lastMiss = -Infinity;

  unlock() {
    const Audio = globalThis.AudioContext ?? globalThis.webkitAudioContext;
    if (!Audio) return;
    try {
      if (!this.#context) {
        const context = new Audio({ latencyHint: 'interactive' });
        this.#context = context;
        this.#output = context.createGain();
        this.#output.gain.value = this.#muted ? 0 : OUTPUT_LEVEL;
        this.#output.connect(context.destination);
        this.#noise = context.createBuffer(1, Math.ceil(context.sampleRate * .09), context.sampleRate);
        const samples = this.#noise.getChannelData(0);
        let seed = 731;
        for (let i = 0; i < samples.length; i++) {
          seed = (Math.imul(seed, 1_664_525) + 1_013_904_223) >>> 0;
          samples[i] = seed / 2_147_483_648 - 1;
        }
      }
      if (this.#context.state !== 'running' && !this.#resumePending) {
        this.#resumePending = Promise.resolve(this.#context.resume())
          .catch(() => {})
          .finally(() => { this.#resumePending = null; });
      }
    } catch {
      // A browser can deny sound while gameplay remains available.
    }
  }

  setMuted(muted) {
    this.#muted = Boolean(muted);
    if (!this.#output) return;
    const now = this.#context.currentTime;
    this.#output.gain.cancelScheduledValues(now);
    this.#output.gain.setTargetAtTime(this.#muted ? 0 : OUTPUT_LEVEL, now, .008);
  }

  play(kind, combo = 0) {
    if (this.#muted || !this.#output || !this.#noise) return;
    if (this.#context.state !== 'running') {
      if (kind === 'start' && this.#resumePending && !this.#introQueued) {
        this.#introQueued = true;
        const requested = performance.now();
        void this.#resumePending.then(() => {
          this.#introQueued = false;
          if (performance.now() - requested < 400 && this.#context.state === 'running') this.play('start');
        });
      }
      return;
    }

    const at = this.#context.currentTime + .003;
    const step = Number.isFinite(combo) ? Math.max(0, Math.floor(combo)) : 0;
    try {
      switch (kind) {
        case 'hit': {
          if (at - this.#lastHit < .03) break;
          this.#lastHit = at;
          const pitch = 415 * 2 ** (SEMITONES[step % SEMITONES.length] / 12);
          this.#tone(at, pitch * 1.15, pitch * .74, .045, .14, 'triangle');
          this.#tone(at, 166, 92, .031, .10);
          break;
        }
        case 'miss':
          if (at - this.#lastMiss < .11) break;
          this.#lastMiss = at;
          this.#tone(at, 199, 142, .09, .11, 'triangle');
          break;
        case 'word':
        case 'combo': {
          const accented = kind === 'combo';
          this.#tone(at, 158, 52, .13, .28);
          this.#spark(at, accented ? 3_450 : 2_400, accented ? .28 : .19);
          this.#chime(at + .033, accented ? [466, 587, 698, 932] : [392, 587], .043, .112);
          break;
        }
        case 'start':
          this.#chime(at, [294, 392, 587], .075, .17);
          break;
        case 'finish':
          this.#chime(at, [392, 494, 587, 784], .079, .24);
          break;
      }
    } catch {
      // Keep typing responsive if the audio context is interrupted.
    }
  }

  #chime(at, notes, spacing, length) {
    notes.forEach((pitch, index) => {
      this.#tone(at + index * spacing, pitch, pitch, length, index === notes.length - 1 ? .18 : .13, 'triangle');
    });
  }

  #envelope(at, length, peak) {
    const gain = this.#context.createGain();
    gain.gain.setValueAtTime(.0001, at);
    gain.gain.linearRampToValueAtTime(peak, at + .005);
    gain.gain.exponentialRampToValueAtTime(.0001, at + length);
    gain.connect(this.#output);
    return gain;
  }

  #tone(at, from, to, length, peak, type = 'sine') {
    const voice = this.#context.createOscillator();
    const gain = this.#envelope(at, length, peak);
    voice.type = type;
    voice.frequency.setValueAtTime(from, at);
    if (from !== to) voice.frequency.exponentialRampToValueAtTime(to, at + length);
    voice.connect(gain);
    voice.onended = () => { voice.disconnect(); gain.disconnect(); };
    voice.start(at);
    voice.stop(at + length + .005);
  }

  #spark(at, frequency, peak) {
    const voice = this.#context.createBufferSource();
    const filter = this.#context.createBiquadFilter();
    const gain = this.#envelope(at, .075, peak);
    voice.buffer = this.#noise;
    filter.type = 'bandpass';
    filter.frequency.value = frequency;
    filter.Q.value = .8;
    voice.connect(filter).connect(gain);
    voice.onended = () => { voice.disconnect(); filter.disconnect(); gain.disconnect(); };
    voice.start(at);
  }
}
