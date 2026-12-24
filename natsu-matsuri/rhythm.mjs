// Time is in seconds from the start of this dance. All consumers use this map.
export const songs={
  pop:{title:'夏灯り',file:'natsu-akari.mp3',duration:75,bpm:128,
// The claps in the recording land 24 ms before the nominal MP3 grid.
// Start four beats before the hook, then feature the guitar and the build.
    lead:.024,starts:[124,28,60],cues:[5,7,9,11,13,15,16,17,19,21,23,25,27,29,30,31],end:34},
  river:{title:'川風サイダー',file:'kawakaze-cider.mp3',duration:72,bpm:120,
    lead:.028,starts:[28,60,100],cues:Array.from({length:16},(_,i)=>5+i*2),end:38},
  spark:{title:'花火ダッシュ',file:'hanabi-dash.mp3',duration:72,bpm:140,
    lead:-.004,starts:[80,28,112],cues:[5,7,8,9,11,13,15,17,19,21,23,24,25,27,28,29],end:32},
  ondo:{title:'宵まつり音頭',file:'yoi-ondo.mp3',duration:72,bpm:100,starts:[0,34,66,92],cues:Array.from({length:12},(_,i)=>4+i*2),end:28}
}
// The vocal bonus remains available as a single-song request.
export const rotation=['pop','river','spark']
export function nextSong(id){
  const index=rotation.indexOf(id)
  return index<0?id:rotation[(index+1)%rotation.length]
}
export let selection='pop'
export let chart
export function selectTrack(id,round=0){
  selection=Object.prototype.hasOwnProperty.call(songs,id)?id:'pop'
  const tune=songs[selection],start=tune.starts[round%tune.starts.length]
  const step=60/tune.bpm
  chart={...tune,step,offset:start*step-(tune.lead||0),seconds:tune.end*step,times:tune.cues.map(b=>b*step)}
  return chart
}
selectTrack('pop')
export function danceBeat(time){return time/chart.step}
export function clapPulse(time){
  const phase=((time%chart.seconds)+chart.seconds)%chart.seconds
  let d=.20
  for(const t of chart.times)d=Math.min(d,Math.abs(phase-t))
  return .5+.5*Math.cos(Math.PI*d/.20)
}
