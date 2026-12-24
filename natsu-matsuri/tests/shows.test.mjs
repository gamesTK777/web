import test from 'node:test'
import assert from 'node:assert/strict'
import {createShow,shows} from '../show.mjs'
import {beat} from '../sound.mjs?v=9'

const labels=[]
const ctx=new Proxy({canvas:{width:960,height:600},fillText(text){labels.push(text)}},
  {get:(target,key)=>target[key]??(()=>({addColorStop(){}}))})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
function show(id){
  labels.length=0
  const results=[],effects=[]
  const scene=createShow(id,{sfx:name=>effects.push(name),finish:(n,message)=>results.push({n,message}),liveStage:true})
  return {
    results,effects,
    tap:(t,x=480,y=202)=>scene.pointer('down',x,y,t),
    draw:t=>scene.draw(ctx,t),
    end(){
      scene.draw(ctx,shows[id].duration)
      scene.draw(ctx,shows[id].duration+.5)
      scene.dispose()
      assert.equal(results.length,1)
      return results[0]
    }
  }
}
const times=[1.9,4.45,6.86,9.12,11.45,13.6,15.7,17.82]
const centres=[[480,202],[248,196],[702,224],[375,159],[654,174],[228,238],[722,189],[478,180]]
test('8発で4種類の絵の花火を描き、光の滝を開放しても満点は400点',()=>{
  const s=show('fire')
  times.forEach((t,i)=>{
    s.tap(t,...centres[i])
    s.tap(t+.01,...centres[i])
    s.draw(t+.58)
    s.draw(t+.73)
  })
  for(const name of ['八重桜','蝶','金魚','ハート'])assert(labels.some(label=>label.includes(name)))
  s.draw(21)
  const result=s.end()
  assert.equal(result.n,400)
  assert.match(result.message,/絵の花火 8 発・光の滝/)
})
test('絵の花火は中心の狙いと時刻が両方合った時。通常の大輪も得点を維持',()=>{
  const s=show('fire')
  times.forEach((t,i)=>{
    const [x,y]=centres[i]
    s.tap(t+(i===2?.16:0),x+(i>=3?45:0),y)
    s.draw(t+.6)
  })
  const result=s.end()
  assert.equal(result.n,400)
  assert.match(result.message,/絵の花火 2 発/)
  assert.doesNotMatch(result.message,/光の滝/)
})
test('花火で入力なし、または水面の誤タップでも自動で終わる',()=>{
  const s=show('fire')
  for(const t of times)s.tap(t,480,580)
  assert.equal(s.end().n,20)
})
test('盆踊りの全灯と連打無効、演出があっても予定時刻に終了',()=>{
  const s=show('bon')
  for(let i=0;i<12;i++){
    const t=(4+i*2)*beat
    s.draw(t-.03)
    s.tap(t);s.tap(t+.19)
    s.draw(t+.25)
  }
  assert.equal(s.effects.filter(a=>a==='clap').length,12)
  assert.equal(s.results.length,0)
  const result=s.end()
  assert.equal(result.n,300)
  assert.match(result.message,/全灯.*12 連続/)
})
test('盆踊りの判定結果で早い・遅いが区別でき、失敗で連続数が切れる',()=>{
  const s=show('bon')
  s.tap(beat*4-.4);s.draw(beat*4-.3)
  s.tap(beat*4-.17);s.draw(beat*4)
  s.tap(beat*6+.19);s.draw(beat*6+.2)
  s.tap(beat*8+.4);s.draw(beat*8+.45)
  s.tap(beat*10);s.draw(beat*10+.2)
  for(const hint of ['早いよ','少し早め','少し遅め','少し遅いよ'])assert(labels.some(a=>String(a).includes(hint)))
  const result=s.end()
  assert.equal(result.n,100)
  assert.match(result.message,/最高 2 連続/)
})
