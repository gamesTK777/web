const limit = (n,min,max) => Math.min(max,Math.max(min,n));
const bassPhrase = [
  [null,38,38,38,null,38,45,38,null,38,38,38,null,41,43,45],
  [null,38,38,38,null,38,45,38,null,38,38,38,null,48,45,41],
  [null,34,34,34,null,34,41,34,null,34,34,34,null,36,38,41],
  [null,36,36,36,null,36,43,36,null,36,36,36,null,48,46,43],
];
const chordRoots = [[62,65,69],[62,65,72],[58,62,65],[60,64,67]];
const frequency = note => 440 * 2 ** ((note - 69) / 12);

export function createRinkAudio(){
  let audio,master,musicBus,noise;
  let muted=false,playing=false,rush=false,volume=.62,musicTimer=null,nextBeat=0,step=0;
  const voices=new Set(), musicVoices=new Set();

  function unlock(){
    const AudioClass=window.AudioContext||window.webkitAudioContext;
    if(!audio&&AudioClass){
      try{audio=new AudioClass();}catch{return false;}
      master=audio.createGain();
      master.gain.value=muted?0:.56;
      const limiter=audio.createDynamicsCompressor();
      limiter.threshold.value=-13;limiter.ratio.value=8;
      master.connect(limiter);limiter.connect(audio.destination);
      musicBus=audio.createGain();musicBus.gain.value=volume;musicBus.connect(master);
      audio.addEventListener('statechange',syncMusic);
      noise=audio.createBuffer(1,audio.sampleRate,audio.sampleRate);
      const data=noise.getChannelData(0);
      let seed=777,previous=0;
      for(let i=0;i<data.length;i++){
        seed=(Math.imul(seed,1664525)+1013904223)|0;
        previous=.19*previous+(seed>>>0)/2147483648-1;
        data[i]=previous*.68;
      }
    }
    if(audio?.state==='suspended'||audio?.state==='interrupted')audio.resume().then(syncMusic).catch(()=>{});
    else syncMusic();
    return !!audio;
  }

  function voice(source,end,time,release,peak,attack=.004,destination=master){
    const gain=audio.createGain();
    const pool=destination===musicBus?musicVoices:voices;
    gain.gain.setValueAtTime(.0001,time);
    gain.gain.exponentialRampToValueAtTime(Math.max(peak,.0002),time+attack);
    gain.gain.exponentialRampToValueAtTime(.0001,time+release);
    end.connect(gain);gain.connect(destination);
    pool.add(source);
    source.onended=()=>{
      pool.delete(source);source.disconnect();
      if(source!==end)end.disconnect();
      gain.disconnect();
    };
    source.start(time);source.stop(time+release+.02);
  }
  function tone(time,from,to,release,peak,type='sine',destination=master){
    const osc=audio.createOscillator();osc.type=type;
    osc.frequency.setValueAtTime(from,time);
    if(from!==to)osc.frequency.exponentialRampToValueAtTime(to,time+release*.82);
    voice(osc,osc,time,release,peak,.003,destination);
  }
  function hiss(time,frequency,q,release,peak,attack,destination=master){
    const src=audio.createBufferSource();
    src.buffer=noise;
    const filter=audio.createBiquadFilter();filter.type='bandpass';filter.frequency.value=frequency;filter.Q.value=q;
    src.connect(filter);
    voice(src,filter,time,release,peak,attack,destination);
  }
  function synth(time,note,release,level,cutoff){
    const osc=audio.createOscillator(),filter=audio.createBiquadFilter();
    osc.type='sawtooth';osc.frequency.value=frequency(note);
    filter.type='lowpass';filter.Q.value=2.8;
    filter.frequency.setValueAtTime(cutoff,time);
    filter.frequency.exponentialRampToValueAtTime(cutoff*.31,time+release*.94);
    osc.connect(filter);
    voice(osc,filter,time,release,level,.004,musicBus);
  }
  function technoStep(time,index) {
    const bar=Math.floor(index/16)%4,beat=index%16;
    if(beat%4===0) {
      tone(time,122,44,.32,.66,'sine',musicBus);
      hiss(time,1850,.55,.023,.14,.002,musicBus);
    }
    if(beat===4||beat===12) {
      hiss(time,1780,.73,.123,.3,.004,musicBus);
      hiss(time+.014,2800,1.3,.09,.17,.004,musicBus);
    }
    if(beat%2===1||beat%4===2) {
      const open=beat%4===2;
      hiss(time,open?8100:9800,1.1,open?.136:.045,open?.19:.1,.002,musicBus);
    }
    const bass=bassPhrase[bar][beat];
    if(bass!==null) {
      synth(time,bass,.15,.22,rush?1600:960);
      tone(time,frequency(bass-12),frequency(bass-12),.118,.17,'triangle',musicBus);
    }
    if(beat===2||beat===7||beat===10||beat===14) {
      for(const note of chordRoots[bar])synth(time,note,.175,.055,rush?3300:2200);
    }
    if(rush&&beat%2===0) {
      const note=chordRoots[bar][(beat/2)%3]+12;
      synth(time,note,.11,.095,4300+(beat%4)*220);
    }
  }
  function scheduleMusic() {
    const time=audio.currentTime;
    if(nextBeat<time-.07)nextBeat=time+.016;
    while(nextBeat<time+.105){
      technoStep(nextBeat,step);
      nextBeat+=60/148/4;step=(step+1)%64;
    }
  }
  function syncMusic() {
    const active=playing&&!muted&&volume>0&&!document.hidden&&audio?.state==='running';
    if(active&&musicTimer===null) {
      nextBeat=audio.currentTime+.025;
      scheduleMusic();musicTimer=setInterval(scheduleMusic,28);
    } else if(!active&&musicTimer!==null) {
      clearInterval(musicTimer);musicTimer=null;
      for(const source of musicVoices)source.stop();
      musicVoices.clear();
    }
  }
  document.addEventListener('visibilitychange',syncMusic);

  function crack(time,impact,boosted) {
    // A short noisy strike excites the pitched metal partials.
    hiss(time,4620,1.6,.027,.24+impact*.13,.002);
    tone(time,1620,1500,.077,.26+impact*.15,'triangle');
    tone(time+.002,2350,2290,.048,.1+impact*.16);
    tone(time+.003,970,890,.115,.19,'sine');
    if(impact>.55||boosted)tone(time,238,94,.1,boosted?.34:.22,'triangle');
  }
  function flourish(time,notes,gap,duration,peak,type='triangle') {
    for(const [index,note] of notes.entries()){
      const pitch=frequency(note);
      tone(time+index*gap,pitch,pitch,duration,peak,type);
    }
  }
  function event(e){
    if(muted||document.hidden||audio?.state!=='running'||voices.size>30)return;
    const t=audio.currentTime+.007,impact=limit((e.speed||0)/1050,.12,1);
    switch(e.type){
      case 'hit':
        crack(t,impact,false);
        break;
      case 'skill':
        crack(t,1,true);
        if(e.tier===3) {
          tone(t,164,38,.35,.39);
          flourish(t+.018,[45,57,64,70,81],.046,.22,.16,'sawtooth');
        } else if(e.tier===2) {
          flourish(t+.019,[69,81,74],.035,.142,.21,'square');
        } else {
          tone(t+.012,723,242,.167,.21);
        }
        break;
      case 'arm':
        flourish(t,e.tier===3?[45,57,64,76]:e.tier===2?[57,64,76]:[60,72],.054,.115,.18);
        break;
      case 'release':
        tone(t,257,1328,.19,e.tier===3?.26:.24,'triangle');
        hiss(t+.017,2300,1.1,.097,.18,.005);
        break;
      case 'counter':
        crack(t,.62,false);
        flourish(t+.025,[67,74,79],.035,.144,.21);
        break;
      case 'rush':
        flourish(t,[50,57,62,69,74],.047,.23,.23,'sawtooth');
        break;
      case 'wall':
        tone(t,1050,580,.071,.11+.14*impact,'triangle');
        hiss(t,2700,1.1,.064,.09+impact*.14);
        break;
      case 'post':
        tone(t,1750,1314,.09,.27,'sine');
        tone(t+.005,901,819,.08,.13,'triangle');
        break;
      case 'goal': {
        const final=e.score?.some(n=>n===7);
        const notes=final?[349.23,440,523.25,698.46,880]:[415.3,523.25,698.46];
        hiss(t+.016,667,.28,final?.82:.55,.87,.10);
        hiss(t+.09,1512,.5,final?.73:.46,.55,.055);
        for(let i=0;i<notes.length;i++){
          const n=notes[i],dt=i*(final?.088:.056);
          tone(t+dt,n,n,.31,.25,'triangle');
          tone(t+dt,n*2,n*2,.17,.07,'sine');
        }
        tone(t,129,52,.25,.27,'triangle');
        break;
      }
      case 'serve':
        tone(t,480,720,.12,.16);
        break;
    }
  }
  return {
    unlock,event,
    setPlaying(value){if(playing!==!!value){playing=!!value;syncMusic();}},
    setRush(value){rush=!!value;},
    setMusicVolume(value) {
      volume=limit(value,0,1);
      if(musicBus)musicBus.gain.setTargetAtTime(volume,audio.currentTime,.035);
      syncMusic();
    },
    setMuted(value){
      muted=!!value;
      if(master)master.gain.setTargetAtTime(muted?0:.56,audio.currentTime,.012);
      syncMusic();
    }
  };
}
