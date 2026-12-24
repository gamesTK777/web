import test from 'node:test'
import assert from 'node:assert/strict'
import {booths,newTrip,reason} from '../festival.mjs'
import {readAlbum,maximum,medal} from '../album.mjs'
import {rules} from '../games.mjs'
import {foods} from '../food.mjs'
import {shows} from '../show.mjs'
import {routes,progress,suggest,routeFor} from '../rally.mjs'

const info={...rules,...foods,...shows}
const grade=(b,n)=>medal(n,maximum(b,info))
test('全16か所に重複せず4枚の絵はがきを割り当てる',()=>{
  assert.equal(routes.length,4)
  assert.deepEqual(routes.flatMap(r=>r.stops).sort(),booths.map(b=>b.id).sort())
  for(const r of routes){
    assert.equal(r.stops.length,4)
    for(const id of r.stops)assert.equal(routeFor(id),r)
  }
})
test('旧手帖はお手伝い0回の店も訪問済み。範囲外の値でスタンプを付けない',()=>{
  const s=readAlbum('{"goldfish":420,"ice":0,"drink":2,"pong":651}',booths,info)
  const route=routeFor('goldfish')
  assert.equal(progress(route,s,grade).count,3)
  s.pong=600
  const p=progress(route,s,grade)
  assert.equal(p.unlocked,true)
  assert.equal(p.gold,false)
  assert.equal(progress(route,s,(b,n)=>b.id==='ice'?3:grade(b,n)).gold,true)
  assert.equal(progress(route,s,grade).gold,false)
  s.ice=2
  assert.equal(progress(route,s,grade).gold,true)
})
test('選んだ組を優先し、現金と体力で行ける未訪問の場所だけ案内',()=>{
  const t=newTrip()
  assert.equal(suggest(t,{},'prize').b.id,'lottery')
  const album={goldfish:40,pong:30,bon:150,fire:20,lottery:100}
  for(const energy of [0,.5,1,2,3])for(const yen of [100,150,2000]){
    const state={...t,energy,yen},choice=suggest(state,album,'kingyo')
    if(choice){
      assert.equal(reason(state,choice.b),'')
      assert.equal(album[choice.b.id],undefined)
    }else assert.ok(!booths.some(b=>album[b.id]===undefined&&!reason(state,b)))
  }
  assert.equal(suggest(t,Object.fromEntries(booths.map(({id})=>[id,0]))),null)
})
