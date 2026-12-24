// Time is in seconds from the start of this dance. All consumers use this map.
export const songs={
  pop:{title:'夏灯り',file:'natsu-akari.mp3',duration:75,bpm:128,
// The claps in the recording land 24 ms before the nominal MP3 grid.
// Start four beats before the hook, then feature the guitar and the build.
    lead:.024,starts:[124,28,60],cues:[5,7,9,11,13,15,16,17,19,21,23,25,27,29,30,31],end:34},
  ondo:{title:'宵まつり音頭',file:'yoi-ondo.mp3',duration:72,bpm:100,starts:[0,34,66,92],cues:Array.from({length:12},(_,i)=>4+i*2),end:28}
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
