// Small, reusable stereo samples. All synthesis happens on song selection,
// never on a keydown. All buffers are made locally and are independent of FPS.
const tau=2*Math.PI;
const rate=32000;
const hz=midi=>440*2**((midi-69)/12);
function sample(ctx,duration,voice,space) {
  const size=Math.ceil(rate*duration);
  const result=ctx.createBuffer(2,size,rate);
  const l=result.getChannelData(0),r=result.getChannelData(1);
  let peak=0;
  for(let i=0;i<size;i++){
    const t=i/rate;
    const fade=Math.min(1,(size-1-i)/(rate*.032));
    const v=voice(t);
    // Short early reflections with unequal delays for stereo width.
    l[i]=(v+space*(.6*(r[i-477]||0)+.35*(l[i-1585]||0)+.26*(r[i-3011]||0)))*fade;
    r[i]=(v+space*(.55*(l[i-633]||0)+.39*(r[i-1303]||0)+.24*(l[i-3215]||0)))*fade;
    peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]));
  }
  for(let i=0;i<size;i++){l[i]/=peak;r[i]/=peak;}
  return result;
}

function keys(ctx,id,midi) {
  const freq=hz(midi)*tau;
  const piano=id==='cherry',glass=id==='orbit';
  const sin=Math.sin;
  return sample(ctx,1.72,t=>{
    const p=freq*t;
    const edge=Math.exp(-t*16);
    const shine=Math.exp(-t*6);
    const envelope=Math.min(1,t*670)*(.51*shine+.49*Math.exp(-t*1.88));
    let body;
    if(piano) {
      // Hammer, tine and a close pair of slightly inharmonic strings.
      body=.67*sin(p+.85*edge*sin(p*2))+.37*sin(p*1.003)
        +.52*sin(p*2.001)*(.32+.68*shine)+.31*shine*sin(p*3.005)
        +edge*(.26*sin(p*5.02)+.17*sin(p*6.05)+.11*sin(p*8.08));
    } else if(glass) {
      // A glassy FM pluck with a soft octave below it.
      body=.68*sin(p*2+1.42*shine*sin(p*3))+.43*sin(p*2.009)
        +.55*sin(p)+.21*sin(p*4.006)*shine+.15*sin(p*6.01)*edge;
    } else {
      // A detuned festival chord lead, with a fast-closing bright attack.
      const saw=x=>sin(x)-.47*sin(2*x)+shine*(.38*sin(3*x)-.23*sin(4*x)+.17*sin(5*x));
      body=.43*saw(p*.994)+.6*saw(p)+.43*saw(p*1.006)+.29*shine*saw(p*2);
    }
    return Math.tanh(body*.87)*envelope;
  },glass?.46:.31);
}

function drum(ctx,lane) {
  // Palm, clap, bright stick and snare. Independent noise bands keep the
  // initial crack distinct from the pitched part even on small speakers.
  let seed=493711+lane*971;
  let low=0,mid=0,air=0;
  const rim=[177,326,564,218][lane]*tau;
  const snap=[.52,1,.57,.92][lane];
  const body=[1,.38,.44,.8][lane];
  return sample(ctx,.26,t=>{
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    const n=seed/2147483648-1;
    low+=.12*(n-low);mid+=.42*(n-mid);air+=.83*(n-air);
    const clap=Math.exp(-t*32)+.66*Math.exp(-Math.abs(t-.009)*345)+.75*Math.exp(-Math.abs(t-.018)*316);
    const strike=Math.exp(-t*145);
    const stick=body*Math.exp(-t*48)*(Math.sin(rim*t)+.46*Math.sin(1.64*rim*t)+.25*Math.sin(2.77*rim*t));
    const weight=lane===0?.89*Math.sin(t*tau*83)*Math.exp(-t*29):0;
    const rattle=(mid-low)*clap*snap*3.9+(air-mid)*(.79*clap+strike)+(n-air)*strike;
    return Math.tanh((stick+weight+rattle)*1.03)*Math.min(1,t*9000);
  },.34);
}

function shimmer(ctx) {
  let seed=3,low=0,high=0;
  return sample(ctx,1.1,t=>{
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    const n=seed/2147483648-1;
    low+=.21*(n-low);high+=.88*(n-high);
    return (high-low)*Math.min(1,t*170)*Math.exp(-t*4.8);
  },.54);
}

export function buildKit(ctx,id) {
  const bases=[57,61,65,69,73,77,81,85];
  const sounds=bases.map(midi=>keys(ctx,id,midi));
  return {
    drums:[0,1,2,3].map(lane=>drum(ctx,lane)), splash:shimmer(ctx),
    pitched(midi) {
      const i=Math.max(0,Math.min(bases.length-1,Math.round((midi-bases[0])/4)));
      return {buffer:sounds[i],rate:2**((midi-bases[i])/12)};
    }
  };
}
