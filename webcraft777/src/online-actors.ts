import * as T from 'three'
import { PartyAvatar, type Role } from './party-avatar'
import { partyPhrases } from './party-style'
import { createPlayer, type Player } from './physics'
import type { NetPose, RoomPlayer } from './online-client'
import { tagNameVisible } from './tag-visibility'
import { clearRemoteFraction, predictRemotePosition, remoteSampleAge, sampleRemoteMotion, type RemoteMotion } from './remote-motion'
import type { World } from './world'

type Actor = {
  avatar:PartyAvatar; body:Player; label:T.Sprite; caption:string; goal:NetPose; motion:RemoteMotion
  snap:boolean; remaining:number; swing:number; emoteSeq:number; bubble?:T.Sprite; bubbleUntil:number
}

function roleOf(id:string,it?:string|null,police?:readonly string[]):Role {
  if(police)return police.includes(id)?'police':'thief'
  if(it===undefined)return 'builder'
  return id===it?'it':'runner'
}

function nameTag(name:string,tint:string,speech=false) {
  const canvas=document.createElement('canvas')
  canvas.width=512;canvas.height=112
  const ctx=canvas.getContext('2d')!
  ctx.font='bold 46px system-ui, sans-serif'
  const width=Math.min(502,Math.ceil(ctx.measureText(name).width)+(speech?56:90))
  const left=(canvas.width-width)/2
  ctx.fillStyle=speech?'#fff8db':'#122d31f2';ctx.beginPath()
  if(ctx.roundRect)ctx.roundRect(left,8,width,76,23)
  else ctx.rect(left,8,width,76)
  ctx.fill()
  ctx.strokeStyle=tint;ctx.lineWidth=4;ctx.stroke()
  if(speech){
    ctx.beginPath();ctx.moveTo(241,81);ctx.lineTo(254,104);ctx.lineTo(270,81);ctx.fill()
  }else{
    ctx.fillStyle=tint
    ctx.beginPath();ctx.moveTo(left+32,28);ctx.lineTo(left+47,46);ctx.lineTo(left+32,64);ctx.lineTo(left+17,46);ctx.fill()
  }
  ctx.fillStyle=speech?'#142c2e':'#fff7e3';ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.fillText(name,speech?256:272,48,width-(speech?34:70))
  const texture=new T.CanvasTexture(canvas)
  texture.colorSpace=T.SRGBColorSpace
  const sprite=new T.Sprite(new T.SpriteMaterial({map:texture,transparent:true,depthWrite:false,toneMapped:false}))
  sprite.scale.set(2.88,.63,1)
  sprite.name=speech?'party-speech':'party-name'
  return sprite
}

export class OnlineActors {
  private readonly actors=new Map<string,Actor>()
  private readonly sample=new T.Vector3()
  seatedPose?: (id:string)=>{x:number;y:number;z:number;yaw:number}|undefined
  private local?:{id:string;role:Role;master:boolean;emoteSeq:number;avatar?:PartyAvatar}
  constructor(private readonly scene:T.Scene) {}

  // The local third-person rig uses the same player id and outfit as everyone
  // else sees, but follows the camera's player directly, without interpolation.
  localPlayer(id:string,master=false,emoteSeq=0) {
    if(this.local?.id!==id){
      this.local?.avatar?.dispose()
      this.local={id,role:'builder',master,emoteSeq}
    }
    if(emoteSeq>this.local.emoteSeq){
      this.local.emoteSeq=emoteSeq
      if(this.local.avatar?.group.visible)this.local.avatar.wave()
    }
    this.local.master=master
  }

  drawLocal(player:Player|undefined,dt:number,daylight:number,held=0,acting=false,seated=false) {
    const local=this.local
    if(!local)return false
    if(!player){
      if(local.avatar)local.avatar.group.visible=false
      return false
    }
    if(!local.avatar){
      local.avatar=new PartyAvatar(local.id,local.role)
      local.avatar.group.name='kids-avatar'
      this.scene.add(local.avatar.group)
    }
    const avatar=local.avatar
    avatar.group.visible=true
    avatar.equip(held)
    avatar.setMaster(local.master)
    avatar.update(player,dt,daylight,seated,acting)
    return true
  }

  setPlayers(players:RoomPlayer[],it?:string|null,police?:readonly string[]) {
    if(this.local){
      const role=roleOf(this.local.id,it,police)
      if(role!==this.local.role){
        this.local.avatar?.dispose()
        this.local.avatar=undefined
        this.local.role=role
      }
    }
    const seen=new Set<string>()
    const now=performance.now()
    for(const peer of players) {
      seen.add(peer.id)
      const role=roleOf(peer.id,it,police)
      const master=role==='builder'&&peer.master===true
      const caption=(role==='police'?'ケイ ':role==='thief'?'ドロ ':role==='it'?'鬼 ':master?'★ ':'')+peer.nickname
      let actor=this.actors.get(peer.id)
      if(actor && actor.avatar.role!==role){
        this.release(peer.id,actor)
        actor=undefined
      }
      if(!actor) {
        const avatar=new PartyAvatar(peer.id,role),label=nameTag(caption,avatar.tint)
        avatar.group.add(label);this.scene.add(avatar.group)
        actor={avatar,label,caption,body:createPlayer({...peer.pose,pitch:0}),goal:peer.pose,
          motion:sampleRemoteMotion(undefined,peer,now),snap:false,remaining:0,swing:peer.swing??0,emoteSeq:0,bubbleUntil:0}
        this.actors.set(peer.id,actor)
      }else{
        if(actor.caption!==caption){
          this.releaseLabel(actor.label)
          actor.label=nameTag(caption,actor.avatar.tint)
          actor.caption=caption
          actor.avatar.group.add(actor.label)
        }
        const motion=sampleRemoteMotion(actor.motion,peer,now)
        if(motion!==actor.motion){
          // Smooth short runs of widely spaced co-op samples instead of stopping
          // almost completely at every sample. Chase keeps its capped prediction.
          actor.remaining=T.MathUtils.clamp((now-actor.motion.receivedAt)*.00095,.12,.45)
          actor.motion=motion
          actor.snap ||= motion.snap
        }
      }
      if(role==='builder'){
        actor.avatar.equip(peer.held)
        actor.avatar.setMaster(master)
        if(peer.swing&&peer.swing>actor.swing){actor.avatar.swing();actor.swing=peer.swing}
        if(peer.emoteSeq&&peer.emoteSeq>actor.emoteSeq&&peer.emote&&Object.hasOwn(partyPhrases,peer.emote)){
          if(actor.bubble)this.releaseLabel(actor.bubble)
          actor.emoteSeq=peer.emoteSeq
          actor.bubble=nameTag(partyPhrases[peer.emote as keyof typeof partyPhrases],actor.avatar.tint,true)
          actor.bubbleUntil=now+3400
          actor.avatar.group.add(actor.bubble)
          actor.avatar.wave()
        }
      }
      actor.goal=peer.pose
    }
    for(const [id,actor] of this.actors)if(!seen.has(id))this.release(id,actor)
  }

  animate(dt:number,daylight:number,world:World,camera?:T.PerspectiveCamera) {
    const now=performance.now()
    for(const [id,actor] of this.actors) {
      const {body,avatar,label,motion}=actor
      const goal=camera?motion.pose:actor.goal
      const seat=this.seatedPose?.(id)
      const jump=Math.hypot(goal.x-body.x,goal.y-body.y,goal.z-body.z)>12||!!camera&&actor.snap
      const amount=jump||dt===0 ? 1 : camera?1-Math.exp(-24*dt):Math.min(1,dt/Math.max(.001,actor.remaining))
      actor.remaining=Math.max(0,actor.remaining-dt)
      const target=camera&&!jump&&dt>0&&!seat?predictRemotePosition(world,motion,now):goal
      const next={x:body.x+(target.x-body.x)*amount,y:body.y+(target.y-body.y)*amount,
        z:body.z+(target.z-body.z)*amount,crouched:goal.crouched}
      const blocked=!seat&&!jump&&clearRemoteFraction(world,body,next)<1
      const position=blocked?goal:next
      body.x=position.x;body.y=position.y;body.z=position.z
      actor.snap=false
      const turn=goal.yaw-body.yaw
      body.yaw+=Math.atan2(Math.sin(turn),Math.cos(turn))*amount
      body.crouched=goal.crouched
      body.flying=goal.flying
      body.inWater=world.get(Math.floor(body.x),Math.floor(body.y+.12),Math.floor(body.z))===13
      body.grounded=!goal.flying&&!body.inWater
      body.vx=goal.moving&&remoteSampleAge(motion,now)<(camera?520:780) ? 3.3 : 0
      label.position.y=goal.crouched ? 1.23 : 2.02
      if(seat){Object.assign(body,seat);body.vx=0;label.position.y=1.76}
      avatar.update(body,dt,daylight,!!seat)
      label.visible=!camera||tagNameVisible(world,camera,body,this.sample)
      if(actor.bubble){
        const left=actor.bubbleUntil-now
        if(left<=0){this.releaseLabel(actor.bubble);actor.bubble=undefined}
        else{
          actor.bubble.visible=!camera
          actor.bubble.position.y=label.position.y+.545+.03*Math.sin(left*.004)
          actor.bubble.material.opacity=Math.min(1,left/260,(3400-left)/130)
        }
      }
    }
  }

  dispose() {
    this.local?.avatar?.dispose()
    this.local=undefined
    for(const [id,actor] of this.actors)this.release(id,actor)
  }
  private release(id:string,{avatar,label,bubble}:Actor) {
    if(bubble)this.releaseLabel(bubble)
    this.releaseLabel(label)
    avatar.dispose()
    this.actors.delete(id)
  }
  private releaseLabel(label:T.Sprite){
    label.removeFromParent();label.material.map?.dispose();label.material.dispose()
  }
}
