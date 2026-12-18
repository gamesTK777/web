// 蒼穹の旗印 • Original score. Each row holds a chord and a bar of eighth
// notes in MIDI numbering. Zero ties a note, a dash leaves a breath.
const chords={
  D:  [38,57,62,66,69], A: [33,57,61,64,69], Bm:[35,54,59,62,66],
  G:  [31,55,59,62,67], Em:[40,55,59,64,67], Fm:[42,57,61,66,69],
  F:  [42,58,61,66,70], As:[33,57,62,64,67], Df:[30,54,57,62,66],
  Ga: [33,55,59,62,67]
};
const theme=[
  ['D',  74,0,76,78,0,81], ['A',  76,0,0,73,0,69],
  ['Bm', 71,0,73,74,78,76], ['G', 74,0,0,0,'-',69],
  ['Df', 66,69,74,78,0,76], ['Em',79,0,78,76,0,71],
  ['As', 74,0,71,69,0,74], ['A',  73,0,0,0,'-',69]
];
const scores={
  title:{step:0.29,bars:[
    ...theme,
    ['D',74,0,76,78,0,81], ['G',83,0,81,79,0,78],
    ['Bm',78,76,74,71,0,74], ['A',76,0,0,0,'-',76],
    ['G',79,0,78,76,0,74], ['Em',71,0,74,76,0,79],
    ['A',78,0,76,73,0,69], ['D',74,0,0,0,0,'-']
  ]},
  field:{step:0.242,bars:[
    ...theme,
    ['Bm',78,0,76,74,0,71], ['Fm',73,0,74,76,78,0],
    ['G',79,0,78,74,0,71], ['D',69,0,0,'-',66,69],
    ['Em',71,0,74,76,0,79], ['Df',78,0,76,74,0,69],
    ['Ga',71,74,79,78,0,74], ['A',76,0,0,0,'-',69]
  ]},
  enemy:{step:0.196,bars:[
    ['Bm',59,0,'-',66,0,64,62,0], ['G',67,0,0,66,0,62,'-',59],
    ['Em',64,0,62,64,0,66,67,0], ['F',66,0,0,'-',61,0,0,'-'],
    ['Bm',71,0,'-',69,0,66,62,0], ['G',67,0,0,66,0,64,62,0],
    ['Em',64,0,66,67,0,71,73,0], ['F',70,0,0,0,'-',66,61,58]
  ]},
  victory:{step:0.19,once:true,bars:[
    ['D',74,0,74,78,0,81], ['Bm',83,0,81,78,0,74],
    ['Ga',79,0,78,76,0,81], ['D',86,0,0,0,0,0]
  ]},
  defeat:{step:0.31,once:true,bars:[
    ['G',74,0,0,71,0,69], ['Em',67,0,0,64,0,0],
    ['F',66,0,0,64,0,61], ['Bm',59,0,0,0,0,0]
  ]}
};

let ctx, output, band, fx, noise, waves, sequence, timer;
let enabled=true, selected='title', steps=0;
const hz=n=>440*2**((n-69)/12);
const audible=()=>enabled && !document.hidden;
function bus(destination,level=1,pan=0) {
  const amp=ctx.createGain();
  amp.gain.value=level;
  if (pan && ctx.createStereoPanner) {
    const p=ctx.createStereoPanner();
    p.pan.value=pan;
    amp.connect(p);
    p.connect(destination);
  } else amp.connect(destination);
  return amp;
}

function initialize() {
  const Audio=window.AudioContext||window.webkitAudioContext;
  if (!Audio) return;
  ctx=new Audio();
  output=bus(ctx.destination,0);
  const limiter=ctx.createDynamicsCompressor();
  limiter.threshold.value=-10;
  limiter.ratio.value=6;
  limiter.knee.value=6;
  limiter.connect(output);
  const mix=bus(limiter);
  band=bus(mix,0.24);
  fx=bus(mix,0.78);

  // The whole orchestra shares one short stereo room impulse and one noise
  // buffer, both synthesized locally at the device's actual sample rate.
  const rate=ctx.sampleRate;
  noise=ctx.createBuffer(1,rate,rate);
  const data=noise.getChannelData(0);
  for(let i=0;i<data.length;i++) data[i]=Math.random()*2-1;
  const room=ctx.createConvolver();
  const impulse=ctx.createBuffer(2,Math.floor(rate*1.3),rate);
  for (let ch=0;ch<2;ch++) {
    const channel=impulse.getChannelData(ch);
    let last=0;
    for (let i=Math.floor(0.019*rate);i<channel.length;i++) {
      last=last*0.65+Math.random()*2-1;
      channel[i]=last*(1-i/channel.length)**3;
    }
  }
  room.buffer=impulse;
  mix.connect(room);
  room.connect(bus(limiter,0.33));
  const wave=partials=>ctx.createPeriodicWave(new Float32Array(partials.length+1),
    Float32Array.from([0,...partials]));
  waves={
    flute:wave([1,.21,.1,.04,.025]),
    harp:wave([1,.44,.28,.15,.1,.05,.02]),
    horn:wave([1,.62,.33,.31,.1,.05,.02,.035]),
    bow:wave([1,.4,.4,.19,.22,.15,.08,.07,.045,.04]),
    bell:wave([1,.21,.07,0,.24,0,0,.03]),
    bass:wave([1,.36,.15,.05])
  };
  document.addEventListener('visibilitychange',sync);
}

function envelope(out,t,level,length,attack,hold=0) {
  const amp=bus(out);
  const gain=amp.gain;
  gain.setValueAtTime(0,t);
  gain.linearRampToValueAtTime(level,t+attack);
  if (hold) gain.linearRampToValueAtTime(level*.78,t+attack+hold);
  gain.exponentialRampToValueAtTime(.00005,t+length);
  return amp;
}
function tone(out,t,voice,freq,length,level,to=freq,attack=.004,hold=0) {
  const osc=ctx.createOscillator();
  if (waves[voice]) osc.setPeriodicWave(waves[voice]);
  else osc.type=voice;
  osc.frequency.setValueAtTime(freq,t);
  if (to!==freq) osc.frequency.exponentialRampToValueAtTime(to,t+length*.8);
  osc.connect(envelope(out,t,level,length,attack,hold));
  osc.start(t);
  osc.stop(t+length+.01);
}
function hiss(out,t,start,end,length,level,attack=.004) {
  const source=ctx.createBufferSource(), filter=ctx.createBiquadFilter();
  source.buffer=noise;
  filter.type='bandpass';
  filter.Q.value=1.1;
  filter.frequency.setValueAtTime(start,t);
  filter.frequency.exponentialRampToValueAtTime(end,t+length*.75);
  source.connect(filter);
  filter.connect(envelope(out,t,level,length,attack));
  source.start(t,Math.random()*.25);
  source.stop(t+length);
}
function drum(out,t,amount) {
  tone(out,t,'bass',124,.32,amount,45);
  hiss(out,t,1100,180,.23,amount*.62);
}

function playBeat(seq,t) {
  const {id,beat,left,right,center:out}=seq;
  const {bars,step,once}=scores[id];
  const meter=bars[0].length-1;
  const i=beat%meter;
  const bar=Math.floor(beat/meter)%bars.length;
  const second=Math.floor(beat/(bars.length*meter))%2;
  const [chord,...melody]=bars[bar], notes=chords[chord];
  const battle=id==='enemy', win=id==='victory', quiet=id==='defeat';
  if (i===0) {
    const length=step*meter;
    tone(out,t,'bass',hz(notes[0]),length,.17,hz(notes[0]),.025,length*.45);
    const pad=battle?'horn':'flute';
    for (const j of [1,2,3]) {
      const f=hz(notes[j])*(j===2?1.003:.997);
      tone(j===2?right:left,t,pad,f,length+.38,.071,f,.15,length*.68);
    }
    if (bar%4===0 || (once && bar===bars.length-1)) {
      tone(right,t,'bell',hz(notes[3]+12),1.55,.085);
      if (!quiet) hiss(out,t,5700,2400,.71,.105,.035);
    }
  }
  const n=melody[i];
  if (Number.isFinite(n) && n>0) {
    let span=1;
    while (melody[i+span]===0) span++;
    const duration=step*span, freq=hz(n);
    const voice=battle||win?'horn':'flute';
    tone(out,t,voice,freq*.993,duration+.17,.20,freq,.032,duration*.72);
    if (win || second) tone(right,t+.012,'bow',freq/2,duration+.19,.092,freq/2,.035,duration*.7);
    if (id==='title' || win) tone(left,t,'bell',freq,duration+.66,.115);
  }
  if (battle) {
    if ([0,3,6].includes(i)) drum(out,t,i===0?.31:.21);
    if (i===4 || i===7) hiss(right,t,3200,1100,.17,.15);
    tone(i%2?right:left,t,'bow',hz(notes[[1,2,1,3,1,2,4,3][i]]-12),.25,.175,undefined,.012,.05);
  } else {
    const part=(bar+second)%2 ? [1,2,4,3,2,1] : [1,2,3,4,2,3];
    const f=hz(notes[part[i]]);
    if (!quiet || i<3) tone(i%2?right:left,t,'harp',f,.86,i%3 ? .105 : .157);
    if ((id==='field' || win) && i%3===0) drum(out,t,i ? .10 : .17);
    if (id==='field' && (i===2 || i===5)) hiss(right,t,5800,2700,.11,.05);
  }
}

// Phase changes crossfade at once. Resume the next bar on returning to the
// field so that every turn doesn't restart the same musical phrase.
const resumeBeat={field:0,enemy:0};
function fadeTrack() {
  if (!sequence) return;
  const {center,id,beat}=sequence;
  if (id==='field' || id==='enemy') {
    const meter=scores[id].bars[0].length-1;
    resumeBeat[id]=Math.ceil(beat/meter)*meter;
  }
  center.gain.setTargetAtTime(0,ctx.currentTime,.055);
  setTimeout(()=>center.disconnect(),480);
  sequence=null;
}
function stopClock() {
  clearInterval(timer);
  timer=undefined;
}
function schedule() {
  if (!audible() || !sequence) return;
  const now=ctx.currentTime;
  const {bars,once,step}=scores[sequence.id];
  // Never queue a burst of overdue notes after a suspended tab or long frame.
  if (sequence.time<now) sequence.time=now+.012;
  while (sequence.time<now+.14) {
    if (once && sequence.beat>=bars.length*(bars[0].length-1)) {
      stopClock();
      break;
    }
    playBeat(sequence,sequence.time);
    sequence.beat++;
    sequence.time+=step;
  }
}
function sync() {
  if (!ctx) return;
  if (!audible()) {
    stopClock();
    output.gain.setTargetAtTime(0,ctx.currentTime,.008);
    if (document.hidden) ctx.suspend().catch(()=>{});
    return;
  }
  ctx.resume().catch(()=>{});
  output.gain.setTargetAtTime(.85,ctx.currentTime,.012);
  if (!sequence) {
    const center=bus(band,0);
    center.gain.setTargetAtTime(1,ctx.currentTime,.045);
    sequence={center,left:bus(center,1,-.32),right:bus(center,1,.32),
      id:selected,beat:resumeBeat[selected]||0,time:ctx.currentTime+.025};
  }
  if (timer===undefined) {
    timer=setInterval(schedule,40);
    schedule();
  }
}
export function unlock() {
  if (!ctx) {
    try { initialize(); }
    catch {
      // Some embedded browsers expose only a subset of Web Audio. Gameplay
      // can continue silently even if initializing the output graph failed.
      ctx?.close?.().catch(()=>{});
      ctx=null;
      return;
    }
  }
  if (ctx && (ctx.state!=='running'||!sequence)) sync();
}
export function setAudio(on) {
  enabled=!!on;
  sync();
}
export function track(id) {
  if (id===selected || !Object.hasOwn(scores,id)) return;
  fadeTrack();
  selected=id;
  if (id==='title') resumeBeat.field=resumeBeat.enemy=0;
  sync();
}

function duck(t) {
  band.gain.cancelScheduledValues(t);
  band.gain.setTargetAtTime(.11,t,.015);
  band.gain.setTargetAtTime(.24,t+.24,.15);
}
export function sfx(name) {
  if (!ctx || !audible()) return;
  const t=ctx.currentTime+.004;
  switch (name) {
    case 'click':
      tone(fx,t,'bell',784,.105,.17,990);
      tone(fx,t+.034,'sine',1175,.14,.08);
      break;
    case 'walk':
      tone(fx,t,'bass',steps++%2?135:160,.094,.17,70);
      hiss(fx,t,920,250,.106,.16);
      break;
    case 'slash':
      hiss(fx,t,530,6800,.26,.63,.071);
      tone(fx,t,'triangle',320,.19,.16,1620,.062);
      tone(fx,t+.088,'bell',1470,.43,.13,1320);
      break;
    case 'arrow':
      tone(fx,t,'harp',395,.135,.29,175);
      hiss(fx,t+.02,5600,2200,.32,.25,.026);
      tone(fx,t+.023,'sine',1390,.28,.073,725,.022);
      break;
    case 'magic':
      duck(t);
      hiss(fx,t,420,5100,.66,.23,.22);
      tone(fx,t,'horn',128,.48,.23,495,.09);
      [62,69,74,78,83,88].forEach((n,i)=>tone(fx,t+i*.045,'bell',hz(n),.63,.165));
      break;
    case 'hit':
      hiss(fx,t,3450,320,.152,.63);
      tone(fx,t,'horn',214,.23,.4,46);
      tone(fx,t+.009,'sine',1190,.148,.113,480);
      break;
    case 'heal':
      [69,74,78,81,86].forEach((n,i)=>{
        tone(fx,t+i*.085,'bell',hz(n),.74,.16);
        tone(fx,t+i*.085,'flute',hz(n-12),.63,.09,undefined,.041,.077);
      });
      break;
    case 'phase':
      drum(fx,t,.26);
      (selected==='enemy'?[54,59]:[62,69]).forEach((n,i)=>{
        tone(fx,t+i*.124,'horn',hz(n),.38,.17,undefined,.018,.07);
      });
      break;
    case 'kill':
      duck(t);
      drum(fx,t,.46);
      hiss(fx,t,3800,220,.64,.48);
      tone(fx,t,'bow',310,.47,.22,39);
      tone(fx,t+.063,'bell',930,.54,.087,350);
      break;
  }
}
