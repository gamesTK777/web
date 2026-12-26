import {drawFootprint} from './footprint'
import * as T from 'three'
import {collectStar,findStars,newAtlas,starsFound,starColors,type Star,type AtlasState} from './atlas'
import {Garden} from './garden'
import {BLUEPRINTS,buildBlueprint,facingRotation,planBlueprint,type Blueprint} from './blueprints'
import {BlueprintView} from './blueprint-view'
import type {ActiveSave} from './storage'
import type {World} from './world'
import type {SceneView} from './renderer'
import type {Player,Hit} from './physics'

type Occupied=(x:number,y:number,z:number)=>boolean

function makeBeacon(tint:string){
  const group=new T.Group(),crystal=new T.Group()
  const shape=new T.Shape()
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5,r=i%2?.17:.36
    const x=Math.sin(a)*r,y=Math.cos(a)*r
    if(i)shape.lineTo(x,y);else shape.moveTo(x,y)
  }
  shape.closePath()
  const main=new T.MeshBasicMaterial({color:tint}),shine=new T.MeshBasicMaterial({color:0xfff4ba})
  crystal.add(new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.09,bevelThickness:.03,bevelSize:.022,bevelSegments:1}),[main,shine]))
  const ring=new T.Mesh(new T.TorusGeometry(.52,.018,5,28),main)
  crystal.add(ring);group.add(crystal)
  const chip=new T.OctahedronGeometry(.053)
  for(let i=0;i<7;i++){
    const spark=new T.Mesh(chip,i%2?shine:main)
    spark.position.set(.5*Math.sin(i*2),i*.22-.72,.5*Math.cos(i*2))
    group.add(spark)
  }
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=64
  const ctx=canvas.getContext('2d')!,g=ctx.createRadialGradient(32,32,1,32,32,32)
  g.addColorStop(0,tint);g.addColorStop(.5,tint+'60');g.addColorStop(1,tint+'00')
  ctx.fillStyle=g;ctx.fillRect(0,0,64,64)
  const map=new T.CanvasTexture(canvas)
  const halo=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.65}))
  halo.scale.setScalar(2.7)
  group.add(halo)
  return {group,crystal,dispose(){
    group.removeFromParent();chip.dispose();ring.geometry.dispose()
    ;(crystal.children[0] as T.Mesh).geometry.dispose()
    main.dispose();shine.dispose();halo.material.dispose();map.dispose()
  }}
}
export class Homestead {
  readonly garden:Garden
  readonly atlas:AtlasState
  readonly stars:Star[]
  readonly ghost:BlueprintView
  private readonly beacons:ReturnType<typeof makeBeacon>[]
  private readonly unsubscribe:()=>void
  private time=0
  private revised=false
  private lastPreview=''
  private due=0
  design?:Blueprint
  rotation=0
  message=''
  constructor(readonly world:World,readonly view:SceneView,readonly data:ActiveSave,readonly player:Player,
    readonly overlaps:Occupied){
    this.atlas=data.atlas??newAtlas()
    data.atlas=this.atlas
    this.garden=new Garden(world,data.garden)
    this.ghost=new BlueprintView(view.scene)
    view.setWeather(this.atlas.weather)
    this.stars=findStars(world)
    this.beacons=this.stars.map(s=>{
      const b=makeBeacon(starColors[s.index]);b.group.visible=false;view.scene.add(b.group);return b
    })
    this.unsubscribe=world.onEdit((x,y,z)=>{
      if(this.stars.some(s=>Math.floor(s.x)===x&&Math.floor(s.z)===z&&Math.abs(y-s.y)<=2))this.revised=true
      this.lastPreview=''
    })
  }
  update(dt:number,active:boolean){
    if(this.revised){
      this.revised=false
      this.stars.splice(0,3,...findStars(this.world))
    }
    this.time+=dt
    const p=this.player
    for(const star of this.stars){
      const {group,crystal}=this.beacons[star.index]
      const t=this.time+star.index*2
      group.visible=!(this.atlas.stars&(1<<star.index))&&Math.hypot(star.x-p.x,star.z-p.z)<48
      if(!group.visible)continue
      group.position.set(star.x,star.y+1.1+.13*Math.sin(t*2.7),star.z)
      group.rotation.y=t*.84
      crystal.rotation.y=Math.atan2(p.x-star.x,p.z-star.z)-group.rotation.y+Math.sin(t)*.43
      crystal.rotation.z=.12*Math.sin(t*2)
    }
    if(!active)return ''
    const ripe=this.garden.update(dt,this.view.weather==='rain')
    const collected=collectStar(this.world,this.atlas,this.stars,p)
    if(!collected)return ripe
    this.beacons[collected.index].group.visible=false
    return this.atlas.stars===7?'★ 星がそろいました！ 手帳から拠点に帰還できます。':'★ '+collected.name+'のかけらを入手　'+starsFound(this.atlas)+' / 3'
  }
  choose(index:number){
    this.design=BLUEPRINTS[index];this.rotation=facingRotation(this.player.yaw)
    this.lastPreview='';this.message='';this.ghost.show(null)
  }
  preview(hit:Hit|null,canvas:HTMLCanvasElement){
    const d=this.design
    if(!d)return
    const key=[hit?.x,hit?.y,hit?.z,this.rotation].join('/')
    if(this.lastPreview===key&&this.time<this.due)return
    this.lastPreview=key;this.due=this.time+.12
    const plan=planBlueprint(this.world,d,hit,this.rotation,this.data.bag,this.data.mode,this.overlaps)
    this.ghost.show(plan)
    this.message=plan.message
    canvas.hidden=!hit||!plan.cells.length
    if(hit&&plan.cells.length)drawFootprint(canvas,this.world,this.player,hit,plan)
  }
  confirm(hit:Hit|null){
    const result=buildBlueprint(this.world,this.design!,hit,this.rotation,this.data.bag,this.data.mode,this.overlaps)
    if(result.ok){
      this.atlas.builds=Math.min(Number.MAX_SAFE_INTEGER,this.atlas.builds+1)
      this.choose(-1)
    }
    return result
  }
  dispose(){
    this.unsubscribe();this.ghost.dispose();this.garden.dispose()
    for(const b of this.beacons)b.dispose()
  }
}
