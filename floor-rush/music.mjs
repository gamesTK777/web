// Only the selected song occupies a decoded audio buffer. Effects have a
// separate gain path and never interrupt or attenuate the vocal recording.
function musicUrl(id) {
  return new URL('./audio/'+id+'.mp3',import.meta.url).href;
}

export class Sound {
  constructor(options) {
    this.options = options;
  }

  async enable() {
    if (!this.ctx) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      this.ctx = new Audio({latencyHint:'interactive'});
      this.music = this.ctx.createGain();
      this.fx = this.ctx.createGain();
      this.music.connect(this.ctx.destination);
      this.fx.connect(this.ctx.destination);
      this.applyVolume();
      const rate = this.ctx.sampleRate;
      this.noise = this.ctx.createBuffer(1, Math.ceil(rate*.14), rate);
      const data = this.noise.getChannelData(0);
      let prior = 0;
      for(let i=0;i<data.length;i++) {
        const random = Math.random()-.5;
        const t = i/rate;
        data[i] = (random-prior) * (Math.exp(-t*56)+.33*Math.exp(-Math.abs(t-.024)*150));
        prior = random;
      }
    }
    await this.ctx.resume();
  }

  applyVolume() {
    if(!this.ctx) return;
    this.music.gain.setTargetAtTime(this.options.music*.0086,this.ctx.currentTime,.01);
    this.fx.gain.setTargetAtTime(this.options.sfx*.01,this.ctx.currentTime,.01);
  }

  async prepare(id) {
    await this.enable();
    if(this.id===id) return this.loading;
    this.request?.abort();
    this.id = id;
    this.request = new AbortController();
    this.loading = fetch(musicUrl(id), {signal:this.request.signal}).then(response=>{
      if (!response.ok) throw new Error('音源を取得できませんでした。');
      return response.arrayBuffer();
    }).then(bytes=>this.ctx.decodeAudioData(bytes));
    try {
      return await this.loading;
    } catch (error) {
      if (this.id===id) this.id=null;
      throw error;
    }
  }

  start(buffer, offset, wait, previewEnd) {
    this.stop();
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const fade = ctx.createGain();
    src.connect(fade);
    fade.connect(this.music);
    const begin = ctx.currentTime + wait;
    this.origin = begin-offset;
    fade.gain.setValueAtTime(0,begin);
    fade.gain.linearRampToValueAtTime(1,begin+(previewEnd ? .25 : .015));
    if (previewEnd) {
      const end = begin+previewEnd-offset;
      fade.gain.setValueAtTime(1,end-.7);
      fade.gain.linearRampToValueAtTime(0,end);
      src.start(begin,offset,previewEnd-offset);
    } else {
      src.start(begin,offset);
    }
    this.src = src;
    this.fade = fade;
    return src;
  }

  time() {
    const ctx = this.ctx;
    const playbackDelay = Math.min(.35,ctx.outputLatency || 0);
    return ctx.currentTime - this.origin - playbackDelay;
  }

  stop() {
    if(!this.src) return;
    const t=this.ctx.currentTime;
    this.src.onended=null;
    this.fade.gain.cancelScheduledValues(t);
    this.fade.gain.setTargetAtTime(0,t,.006);
    this.src.stop(t+.035);
    this.src=null;
  }

  tone(hz, end, time, duration, level, shape='sine') {
    const osc=this.ctx.createOscillator();
    const env=this.ctx.createGain();
    osc.type=shape;
    osc.frequency.setValueAtTime(hz,time);
    osc.frequency.exponentialRampToValueAtTime(end,time+duration);
    env.gain.setValueAtTime(0,time);
    env.gain.linearRampToValueAtTime(level,time+.003);
    env.gain.exponentialRampToValueAtTime(.0001,time+duration);
    osc.connect(env).connect(this.fx);
    osc.start(time);
    osc.stop(time+duration+.005);
  }

  tap(lane,long=false) {
    if(!this.options.sfx) return;
    const t=this.ctx.currentTime;
    const src=this.ctx.createBufferSource();
    src.buffer=this.noise;
    src.playbackRate.value=[.86,1.16,1.32,.98][lane];
    const mix=this.ctx.createGain();
    mix.gain.value=long?.24:.16;
    src.connect(mix);
    if(this.ctx.createStereoPanner) {
      const panner=this.ctx.createStereoPanner();
      panner.pan.value=(lane-1.5)*.28;
      mix.connect(panner).connect(this.fx);
    } else mix.connect(this.fx);
    src.start();
    this.tone(350+55*lane,90,t,.071,.112);
    this.tone(1580+lane*90,980,t,.044,.048);
  }

  cheer() {
    const t = this.ctx.currentTime;
    for(let i=0;i<3;i++) this.tone(520+i*180,1520+i*180,t+i*.048,.15,.046,'triangle');
  }
}
