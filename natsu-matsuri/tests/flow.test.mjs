import test from 'node:test'
import assert from 'node:assert/strict'
import {newTrip,minimum,reason,pay,finish,booths,lookup,timeBonus} from '../festival.mjs'
import {rules} from '../games.mjs'
import {foods,makeAssists} from '../food.mjs'
import {shows} from '../show.mjs'

test('屋台の種類と入場時の残高',()=>{
  assert.equal(booths.length,16)
  assert.equal(new Set(booths.map(b=>b.id)).size,16)
  assert.equal(Object.keys(rules).length,8)
  assert.equal(Object.keys(foods).length,6)
  assert.equal(Object.keys(shows).length,2)
  assert.equal(new Set(Object.values(foods).map(f=>f.duration)).size,6)
  for(const b of booths)assert.ok(({game:rules,food:foods,show:shows})[b.kind][b.id])
  const s=newTrip()
  assert.deepEqual([s.yen,s.energy,s.points,minimum],[2000,3,0,100])
})
test('無料の出し物は初回のみ加点',()=>{
  const s=newTrip()
  for(const key of ['fire','bon','fire','bon']){
    const b=lookup(key)
    assert.equal(pay(s,b),true)
    finish(s,b,shows[key].max)
  }
  assert.deepEqual([s.yen,s.energy,s.points],[2000,3,700])
})
test('体力と残金の確認、二重入店と二重受領の防止',()=>{
  const s=newTrip(),fish=lookup('goldfish'),food=lookup('ice')
  assert.equal(pay(s,food),false)
  for(let i=0;i<3;i++){
    assert.equal(pay(s,fish),true)
    assert.equal(pay(s,fish),false)
    assert.equal(finish(s,food,13),null)
    finish(s,fish,100)
    assert.equal(finish(s,fish,100),null)
  }
  assert.equal(pay(s,fish),false)
  assert.equal(pay(s,food),true)
  assert.equal(s.energy,0)
  finish(s,food,123)
  assert.deepEqual([s.yen,s.energy,s.points],[1430,2,300])
  assert.equal(pay(s,food),true)
  assert.equal(finish(s,food,0).recovery,1)
  assert.equal(s.energy,3)
})
test('残金100円で継続、最後の体験も加算し、終了後の再入店を拒否',()=>{
  for(const id of ['lottery','drink']){
    const s={...newTrip(),yen:350,energy:3}
    pay(s,lookup('cans'))
    assert.equal(finish(s,lookup('cans'),100).ended,false)
    assert.ok(reason(s,lookup('shoot')))
    const b=lookup(id)
    assert.equal(pay(s,b),true)
    assert.equal(finish(s,b,90).ended,true)
    assert.equal(s.points,id==='lottery'?190:100)
    assert.equal(pay(s,lookup('bon')),false)
  }
  assert.ok(timeBonus(200)>timeBonus(300))
  assert.equal(timeBonus(150),600)
})

test('6屋台の最短時間、手伝いの重複防止、おまかせ時の通常時間',()=>{
  for(const [id,recipe] of Object.entries(foods)){
    const clock=makeAssists(id,()=>{}),idle=makeAssists(id,()=>{})
    assert.ok([2,3].includes(recipe.tasks.length))
    assert.equal(idle.advance(recipe.duration-.1),recipe.duration-.1)
    assert.equal(idle.advance(recipe.duration),recipe.duration)
    let saved=0
    for(const {action,points,until,seconds} of recipe.tasks){
      const at=until-saved-.05
      const send=(name,point,t=at)=>clock.pointer(name,...point,t)
      if(action==='press'){
        send('down',points[0],at-seconds)
        send('up',points[0],at+.01)
      }else if(action==='trace'){
        send('down',points[0])
        for(const p of points.slice(1))send('move',p)
        send('up',points.at(-1))
      }else{
        for(const p of points){send('down',p);send('up',p)}
      }
      send('down',points[0],at+.02);send('up',points[0],at+.02)
      saved+=recipe.tenths/10
    }
    assert.ok(clock.advance(recipe.minDuration-.02)<recipe.duration,id)
    assert.equal(clock.advance(recipe.minDuration+.001),recipe.duration,id)
    assert.ok(clock.result().includes(recipe.minDuration.toFixed(1)+'秒で完食'))
  }
})
test('中断した長押しと、弧を飛ばす直線操作は短縮対象外',()=>{
  const soda=makeAssists('drink',()=>{}),ice=makeAssists('ice',()=>{})
  soda.pointer('down',475,141,1.7);soda.pointer('cancel',475,141,1.8)
  ice.pointer('down',840,208,.2);ice.pointer('up',632,208,.6)
  assert.equal(soda.advance(4.99),4.99)
  assert.equal(ice.advance(7.99),7.99)
})
