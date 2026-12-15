// RICOCHET — all instruments and impact sounds are synthesized locally.
const hz = midi => 440 * 2 ** ((midi - 69) / 12);
const wave = cycles => Math.sin(2 * Math.PI * cycles);
const decay = (t, rate) => Math.exp(-t * rate);

// Build a short, dry impact and fold in filtered reflections and room noise.
// Each version has its own attack, body and irregular early echoes.
function makeReport(sample, rate, variant) {
  const bodyHz = [86, 73, 99, 64][variant];
  const crack = [1.25, .97, 1.36, 1.08][variant];
  const filter = hz => 1 - Math.exp(-2 * Math.PI * hz / rate);
  const bright = filter(7100), mid = filter(1550), low = filter(290), bass = filter(62);
  let a = 0, b = 0, c = 0, d = 0;
  const buffer = sample(.54, (t, noise) => {
    a += (noise - a) * bright;
    b += (noise - b) * mid;
    c += (noise - c) * low;
    d += (noise - d) * bass;
    const snap = (a - b) * crack * (4 * decay(t, 195) + .75 * decay(t, 49));
    const crunch = (b - c) * (6 * decay(t, 53) + .84 * decay(t, 19));
    const air = (c - d) * (10 * decay(t, 25) + 1.7 * decay(t, 8));
    const body = wave(bodyHz * t + 2.45 * (1 - decay(t, 150))) * 1.42 * decay(t, 38);
    return Math.tanh(snap + crunch + air + body) * (.72 + .28 * decay(t, 25));
  });
  const data = buffer.getChannelData(0);
  const dry = data.slice(0, Math.ceil(rate * .13));
  let room = 0;
  for (let i = 0; i < dry.length; i++) {
    room += (dry[i] - room) * Math.min(1, mid * 1.5);
    dry[i] = room * (1 - i / dry.length);
  }
  for (const [delay, gain] of [[.025, .39],[.045, -.27],[.076, .24],[.129, -.19],[.213, .12],[.287, -.065]]) {
    const offset = Math.round(delay * rate * (.88 + .08 * variant));
    for (let i = 0; i < dry.length; i++) data[offset+i] += dry[i] * gain;
  }
  return buffer;
}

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
  let breeze = 0, wind = 0, cloth = 0;
  return {
    kick: sample(.35, (t, n) => Math.tanh(2.3 * wave(48*t + 2.8*(1 - decay(t, 72)))
      * decay(t, 15) + n * decay(t, 300))),
    hat: sample(.18, (t, n, edge) => edge * decay(t, 34)),
    snap: sample(.21, (t, n, edge) => wave(185*t) * .5 * decay(t, 38)
      + (n * .43 + edge * .44) * (decay(t, 21) + (t > .014 ? decay(t - .014, 45) : 0))),
    reports: [0, 1, 2, 3].map(i => makeReport(sample, ctx.sampleRate, i)),
    dodge: sample(.25, (t, n) => {
      const sweep = Math.exp(-((t - .063) ** 2) * 410);
      breeze += (n - breeze) * (1 - decay((620 + 3700*sweep) / ctx.sampleRate, 6.28));
      wind += (n - wind) * (1 - decay((200 + 1100*sweep) / ctx.sampleRate, 6.28));
      return (breeze - wind) * sweep * 2.8 * Math.min(1, t * 110);
    }),
    impact: sample(.37, (t, n) => {
      cloth += (n - cloth) * (1 - decay(940 / ctx.sampleRate, 6.28));
      const thump = wave(51*t + 2.8*(1-decay(t, 57))) * 1.7 * decay(t, 17);
      return Math.tanh(thump + cloth*4*(decay(t, 33) + .43*decay(Math.abs(t-.064), 44))
        + n*.25*decay(t, 32));
    }),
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
  variation = 0;
  lastHit = -1;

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
        // Leave headroom when a counter, a stage change and a chord coincide.
        const master = ctx.createGain();
        master.gain.value = .78;
        limiter.connect(master);
        master.connect(ctx.destination);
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
    this.lastHit = -1;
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
    src.buffer = typeof name === 'string' ? this.kit[name] : name;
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
      const heavy = combo > 0 && combo % 10 === 0;
      const sample = this.kit.reports[heavy ? 3 : this.variation++ % 3];
      const level = t - this.lastHit < .085 ? .44 : .54;
      this.drum(sample, t, level, .96 + Math.random() * .08, -.12);
      this.lastHit = t;
    } else if (name === 'counter') {
      const paired = t - this.lastHit < .04;
      this.drum(this.kit.reports[1], paired ? this.lastHit + .047 : t,
        paired ? .27 : .42, .80 + Math.random() * .09, .44);
    } else if (name === 'dodge') {
      this.drum('dodge', t, .20, .91 + Math.random() * .16, this.variation % 2 ? .54 : -.54);
    } else if (name === 'break' || name === 'boss') {
      const boss = name === 'boss';
      this.drum('kick', t, .5, boss ? .64 : .83);
      this.drum('shards', t, .5, boss ? .71 : 1);
      for (let i = 0; i < (boss ? 9 : 5); i++) {
        this.tone('sine', t + i*.038, 1300 + Math.random()*2800, .29, .056, Math.sin(i*2)*.8);
      }
      if (boss) this.drum(this.kit.reports[3], t + .16, .32, .62);
    } else if (name === 'miss') {
      this.drum('impact', t + .03, .47, .96 + Math.random() * .07, -.19);
      this.drum('shards', t + .058, .16, .49);
    } else if (name === 'defeat') {
      this.drum('impact', t, .47, .62);
      this.drum('impact', t + .32, .28, .51);
      this.drum('shards', t + .086, .14, .34);
      for (const [i, note] of [50, 45, 38].entries()) {
        this.tone('triangle', t + .19*i, hz(note), 1.42, .18, 0, 410);
      }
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
