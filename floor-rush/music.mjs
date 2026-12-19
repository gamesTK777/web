import { harmony } from './harmony.mjs?v=sync1';
import { buildKit } from './instruments.mjs?v=sync1';

import { splitMix, PlayClock } from './performance.mjs?v=sync1';

function musicUrl(id) {
  return new URL('./audio/'+id+'.mp3',import.meta.url).href;
}

export class Sound {
  constructor(options) {
    this.options = options;
    this.active = new Set();
    this.takes=[0,0,0,0];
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
        curve[i]=.51*Math.tanh(x/.51);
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
          if(t>0) data[i]=(seed/2147483648-1)*Math.exp(-t*6.1);
        }
      }
      room.buffer=tail;
      air.type='highpass';
      air.frequency.value=620;
      reverb.gain.value=.42;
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

  async decode(id,signal) {
    const response=await fetch(musicUrl(id),{signal});
    if(!response.ok) throw Error('音源を取得できませんでした。');
    return this.ctx.decodeAudioData(await response.arrayBuffer());
  }

  async prepare(track) {
    await this.enable();
    const {id}=track;
    if(this.id===id) return this.loading;
    this.request?.abort();
    this.id=id;
    this.mix=null;
    this.request=new AbortController();
    const {signal}=this.request;
    this.rack ??= this.decode('rack').catch(error=>{this.rack=null;throw error;});
    const task=this.loading=Promise.all([
      this.decode(id,signal),this.rack,
      this.decode('keys/'+id,signal),
      import('./audio/keys/'+id+'.mjs?v=sync1')
    ]).then(([master,rack,bank,{default:layout}])=>{
      if(this.loading!==task) throw new DOMException('選曲を変更しました','AbortError');
      this.kit=buildKit(rack,id);
      this.mix=splitMix(this.ctx,master,bank,track,layout);
      return this.mix.master;
    });
    try {
      return await task;
    } catch(error) {
      if(this.loading===task) this.id=null;
      throw error;
    }
  }

  preview() {
    return this.start(this.mix.preview,0,0,0);
  }

  start(buffer, offset, wait, countIn) {
    this.stop();
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const fade = ctx.createGain();
    src.connect(fade);
    fade.connect(this.music);
    const begin = ctx.currentTime + wait;
    this.origin = begin-offset;
    this.clock = new PlayClock(ctx,this.origin);
    fade.gain.setValueAtTime(0,begin);
    fade.gain.linearRampToValueAtTime(1,begin+(countIn ? .015 : .25));
    if (!countIn) {
      const end = begin+buffer.duration;
      fade.gain.setValueAtTime(1,end-.7);
      fade.gain.linearRampToValueAtTime(0,end);
      src.start(begin,0,buffer.duration);
    } else {
      src.start(begin,offset);
      // Schedule the entire count-in once. Frame delays, output latency and
      // manual judgement compensation should never cause a second click.
      if(this.options.sfx) for(let i=0;i<countIn;i++)
        this.play(this.kit.drum(4,0,.82),.22,0,begin-wait+i*wait/countIn);
    }
    this.src = src;
    this.fade = fade;
    return src;
  }

  time(timestamp) {
    return this.clock.read(timestamp);
  }

  stop() {
    if(this.ctx) {
      const t=this.ctx.currentTime;
      for(const voice of this.active) this.cut(voice,t);
      this.active.clear();
      this.held.fill(null);
      this.takes.fill(0);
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

  // Short, quiet articulation used when the sampled sound has a soft onset.
  play(sample,level,pan,time,length=sample.span) {
    const {ctx}=this;
    if(this.active.size>=40) this.cut(this.active.values().next().value,ctx.currentTime);
    const src=ctx.createBufferSource();
    src.buffer=sample.buffer;
    src.playbackRate.value=sample.rate;
    const amp=ctx.createGain(),gate=ctx.createGain();
    const span=Math.min(sample.span,Math.max(.02,length));
    amp.gain.setValueAtTime(level,time);
    amp.gain.setValueAtTime(level,time+span-Math.min(.067,span*.46));
    amp.gain.linearRampToValueAtTime(0,time+span);
    src.connect(amp).connect(gate);
    if(ctx.createStereoPanner && pan) {
      const p=ctx.createStereoPanner();
      p.pan.value=pan;
      gate.connect(p).connect(this.dry);
    } else gate.connect(this.dry);
    const voice={src,gate};
    this.active.add(voice);
    src.onended=()=>this.active.delete(voice);
    src.start(time,sample.offset);
    src.stop(time+span);
    return voice;
  }

  chord(beat) {
    const map=harmony[this.id];
    return map[Math.max(0,Math.min(map.length-1,Math.floor(beat+.06)))];
  }

  ghost(lane) {
    if(this.options.sfx) this.play(this.kit.drum(4),.037,(lane-1.5)*.18,this.ctx.currentTime,.046);
  }

  strike(note,when,skip,force) {
    const {ctx,mix}=this;
    const clip=mix.keys[note.index];
    if(skip>=clip.span) return;
    const src=ctx.createBufferSource(),gate=ctx.createGain();
    src.buffer=mix.bank;
    src.connect(gate).connect(this.fx);
    gate.gain.setValueAtTime(0,when);
    gate.gain.linearRampToValueAtTime(force,when+(skip>.025?.008:.001));
    const voice={src,gate};
    this.active.add(voice);
    src.onended=()=>this.active.delete(voice);
    src.start(when,clip.offset+skip,clip.span-skip);
    if(note.length) this.held[note.lane]=voice;
  }

  tap(note,grade,beat) {
    if(!this.options.sfx) return;
    const {part,index,lane,length,accent}=note;
    const {ctx,kit}=this;
    const now=ctx.currentTime;
    const target=this.origin+note.time-.008;
    // There is no second kick on top of the record. Trigger the missing
    // attack directly. Keep tonal tails phase-locked to the backing.
    const when=Math.max(now,Math.min(now+.012,target));
    const slip=Math.max(0,when-target);
    const skip=length || (part>=2 && slip<.115) ? slip : 0;
    const weight=[1,.92,.83][grade];
    this.strike(note,when,skip,1.49*weight);
    const force=weight*(.64+.43*accent),pan=(lane-1.5)*.14;
    const take=this.takes[lane]++%2;
    if(part<=1) {
      this.play(kit.drum(part===0?0:1,take),force*(part===0?.14:.18),pan,when,.11);
    } else {
      const pitch=this.mix.keys[index].pitch;
      const tone=part===2?'bass':part===4?'pluck':kit.sounds[lane||1];
      const midi=part===2?this.chord(beat)[0]-12 : pitch||this.chord(beat)[lane];
      this.play(kit.tone(tone,midi),force*(part===4?.29:.19),pan,when,part===4?.21:.145);
      this.play(kit.drum(4,take),force*.104,pan,when,.065);
    }
  }

  restoreHolds(notes,offset) {
    if(!this.options.sfx) return;
    for(const n of notes) if(n && n.end>offset) {
      const start=Math.max(offset,n.time-.008);
      this.strike(n,this.origin+start,start-n.time+.008,1.49);
    }
  }

  release(lane,success) {
    const voice=this.held[lane];
    this.held[lane]=null;
    if(!success && this.active.has(voice)) this.cut(voice,this.ctx.currentTime);
  }

  cheer() {
    if(this.options.sfx) this.play(this.kit.drum(5,1,.91),.21,0,this.ctx.currentTime);
  }
}
