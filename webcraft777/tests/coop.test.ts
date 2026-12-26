import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Crew,roomPlan } from '../src/coop'
import { BLUEPRINTS } from '../src/blueprints'
import { World,voxelIndex } from '../src/world'
import { Garden } from '../src/garden'
import { createBag, quantity,craft } from '../src/inventory'
import { newAtlas } from '../src/atlas'
import { inventoryView } from '../src/ui'
import type { Homestead } from '../src/homestead'
import type { RoomPlayer } from '../src/online-client'

test('Team goals, navigation, emote deduplication and warp consent follow room state',()=>{
 const w=new World('一起',false,2,'flat'),c=new Crew()
 const home={garden:new Garden(w),atlas:newAtlas()} as Homestead
 const peer:RoomPlayer={id:'mio',nickname:'ミオ',pose:{x:129.5,y:33,z:133.5,moving:false,flying:false,crouched:false,yaw:0},
  pinAt:100,pin:{x:99,z:140},emote:'nice',emoteSeq:Date.now()}
 const frame={revision:1,cells:[],players:[peer],coop:{stars:5,harvests:4,builds:3}}
 assert.match(c.update(frame,[peer],home),/いいね/)
 assert.equal(c.update(frame,[peer],home),'')
 assert.equal(c.master,false)
 assert.equal(home.garden.harvests,4)
 assert.equal(home.atlas.stars,5)
 assert.deepEqual(c.destination,peer.pin)
 assert.equal(c.meeting(w,peer.id),null)
 peer.allowWarp=true
 const spot=c.meeting(w,peer.id)!
 assert.ok(spot&&!c.occupied(Math.floor(spot.x),33,Math.floor(spot.z)))
 c.tracking=peer.id
 assert.deepEqual(c.destination,peer.pose)
 c.mark(null)
 assert.match(c.update({...frame,coop:{stars:7,harvests:5,builds:3}},[peer],home),/達成/)
 assert.equal(c.master,true)
 assert.equal(peer.master,true)
 assert.equal(c.destination,null)
 c.update(frame,[],home)
 assert.equal(c.meeting(w,peer.id),null)
 home.garden.dispose()
})
test('Planning at the entrance stages a material bill and keeps world and bag intact until confirmation',()=>{
 const world=new World('test',false,2,'flat'),bag=createBag('explore')
 bag.slots=[{id:7,count:26}]
 bag.hotbar[0]=7
 const base={world,data:{mode:'explore',bag},design:BLUEPRINTS[4],rotation:1,overlaps:()=>false} as unknown as Homestead
 const hit={x:128,y:32,z:134,id:1,nx:0,ny:1,nz:0,distance:3}
 const key=voxelIndex(128,33,134)
 const p=roomPlan(base,hit,new Map([[key,55]]))
 assert.ok(p.ok)
 assert.equal(p.edit.key,key);assert.equal(p.edit.fromRevision,55)
 assert.equal(p.edit.batch!.length,25)
 assert.equal(p.edit.batch![0][0],key)
 assert.equal(quantity(p.after,7),1)
 assert.equal(quantity(bag,7),26)
 assert.deepEqual(world.exportEdits(),[])
 world.set(128,33,134,7)
 assert.equal(roomPlan(base,hit,new Map()).ok,false)
})
test('Room farming publishes growth requests without creating local blocks, and enables recipes',()=>{
 const w=new World('farm',false,2,'flat'),g=new Garden(w)
 const ctx={online:true,cooperative:true,bench:false,generator:2 as const}
 const bag=createBag('explore')
 bag.slots=[{id:1,count:2},{id:7,count:1}]
 assert.ok(craft(bag,'wheat-bed',1,ctx).ok)
 assert.equal(quantity(bag,39),2)
 assert.ok(inventoryView(bag,'explore',0,ctx).recipes.some(r=>r.itemId===46))
 const queue:number[]=[]
 g.onGrowth=(_x,_y,_z,id)=>queue.push(id)
 w.set(128,33,120,39)
 g.update(23)
 assert.deepEqual(queue,[40]);assert.equal(w.get(128,33,120),39)
 w.set(128,33,120,40)
 g.update(41)
 assert.deepEqual(queue,[40,41]);assert.equal(w.get(128,33,120),40)
 w.set(128,33,120,41)
 g.update(40)
 assert.deepEqual(queue,[40,41])
 g.dispose()
})
