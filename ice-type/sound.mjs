import {clipIds} from './chants.mjs?v=magic1';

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
    this.motionTimes=new Map();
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
      this.motionTimes.clear();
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

  instruments() {
    const c=this.ctx;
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
    return {tone,bell,wind,sparks};
  }

  audible(){
    return this.ctx?.state==='running' && !this.muted && !document.hidden && this.target!=='off';
  }

  // The animation calls each phase when the action reaches it. Only the
  // tiny overtones inside a phase use audio-clock offsets. Pausing a cast
  // cannot leave a delayed hit waiting to play on the wrong scene.
  motion(phase,kind,intensity=0){
    if(!this.audible() || this.target==='menu')return;
    const now=this.ctx.currentTime;
    const elapsed=now-(this.motionTimes.get(phase)??-Infinity);
    // Coalesce simultaneous hits from multiple targets. Thin out the
    // harmonic layers on rapid input, preserving the immediate key sound.
    if(elapsed<.048 && !intensity)return;
    this.motionTimes.set(phase,now);
    const light=elapsed<.145 || this.voices.size>30;
    const level=(light ? .48 : 1)*(intensity===2 ? 1.25 : intensity===1 ? 1.12 : 1);
    const {tone,bell,wind}=this.instruments();
    const wall=kind==='wall', gust=kind==='blizzard';
    const heavy=kind==='storm'||kind==='bomb';
    const pan=wall?-.24:.27;
    if(phase==='release'){
      // A rising breath at the glove, brightening as the bolt passes.
      wind(gust?450:780,5300,.23*level,gust ? .38 : .22,0,-.28,gust ? .14 : .078);
      tone(wall?57:69,.041*level,.25,0,-.18,wall?12:7,'sine',.095);
      if(!light)wind(2100,6700,.145*level,gust||heavy ? .40 : .28,.031,.14,.086);
    }else if(phase==='impact'){
      // A soft body under the much shorter crack at contact.
      tone(heavy?53:60,(heavy ? .245 : .153)*level,heavy ? .46 : .24,0,pan,-15,'triangle');
      wind(4800,790,.237*level,.152,0,pan,.002);
      if(wall) {
        bell(74,.107*level,0,pan,.55);
        bell(81,.081*level,.058,pan,.43);
      }else if(!light){
        tone(gust?86:90,.073*level,.27,.006,pan,-.6);
        if(heavy)wind(1480,280,.333*level,.54,.016,.08);
      }
    }else if(phase==='break'){
      // The fragments ring at different pitches across the stereo field.
      wind(6500,2100,.204*level,.218,0,pan,.004);
      if(!light){
        wind(3400,940,.17*level,.102,.037,-.18,.002);
        wind(5800,1900,.096*level,.134,.107,.43,.005);
      }
      const notes=gust?[93,90,86,81]:heavy?[81,86,90,93,98]:[86,93,90];
      const count=light?2:notes.length;
      for(let i=0;i<count;i++){
        const at=i*.028+i*i*.006,side=i%2?-.21:.46;
        const volume=.078*level/(1+i*.32);
        tone(notes[i],volume,.49,at,side);
        if(!light)tone(notes[i]+15.7,volume*.33,.153,at,-side);
      }
    }
  }

  // One short musical gesture at the launch, never per particle or lane.
  trick(pattern){
    if(!this.audible()||this.target==='menu')return;
    const {tone,wind,bell,sparks}=this.instruments();
    const sweep=(key,interval,duration,level=.1)=>tone(key,level,duration,0,.26,interval,'triangle');
    const zip=(from,to,duration)=>wind(from,to,.22,duration,0,.27,.022);
    switch(pattern){
      case 'leaf': zip(870,6200,.23);zip(5200,1900,.39);break;
      case 'pollen': sparks([81,88,93],.063,.064);zip(1700,3100,.41);break;
      case 'acorn': sweep(52,-9,.17);tone(58,.096,.16,.157,.13,-6,'triangle');break;
      case 'bubble': sweep(70,17,.21);tone(77,.086,.16,.16,.12,16);break;
      case 'anchor': bell(62,.11,0,.25,.29);zip(3400,230,.37);break;
      case 'hoop': zip(320,2600,.51);sweep(55,12,.48);break;
      case 'needle': bell(93,.097,0,.3,.126);bell(88,.102,.14,.21,.12);break;
      case 'spring': sweep(46,25,.21);tone(73,.081,.27,.102,.19,-14,'triangle');break;
      case 'chime': bell(76,.122,0,.31,.81);bell(83,.083,.13,.11,.67);break;
      case 'moon': sweep(88,-12,.53,.067);sparkle();break;
      case 'candy': sparks([86,81,90],.067,.083);break;
      case 'card': for(let i=0;i<3;i++)wind(6800,820,.14,.093,i*.074,.24);break;
      case 'snowball': zip(1650,370,.61);sweep(50,-5,.45,.082);break;
      case 'rose': sparks([78,81,86,93],.05,.068);break;
      case 'shield': bell(69,.112,0,.29,.42);bell(86,.061,.025,.23,.48);break;
      case 'bolt': zip(6900,280,.131);sweep(84,-28,.17);break;
      case 'ribbon': zip(590,3600,.62);sweep(66,12,.68,.075);sparkle();break;
      case 'meteor': sweep(73,-28,.58);zip(2140,420,.62);break;
    }
    function sparkle(){bell(93,.06,.069,.13,.56);}
  }

  spellTone(id,boost){
    if(!this.audible()||this.target==='menu')return;
    const {tone,bell,wind,sparks}=this.instruments();
    const level=(boost?1.16:1)*(this.voices.size>28?.46:1);
    const notes=(list,dt)=>sparks(list,dt,.071*level);
    switch(id){
      case 'wing':
        wind(460,5300,.26*level,.46,0,-.24,.106);
        wind(1700,4900,.14*level,.26,.095,.24,.086);
        tone(74,.054*level,.32,0,0,12);break;
      case 'ring':
        tone(55,.125*level,.52,0,-.18,19,'triangle');
        bell(86,.071*level,.09,.21,.54);break;
      case 'clock':
        for(const i of [0,1]){
          wind(5200,1180,.19*level,.067,i*.114,i?.24:-.24,.002);
          bell(i?81:76,.089*level,i*.114,i?.21:-.21,.26);
        }
        break;
      case 'shower':notes([98,93,90,86,81],.04);break;
      case 'rose':notes([74,78,81,86],.059);break;
      case 'dragon':
        tone(43,.182*level,.61,0,-.18,16,'triangle',.049);
        wind(330,3050,.32*level,.52,0,.14,.16);
        bell(90,.059*level,.158,.31,.49);break;
    }
  }

  // Phrases begin at the visual cue. They share the mute, pause and
  // polyphony limits of Yuki's magic, including when a skill cancels a move.
  signature(pattern,finish=false){
    if(!this.audible()||this.target==='menu')return;
    const {tone,bell,wind,sparks}=this.instruments();
    const thump=(key,delay,pan)=>{
      tone(key,.22,.44,delay,pan,-20,'triangle');
      wind(1660,190,.34,.34,delay,pan,.006);
    };
    if(finish){
      const notes={
        wind:[74,81,86,93],cannon:[62,74,69,81],clock:[90,86,81,74],
        stars:[81,90,86,93,98],quake:[62,69,74,78,86],prism:[74,78,81,86,90,93]
      };
      if(pattern==='quake'||pattern==='cannon')thump(53,0,.24);
      wind(1200,6800,.18,.71,0,.21,.08);
      sparks(notes[pattern],pattern==='clock'?.13:.079,.103);
    }else if(pattern==='wind'){
      wind(370,4900,.22,.96,0,.28,.22);
      tone(69,.056,.67,0,.21,14,'sine',.12);
      wind(3280,490,.23,.72,.38,-.13,.1);
    }else if(pattern==='cannon'){
      thump(55,0,.39);wind(4100,520,.27,.29,0,.39);
      tone(77,.065,.42,0,.38,-12);
    }else if(pattern==='clock'){
      for(let j=0;j<3;j++){
        wind(5020,880,.2,.063,j*.153,.3,.002);
        bell(j%2?78:86,.081,j*.153,.24,.2);
      }
    }else if(pattern==='stars'){
      sparks([93,90,86,81,78],.087,.091);
      wind(4700,1230,.18,.71,0,.18,.16);
    }else if(pattern==='quake'){
      thump(49,0,.33);
      for(let i=0;i<4;i++)wind(5200,690,.18,.2,i*.12,.34-i*.12);
    }else{
      wind(420,4740,.33,1.26,0,.29,.28);
      for(const k of [45,52,57])tone(k,.086,1.2,0,.24,12,'triangle',.21);
      sparks([69,74,78,81,86],.094,.067);
    }
  }

  play(name) {
    if(!this.audible())return;
    const {tone,bell,wind,sparks}=this.instruments();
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
      case 'blocked':
        wind(5300,820,.17,.31);
        bell(74,.16,0,-.3,.36);
        bell(81,.12,.08,.3,.4);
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
