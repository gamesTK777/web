import test from 'node:test'
import assert from 'node:assert/strict'
import {BLUEPRINTS, buildBlueprint, facingRotation, planBlueprint} from '../src/blueprints.ts'
import {World} from '../src/world.ts'
import {createPlayer, stepPlayer} from '../src/physics.ts'
import {createBag, quantity, validBag, type Amount} from '../src/inventory.ts'

const origin={x:128,y:32,z:128}
const vacant=()=>false
const byId=(id:string)=>BLUEPRINTS.find(d=>d.id===id)!
function flat(){
  return new World('設計図',false,2,'flat')
}
function collect(cost:Amount[]) {
  const bag=createBag('explore')
  for(const {id,count} of cost)for(let remaining=count;remaining>0;remaining-=64)
    bag.slots.push({id,count:Math.min(64,remaining)})
  bag.slots.push({id:19,count:1,durability:12})
  assert.ok(validBag(bag))
  return bag
}

test('方角と入口の一致、全設計図を4方向で建築して1手で戻す',()=>{
  assert.deepEqual([0,-Math.PI/2,Math.PI,Math.PI/2,Math.PI*4].map(facingRotation),[0,1,2,3,0])
  const world=flat(), bag=createBag('creative')
  for(const design of BLUEPRINTS)for(const rot of [0,1,2,3]){
    const plan=planBlueprint(world,design,origin,rot,bag,'creative',vacant)
    assert.ok(plan.ok,design.id+' '+plan.message)
    assert.equal(plan.cells.length,design.cost.reduce((n,c)=>n+c.count,0))
    assert.equal(plan.cells.length,new Set(plan.cells.map(p=>[p.x,p.y,p.z].join(','))).size)
    assert.ok(buildBlueprint(world,design,origin,rot,bag,'creative',vacant).ok)
    assert.notEqual(world.get(origin.x,origin.y+1,origin.z),0)
    assert.equal(world.get(origin.x,origin.y+2,origin.z),0)
    assert.equal(world.get(origin.x,origin.y+3,origin.z),0)
    for(const {x,y,z,id,axis} of plan.cells){
      assert.equal(world.get(x,y,z),id)
      assert.equal(world.axisAt(x,y,z),axis)
    }
    assert.equal(world.exportEdits().length,design.parts.length)
    assert.ok(world.undo(vacant).ok)
    assert.deepEqual(world.exportEdits(),[])
    assert.deepEqual(world.exportFixtures().axes,[])
  }
  assert.deepEqual(bag,createBag('creative'))
})

test('探索の消費は複数の束をまたいで確定時に1回だけ。再読み込みで向き・灯りも復元',()=>{
  const world=flat(), design=byId('cabin'), bag=collect(design.cost)
  const initial=structuredClone(bag)
  const plan=planBlueprint(world,design,origin,1,bag,'explore',vacant)
  assert.ok(plan.ok)
  assert.deepEqual(bag,initial)
  assert.ok(buildBlueprint(world,design,origin,1,bag,'explore',vacant).ok)
  assert.deepEqual(bag.slots,[{id:19,count:1,durability:12}])
  assert.equal(world.undo(vacant).ok,false)
  assert.equal(buildBlueprint(world,design,origin,1,initial,'explore',vacant).ok,false)
  assert.deepEqual(initial,collect(design.cost))
  const restored=flat()
  restored.loadEdits(world.exportEdits())
  restored.loadFixtures(world.exportFixtures())
  assert.deepEqual(restored.data,world.data)
  assert.deepEqual(restored.exportFixtures(),world.exportFixtures())
  assert.deepEqual([...restored.lamps],[...world.lamps])
})

test('境界・体・障害物・空中のどれでも建築を拒否し、所持数と配置を保つ',()=>{
  const design=byId('villa'), world=flat(),bag=collect(design.cost)
  const before=structuredClone(bag)
  for(const target of [null,{x:0,y:32,z:16},{x:250,y:32,z:1},{x:128,y:35,z:128}]){
    assert.equal(buildBlueprint(world,design,target,0,bag,'explore',vacant).ok,false)
  }
  const actor=(x:number,y:number,z:number)=>x===origin.x+1&&y===origin.y+1&&z===origin.z
  assert.equal(buildBlueprint(world,design,origin,0,bag,'explore',actor).ok,false)
  assert.deepEqual(world.exportEdits(),[])
  world.set(128,33,127,22)
  assert.equal(buildBlueprint(world,design,origin,0,bag,'explore',vacant).ok,false)
  assert.equal(world.exportEdits().length,1)
  assert.equal(world.get(128,33,127),22)
  assert.deepEqual(bag,before)
})

test('段差に必要な支柱も見積もり、材料不足や深すぎる谷で部分建築しない',()=>{
  const world=flat(),floor=byId('floor')
  const bag=collect(floor.cost)
  for(let y=31;y<=32;y++)world.set(126,y,128,0)
  const plan=planBlueprint(world,floor,origin,0,bag,'explore',vacant)
  assert.equal(plan.ok,false)
  assert.equal(plan.cost.find(item=>item.id===5)?.count,2)
  assert.equal(buildBlueprint(world,floor,origin,0,bag,'explore',vacant).ok,false)
  assert.equal(quantity(bag,7),25)
  bag.slots.push({id:5,count:2})
  world.set(126,30,128,0)
  assert.equal(buildBlueprint(world,floor,origin,0,bag,'explore',vacant).ok,false)
  assert.equal(world.exportEdits().length,3)
  world.set(126,30,128,2)
  assert.ok(buildBlueprint(world,floor,origin,0,bag,'explore',vacant).ok)
  assert.equal(quantity(bag,5),0)
  assert.equal(world.get(126,31,128),5)
})

test('ほかの編集が一部に入った場合はまとめて元に戻さない',()=>{
  const world=flat(),bag=createBag('creative')
  assert.ok(buildBlueprint(world,byId('bridge'),origin,0,bag,'creative',vacant).ok)
  world.set(origin.x,33,origin.z,9)
  const edit=world.exportEdits()
  assert.equal(world.undo(vacant).ok,false)
  assert.deepEqual(world.exportEdits(),edit)
})

test('最後の1個が書き込めなかった際にも軸・ブロック・材料を巻き戻す',()=>{
  const world=flat(),design=byId('cabin'),bag=collect(design.cost)
  const set=world.set.bind(world)
  let calls=0
  world.set=(...arg)=>++calls!==design.parts.length && set(...arg)
  assert.equal(buildBlueprint(world,design,origin,0,bag,'explore',vacant).ok,false)
  assert.deepEqual(world.exportEdits(),[])
  assert.deepEqual(world.exportFixtures().axes,[])
  assert.deepEqual(bag,collect(design.cost))
})

test('森と湖・開始地点の近くで各設計図に適した場所が見つかる',()=>{
  const world=new World('ひだまり・777',false,2),p=world.spawn(),bag=createBag('creative')
  for(const design of BLUEPRINTS) {
    let placed=false
    scan: for(let z=Math.floor(p.z)-4;z<=Math.floor(p.z)+4;z++)for(let x=Math.floor(p.x)-4;x<=Math.floor(p.x)+4;x++){
      for(let angle=0;angle<4;angle++)if(planBlueprint(world,design,{x,y:32,z},angle,bag,'creative',vacant).ok){
        placed=true
        break scan
      }
    }
    assert.ok(placed,design.name)
  }
})

test('見晴らし塔の折り返し階段を飛行なしで展望台まで登れる',()=>{
  const world=flat()
  assert.ok(buildBlueprint(world,byId('tower'),origin,0,createBag('creative'),'creative',vacant).ok)
  const p=createPlayer({x:128.5,y:34,z:127.5,yaw:0,pitch:0})
  const steer=(distance:number)=>Math.abs(distance)>.18 ? Math.sign(distance) : 0
  let height=34
  for(const [x,z] of [[0,2],[0,3],[0,4],[1,4],[1,3],[1,2]]){
    for(let i=0;i<73;i++){
      stepPlayer(world,p,{
        right:steer(128.5+x-p.x), forward:steer(p.z-(128.5-z)),
        jump:i<3, sprint:false, down:false
      },1/60)
    }
    assert.ok(p.grounded)
    assert.equal(p.y,++height)
  }
})
