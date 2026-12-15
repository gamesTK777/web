// RICOCHET — all instruments and impact sounds are synthesized locally.
const hz = midi => 440 * 2 ** ((midi - 69) / 12);
const wave = cycles => Math.sin(2 * Math.PI * cycles);
const decay = (t, rate) => Math.exp(-t * rate);

// Render the noisy transients only once, not on every keystroke.
function makeKit(ctx) {
  function sample(seconds, fn) {
    const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let previous = 0;
    for (let i = 0; i < data.length; i++) {
      const noise = Math.random() * 2 - 1;
      const edge = (noise - previous) / 2;
      previous = noise;
      data[i] = fn(i / ctx.sampleRate, noise, edge) * Math.min(1, (data.length - i) / 80);
    }
    return buffer;
  }
  return {
    kick: sample(.35, (t, n) => Math.tanh(2.3 * wave(48*t + 2.8*(1 - decay(t, 72)))
      * decay(t, 15) + n * decay(t, 300))),
    hat: sample(.18, (t, n, edge) => edge * decay(t, 34)),
    snap: sample(.21, (t, n, edge) => wave(185*t) * .5 * decay(t, 38)
      + (n * .43 + edge * .44) * (decay(t, 21) + (t > .014 ? decay(t - .014, 45) : 0))),
    hit: sample(.17, (t, n, edge) => Math.tanh(
      (n * .8 + edge * 1.2) * decay(t, 65) + n * .24 * decay(t, 25) +
      wave(97*t + 4.6*(1 - decay(t, 100))) * 1.6 * decay(t, 40) +
      wave(1540*t + 1.2*wave(407*t)) * .25 * decay(t, 68))),
    shards: sample(.46, (t, n, edge) => edge * decay(t, 9)
      * (.64 + .36 * wave(33*t + wave(12*t))) + n * .32 * decay(t, 14)),
  };
}

// 16th-note patterns. Layers and tempo change as the player climbs the tower.
const roots = [38, 38, 34, 36, 38, 38, 41, 36];
const bass = [null, 0, 0, null, null, 0, 12, 0, null, 0, 0, null, null, 7, 0, 12];
const melody = [
  [0, 7, 3, 0, 12, 7, 3, 0],
  [12, 7, 15, 12, 7, 3, 2, 7],
  [7, 12, 15, 19, 12, 10, 7, 3],
];

export class Soundtrack {
  active = new Set();
  muted = false;
  playing = false;
  stage = 0;
  step = 0;

  unlock() {
    const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Audio) return;
    try {
      if (!this.ctx) {
        const ctx = new Audio({ latencyHint: 'interactive' });
        const limiter = ctx.createDynamicsCompressor();
        limiter.threshold.value = -14;
        limiter.knee.value = 10;
        limiter.ratio.value = 5;
        limiter.attack.value = .002;
        limiter.release.value = .09;
        limiter.connect(ctx.destination);
        this.kit = makeKit(ctx);
        this.limiter = limiter;
        this.ctx = ctx;
      }
      if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
      this.schedule();
    } catch {
      // Audio may be disabled by the browser. Typing still works.
    }
  }

  mute(muted) {
    this.muted = muted;
    if (muted) this.stopVoices();
    else if (this.ctx || this.playing) this.unlock();
  }

  play(stageIndex = 0) {
    if (!Number.isInteger(stageIndex) || !melody[stageIndex]) stageIndex = 0;
    if (this.stage !== stageIndex) this.step = 0;
    this.stage = stageIndex;
    this.playing = true;
    this.schedule();
  }

  pause() {
    this.playing = false;
    this.stopVoices();
  }

  stopVoices() {
    clearInterval(this.clock);
    this.clock = null;
    if (!this.bus) return;
    const now = this.ctx.currentTime;
    this.bus.gain.linearRampToValueAtTime(0, now + .012);
    for (const voice of this.active) voice.stop(now + .014);
    this.active.clear();
    this.bus = null;
  }

  // Look ahead by one subdivision so typing, layout and rendering don't jitter the beat.
  schedule() {
    if (!this.ctx || !this.playing || this.muted || this.clock != null) return;
    let next = this.ctx.currentTime + .02;
    const fill = () => {
      const now = this.ctx.currentTime;
      if (next < now) next = now + .01;
      while (next < now + .12) {
        this.beat(next);
        this.step = (this.step + 1) % 128;
        next += 15 / (122 + 6 * this.stage);
      }
    };
    fill();
    this.clock = setInterval(fill, 36);
  }

  route(source, output, time, duration, pan = 0) {
    if (!this.bus) {
      this.bus = this.ctx.createGain();
      this.bus.connect(this.limiter);
    }
    if (pan && this.ctx.createStereoPanner) {
      const stereo = this.ctx.createStereoPanner();
      stereo.pan.value = pan;
      output.connect(stereo);
      output = stereo;
    }
    output.connect(this.bus);
    this.active.add(source);
    source.onended = () => this.active.delete(source);
    source.start(time);
    source.stop(time + duration);
  }

  drum(name, time, level, speed = 1, pan = 0) {
    const src = this.ctx.createBufferSource();
    src.buffer = this.kit[name];
    src.playbackRate.value = speed;
    const gain = this.ctx.createGain();
    gain.gain.value = level;
    src.connect(gain);
    this.route(src, gain, time, src.buffer.duration / speed, pan);
  }

  tone(waveform, time, freq, duration, level, pan = 0, cutoff = 0) {
    const osc = this.ctx.createOscillator();
    osc.type = waveform;
    osc.frequency.value = freq;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(level, time + .005);
    gain.gain.exponentialRampToValueAtTime(.0001, time + duration);
    if (cutoff) {
      const filter = this.ctx.createBiquadFilter();
      filter.frequency.setValueAtTime(cutoff, time);
      filter.frequency.exponentialRampToValueAtTime(freq, time + duration * .75);
      osc.connect(filter);
      filter.connect(gain);
    } else osc.connect(gain);
    this.route(osc, gain, time, duration, pan);
  }

  beat(t) {
    const n = this.step % 16;
    const bar = Math.floor(this.step / 16);
    const root = roots[bar];
    const stage = this.stage;
    if (n % 4 === 0 || (stage === 2 && n === 14 && bar % 2)) this.drum('kick', t, .24);
    if (n % 8 === 4) this.drum('snap', t, .155);
    if (n % 4 === 2) this.drum('hat', t, .16, .8, .23);
    else if (stage > 0 && n % 2) this.drum('hat', t, .083, 1.7, -.3);
    if (bass[n] !== null && (stage > 0 || n !== 7)) {
      const f = hz(root + bass[n]);
      this.tone('sawtooth', t, f, .29, .135, 0, 410 + stage*180);
      this.tone('sine', t, f / 2, .24, .12);
    }
    if (n === 0 || n === 6 || n === 11 || (stage === 2 && n === 14)) {
      const f = hz(62 + melody[stage][(bar*3 + [0,6,11,14].indexOf(n)) % 8]);
      this.tone('sawtooth', t, f, .55, .052, -.25, f * 4);
      this.tone('triangle', t + .006, f * 1.006, .48, .049, .31);
      this.tone('triangle', t + .34, f, .46, .025, .58);
    }
  }

  cue(name, combo = 0) {
    if (!this.ctx || this.muted || this.active.size > 72) return;
    const t = this.ctx.currentTime;
    if (name === 'hit') {
      this.drum('hit', t, .48, .94 + Math.random() * .13);
      const accent = [0, 3, 7, 10, 12][combo % 5] ?? 0;
      this.tone('triangle', t + .012, hz(74 + accent), .17, .086);
    } else if (name === 'break' || name === 'boss') {
      const boss = name === 'boss';
      this.drum('kick', t, .5, boss ? .64 : .83);
      this.drum('shards', t, .5, boss ? .71 : 1);
      for (let i = 0; i < (boss ? 9 : 5); i++) {
        this.tone('sine', t + i*.038, 1300 + Math.random()*2800, .29, .056, Math.sin(i*2)*.8);
      }
      if (boss) this.drum('hit', t + .16, .32, .46);
    } else if (name === 'miss') {
      this.tone('square', t, 145, .15, .087, 0, 700);
      this.tone('square', t + .045, 99, .13, .085, 0, 510);
    } else if (name === 'ui') {
      this.tone('sine', t, hz(81), .09, .12);
    } else if (name === 'start' || name === 'clear') {
      const notes = name === 'clear' ? [50,57,62,65,69,74,81,86] : [50,57,62];
      this.drum('kick', t, .32, .9);
      notes.forEach((note, i) => {
        this.tone('triangle', t + i*.086, hz(note), 1.2, .21, i%2 ? -.36 : .36);
        this.tone('sine', t + i*.086, hz(note+12), .45, .06);
      });
    }
  }
}
