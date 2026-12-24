import { test } from 'node:test'
import assert from 'node:assert/strict'
import { goldfish } from '../games/scoop.mjs'
import { shoot } from '../games/range.mjs'

const ctx=new Proxy({
  drawImage(image){assert.ok(image,'every landed prize has a portrait')}
},{get:(target,k)=>target[k]??(()=>({addColorStop(){}}))})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
function start(factory,level,seed=739){
  const scores=[],events=[],ending=[]
  const random=Math.random
  let booth
  try{
    Math.random=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
    booth=factory({level,gain(x,y,n,t,w){scores.push([n,w])},sfx(s){events.push(s)},end(t,m){ending.push(m)}})
  }finally{Math.random=random}
  return {scores,events,ending,p:booth.pointer,frame:t=>booth.draw(ctx,t,.03),
    run(a,b){for(let t=a;t<b;t+=.06)booth.draw(ctx,t,.06)}}
}

test('エサをドラッグ・タップのどちらでも置ける。キャンセルは消費せず、潜水中でも浮上して二匹すくえる',()=>{
  for(const level of [0,1,2]){
    const {p,frame,scores,events}=start(goldfish,level)
    p('down',894,470,.01);p('cancel',420,236,.02)
    p('down',894,470,.04);p('move',420,236,.08)
    assert.match(frame(.1)[1],/エサ/)
    p('up',420,236,.11)
    p('down',420,236,1.46)
    assert.match(frame(1.89)[1],/二匹/)
    p('up',420,236,1.91)
    p('up',420,236,1.92)
    p('down',894,470,3.51);p('up',894,470,3.54)
    p('down',640,330,3.61);p('up',640,330,3.67)
    p('down',640,330,5)
    assert.match(frame(5.47)[1],/二匹/)
    p('up',640,330,5.49)
    p('down',894,470,7.4);p('up',440,350,7.5)
    assert.equal(scores.length,2)
    assert.ok(scores.every(([n,w])=>n>=100&&w.startsWith('二匹')))
    assert.equal(events.filter(e=>e==='water').length,4)
  }
})

test('金色を6匹。得点上限と時間切れ後の操作を確認',()=>{
  const scores=[],ending=[]
  // An independent fixed random value yields a known golden fish trajectory.
  const random=Math.random
  let pond
  try{
    Math.random=()=>.5
    pond=goldfish({sfx(){},gain:(x,y,n)=>scores.push(n),end:(t,m)=>ending.push(m)})
  }finally{Math.random=random}
  for(let i=0;i<6;i++){
    const t=.4+i*3.1,a=Math.PI+t*.745,x=170+83*Math.sin(a),y=136+37*Math.cos(1.5*a)
    pond.pointer('down',x,y,t-.35)
    pond.pointer('up',x,y,t)
  }
  pond.draw(ctx,32)
  assert.equal(scores.reduce((s,n)=>s+n,0),500)
  assert.equal(ending.length,1)
  const timeout=start(goldfish)
  timeout.frame(31);timeout.p('down',430,170,31.1);timeout.frame(32)
  assert.equal(timeout.ending.length,1)
  assert.deepEqual(timeout.events,[])
  assert.match(timeout.ending[0],/時間切れ/)
})

test('射的は同じ高さでもため撃ちのときだけ倒れる。指を離す前の中断で発射しない',()=>{
  for(const hold of [false,true]){
    const {p,frame,scores,events,run}=start(shoot)
    frame(.3)
    p('down',313,138,.35);p('cancel',313,138,.46);p('up',313,138,.48)
    p('down',313,138,hold ? .5 : 1.19)
    const [,tip]=frame(1.2)
    assert.equal(tip.includes('発射'),hold)
    p('up',313,138,1.212)
    p('down',313,138,1.25);p('up',313,138,1.28)
    run(1.3,4)
    assert.deepEqual(scores.map(v=>v[0]),hold?[115]:[0])
    assert.equal(events.filter(e=>e==='shot').length,1)
  }
})

test('着弾点が横風でずれる。移動・上下のずれを補正して全コースで720点に到達',()=>{
  for(const level of [0,1,2]){
    const {p,frame,run,scores,ending}=start(shoot,level)
    for(let i=0;i<6;i++){
      const t=i*1.7+1.2
      const slide=Math.round((16+level*6)*Math.sin(t*(1.62+.65*level)))
      const pressure=1.37-level*.04
      const wind=level===2 ? .78*Math.sin(t*1.49+.65)+.22*Math.sin(2.27*t+.13) : 0
      const x=480+(i-2.5)*119*1.02+slide-wind*42/(pressure**2), y=level===2?111:117
      p('down',x,y,t-.66)
      assert.match(frame(t)[1],/発射/)
      p('up',x,y,t+.01)
      run(t+.05,t+1.4)
    }
    run(11.5,13)
    assert.equal(scores.reduce((s,[n])=>s+n,0),720)
    assert.equal(ending.length,1)
  }
})
