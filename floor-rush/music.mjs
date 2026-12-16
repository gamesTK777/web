import { harmony } from './harmony.mjs';
import { buildKit } from './instruments.mjs';

// Only the selected song occupies a decoded audio buffer. Effects have a
// separate gain path and never interrupt or attenuate the vocal recording.
function musicUrl(id) {
  return new URL('./audio/'+id+'.mp3',import.meta.url).href;
}

export class Sound {
  constructor(options) {
    this.options = options;
    this.active = new Set();
    this.nextFill = 0;
    this.held = [null,null,null,null];
  }

  async enable() {
    if (!this.ctx) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      this.ctx = new Audio({latencyHint:'interactive'});
      this.music = this.ctx.createGain();
      this.fx = this.ctx.createGain();
      // The two sliders can both be at 100%. Leave normal samples untouched
      // and round only the peaks where the two channels sum above -2 dBFS.
      const out=this.ctx.createWaveShaper();
      const knee=new Float32Array(4097);
      for(let i=0;i<knee.length;i++) {
        const x=i/2048-1;
        knee[i]=Math.abs(x)<=.795 ? x : Math.sign(x)*(.795+.16*Math.tanh((Math.abs(x)-.795)/.16));
      }
      out.curve=knee;
      this.music.connect(out);
      this.fx.connect(out);
      out.connect(this.ctx.destination);
      this.applyVolume();
      this.bus = this.ctx.createGain();
      // Shape the instrument mix. Neither a hit nor a miss changes
      // the vocal level, and the dry, instantaneous path has no compressor delay.
      const clip = this.ctx.createWaveShaper();
      const curve = new Float32Array(4097);
      for(let i=0;i<curve.length;i++) {
        const x=i/2048-1;
        curve[i]=.35*Math.tanh(x/.35);
      }
      clip.curve=curve;
      this.bus.connect(clip).connect(this.fx);
      // A short stereo club room, high-passed to leave the bass line clean.
      const room=this.ctx.createConvolver(), reverb=this.ctx.createGain();
      const air=this.ctx.createBiquadFilter();
      const tail=this.ctx.createBuffer(2,Math.ceil(this.ctx.sampleRate*.67),this.ctx.sampleRate);
      let seed=4817;
      for(let c=0;c<2;c++) {
        const data=tail.getChannelData(c);
        for(let i=0;i<data.length;i++){
          const t=i/this.ctx.sampleRate-.021;
          seed=(Math.imul(1664525,seed)+1013904223)>>>0;
          if(t>0) data[i]=(seed/2147483648-1)*Math.exp(-t*8.7);
        }
      }
      room.buffer=tail;
      air.type='highpass';
      air.frequency.value=620;
      reverb.gain.value=.38;
      this.dry=this.ctx.createGain();
      this.dry.connect(this.bus);
      this.dry.connect(air).connect(room).connect(reverb).connect(this.bus);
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
    this.kit=buildKit(this.ctx,id);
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
    if(this.ctx) {
      const t=this.ctx.currentTime;
      for(const voice of this.active) this.cut(voice,t);
      this.active.clear();
      this.held.fill(null);
      this.nextFill=0;
    }
    if(!this.src) return;
    const t=this.ctx.currentTime;
    this.src.onended=null;
    this.fade.gain.cancelScheduledValues(t);
    this.fade.gain.setTargetAtTime(0,t,.006);
    this.src.stop(t+.035);
    this.src=null;
  }

  cut(voice,t) {
    voice.gate.gain.setTargetAtTime(0,t,.005);
    voice.src.stop(t+.028);
    this.active.delete(voice);
  }

  play(sample, level, pan, time, decay=0, speed=1) {
    const {ctx}=this;
    if(this.active.size>=40) this.cut(this.active.values().next().value,ctx.currentTime);
    const src=ctx.createBufferSource();
    src.buffer=sample;
    src.playbackRate.value=speed;
    const amp=ctx.createGain(), gate=ctx.createGain();
    amp.gain.setValueAtTime(level,time);
    if(decay) {
      amp.gain.exponentialRampToValueAtTime(level*.126,time+decay*.74);
      amp.gain.exponentialRampToValueAtTime(.0001,time+decay);
    }
    src.connect(amp).connect(gate);
    if(ctx.createStereoPanner && pan) {
      const position=ctx.createStereoPanner();
      position.pan.value=pan;
      gate.connect(position).connect(this.dry);
    } else gate.connect(this.dry);
    const voice={src,gate};
    this.active.add(voice);
    src.onended=()=>this.active.delete(voice);
    src.start(time);
    if(decay) src.stop(time+decay+.01);
    return voice;
  }

  chord(beat) {
    const map=harmony[this.id];
    return map[Math.max(0,Math.min(map.length-1,Math.floor(beat+.06)))];
  }

  key(midi,level,pan,when,decay) {
    const part=this.kit.pitched(midi);
    return this.play(part.buffer,level,pan,when,decay,part.rate);
  }

  count() {
    if(this.options.sfx) this.play(this.kit.drums[2],.27,0,this.ctx.currentTime,0,.86);
  }

  ghost(lane) {
    if(this.options.sfx) this.play(this.kit.drums[lane],.105,(lane-1.5)*.26,this.ctx.currentTime,.073);
  }

  tap(lane,long,{beat,grade,combo,rush,bpm,duration}) {
    if(!this.options.sfx) return;
    const t=this.ctx.currentTime;
    const step=60/bpm;
    const accent=[1,.84,.68][grade];
    const pan=(lane-1.5)*.25;
    const chord=this.chord(beat);
    const midi=chord[lane];
    // Each side plays its own drum and its own voice of the current chord.
    this.play(this.kit.drums[lane],accent*[.38,.47,.38,.43][lane],pan,t);
    const voice=this.key(midi,.24*accent,pan,t,long?duration+.18:step*1.3);
    const partner=chord[(lane+2)%4];
    this.key(partner,.123*accent,-pan,t+.002,step*1.05);
    if(long) this.held[lane]={voice,midi,pan};
    const shine=rush ? .112 : combo>=10 ? .088 : .061;
    this.key(midi+12,shine*accent,-pan,t+.004,step*.86);
    if((rush || combo>=25) && grade===0 && Math.abs(beat-Math.round(beat))<.08) {
      // A soft, tempo-locked answer, only on the main pulse.
      this.key(partner+12,rush ? .052 : .037,-pan,t+step*.5,step*.8);
    }
  }

  release(lane,success,beat) {
    const held=this.held[lane];
    this.held[lane]=null;
    const t=this.ctx.currentTime;
    if(held && this.active.has(held.voice)) this.cut(held.voice,t);
    if(success && this.options.sfx) {
      // After a pause only the scoring hold survives, not the original voice.
      const midi=held?.midi ?? this.chord(beat)[lane];
      const pan=held?.pan ?? (lane-1.5)*.25;
      this.key(midi+12,.14,-pan,t,.24);
      this.play(this.kit.splash,.115,pan,t,.35,1.28);
    }
  }

  flourish({beat,bpm},big) {
    const t=this.ctx.currentTime;
    if(!this.options.sfx || t<this.nextFill) return;
    const step=60/bpm;
    this.nextFill=t+step*.85;
    const chord=this.chord(beat);
    const count=big?4:3;
    this.play(this.kit.splash,big ? .31 : .205,0,t,0,big ? .91 : 1.22);
    for(let i=0;i<count;i++) {
      const when=t+i*step*.125;
      this.key(chord[i]+12,(big ? .145 : .099)*(1-i*.08),-.6+i*.36,when,step*.96);
    }
  }

  milestone(info) { this.flourish(info,info.combo%50===0); }

  cheer(info) {
    this.flourish(info,true);
  }
}
