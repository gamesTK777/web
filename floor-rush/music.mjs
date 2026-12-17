import { harmony } from './harmony.mjs?v=duo1';
import { buildKit } from './instruments.mjs?v=duo1';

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
    this.takes=[0,0,0,0];
    this.nextAnswer=0;
    this.lastTap=-1;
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

  async prepare(id) {
    await this.enable();
    if(this.id===id) return this.loading;
    this.request?.abort();
    this.id=id;
    this.request=new AbortController();
    // The sample bank survives a quick switch between song previews.
    this.rack ??= this.decode('rack').catch(error=>{this.rack=null;throw error;});
    const task=this.loading=Promise.all([this.decode(id,this.request.signal),this.rack])
      .then(([song,rack])=>{
        if(this.loading===task) this.kit=buildKit(rack,id);
        return song;
      });
    try {
      return await task;
    } catch(error) {
      if(this.loading===task) this.id=null;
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
      this.takes.fill(0);
      this.nextAnswer=0;
      this.lastTap=-1;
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

  // Every hit starts immediately. Only the stereo replies use the beat clock.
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

  count() {
    if(this.options.sfx) this.play(this.kit.drum(4,0,.82),.22,0,this.ctx.currentTime);
  }

  ghost(lane,beat=0) {
    if(!this.options.sfx) return;
    const t=this.ctx.currentTime, pan=(lane-1.5)*.18;
    // An unscored touch still plays the lane, without the success accent.
    this.play(this.kit.drum(this.kit.drums[lane]),.075,pan,t,.101);
    this.play(this.kit.tone(this.kit.sounds[lane],this.chord(beat)[lane]-(lane===0?12:0)),.06,pan,t,.116);
  }

  tap(lane,long,{beat,grade,combo,rush,bpm,duration,accent,energy=.6}) {
    if(!this.options.sfx) return;
    const t=this.ctx.currentTime, step=60/bpm;
    const kit=this.kit;
    const pan=[0,-.27,.22,.35][lane];
    const chord=this.chord(beat);
    const onBeat=Math.abs(beat-Math.round(beat))<.11;
    const take=this.takes[lane]++%2;
    const power=accent ?? (onBeat ? .88 : .59);
    const pair=t-this.lastTap<.046;
    this.lastTap=t;
    const force=[1,.82,.64][grade]*(.73+.37*power)*(.85+.21*energy)*(pair ? .82 : 1);
    const level=force*[.455,.28,.285,.25][lane];
    const midi=chord[lane]-(lane===0 ? 12 : 0);
    const sound=kit.sounds[lane];
    const wide=this.id==='bloom'||this.id==='sunrise';
    const dry=step*kit.length[lane]*(.87+.19*power);
    const drum=kit.drums[lane];
    // Low impact, backbeat, syncopated top, and a wide reply. Variations
    // share pitch with the recording, while percussion can move a little.
    this.play(kit.drum(drum,take,1+take*.027),force*[.48,.51,.42,.42][lane],pan*.55,t);
    this.play(kit.tone(sound,midi),level,pan,t,dry);
    if(lane===1 || lane===3) {
      const partner=lane===1?chord[2]:chord[1];
      // Layer a contrasting chord colour, leaving the backbeat exposed.
      const layer=sound==='brass' ? 'ivory' : sound;
      this.play(kit.tone(layer,partner),level*.77,-pan,t+.004,dry);
      if(lane===3 || power>.84) this.play(kit.tone(layer,chord[0]),level*.59,0,t,dry);
      if(lane===3) this.play(kit.tone('sky',partner+12),level*.43,-.46,t+.006,dry*1.32);
    }
    if(grade===0) {
      // Tight tick on the impact, open stereo wash on a strong attack.
      if(lane!==2) this.play(kit.drum(4,take,1.16),force*.19,-pan,t,.085);
      if(pair || (power>.76 && drum!==5)) {
        this.play(kit.drum(5,take,pair ? .91 : 1.19),force*(pair ? .28 : .19),-pan,t,pair ? .49 : .30);
      }
      if(lane===2) this.play(kit.tone('pluck',midi+12),level*.58,-pan,t+.006,dry*1.35);
    }
    if(long) {
      const voice=this.play(kit.tone('pad',chord[lane]),.193*force,pan,t,duration+.06);
      this.held[lane]={voice,midi:chord[lane],pan};
    }
    // A short answer grows out of a streak. Reserve the space between
    // kicks for a chopped pickup, and avoid triggering twice on a chord.
    if(!pair && grade===0 && (rush || combo>=10) && t>=this.nextAnswer) {
      const bright=wide || this.id==='orbit';
      const delay=step*(bright ? .75 : .5);
      const when=t+delay;
      this.nextAnswer=t+step*(rush ? .9 : 1.86);
      const next=this.chord(beat+delay/step);
      if(bright || lane>0) {
        this.play(kit.tone(bright?'pluck':'ivory',next[(lane+1)%3+1]),force*kit.tail,-pan*1.65,when,step*.41);
      } else {
        this.play(kit.tone('bass',next[0]-12),force*.18,0,when,step*.31);
      }
      if(rush || combo>=25)
        this.play(kit.drum(4,take,1.05),force*.115,-.32,t+step*.25,.08);
      if(rush && bright)
        this.play(kit.tone('sky',this.chord(beat+1)[2]+12),.08*force,.45,t+step,step*.48);
    }
  }

  release(lane,success,beat) {
    const held=this.held[lane];
    this.held[lane]=null;
    const t=this.ctx.currentTime;
    if(held && this.active.has(held.voice)) this.cut(held.voice,t);
    if(success && this.options.sfx) {
      const midi=this.chord(beat)[lane];
      this.play(this.kit.tone('pluck',midi+ (midi<70?12:0)),.21,-(held?.pan||0),t,.26);
      this.play(this.kit.drum(5,1,1.22),.17,held?.pan||0,t,.32);
    }
  }

  flourish({beat,bpm},big) {
    const t=this.ctx.currentTime;
    if(!this.options.sfx || t<this.nextFill) return;
    const step=60/bpm;
    this.nextFill=t+step*1.45;
    const smooth=this.id==='bloom'||this.id==='orbit'||this.id==='sunrise';
    // Chopped echoes fan out across the stereo image, then land on the
    // next downbeat with a reversed cymbal. The vocal bus stays untouched.
    const span=step*(Math.floor(beat+.32)+1-beat);
    const end=t+span;
    this.play(this.kit.drum(5,0,big ? .91 : 1.18),big ? .25 : .18,0,t);
    if(big) this.play(this.kit.drum(6,0,.4/span),.155,0,t);
    for(const [i,key] of (smooth?[1,3,2]:[2,2,1]).entries()) {
      const chord=this.chord(beat+i*.25);
      this.play(this.kit.tone(smooth?'pluck':'brass',chord[key]+(smooth&&key===1?12:0)),(.18-.032*i)*(big?1:.77),-.54+i*.54,t+step*i*.25,step*.255);
    }
    if(big) {
      this.play(this.kit.drum(7,0,.83),.095,.07,end,.22);
      this.play(this.kit.drum(5,1,.8),.236,0,end);
    }
  }

  milestone(info) { this.flourish(info,info.combo%50===0); }

  cheer(info) {
    this.flourish(info,true);
  }
}
