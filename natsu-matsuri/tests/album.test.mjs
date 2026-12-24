import test from 'node:test'
import assert from 'node:assert/strict'
import {readAlbum,medal,maximum,register} from '../album.mjs'
import {booths,lookup,newTrip,pay,finish} from '../festival.mjs'
import {rules} from '../games.mjs'
import {foods} from '../food.mjs'
import {shows} from '../show.mjs'
const info={...rules,...foods,...shows}

test('全16か所の初訪問、名人の境界、自己ベストの維持と手帖の読み直し',()=>{
  const album={}
  for(const b of booths){
    const cap=maximum(b,info)
    const gold=Math.ceil(.8*cap)
    assert.ok(cap>0)
    assert.equal(medal(undefined,cap),0)
    assert.equal(register(album,b,info,0).first,true)
    assert.equal(register(album,b,info,Math.ceil(cap/2)).rank,2)
    assert.equal(register(album,b,info,gold-1).rank,2)
    assert.equal(register(album,b,info,gold).rank,3)
    const retry=register(album,b,info,0)
    assert.equal(retry.best,gold)
    assert.equal(retry.high,false)
    assert.equal(retry.first,false)
  }
  assert.equal(Object.keys(album).length,16)
  assert.deepEqual(readAlbum(JSON.stringify(album),booths,info),album)
})
test('破損した手帖や数値以外の記録を無視し、有効な記録だけを復元',()=>{
  assert.deepEqual(readAlbum('{',booths,info),{})
  assert.deepEqual(readAlbum('{"tako":3,"shoot":"0","banana":3,"bad":27,"goldfish":501,"drink":0}',booths,info),{tako:3,drink:0})
})
test('無料の催しへの再挑戦は手帖だけを更新し、今回の得点に重ねて加算しない',()=>{
  const album={},s=newTrip(),b=lookup('bon')
  for(const n of [60,300]){
    assert.equal(pay(s,b),true)
    finish(s,b,n)
    register(album,b,info,n)
  }
  assert.equal(s.points,60)
  assert.equal(album.bon,300)
})
