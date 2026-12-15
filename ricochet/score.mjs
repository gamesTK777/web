import { asset } from './assets.mjs';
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

export class Soundtrack {
  active = new Set();
  muted = false;
  playing = false;
  position = 0;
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
      this.startMusic();
    } catch {
      // Audio may be disabled by the browser. Typing still works.
    }
  }

  mute(muted) {
    this.muted = muted;
    if (muted) this.stopVoices();
    else if (this.ctx || this.playing) this.unlock();
  }

  play() {
    this.playing = true;
    this.startMusic();
  }

  // One decoded loop for the entire run. Pause retains the transport position,
  // including when audio is muted while the file is still being decoded.
  async startMusic() {
    if (!this.playing || !this.ctx || this.muted || this.track) return;
    try {
      if (!this.record) {
        this.loading ??= fetch(asset('pulse.mp3')).then(response => {
          if (!response.ok) throw new Error('BGM '+response.status);
          return response.arrayBuffer();
        }).then(bytes => this.ctx.decodeAudioData(bytes));
        this.record = await this.loading;
      }
      if (!this.playing || this.muted || this.track) return;
      const track = this.ctx.createBufferSource();
      track.buffer = this.record;
      track.loop = true;
      const music = this.ctx.createGain();
      music.gain.value = .68;
      track.connect(music);
      music.connect(this.limiter);
      this.started = this.ctx.currentTime;
      track.start(this.started, this.position);
      this.track = track;
    } catch (error) {
      this.loading = null;
      console.warn('BGMを読み込めませんでした。', error);
    }
  }

  pause(rewind = false) {
    this.playing = false;
    this.stopVoices();
    if (rewind) this.position = 0;
  }

  stopVoices() {
    if (this.track) {
      this.position = (this.position + this.ctx.currentTime - this.started) % this.record.duration;
      this.track.stop();
      this.track.disconnect();
      this.track = null;
    }
    this.lastHit = -1;
    if (!this.bus) return;
    const now = this.ctx.currentTime;
    this.bus.gain.linearRampToValueAtTime(0, now + .012);
    for (const voice of this.active) voice.stop(now + .014);
    this.active.clear();
    this.bus = null;
  }

  route(source, output, time, duration, pan = 0) {
    if (!this.bus) {
      this.bus = this.ctx.createGain();
      this.bus.gain.value = .74;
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
