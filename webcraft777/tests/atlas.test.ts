import assert from 'node:assert/strict'
import test from 'node:test'
import {World,voxelIndex} from '../src/world'
import {TERRAIN_PRESETS} from '../src/stages'
import {collectStar,findStars,newAtlas,returnSpot,starsFound,terrainMap,validAtlas} from '../src/atlas'
import {migrate,defaults,parseBackup,backupText} from '../src/storage'
import {createBag} from '../src/inventory'
import {createJourney} from '../src/expedition'
import {Garden} from '../src/garden'
import {inventoryView} from '../src/ui'

test('Three distinct stars per stage. Finding one never modifies terrain or counts twice',()=>{
  for(const stage of TERRAIN_PRESETS){
    const w=new World('star777',false,2,stage.id),a=newAtlas(),stars=findStars(w)
    assert.equal(new Set(stars.map(s=>s.x+'/'+s.z)).size,3)
    for(const star of stars){
      assert.equal(w.get(Math.floor(star.x),Math.floor(star.y+.95),Math.floor(star.z)),0)
      assert.equal(collectStar(w,a,stars,star),star)
      assert.equal(collectStar(w,a,stars,star),undefined)
    }
    assert.equal(starsFound(a),3)
    assert.equal(a.stars,7)
    assert.deepEqual(w.exportEdits(),[])
    assert.equal(terrainMap(w).length,256*256*4)
  }
})

test('A voxel stops collection and home relocation seeks open ground without digging',()=>{
  const w=new World('landing',false,2,'flat'),a=newAtlas()
  const star={x:129.1,y:33,z:140.5,index:1,name:'星'}
  const p={x:127.9,y:33,z:140.5}
  w.set(128,33,140,7)
  assert.equal(collectStar(w,a,[star],p),undefined)
  w.set(128,33,140,0)
  assert.equal(collectStar(w,a,[star],p),star)
  const home={x:128,y:33,z:140}
  assert.equal(returnSpot(w,home,()=>true),null)
  w.set(128,34,140,7)
  const r=returnSpot(w,home,()=>false)!
  assert.ok(r)
  assert.equal(w.get(Math.floor(r.x),Math.floor(r.y)+1,Math.floor(r.z)),0)
  assert.equal(w.get(128,34,140),7)
})

test('Legacy v2 saves retain edits, crops, waypoints, rewards and inventory after JSON round-trip',()=>{
  const w=new World('legacy',false,2,'flat'),bag=createBag('explore')
  w.set(44,32,40,0);w.set(49,33,49,7)
  bag.slots.push({id:5,count:8})
  const old=migrate({format:'webcraft777',version:2,generator:2,id:'before',name:'湖畔',seed:'legacy',stage:'flat',
    mode:'explore',pose:w.spawn(),edits:w.exportEdits(),fixtures:w.exportFixtures(),revision:2,updatedAt:1,
    day:.52,flying:false,guideSeen:true,selected:0,bag,settings:defaults,journey:createJourney()})
  const g=new Garden(w,old.garden)
  w.set(47,33,49,39)
  for(let i=0;i<270;i++)g.update(.1)
  const atlas={...newAtlas(),pin:{x:0,z:255},stars:5,builds:2}
  const copy=parseBackup(backupText({...old,atlas,garden:g.snapshot(),edits:w.exportEdits()}))
  const other=new World(copy.seed,false,2,'flat');other.loadEdits(copy.edits)
  assert.deepEqual(old.bag,copy.bag)
  assert.deepEqual(copy.atlas,atlas)
  assert.equal(other.get(44,32,40),0)
  assert.equal(other.get(49,33,49),7)
  assert.equal(other.get(47,33,49),40)
  const restored=new Garden(other,copy.garden)
  assert.ok(restored.snapshot().beds[0][1]>=26)
  assert.throws(()=>migrate({...old,garden:{...copy.garden,beds:[[voxelIndex(47,33,49),Infinity]]}}))
  for(const invalid of [{stars:8},{stars:-2},{weather:'dust'},{pin:{x:0,z:256}},{pin:{x:1.2,z:8}}]){
    assert.equal(validAtlas({...atlas,...invalid}),false)
    assert.throws(()=>migrate({...old,atlas:{...atlas,...invalid}}))
  }
})

test('Shared rooms cannot select or craft solo-only items',()=>{
  const ctx={online:true,bench:true,generator:2 as const}
  const creative=inventoryView(createBag('creative'),'creative',0,ctx)
  const explore=inventoryView(createBag('explore'),'explore',0,ctx)
  assert.ok(creative.items.every(item=>item.id<39))
  assert.ok(explore.recipes.every(item=>item.itemId<39))
  assert.ok(creative.items.length&&explore.recipes.length)
})
