import {chart,selection,selectTrack,songs,nextSong,rotation} from './rhythm.mjs?v=14'
let ctx,master,band,field,fx,noise,voices,clock
let enabled=true,distanceVolume=0,show='',nextNight=0,nextVoice=0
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
const buffers=new Map(),pending=new Map(),failed=new Map(),rounds=new Map()
let track,origin=0,lastTime=0
// Only the playing song and its successor need to stay decoded on mobile.
function trimBuffers(){
  for(const id of buffers.keys()){
    if(id!==selection&&id!==nextSong(selection)&&id!==track?.next?.id)buffers.delete(id)
  }
}
function silence(){
  if(!track)return
  const now=ctx.currentTime
  for(const item of [track,track.next]){
    if(!item)continue
    item.source.onended=null
    item.level.gain.cancelScheduledValues(now)
    item.level.gain.setTargetAtTime(0,now,.012)
    item.source.stop(now+.065)
  }
  track=null
}
function startSource(id,at,position=0){
  const source=ctx.createBufferSource(),level=gain(band,0)
  source.buffer=buffers.get(id)
  source.loop=id===nextSong(id)
  source.loopEnd=Math.min(songs[id].duration,source.buffer.duration)
  source.connect(level)
  level.gain.setTargetAtTime(1,at,.004)
  const item={id,source,level,at,end:at+source.loopEnd-position,next:null}
  if(!source.loop){
    level.gain.setValueAtTime(1,Math.max(at,item.end-.045))
    level.gain.linearRampToValueAtTime(0,item.end)
    source.onended=()=>advance(item)
  }
  source.start(at,position)
  return item
}
// Schedule the boundary on the Web Audio clock, not a setTimeout. A manual
// selection or a dance cancels both nodes, including an already queued start.
function cueNext(){
  const item=track
  if(!item||item.next||item.source.loop||item.end-ctx.currentTime>12)return
  let id=nextSong(item.id)
  if(Date.now()<(failed.get(id)||0))id=nextSong(id)
  if(!buffers.has(id)){
    if(!pending.has(id))prepareSong(id)
    return
  }
  item.next=startSource(id,Math.max(ctx.currentTime,item.end))
}
function advance(item){
  if(track!==item)return
  track=item.next
  // Dance excerpts have a margin before the end of the file. Never change
  // a running score chart, even after a device interruption.
  if(show==='bon'){
    silence()
    return
  }
  const id=track?.id||nextSong(item.id)
  selectTrack(id)
  origin=track?.at??ctx.currentTime
  trimBuffers()
  if(!track&&enabled){prepareSong();playSong()}
  window.dispatchEvent(new Event('bontrackchange'))
}
function playSong(){
  const song=buffers.get(selection)
  if(!ctx||!song)return
  const at=ctx.currentTime+.012
  silence()
  if(show!=='bon')origin=at
  const position=show==='bon'?(chart.offset+at-origin)%song.duration:0
  track=startSource(selection,at,position)
  trimBuffers()
}
export function songState(){
  if(!enabled)return 'muted'
  if(!ctx)return 'unsupported'
  return buffers.has(selection)?'ready':pending.has(selection)?'loading':'missing'
}
export function prepareSong(id=selection){
  const tune=songs[id]
  if(!ctx||buffers.has(id)||Date.now()<(failed.get(id)||0))return
  if(pending.has(id))return pending.get(id)
  const url=new URL('./art/'+tune.file,import.meta.url)
  if(rotation.includes(id))url.searchParams.set('v','vocal14')
  const req=fetch(url)
    .then(response=>{if(!response.ok)throw Error('HTTP '+response.status);return response.arrayBuffer()})
    .then(data=>ctx.decodeAudioData(data))
    .then(decoded=>{
      if(Math.abs(decoded.duration-tune.duration)>.1)throw Error('音源の長さが一致しません')
      failed.delete(id)
      buffers.set(id,decoded)
      if(id===selection&&!track)playSong()
      else if(enabled)cueNext()
      trimBuffers()
    })
    .catch(error=>{
      failed.set(id,Date.now()+15000)
      console.warn(tune.title+'を読み込めません。光の合図で遊べます。',error)
    }).finally(()=>pending.delete(id))
  pending.set(id,req)
  return req
}
export function switchSong(id){
  if(show||!songs[id])return
  silence()
  selectTrack(id)
  if(ctx)origin=ctx.currentTime
  if(enabled){prepareSong();playSong()}
}
function outputTime(){
  const now=ctx.currentTime
  const stamp=ctx.getOutputTimestamp?.()
  if(stamp?.contextTime>0&&stamp.performanceTime>0){
    const audible=stamp.contextTime+(performance.now()-stamp.performanceTime)/1000
    if(audible<=now+.025&&audible>=now-.3)return Math.min(now,audible)
  }
  return now-Math.min(.2,(ctx.outputLatency||0)+(ctx.baseLatency||0))
}
export function fieldDanceTime(fallback){
  if(!track||!enabled||ctx.state!=='running')return fallback
  return Math.max(0,outputTime()-origin+(chart.lead||0))
}
// Input and rendering use the same audible playhead. Re-anchor only after
// a suspended device or a hidden tab, never for a late animation frame.
export function danceTime(elapsed){
  if(show!=='bon')return elapsed
  let t=elapsed
  if(ctx&&enabled&&ctx.state==='running'){
    const audible=outputTime()
    t=audible-origin
    if(Math.abs(t-elapsed)>.38){
      origin=ctx.currentTime-elapsed
      playSong()
      t=elapsed
    }
  }
  lastTime=Math.max(lastTime,t)
  return lastTime
}
export function resumeDance(elapsed){
  if(!ctx||show!=='bon')return
  origin=ctx.currentTime-elapsed
  lastTime=elapsed
  playSong()
}
function tick() {
  if(!ctx||ctx.state!=='running'||!enabled||document.hidden)return
  const t=ctx.currentTime
  cueNext()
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
  band.gain.setTargetAtTime(.96*v,t,.11)
  field.gain.setTargetAtTime(show==='bon'?.22:show==='fire'?.3:.93,t,.23)
}
export function ambience(volume){
  const v=clamp(Number(volume)||0)
  if(Math.abs(distanceVolume-v)<.002&&v!==0&&v!==1)return
  if(distanceVolume===v)return
  distanceVolume=v
  mix()
}
// Tiny local kitchen recordings. Reuse the festival mixer and avoid piling up
// multiple crank strokes when a touchscreen sends a burst of pointer events.
const samplesByName=new Map()
function loadCookSounds(audio){
  for(const [name,gap] of [['sizzle',.21],['scrape',.7],['fizz',.45]]){
    fetch(new URL('./art/kitchen/'+name+'.mp3',import.meta.url))
      .then(response=>{if(!response.ok)throw Error(response.status);return response.arrayBuffer()})
      .then(data=>audio.decodeAudioData(data))
      .then(buffer=>samplesByName.set(name,{buffer,gap,last:-Infinity}))
      .catch(()=>{/* A missing optional recording falls back to an existing effect. */})
  }
}
function init(){
  const Audio=window.AudioContext||window.webkitAudioContext
  if(!Audio)return
  ctx=new Audio()
  loadCookSounds(ctx)
  const final=ctx.createDynamicsCompressor()
  final.threshold.value=-11;final.ratio.value=6;final.knee.value=6;final.connect(ctx.destination)
  master=gain(final,enabled?.77:0)
  const dry=gain(master,1), room=ctx.createConvolver()
  // The mastered song already has a stereo ambience.
  band=gain(master,0);field=gain(dry,1);fx=gain(dry,.82)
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
    skin:wave([1,.15,.07,.046,.023])
  }
  origin=ctx.currentTime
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
  if(enabled){prepareSong();if(!track)playSong()}
  master.gain.setTargetAtTime(enabled?.77:0,ctx.currentTime,.025)
  if(enabled && ctx.state!=='running')ctx.resume().catch(()=>{})
}
export function performanceMode(id) {
  if(show==='bon'&&id!=='bon'&&ctx){
    // Continue the same excerpt in the square without jumping to a new verse.
    origin-=chart.offset
  }
  show=id
  if(id==='bon'){
    const round=rounds.get(selection)||0
    selectTrack(selection,round)
    rounds.set(selection,round+1)
    lastTime=0
    if(ctx){
      origin=ctx.currentTime
      if(enabled)prepareSong()
      playSong()
    }
  }
  mix()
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
  const sample=samplesByName.get(name)
  if(sample){
    if(t-sample.last<sample.gap)return
    sample.last=t
    const player=ctx.createBufferSource()
    player.buffer=sample.buffer
    player.connect(gain(fx,v,p))
    player.start(t)
    return
  }
  switch(name){
    case 'scrape':case 'sizzle':return sfx('cook',v,p)
    case 'fizz':return sfx('water',v,p)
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
