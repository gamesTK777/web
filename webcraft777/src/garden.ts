import { GARDEN, consumeItem, stageHarvest, type Bag, type Mode, type Outcome } from './inventory'
import { World, SIZE, HEIGHT, voxelIndex } from './world'

const GREEN_AT = 20, RIPE_AT = 60, FED_FOR = 90
const column = SIZE * SIZE
type Plot = {x:number; y:number; z:number; age:number; at:number}
type Hit = {x:number; y:number; z:number; id:number}
export type GardenSave = {beds:[number,number][]; boost:number; harvests:number}

export function validGarden(value:unknown):value is GardenSave {
  if (!value || typeof value!=='object') return false
  const {beds,boost,harvests}=value as GardenSave
  if (!Number.isSafeInteger(harvests) || harvests<0 || !Number.isFinite(boost) || boost<0 || boost>FED_FOR ||
      !Array.isArray(beds) || beds.length>(HEIGHT-1)*column) return false
  const seen=new Set<number>()
  for (const pair of beds) {
    if (!Array.isArray(pair) || pair.length!==2) return false
    const [key,age]=pair
    if (!Number.isInteger(key) || key<column || key>=column*HEIGHT || seen.has(key) ||
        !Number.isFinite(age) || age<0 || age>=RIPE_AT) return false
    seen.add(key)
  }
  return true
}

// Only growing plots need clocks. The voxel is authoritative for the growth
// phase; missing timers can never resurrect a harvested or dismantled crop.
export class Garden {
  private readonly growing=new Map<number,Plot>()
  private readonly unsubscribe:()=>void
  private clock=0
  private nextPulse=0
  private raining=false
  private remaining=0
  private picked=0
  constructor(private readonly world:World, saved?:GardenSave) {
    const ages=new Map(saved?.beds)
    this.picked=saved?.harvests??0
    this.remaining=saved?.boost??0
    for (const [key,id] of world.exportEdits()) {
      if (id!==GARDEN.bed && id!==GARDEN.green) continue
      const elapsed=ages.get(key)??0
      const age=id===GARDEN.bed?(elapsed<GREEN_AT?elapsed:0):Math.max(GREEN_AT,elapsed)
      this.growing.set(key,{x:key&255,y:key>>>16,z:(key>>>8)&255,age,at:0})
    }
    this.unsubscribe=world.onEdit((x,y,z)=>{
      const key=voxelIndex(x,y,z), id=world.get(x,y,z)
      if (id===GARDEN.bed) this.growing.set(key,{x,y,z,age:0,at:this.clock})
      else if (id===GARDEN.green) {
        const plot=this.growing.get(key)
        if (!plot) this.growing.set(key,{x,y,z,age:GREEN_AT,at:this.clock})
        else plot.age=Math.max(plot.age,GREEN_AT)
      } else this.growing.delete(key)
    })
  }
  // In shared rooms only authoritative updates may change the voxel or harvest totals.
  onGrowth?: (x:number,y:number,z:number,id:number)=>void
  setTeamHarvests(n:number){this.picked=n}
  get harvests() {return this.picked}
  get boost() {return this.remaining}
  get miningFactor() {return this.remaining>0?1/1.6:1}
  dispose() { this.unsubscribe(); this.growing.clear() }
  snapshot():GardenSave {
    return {beds:Array.from(this.growing,([key,p])=>[key,p.age]),boost:this.remaining,harvests:this.picked}
  }

  private moisture({x,y,z}:Plot):string {
    if (this.raining && this.world.highest[x+z*SIZE]===y) {
      // Terrain height excludes glass and water. Rain still hits these roofs.
      let h=y+2
      while (h<HEIGHT && !this.world.data[voxelIndex(x,h,z)]) h++
      if (h===HEIGHT) return '雨'
    }
    for (let dz=-2;dz<=2;dz++) for (let dx=-2;dx<=2;dx++) {
      if (dx*dx+dz*dz<=4 &&
          (this.world.get(x+dx,y,z+dz)===13 || this.world.get(x+dx,y-1,z+dz)===13)) return '水辺'
    }
    return ''
  }
  update(dtSeconds:number,raining=false):string {
    if (!Number.isFinite(dtSeconds) || dtSeconds<=0) return ''
    this.remaining=Math.max(0,this.remaining-dtSeconds)
    this.clock+=dtSeconds
    const changed=this.raining!==raining
    this.raining=raining
    if (!this.growing.size || (!changed && this.clock+1e-8<this.nextPulse)) return ''
    // Align checks to play-time quarters so a short first frame doesn't
    // postpone every transition by another quarter of a second.
    this.nextPulse=(Math.floor((this.clock+1e-8)*4)+1)/4
    let fresh=0
    for (const [key,p] of this.growing) {
      const {x,y,z}=p
      const dt=this.clock-p.at
      p.at=this.clock
      if (this.world.get(x,y+1,z)!==0) continue
      p.age+=dt*(this.moisture(p)?2:1)
      if(this.onGrowth){
        const cur=this.world.get(x,y,z)
        if(cur===GARDEN.bed&&p.age>=GREEN_AT)this.onGrowth(x,y,z,GARDEN.green)
        else if(cur===GARDEN.green&&p.age>=RIPE_AT)this.onGrowth(x,y,z,GARDEN.ripe)
        continue
      }
      if (p.age+1e-8>=RIPE_AT) {
        if (this.world.set(x,y,z,GARDEN.ripe)) fresh++
      } else if (p.age+1e-8>=GREEN_AT && this.world.data[key]===GARDEN.bed) {
        this.world.set(x,y,z,GARDEN.green)
      }
    }
    return fresh ? '黄金の麦が実りました！ '+fresh+' 区画を収穫できます。' : ''
  }

  describe(hit:Hit):string {
    if (hit.id===GARDEN.ripe) return '黄金の麦　収穫できます'
    if (hit.id!==GARDEN.bed && hit.id!==GARDEN.green) return ''
    const {x,y,z}=hit
    const p=this.growing.get(voxelIndex(x,y,z))
    if (!p) return ''
    if (this.world.get(x,y+1,z)!==0) return '麦畑　真上を空けると育ちます'
    const wet=this.moisture(p)
    return '麦畑　収穫まで約'+Math.max(1,Math.ceil((RIPE_AT-p.age)/(wet?2:1)))+'秒'+(wet?'　'+wet+'で成長2倍':'')
  }
  harvest(hit:Hit,bag:Bag,mode:Mode):Outcome {
    const {x,y,z}=hit
    if (hit.id!==GARDEN.ripe || this.world.get(x,y,z)!==GARDEN.ripe)
      return {ok:false,message:'穂が金色になるまで待ってください。'}
    const draft=mode==='explore'?stageHarvest(bag):undefined
    if (mode==='explore' && !draft) return {ok:false,message:'小麦3個分の空きが必要です。麦は畑に残っています。'}
    if (!this.world.set(x,y,z,GARDEN.bed)) return {ok:false,message:'この麦畑は今は収穫できません。'}
    if (draft) Object.assign(bag,draft)
    this.picked=Math.min(Number.MAX_SAFE_INTEGER,this.picked+1)
    return {ok:true,message:draft?'小麦 +3　種をまき直しました。パンや麦畑を作れます。':'麦を刈り、次の種をまきました。'}
  }
  eat(bag:Bag,mode:Mode):Outcome {
    if (this.remaining>0) return {ok:false,message:'パンの効果があと'+Math.ceil(this.remaining)+'秒あります。'}
    if (mode==='explore' && !consumeItem(bag,GARDEN.bread)) return {ok:false,message:'小麦3個でパンを作れます。'}
    this.remaining=FED_FOR
    return {ok:true,message:'焼きたてパンを食べました！ 90秒間、採掘速度が1.6倍です。'}
  }
}
