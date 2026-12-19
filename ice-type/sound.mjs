import {clipIds} from './chants.mjs?v=yuki2';

// Original scores in D major / B minor. Each encoded loop has 400 ms of
// wrapped audio on both sides so MP3 priming and padding stay outside it.
const scores = {
  menu: {url:new URL('./audio/menu.mp3',import.meta.url).href, seconds:48*60/78, volume:.57},
  play: {url:new URL('./audio/play.mp3',import.meta.url).href, seconds:64, volume:.46},
  boss: {url:new URL('./audio/boss.mp3',import.meta.url).href, seconds:40, volume:.43}
};
const pad=.4;
const hz=n=>440*2**((n-69)/12);

export class Sound {
  constructor() {
    this.muted=false;
    this.target='off';
    this.buffers=new Map();
    this.spoken=true;
    this.clips=new Map();
    this.speechId=0;
    this.voices=new Set();
    this.turn=0;
    this.request=0;
    this.refresh=()=>this.sync();
    document.addEventListener('visibilitychange',this.refresh);
  }

  setup(Context) {
    const c=this.ctx=new Context({latencyHint:'interactive'});
    this.master=c.createGain();
    this.master.gain.value=0;
    this.master.connect(c.destination);

    const out=c.createWaveShaper();
    const curve=new Float32Array(2049);
    for(let i=0;i<curve.length;i++){
      const x=i/1024-1;
      curve[i]=Math.abs(x)<.7 ? x : Math.sign(x)*(.7+.24*Math.tanh((Math.abs(x)-.7)/.24));
    }
    out.curve=curve;
    out.connect(this.master);
    // Keep speech separate from the capped pool of synthesized effects.
    this.bed=c.createGain();
    this.bed.connect(out);
    this.dialogue=c.createGain();
    this.dialogue.gain.value=.92;
    this.dialogue.connect(out);
    this.music=c.createGain();
    this.music.connect(this.bed);
    this.effects=c.createGain();
    this.effects.gain.value=.80;
    this.effects.connect(this.bed);

    // Reuse one wind buffer and a short, wide shimmer room for all spells.
    this.wind=c.createBuffer(1,c.sampleRate*2,c.sampleRate);
    const noise=this.wind.getChannelData(0);
    for(let i=0;i<noise.length;i++)noise[i]=Math.random()*2-1;
    const ir=c.createBuffer(2,Math.ceil(c.sampleRate*.78),c.sampleRate);
    for(let k=0;k<2;k++){
      const data=ir.getChannelData(k);
      for(let i=0;i<data.length;i++){
        const age=i/c.sampleRate-.020;
        if(age>0)data[i]=(Math.random()*2-1)*Math.exp(-age*6.9);
      }
    }
    const room=c.createConvolver(), send=c.createGain();
    room.buffer=ir;
    send.gain.value=.30;
    this.effects.connect(room).connect(send).connect(this.bed);
    const echo=c.createGain();
    echo.gain.value=.27;
    this.dialogue.connect(echo).connect(room);
    c.addEventListener('statechange',this.refresh);
  }

  // Call in the start / unmute gesture. Sound is optional when Web Audio
  // isn't available. Never schedule a queue of hits on a suspended clock.
  resume() {
    const Context=window.AudioContext || window.webkitAudioContext;
    if(!Context || this.muted || document.hidden)return;
    try {
      if(!this.ctx)this.setup(Context);
      if(this.ctx.state==='running'){
        if(this.target!=='off' && !this.track && !this.waiting)this.sync();
        return;
      }
      return this.ctx.resume().then(this.refresh).catch(()=>{});
    }catch{
      // Some embedded browsers deny audio. Retry on the next user gesture.
      return;
    }
  }

  setMuted(value) {
    if(this.muted===!!value)return;
    this.muted=!!value;
    if(!this.muted)this.resume();
    this.sync();
  }

  setSpoken(enabled){
    this.spoken=enabled;
    if(!enabled)this.stopLine();
    else this.warmLines();
  }

  loadLine(id){
    if(!this.clips.has(id)){
      const url=new URL('./audio/yuki/'+id+'.mp3?v=yuki2',import.meta.url).href;
      const pending=fetch(url).then(response=>{
        if(!response.ok)throw Error('ユキの声を読み込めませんでした');
        return response.arrayBuffer();
      }).then(bytes=>this.ctx.decodeAudioData(bytes)).catch(()=>{
        // A missed download leaves the balloon and the normal hit effects intact.
        this.clips.delete(id);
        return null;
      });
      this.clips.set(id,pending);
    }
    return this.clips.get(id);
  }

  warmLines(){
    if(!this.ctx||!this.spoken||this.muted||document.hidden)return;
    for(const id of clipIds)this.loadLine(id);
  }

  cancelPendingLine(){this.speechId++;}

  stopLine(){
    this.cancelPendingLine();
    if(!this.line)return;
    const t=this.ctx.currentTime;
    this.line.amp.gain.setTargetAtTime(0,t,.01);
    this.line.src.stop(t+.045);
    this.line=null;
    this.bed.gain.setTargetAtTime(1,t,.06);
  }

  async speak(id){
    const c=this.ctx;
    if(!c||!this.spoken||this.muted||document.hidden||this.target==='off')return;
    const start=performance.now();
    const serial=++this.speechId;
    const buffer=await this.loadLine(id);
    // Leave the last syllable intact if the preceding line is almost over.
    // The controls and captions never wait, and a newer cue cancels this one.
    const coaching=/^(praise|try)/.test(id);
    const remaining=this.line?.end-c.currentTime;
    if(coaching&&remaining>0&&remaining<.22&&serial===this.speechId){
      await new Promise(done=>setTimeout(done,remaining*1000+18));
    }
    // Never replay stale voices after a slow fetch, an interruption or a pause.
    const limit=coaching?500:230;
    if(!buffer||serial!==this.speechId||document.hidden||c.state!=='running'||performance.now()-start>limit)return;
    const delay=this.line ? .046 : 0;
    this.stopLine();
    const src=c.createBufferSource(),amp=c.createGain();
    src.buffer=buffer;
    src.connect(amp).connect(this.dialogue);
    const t=c.currentTime;
    this.bed.gain.setTargetAtTime(.58,t,.015);
    this.line={src,amp,end:t+delay+buffer.duration};
    src.onended=()=>{
      if(this.line?.src!==src)return;
      this.line=null;
      this.bed.gain.setTargetAtTime(1,c.currentTime,.085);
    };
    src.start(t+delay);
  }

  scene(name) {
    this.target=Object.hasOwn(scores,name)?name:'off';
    this.sync();
  }

  async load(name) {
    if(!this.buffers.has(name)){
      const pending=fetch(scores[name].url).then(response=>{
        if(!response.ok)throw Error('BGMを読み込めませんでした');
        return response.arrayBuffer();
      }).then(bytes=>this.ctx.decodeAudioData(bytes));
      this.buffers.set(name,pending);
    }
    return this.buffers.get(name);
  }

  fadeTrack(time,fade) {
    if(!this.track)return;
    const {src,amp,name,start,offset}=this.track;
    this.previous={name,offset:(offset+Math.max(0,time-start))%scores[name].seconds};
    this.track=null;
    amp.gain.cancelScheduledValues(time);
    amp.gain.setTargetAtTime(0,time,fade/6);
    src.stop(time+fade);
  }

  sync() {
    const c=this.ctx;
    if(!c)return;
    const t=c.currentTime;
    const silent=this.muted || document.hidden || this.target==='off' || c.state!=='running';
    if(silent){
      this.stopLine();
      this.master.gain.setTargetAtTime(0,t,.006);
      this.waiting=null;
      this.request++;
      this.fadeTrack(t,.04);
      for(const node of this.voices)node.stop(t+.026);
      this.voices.clear();
      return;
    }
    this.master.gain.setTargetAtTime(1,t,.015);
    const name=this.target;
    if(this.track?.name===name || this.waiting===name)return;
    this.fadeTrack(t,.38);
    this.waiting=name;
    const serial=++this.request;
    const loading=this.load(name);
    this.warmLines();
    loading.then(buffer=>{
      if(serial!==this.request)return;
      this.waiting=null;
      const {volume,seconds}=scores[name];
      const src=c.createBufferSource(),amp=c.createGain();
      src.buffer=buffer;
      src.loop=true;
      src.loopStart=pad;
      src.loopEnd=pad+seconds;
      src.connect(amp).connect(this.music);
      const start=c.currentTime;
      const offset=this.previous?.name===name ? this.previous.offset : 0;
      this.previous=null;
      amp.gain.setValueAtTime(0,start);
      amp.gain.linearRampToValueAtTime(volume,start+.23);
      src.start(start,pad+offset);
      this.track={src,amp,name,start,offset};
    }).catch(()=>{
      // Leave effects playable if one music file failed.
      this.buffers.delete(name);
      if(serial===this.request)this.waiting=null;
    });
  }

  // The source cap also covers fast key rolls and overlapping spell trails.
  voice(source,input,t,duration,level,attack,pan,offset=0) {
    const c=this.ctx, gain=c.createGain();
    if(this.voices.size>=48){
      const oldest=this.voices.values().next().value;
      oldest.stop();
      this.voices.delete(oldest);
    }
    gain.gain.setValueAtTime(0,t);
    gain.gain.linearRampToValueAtTime(level,t+attack);
    gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
    input.connect(gain);
    if(pan && c.createStereoPanner){
      const side=c.createStereoPanner();
      side.pan.value=pan;
      gain.connect(side).connect(this.effects);
    }else gain.connect(this.effects);
    this.voices.add(source);
    source.onended=()=>this.voices.delete(source);
    if(offset)source.start(t,offset);
    else source.start(t);
    source.stop(t+duration+.01);
  }

  play(name) {
    const c=this.ctx;
    if(!c || this.muted || document.hidden || c.state!=='running' || this.target==='off')return;
    const now=c.currentTime;
    const tone=(key,level,dur,delay=0,pan=0,slide=0,kind='sine',attack=.004)=>{
      const t=now+delay,osc=c.createOscillator();
      osc.type=kind;
      osc.frequency.setValueAtTime(hz(key),t);
      if(slide)osc.frequency.exponentialRampToValueAtTime(hz(key+slide),t+dur*.53);
      this.voice(osc,osc,t,dur,level,attack,pan);
    };
    const bell=(key,level,delay=0,pan=0,dur=.66)=>{
      tone(key,level,dur,delay,pan);
      tone(key+19.03,level*.29,dur*.45,delay,-pan);
      tone(key+27.7,level*.18,dur*.22,delay,pan);
    };
    const wind=(from,to,level,dur,delay=0,pan=0,attack=.015)=>{
      const t=now+delay,src=c.createBufferSource(),bp=c.createBiquadFilter();
      src.buffer=this.wind;
      bp.type='bandpass';
      bp.Q.value=.96;
      bp.frequency.setValueAtTime(from,t);
      bp.frequency.exponentialRampToValueAtTime(to,t+dur*.78);
      src.connect(bp);
      this.voice(src,bp,t,dur,level,attack,pan,Math.random()*(1.95-dur));
    };
    const sparks=(keys,gap,level,delay=0)=>{
      keys.forEach((key,i)=>bell(key,level,delay+i*gap,(i%2 ? .42 : -.42),.59));
    };
    switch(name){
      case 'select': bell(83,.093,0,0,.22); break;
      case 'start': sparks([62,69,74,78,81],.072,.14); wind(600,5600,.105,.9,0,0,.25); break;
      case 'hit': {
        const k=[74,78,81,83,86,81,78,81][this.turn++%8];
        bell(k,.135,0,.11*(this.turn%3-1),.38);
        tone(66,.081,.14,0,0,-15,'triangle');
        break;
      }
      case 'miss':
        this.turn=0;
        tone(62,.108,.20,0,0,-5,'triangle');
        wind(790,390,.10,.17);
        break;
      case 'icicle':
        wind(3900,750,.18,.28,.01,.17);
        tone(96,.038,.17,.01,.22,-13);
        wind(6100,1360,.145,.093,.097,-.18);
        bell(90,.069,.115,-.2,.25);
        break;
      case 'blizzard':
        wind(1350,7600,.16,.59,0,-.31,.082);
        wind(5400,920,.13,.6,.12,.48,.044);
        sparks([93,90,86],.066,.067,.045);
        break;
      case 'storm':
        wind(410,4900,.27,.83,0,-.34,.14);
        wind(2450,460,.19,.87,.12,.35,.085);
        tone(52,.16,.56,.09,0,-15,'triangle');
        sparks([81,86,90,93],.061,.079,.07);
        break;
      case 'wall':
        tone(42,.22,.78,0,0,12,'triangle');
        wind(320,4300,.23,.75,0,0,.24);
        sparks([62,69,74,81,86],.062,.14);
        tone(88,.092,.54,.27,-.34,-2);
        break;
      case 'bomb':
        wind(700,7900,.25,.35,0,0,.21);
        tone(57,.088,.34,0,0,24,'triangle');
        tone(52,.32,1.1,.22,0,-20);
        wind(1650,280,.46,1.21,.22);
        wind(4800,950,.19,1.18,.23,-.2);
        sparks([74,78,81,86,93,90,86,83],.055,.119,.24);
        break;
      case 'blocked':
        wind(5300,820,.17,.31);
        bell(74,.16,0,-.3,.36);
        bell(81,.12,.08,.3,.4);
        break;
      case 'throw':
        wind(550,2180,.155,.7,0,.38,.1);
        tone(52,.085,.39,0,.42,14,'triangle');
        break;
      case 'rescue':
        tone(50,.14,1.3,0,0,0,'triangle',.075);
        sparks([62,69,74,78,81,86],.102,.128,.08);
        wind(680,6100,.14,.97,0,-.22,.32);
        break;
      case 'hurt':
        wind(940,240,.21,.4);
        tone(55,.16,.28,0,0,-11,'triangle');
        break;
      case 'boss':
        for(const [key,delay] of [[47,0],[47,.12],[54,.24],[59,.39]]){
          tone(key,.23,.71,delay,0,0,'triangle',.02);
          tone(key+12,.086,.61,delay,.29);
        }
        wind(310,1890,.14,.8,0,-.29,.16);
        break;
      case 'win':
        sparks([62,66,69,74,81,78,81,86],.105,.16);
        for(const [i,key] of [50,57,62,66,69,74].entries())
          tone(key,.104,1.58,.72+i*.014,i%2 ? -.24 : .24,0,'triangle',.021);
        wind(1200,7800,.11,1.47,0,-.03,.73);
        break;
      case 'star': bell(81,.126);bell(93,.085,.045,.22);break;
      case 'charge': sparks([78,81,86],.072,.098,.091);break;
    }
  }
}
