import test from 'node:test'
import assert from 'node:assert/strict'
import { InstancedMesh, PerspectiveCamera, Scene, Sprite } from 'three'
import { PartyAvatar } from '../src/party-avatar'
import { partyColor } from '../src/party-style'
import { OnlineActors } from '../src/online-actors'
import { createPlayer } from '../src/physics'
import type { World } from '../src/world'

const pose={x:4.5,y:1,z:2.5,yaw:Math.PI,moving:false,crouched:false,flying:false}
const empty={get:()=>0} as unknown as World

test('remote rig reuses one bounded instance buffer across held items and disposes it on exit',()=>{
  const scene=new Scene(),avatar=new PartyAvatar('mochi','builder')
  scene.add(avatar.group)
  const model=scene.getObjectByName('traveller') as InstancedMesh
  const sparks=scene.getObjectByName('trail-stars') as InstancedMesh
  const instanced=model.instanceMatrix, bare=model.count
  let disposed=0
  for(const target of [model.geometry,model,sparks])target.addEventListener('dispose',()=>disposed++)
  assert.equal(avatar.tint,partyColor('mochi'))
  const p=createPlayer({...pose,pitch:0})
  p.grounded=true
  for(let i=1;i<=46;i++){
    avatar.equip(i)
    p.vx=i%3===0?3:0
    p.crouched=i%4===0
    avatar.update(p,.04,.78,false)
    assert.equal(model.instanceMatrix,instanced)
    assert.ok(model.count>bare&&model.count<=instanced.count)
    assert.ok(instanced.array.every(Number.isFinite))
  }
  avatar.equip()
  assert.equal(model.count,bare)
  assert.equal(sparks.visible,false)
  avatar.swing()
  for(let i=0;i<5;i++)avatar.update(p,.045,.8,false)
  assert.equal(sparks.visible,true)
  for(let i=0;i<12;i++)avatar.update(p,.045,.8,false)
  assert.equal(sparks.visible,false)
  avatar.setMaster(true)
  avatar.update(p,.06,.48,false)
  assert.equal(sparks.visible,true)
  avatar.dispose()
  assert.equal(scene.children.length,0)
  assert.equal(disposed,3)
})

test('repeat snapshots reuse speech and labels, chase roles hide speech, rewards and occluded names', t=>{
  const ctx={measureText:()=>({width:100}),beginPath(){},rect(){},stroke(){},fill(){},moveTo(){},lineTo(){},fillText(){}}
  const old=Object.getOwnPropertyDescriptor(globalThis,'document')
  Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement:()=>({getContext:()=>ctx})}})
  t.after(()=>old?Object.defineProperty(globalThis,'document',old):Reflect.deleteProperty(globalThis,'document'))
  const scene=new Scene(),actors=new OnlineActors(scene)
  const peer={id:'a',nickname:'みらい',pose,held:18,emote:'help',emoteSeq:1,master:true}
  actors.setPlayers([peer])
  actors.animate(.05,1,empty)
  const bubble=scene.getObjectByName('party-speech') as Sprite
  assert.ok(bubble)
  let released=0
  bubble.material.map!.addEventListener('dispose',()=>released++)
  actors.setPlayers([peer])
  assert.equal(scene.getObjectByName('party-speech'),bubble)
  actors.setPlayers([{...peer,emote:'food',emoteSeq:2}])
  assert.equal(released,1)
  const next=scene.getObjectByName('party-speech')
  assert.notEqual(next,bubble)
  actors.setPlayers([peer])
  assert.equal(scene.getObjectByName('party-speech'),next)
  const camera=new PerspectiveCamera(65,1,.05,90)
  camera.position.set(pose.x,2.6,pose.z+7)
  camera.updateMatrixWorld()
  for(const police of [undefined,['a'],[]]){
    actors.setPlayers([peer],'a',police)
    actors.animate(.04,1,empty,camera)
    assert.equal(scene.children.length,1)
    assert.equal(scene.getObjectByName('party-speech'),undefined)
    assert.equal(scene.getObjectByName('trail-stars')?.visible,false)
    assert.equal(scene.getObjectByName('party-name')?.visible,true)
    actors.animate(.04,1,{get:(_x:number,_y:number,z:number)=>z===6?3:0} as unknown as World,camera)
    assert.equal(scene.getObjectByName('party-name')?.visible,false)
  }
  actors.setPlayers([])
  assert.equal(scene.children.length,0)
  actors.dispose()
})

test('local online outfit follows third person directly, survives view switches, and matches team changes',()=>{
  const scene=new Scene(),actors=new OnlineActors(scene)
  const player=createPlayer({...pose,pitch:.75})
  assert.equal(actors.drawLocal(player,.04,1),false)
  actors.localPlayer('mochi',true)
  actors.setPlayers([])
  assert.equal(actors.drawLocal(player,.04,1,17,true),true)
  const initial=scene.getObjectByName('kids-avatar')
  assert.ok(initial)
  const remote=new PartyAvatar('mochi','builder')
  remote.equip(17)
  assert.deepEqual((initial.getObjectByName('traveller') as InstancedMesh).instanceColor!.array,
    (remote.group.getObjectByName('traveller') as InstancedMesh).instanceColor!.array)
  actors.drawLocal(undefined,.04,1)
  assert.equal(initial.visible,false)
  player.x=27
  actors.drawLocal(player,.04,1)
  assert.equal(initial.visible,true)
  assert.equal(initial.position.x,27)
  actors.setPlayers([],null,['mochi'])
  actors.drawLocal(player,.04,1)
  assert.equal(scene.children.length,1)
  assert.notEqual(scene.getObjectByName('kids-avatar'),initial)
  assert.equal(scene.getObjectByName('trail-stars')?.visible,false)
  remote.dispose()
  actors.dispose()
  assert.equal(scene.children.length,0)
})
