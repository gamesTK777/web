import assert from 'node:assert/strict'
import test from 'node:test'
import { Garden, validGarden } from '../src/garden'
import { assignHotbar, CAPACITY, craft, createBag, quantity, stageMining, validBag } from '../src/inventory'
import { World, voxelIndex } from '../src/world'
import { makeAtlas, tileFor, tileUV, WHEAT_SPRITES } from '../src/textures'
import { meshChunk } from '../src/mesher'

const x=16,y=31,z=16,key=voxelIndex(x,y,z), ripe={x,y,z,id:41}
const fresh=()=>new World('麦の丘',true)

test('small frame deltas grow crops in one minute, or thirty seconds in open rain',()=>{
  for(const rain of [false,true]) {
    const world=fresh(),garden=new Garden(world)
    world.set(x,y,z,39)
    const frames=(rain?30:60)*60
    for(let frame=0;frame<frames-1;frame++)garden.update(1/60,rain)
    assert.equal(world.get(x,y,z),40)
    garden.update(1/60,rain)
    assert.equal(world.get(x,y,z),41)
    garden.dispose()
  }
})

test('normal growth pauses under a cover, rain needs exposure, water hydrates across chunks',()=>{
  const world=fresh(), garden=new Garden(world)
  world.set(x,y,z,39)
  world.set(x,y+1,z,8)
  garden.update(120,true)
  assert.equal(world.get(x,y,z),39)
  assert.match(garden.describe({...ripe,id:39}),/空ける/)
  world.set(x,y+1,z,0)
  world.set(x,y+3,z,7)
  garden.update(20,true)
  assert.equal(world.get(x,y,z),40)
  assert.doesNotMatch(garden.describe({...ripe,id:40}),/雨/)
  world.set(x,y+3,z,10)
  assert.doesNotMatch(garden.describe({...ripe,id:40}),/雨/)
  world.set(x,y+3,z,13)
  assert.doesNotMatch(garden.describe({...ripe,id:40}),/雨/)
  world.set(x,y+3,z,0)
  garden.update(10,true)
  assert.match(garden.describe({...ripe,id:40}),/雨/)
  world.set(x-2,y-1,z,13)
  garden.update(9)
  assert.match(garden.describe({...ripe,id:40}),/水辺/)
  assert.equal(world.get(x,y,z),40)
  assert.match(garden.update(1),/実りました/)
  assert.equal(world.get(x,y,z),41)
  assert.equal(garden.update(100),'')
  assert.deepEqual(garden.snapshot().beds,[])
  garden.dispose()
})

test('growth, food time and harvest count round-trip, no extra materials from repeat actions',()=>{
  const world=fresh(),garden=new Garden(world),bag=createBag('explore')
  world.set(x,y,z,39)
  garden.update(60)
  assert.ok(garden.harvest(ripe,bag,'explore').ok)
  assert.equal(world.get(x,y,z),39)
  assert.equal(garden.harvest(ripe,bag,'explore').ok,false)
  assert.equal(quantity(bag,45),3)
  assert.ok(craft(bag,'bread').ok)
  assert.equal(quantity(bag,45),0)
  assert.ok(assignHotbar(bag,1,46,'explore'))
  assert.equal(garden.miningFactor,1)
  assert.ok(garden.eat(bag,'explore').ok)
  assert.equal(garden.miningFactor,1/1.6)
  assert.equal(quantity(bag,46),0)
  assert.equal(garden.eat(bag,'explore').ok,false)
  assert.ok(validBag(bag))
  garden.update(42)
  const snapshot=JSON.parse(JSON.stringify(garden.snapshot()))
  assert.ok(validGarden(snapshot))
  assert.deepEqual(snapshot,{beds:[[key,42]],boost:48,harvests:1})
  const clone=fresh()
  clone.loadEdits(world.exportEdits())
  const saved=new Garden(clone,snapshot)
  saved.update(18)
  assert.equal(clone.get(x,y,z),41)
  assert.equal(saved.harvests,1)
  assert.equal(saved.boost,30)
  saved.update(30)
  assert.equal(saved.boost,0)
  assert.equal(saved.miningFactor,1)
  assert.equal(saved.eat(bag,'explore').ok,false)
  garden.dispose()
  saved.dispose()
})

test('mature crops retain every item on a full inventory, even when dismantled with a worn tool',()=>{
  const world=fresh(),garden=new Garden(world),bag=createBag('explore')
  world.set(x,y,z,41)
  bag.slots=Array.from({length:CAPACITY-1},()=>({id:1,count:64}))
  bag.slots.push({id:17,count:1,durability:1})
  const original=structuredClone(bag)
  assert.equal(garden.harvest(ripe,bag,'explore').ok,false)
  assert.equal(world.get(x,y,z),41)
  assert.equal(garden.harvests,0)
  assert.equal(stageMining(bag,41,17).draft,undefined)
  assert.deepEqual(bag,original)
  bag.slots.shift()
  const mined=stageMining(bag,41,17).draft!
  assert.ok(validBag(mined))
  assert.equal(quantity(mined,45),3)
  assert.equal(quantity(mined,39),1)
  assert.equal(quantity(mined,17),0)
  assert.equal(quantity(mined,41),0)
  garden.dispose()
})

test('dismantling or building on the same cell invalidates the old crop clock',()=>{
  const world=fresh(),garden=new Garden(world)
  world.set(x,y,z,39)
  garden.update(55)
  world.set(x,y,z,0)
  world.set(x,y,z,39)
  garden.update(6)
  assert.equal(world.get(x,y,z),39)
  world.set(x,y,z,42)
  garden.update(76)
  assert.equal(world.get(x,y,z),42)
  assert.deepEqual(garden.snapshot().beds,[])
  garden.dispose()
  world.set(x,y,z,39)
  garden.update(100)
  assert.equal(world.get(x,y,z),39)
})

test('save validation prevents duplicate or impossible plot ages, off-world timers and permanent buffs',()=>{
  const value={beds:[[key,17]],boost:30,harvests:0}
  assert.ok(validGarden(value))
  for(const beds of [[[key,17],[key,17]],[[key,60]],[[key,-1]],[[key,NaN]],[[0,0]],[[256*256*96,1]],['bad']])
    assert.equal(validGarden({...value,beds}),false)
  for(const boost of [-1,90.1,NaN,Infinity]) assert.equal(validGarden({...value,boost}),false)
  for(const harvests of [-1,.5,Infinity]) assert.equal(validGarden({...value,harvests}),false)
})

test('players can reseed with wheat, use grass or sand for a first bed, and craft home finishes offline',()=>{
  const bag=createBag('explore')
  bag.slots=[{id:7,count:5},{id:1,count:2},{id:4,count:2},{id:45,count:1},{id:8,count:10},{id:15,count:1}]
  for (const id of ['wheat-bed','wheat-beach','wheat-seed','red-roof','timber-frame','paving']) {
    const before=structuredClone(bag)
    assert.equal(craft(bag,id,1,{online:true,bench:true,generator:2}).ok,false)
    assert.deepEqual(bag,before)
    assert.ok(craft(bag,id).ok)
  }
  assert.deepEqual([39,42,43,44].map(id=>quantity(bag,id)),[6,12,8,6])
  assert.ok(validBag(bag))
  const free=createBag('creative')
  for(const id of [39,42,43,44,46]) assert.ok(assignHotbar(free,1,id,'creative'))
  for(const id of [40,41,45]) assert.equal(assignHotbar(free,1,id,'creative'),false)
  assert.ok(validBag(free))
})

test('farm growth remains legible on low graphics and does not move the planter in the wind',()=>{
  const world=fresh()
  const atlas=makeAtlas()
  try {
    let prior=0
    for (const id of [39,40,41]) {
      world.set(x,y,z,id)
      const [geo]=meshChunk(world,1,1,1,0)
      assert(geo)
      const surface=geo.getAttribute('surface')
      assert.equal(surface.count,40)
      const kinds=Array.from({length:surface.count},(_,i)=>surface.getZ(i))
      assert.equal(kinds.filter(kind=>kind===39).length,24)
      assert.equal(kinds.filter(kind=>kind===40).length,8)
      assert.equal(kinds.filter(kind=>kind===41).length,8)
      geo.dispose()
      const tile=WHEAT_SPRITES+id-39
      const {width,height,data}=atlas.image
      const [u,v]=tileUV(tile,0,0)
      let coverage=0
      for(let dx=0;dx<32;dx++)for(let dy=0;dy<32;dy++)
        if(data[((Math.floor(v*height)+dy)*width+Math.floor(u*width)+dx)*4+3]===255)coverage++
      assert(coverage>prior && coverage<1024)
      prior=coverage
    }
    assert.equal(new Set([39,40,41,42,43,44].map(id=>tileFor(id,1))).size,6)
  } finally {atlas.dispose()}
})
