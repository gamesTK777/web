const limit = (n,min,max) => Math.min(max,Math.max(min,n));

export function createRinkAudio(){
  let audio,master,noise;
  let muted=false;
  const voices=new Set();

  function unlock(){
    const AudioClass=window.AudioContext||window.webkitAudioContext;
    if(!audio&&AudioClass){
      try{audio=new AudioClass();}catch{return false;}
      master=audio.createGain();
      master.gain.value=muted?0:.56;
      const limiter=audio.createDynamicsCompressor();
      limiter.threshold.value=-13;limiter.ratio.value=8;
      master.connect(limiter);limiter.connect(audio.destination);
      noise=audio.createBuffer(1,audio.sampleRate,audio.sampleRate);
      const data=noise.getChannelData(0);
      let seed=777,previous=0;
      for(let i=0;i<data.length;i++){
        seed=(Math.imul(seed,1664525)+1013904223)|0;
        previous=.19*previous+(seed>>>0)/2147483648-1;
        data[i]=previous*.68;
      }
    }
    if(audio?.state==='suspended'||audio?.state==='interrupted')audio.resume().catch(()=>{});
    return !!audio;
  }

  function voice(source,end,time,release,peak,attack=.004){
    const gain=audio.createGain();
    gain.gain.setValueAtTime(.0001,time);
    gain.gain.exponentialRampToValueAtTime(Math.max(peak,.0002),time+attack);
    gain.gain.exponentialRampToValueAtTime(.0001,time+release);
    end.connect(gain);gain.connect(master);
    voices.add(source);
    source.onended=()=>{
      voices.delete(source);source.disconnect();
      if(source!==end)end.disconnect();
      gain.disconnect();
    };
    source.start(time);source.stop(time+release+.02);
  }
  function tone(time,from,to,release,peak,type='sine'){
    const osc=audio.createOscillator();osc.type=type;
    osc.frequency.setValueAtTime(from,time);
    if(from!==to)osc.frequency.exponentialRampToValueAtTime(to,time+release*.82);
    voice(osc,osc,time,release,peak);
  }
  function hiss(time,frequency,q,release,peak,attack){
    const src=audio.createBufferSource();
    src.buffer=noise;
    const filter=audio.createBiquadFilter();filter.type='bandpass';filter.frequency.value=frequency;filter.Q.value=q;
    src.connect(filter);
    voice(src,filter,time,release,peak,attack);
  }
  function event(e){
    if(muted||document.hidden||audio?.state!=='running'||voices.size>30)return;
    const t=audio.currentTime+.007,impact=limit((e.speed||0)/1050,.12,1);
    switch(e.type){
      case 'hit': {
        const power=impact>.53;
        tone(t,power?254:790,power?69:315,power?.18:.065,power?.48:.29,power?'triangle':'sine');
        hiss(t,power?1170:3380,.65,power?.105:.047,.08+impact*.22);
        if(power)tone(t+.009,117,41,.18,.22);
        break;
      }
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
    setMuted(value){
      muted=!!value;
      if(master)master.gain.setTargetAtTime(muted?0:.56,audio.currentTime,.012);
    }
  };
}
