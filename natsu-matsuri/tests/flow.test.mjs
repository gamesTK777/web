import test from 'node:test'
import assert from 'node:assert/strict'
import {newTrip,minimum,reason,pay,finish,booths,lookup,timeBonus} from '../festival.mjs'
import {rules} from '../games.mjs'
import {foods} from '../food.mjs'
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
