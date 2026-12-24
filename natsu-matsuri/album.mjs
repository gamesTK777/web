// The album is independent of the current trip. Only numeric personal
// records are accepted. The show can improve a record even on a free replay.
export function readAlbum(raw,booths,info){
  let data
  try{data=JSON.parse(raw)}catch{return {}}
  const album={}
  for(const b of booths){
    const record=data?.[b.id]
    const cap=maximum(b,info)
    if(Number.isInteger(record)&&record>=0&&record<=cap)album[b.id]=record
  }
  return album
}
export function maximum(b,info){
  return b.kind==='food'?info[b.id].tasks.length:info[b.id].max
}
export function medal(value,cap){
  if(value===undefined)return 0
  return value>=Math.ceil(cap*.8)?3:value>=Math.ceil(cap*.5)?2:1
}
export function register(album,b,info,value){
  const previous=album[b.id],cap=maximum(b,info)
  const score=Math.min(cap,Math.max(0,Math.floor(value)||0))
  const high=previous===undefined||score>previous
  if(high)album[b.id]=score
  return {high,first:previous===undefined,score,rank:medal(score,cap),best:album[b.id]}
}
