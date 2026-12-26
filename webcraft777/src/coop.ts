import {type RoomEdit,type RoomPlayer,type RoomFrame,type PartySignal,type CoopTotals} from './online-client'
import {type World,voxelIndex} from './world'
import {returnSpot} from './atlas'
import {type Hit,overlapsPlayer} from './physics'
import {type Bag,consumeBlock} from './inventory'
import {type Homestead} from './homestead'
import {planBlueprint} from './blueprints'
import {partyPhrases} from './party-style'

type Mark={x:number;z:number}
export class Crew {
  peers:RoomPlayer[]=[]
  totals:CoopTotals={stars:0,builds:0,harvests:0}
  revision=0
  tracking:string|null=null
  readonly signal:PartySignal={allowWarp:false,pin:null,pinAt:0}
  private offset=0
  private joined=false
  private readonly heard=new Map<string,number>()
  private clockBase=0
  now(){return Date.now()+this.offset}
  get master(){return this.totals.stars===7&&this.totals.builds>=3&&this.totals.harvests>=5}
  get tracked(){return this.peers.find(p=>p.id===this.tracking)}
  get destination(){return this.tracked?.pose??this.signal.pin}
  mark(value:Mark|null){
    this.tracking=null
    this.signal.pin=value
    this.signal.pinAt=Math.max(this.now(),(this.signal.pinAt??0)+1)
  }
  swing(){this.signal.swing=this.now()}
  speak(key:keyof typeof partyPhrases){
    const now=this.now()
    if(now-(this.signal.emoteSeq??0)<1100)return false
    this.signal.emote=key
    this.signal.emoteSeq=now
    return true
  }
  occupied(x:number,y:number,z:number){
    return this.peers.some(p=>overlapsPlayer({...p.pose,pitch:0},x,y,z))
  }
  meeting(world:World,id:string){
    const peer=this.peers.find(p=>p.id===id)
    if(!peer?.allowWarp)return null
    return returnSpot(world,peer.pose,(x,y,z)=>this.occupied(x,y,z))
  }
  update(frame:RoomFrame,peers:RoomPlayer[],home:Homestead){
    if(frame.serverNow){
      const sample=frame.serverNow-Date.now()
      if(!this.joined||Math.abs(sample-this.offset)>3000||sample>this.offset)this.offset=sample
    }
    const wasMaster=this.master
    let note=''
    if(frame.coop){
      const totals=frame.coop
      if(this.joined){
        if(totals.stars&~home.atlas.stars)note=totals.stars===7?'★ 仲間と星を集めました！ 拠点への帰還が解放されました。':'★ 仲間が星を見つけました！'
        else if(totals.builds>this.totals.builds)note='みんなの建築　'+totals.builds+' 棟完成！'
        else if(totals.harvests>this.totals.harvests)note='みんなの収穫　'+totals.harvests+' 回'
      }
      this.totals=totals
      home.atlas.stars|=totals.stars
      home.atlas.builds=totals.builds
      home.garden.setTeamHarvests(totals.harvests)
    }
    this.peers=peers
    this.revision=frame.revision
    if(this.tracking&&!this.tracked)this.tracking=null
    for(const id of this.heard.keys())if(!peers.some(p=>p.id===id))this.heard.delete(id)
    for(const peer of peers){
      peer.master=this.master
      // Relay the latest marker, including erasures, for players who join later.
      const stamp=peer.pinAt??0,old=this.signal.pinAt??0
      if(stamp>old||(stamp===old&&stamp&&markIndex(peer.pin)>markIndex(this.signal.pin))){
        this.signal.pin=peer.pin??null
        this.signal.pinAt=stamp
        if(this.joined)note=peer.nickname+(peer.pin?' が集合場所を共有しました。':' が集合場所を消しました。')
      }
      if(peer.emoteSeq&&peer.emote&&peer.emoteSeq>(this.heard.get(peer.id)??0)&&Object.hasOwn(partyPhrases,peer.emote)){
        this.heard.set(peer.id,peer.emoteSeq)
        if(this.now()-peer.emoteSeq<5200)note=peer.nickname+'　'+partyPhrases[peer.emote as keyof typeof partyPhrases]
      }
    }
    if(!wasMaster&&this.master)note='共同目標をすべて達成！ 全員の採掘速度が2倍になりました。'
    this.joined=true
    return note
  }
  // Spend one sync slot per crop transition and let the server decide the winner.
  readyToGrow(){
    const t=performance.now()
    if(t<this.clockBase)return false
    this.clockBase=t+410
    return true
  }
}
function markIndex(p?:Mark|null){return p?p.x+p.z*256:65536}

export function roomPlan(base:Homestead, hit:Hit|null, versions:Map<number,number>):
  {ok:false;message:string}|{ok:true;message:string;after:Bag;edit:RoomEdit & {actionId:string}}{
  const {world,data,design,rotation,overlaps}=base
  if(!design||!hit)return {ok:false,message:'入口にする地面に照準を合わせてください。'}
  const plan=planBlueprint(world,design,hit,rotation,data.bag,data.mode,overlaps)
  if(!plan.ok)return {ok:false,message:plan.message}
  const after=structuredClone(data.bag)
  const batch:NonNullable<RoomEdit['batch']>=[]
  for(const p of plan.cells){
    if(data.mode==='explore'&&!consumeBlock(after,p.id))return {ok:false,message:'材料を確認してください。'}
    const key=voxelIndex(p.x,p.y,p.z)
    batch.push([key,0,versions.get(key)??0,p.id,p.axis])
  }
  // The entrance, not the first wall or the roof, must be within reach.
  const entrance=batch.findIndex(c=>c[0]===voxelIndex(hit.x,hit.y+1,hit.z))
  if(entrance<0)return {ok:false,message:'入口にする場所を選び直してください。'}
  batch.unshift(...batch.splice(entrance,1))
  const [key,before,fromRevision,block,axis]=batch[0]
  return {ok:true,after,edit:{key,before,fromRevision,block,axis,batch,actionId:crypto.randomUUID()},
    message:design.name+'が完成しました！（'+batch.length+'ブロック）'}
}
