// Festival orchestra, crowd and effects. All voices are synthesized locally.
export const beat=.60
let ctx,master,band,field,fx,noise,voices,clock
let enabled=true,distanceVolume=0,show='',lastBeat=-1,origin=0,nextNight=0,nextVoice=0
const rand=(a,b)=>a+Math.random()*(b-a)
const clamp=x=>Math.max(0,Math.min(1,x))
const Hz=n=>440*Math.pow(2,(n-69)/12)
function gain(to,amount,pan=0) {
  const g=ctx.createGain()
  g.gain.value=amount
  if(pan && ctx.createStereoPanner){
    const lr=ctx.createStereoPanner()
    lr.pan.value=pan;lr.connect(to);g.connect(lr)
  } else g.connect(to)
  return g
}
function envelope(to,t,len,volume,pan,attack,hold=0) {
  const g=gain(to,0,pan)
  g.gain.setValueAtTime(0,t)
  g.gain.linearRampToValueAtTime(volume,t+attack)
  if(hold)g.gain.linearRampToValueAtTime(volume*.84,t+attack+hold)
  g.gain.exponentialRampToValueAtTime(.00002,t+len)
  return g
}
function tone(to,t,wave,f,len,amp,pan=0,end=f,attack=.004,hold=0) {
  const osc=ctx.createOscillator()
  if(voices[wave])osc.setPeriodicWave(voices[wave])
  else osc.type=wave
  osc.frequency.setValueAtTime(f,t)
  if(end!==f)osc.frequency.exponentialRampToValueAtTime(end,t+len)
  osc.connect(envelope(to,t,len,amp,pan,attack,hold))
  osc.start(t);osc.stop(t+len+.005)
  return osc
}
function hiss(to,t,f,q,len,amp,pan=0,end=f,attack=.002,hold=0) {
  const src=ctx.createBufferSource(),b=ctx.createBiquadFilter()
  src.buffer=noise
  src.loop=true
  b.type='bandpass';b.Q.value=q
  b.frequency.setValueAtTime(f,t)
  if(end!==f)b.frequency.exponentialRampToValueAtTime(end,t+len)
  src.connect(b);b.connect(envelope(to,t,len,amp,pan,attack,hold))
  src.start(t,Math.random());src.stop(t+len+.005)
}
function drum(to,t,v,pan=0,high=false) {
  const base=high?215:105
  tone(to,t,'skin',base,.43,v*.6,pan,base*.65)
  tone(to,t,'sine',base*1.7,.26,v*.34,pan,base*1.57)
  tone(to,t,'sine',base*2.2,.11,v*.11,pan,base*1.67)
  hiss(to,t,high?3200:1200,.8,.1,v*.56,pan,430)
}
function clap(to,t,v,pan){
  for(let i=0;i<3;i++)hiss(to,t+.012*i,1510+i*390,.9,.084,v*.43,pan,1460)
  hiss(to,t+.03,3800,.6,.175,v*.4,pan)
}
function bell(to,t,f,v,pan=0) {
  for(const [n,m,d] of [[1,1,1.15],[2.06,.4,.64],[2.91,.12,.44],[4.32,.08,.245]])
    tone(to,t,'sine',n*f,d,m*v,pan)
}
function pluck(t,n,v){
  const f=Hz(n)
  tone(band,t,'silk',f*1.008,.45,v,-.28,f*.98)
  tone(band,t,'silk',f*.995,.28,v*.24,-.42)
  hiss(band,t,2500,1,.072,v,-.2,880)
}
function flute(t,n,len,bend){
  const f=Hz(n),osc=tone(band,t,'flute',f,len+.04,.13,.22,f,.027,len*.66)
  osc.frequency.cancelScheduledValues(t)
  osc.frequency.setValueAtTime(f*(bend?.906:.977),t)
  osc.frequency.linearRampToValueAtTime(f,t+(bend?.074:.04))
  for(let i=1;i*0.036<len-.08;i++)
    osc.frequency.linearRampToValueAtTime(f*(1+Math.sin(i*1.23)*.006),t+.08+i*.036)
  hiss(band,t,f*3,1.4,len,.049,.2,f*3.2,.02,len*.47)
}
// Original 16-bar ondo. The short pickup syllables alternate with longer
// descending answers, and the off-beats lean just behind the straight eighth.
const song=[
  [74,76,79,0,81,79,76,0], [74,0,69,71,74,0,76,0],
  [79,0,81,83,81,0,79,76], [74,0,0,0,0,0,0,0],
  [81,0,79,81,83,0,81,79],[76,0,74,76,79,0,76,0],
  [69,71,74,76,79,76,74,71],[69,0,0,0,0,0,0,0],
  [74,0,76,79,81,0,81,79],[83,81,79,76,79,0,74,0],
  [76,0,79,76,74,71,69,71],[74,0,0,0,0,0,0,0],
  [81,83,81,79,76,0,74,0],[79,0,76,74,71,0,69,71],
  [74,76,79,0,76,0,71,0],[74,0,0,0,0,0,0,0]
]
function score(i,t) {
  const bar=Math.floor(i/4)%16, j=i%4, row=song[bar], off=t+beat*.56
  const root=[50,50,55,50,55,55,57,57,50,55,57,50,55,52,57,50][bar]
  const rest=bar%4===3
  if(j%2===0){
    drum(band,t,j===0?.56:.47)
    if(j===0 && bar%2===0)bell(band,t,1232,.035,-.5)
    if(j===2||bar%2)drum(band,off,.27,-.23,true)
  }else{
    drum(band,t,.25,.12,true)
    clap(band,t+.006,.25,-.42)
    clap(band,t+.021,.18,.59)
    if(j===3)drum(band,off,.31)
  }
  if(rest){
    if(j===2)drum(band,t+beat*.25,.23,-.33,true)
    if(j<=2)bell(band,off,1560,.035,-.58)
  }
  pluck(t+.009,j%2===0?root:root+12,.135)
  if(j!==0||bar%2===0)pluck(off,row[2*j+1]?row[2*j+1]-12:root+7,.104)
  for(let k=j*2;k<j*2+2;k++){
    if(!row[k])continue
    const strong=k%2===0, held=strong&&!row[k+1]
    flute((strong?t:off)+.016,row[k],beat*(held?.96:strong?.52:.42),strong&&j===0)
  }
}
function schedule(t) {
  const next=Math.floor((t+.115-origin)/beat)
  lastBeat=Math.max(lastBeat,next-2)
  while(lastBeat<next){
    lastBeat++
    const at=origin+lastBeat*beat
    if(at>=t-.03 && (show==='bon'||distanceVolume>.002) && show!=='fire')score(lastBeat,Math.max(t,at))
  }
}
function tick() {
  if(!ctx||ctx.state!=='running'||!enabled||document.hidden)return
  const t=ctx.currentTime
  schedule(t)
  if(t>=nextNight){
    nextNight=t+rand(1.1,3.35)
    const p=rand(-.88,.88), f=rand(3270,4120)
    for(let i=0;i<9;i++){
      const freq=f*(1+Math.sin(i*.65)*.035)
      tone(field,t+i*.073,'sine',freq,.055,.006,p,freq*.992,.013)
      hiss(field,t+i*.073,freq,6,.09,.012,p)
    }
  }
  if(t>=nextVoice){
    nextVoice=t+rand(.38,.72)
    const p=rand(-.9,.9)
    hiss(field,t,rand(300,700),1.9,2.2,.078,p,rand(360,760),.46,.34)
    hiss(field,t,1350,1.6,2.1,.014,p,1170,.28,.58)
  }
}
function mix() {
  if(!ctx)return
  const t=ctx.currentTime
  const v=show==='bon'?1:show==='fire'?0:distanceVolume
  band.gain.setTargetAtTime(.73*v,t,.11)
  field.gain.setTargetAtTime(show==='fire'?.3:.93,t,.23)
}
export function ambience(volume){
  const v=clamp(Number(volume)||0)
  if(Math.abs(distanceVolume-v)<.002&&v!==0&&v!==1)return
  if(distanceVolume===v)return
  distanceVolume=v
  mix()
}
function init(){
  const Audio=window.AudioContext||window.webkitAudioContext
  if(!Audio)return
  ctx=new Audio()
  const final=ctx.createDynamicsCompressor()
  final.threshold.value=-11;final.ratio.value=6;final.knee.value=6;final.connect(ctx.destination)
  master=gain(final,enabled?.77:0)
  const dry=gain(master,1), room=ctx.createConvolver()
  band=gain(dry,0);field=gain(dry,1);fx=gain(dry,.82)
  const rate=ctx.sampleRate
  noise=ctx.createBuffer(1,rate*2,rate)
  const samples=noise.getChannelData(0)
  for(let i=0;i<samples.length;i++)samples[i]=rand(-1,1)
  const response=ctx.createBuffer(2,Math.floor(rate*1.68),rate)
  for(let ch=0;ch<2;ch++) {
    const data=response.getChannelData(ch)
    let prev=0
    for(let i=Math.floor(rate*.047);i<data.length;i++){
      prev=.63*prev+.37*rand(-1,1)
      data[i]=prev*(1-i/data.length)**3
    }
  }
  room.buffer=response;dry.connect(room);room.connect(gain(master,.26))
  const wave=a=>ctx.createPeriodicWave(new Float32Array(a.length+1),Float32Array.from([0,...a]))
  voices={
    flute:wave([1,.32,.21,.068,.041,.023]),
    silk:wave([1,.72,.54,.32,.45,.21,.29,.27,.18,.05,.19,.1]),
    skin:wave([1,.15,.07,.046,.023])
  }
  origin=ctx.currentTime+.05
  if(clock)clearInterval(clock)
  clock=setInterval(tick,50)
  mix()
}
export function unlock(){
  if(!ctx){
    try{init()}catch{ctx=null;return}
  }
  if(enabled && ctx && ctx.state!=='running')ctx.resume().catch(()=>{})
}
export function setAudio(value){
  enabled=!!value
  if(!ctx)return
  master.gain.setTargetAtTime(enabled?.77:0,ctx.currentTime,.025)
  if(enabled && ctx.state!=='running')ctx.resume().catch(()=>{})
}
export function performanceMode(id) {
  show=id
  if(ctx && id==='bon'){
    origin=ctx.currentTime+.025
    lastBeat=-1
  }
  mix()
}
export function syncDance(elapsed) {
  if(!ctx||!enabled||ctx.state!=='running')return
  const error=ctx.currentTime-origin-elapsed
  if(Math.abs(error)>.085){
    origin=ctx.currentTime-elapsed
    lastBeat=Math.floor(elapsed/beat)
  }
}
function boom(t,v,p) {
  // A hard crack, the lower report, and the two staggered mountain echoes.
  hiss(fx,t,2250,1,.19,.57*v,p,710)
  tone(fx,t+.005,'sine',128,.59,.41*v,p,32)
  hiss(fx,t+.013,263,.52,.89,1.4*v,p,75)
  hiss(fx,t+.042,98,.69,1.78,1.2*v,p,56)
  for(let j=0;j<2;j++)hiss(fx,t+.22+j*.154,540-j*130,.62,1.36,(.39-j*.12)*v,j?.7:-.73,122)
}
export function sfx(name,amount=1,pan=0) {
  if(!enabled||!ctx||!fx||document.hidden)return
  const t=ctx.currentTime, p=Math.max(-1,Math.min(1,pan)), v=clamp(amount)
  switch(name){
    case 'tap':
      tone(fx,t,'skin',660,.091,.14,p,510)
      break
    case 'hit':
      tone(fx,t,'skin',643,.16,.25,p,460)
      hiss(fx,t,1210,.7,.081,.28,p,680)
      break
    case 'win':
      ;[74,79,81,86].forEach((n,i)=>bell(fx,t+i*.086,Hz(n),.16+.013*i,p))
      break
    case 'miss':
      tone(fx,t,'skin',245,.27,.18,p,129)
      break
    case 'water':
      hiss(fx,t,3700,.48,.52,.26,p,1300)
      for(let i=0;i<7;i++){
        const f=rand(410,1190)
        tone(fx,t+i*.024,'sine',f,.107,.052,p,f*1.77)
      }
      break
    case 'shot':
      hiss(fx,t,2180,.68,.25,.72,p,500)
      tone(fx,t,'skin',235,.16,.46,p,72)
      break
    case 'bell':bell(fx,t,1245,.14,p);break
    case 'cook':hiss(fx,t,3480,.72,.93,.15,p,5600,.04,.16);break
    case 'eat':
      hiss(fx,t,2310,1,.18,.22,p,1200)
      tone(fx,t,'skin',240,.21,.11,p,130)
      break
    case 'drum':drum(fx,t,.68,p);break
    case 'pop':tone(fx,t,'flute',430,.115,.155,p,864);break
    case 'throw':hiss(fx,t,740,.77,.34,.28,p,2340,.086);break
    case 'clap':clap(fx,t,.7,p);break
    case 'launch':
      drum(fx,t,.32*v,p)
      hiss(fx,t+.04,1250,3,.9,.25*v,p,2890,.1,.29)
      tone(fx,t+.035,'sine',660,.94,.048*v,p,1800,.17,.28)
      break
    case 'boom':boom(t,v,p);break
    case 'distant':
      if(!show){
        hiss(fx,t,660,.8,.25,.57*v,p,190)
        tone(fx,t+.01,'sine',108,.66,.42*v,p,44)
        hiss(fx,t+.04,181,.65,1.45,v,p,83)
        hiss(fx,t+.32,320,.7,1.18,v*.45,-p,106)
      }
      break
    case 'crackle':
      for(let i=0;i<26;i++){
        const dt=rand(.03,1)
        hiss(fx,t+dt,rand(1700,4800),1,rand(.034,.12),v*rand(.045,.17),rand(-.86,.86),980)
      }
      break
  }
}
