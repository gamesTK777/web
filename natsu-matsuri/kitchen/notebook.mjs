// Personal cuisine records are separate from legacy "help the chef" counts.
// A practice photo belongs to its cook, but doesn't count as a festival visit.
export function loadEntry(raw){
  const empty={best:null,paid:null,thumb:null}
  try{
    const data=JSON.parse(raw)
    if(!data)return empty
    for(const key of ['best','paid']){
      const v=data[key]
      if(Number.isInteger(v)&&v>=0&&v<=100)empty[key]=v
    }
    if(typeof data.thumb==='string'&&data.thumb.length<250000&&/^data:image\/jpeg;base64,[a-zA-Z0-9+/]+=*$/.test(data.thumb))empty.thumb=data.thumb
  }catch{}
  return empty
}
export function updateEntry(old,dish,practice){
  const {score,shot}=dish
  return {
    best:Math.max(score,old.best??0),
    paid:practice?old.paid:Math.max(score,old.paid??0),
    thumb:score>=(old.best??0)||!old.thumb?shot.thumb:old.thumb
  }
}
