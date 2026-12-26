import * as T from 'three'
import type { Player } from './physics'
import { ITEMS } from './inventory'
import { partyColor, partySeed } from './party-style'

export type Role = 'builder'|'runner'|'it'|'police'|'thief'
type Joint = T.Object3D
type Cube = { joint:Joint; offset:T.Matrix4 }
type Paint = string | number
const ink=0x25263f, light=0xffefc8, brass=0xf5b74e, leather=0x724131, sole=0x312835
const color=(paint:Paint,brightness=1)=>new T.Color(paint).multiplyScalar(brightness)
const shades=[.86,.68,1,.55,.80,.94]

// One instanced mesh for the entire articulated figure including the held item.
// Joint transforms live in avatar space, so turning is applied only once.
function modelMesh() {
  const geometry=new T.BoxGeometry()
  const lum=shades.flatMap(shade=>Array(12).fill(shade))
  geometry.setAttribute('color',new T.Float32BufferAttribute(lum,3))
  const mesh=new T.InstancedMesh(geometry,new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}),128)
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.boundingSphere=new T.Sphere(new T.Vector3(0,.9,0),1.65)
  mesh.name='traveller'
  return mesh
}

function joint(parent:Joint,x:number,y:number,z:number) {
  const part=new T.Object3D()
  part.position.set(x,y,z)
  parent.add(part)
  return part
}

function titleTint(id:string,role:Role) {
  if(role==='police')return '#60b9ff'
  if(role==='thief')return '#ffa35c'
  if(role==='it')return '#ff6050'
  return partyColor(id)
}

export class PartyAvatar {
  readonly group=new T.Group()
  readonly tint:string
  private readonly model=modelMesh()
  private readonly rig=new T.Object3D()
  private readonly torso=joint(this.rig,0,.54,0)
  private readonly head=joint(this.torso,0,.54,0)
  private readonly eyes=joint(this.head,0,.20,-.214)
  private readonly arms=[joint(this.torso,-.249,.45,0),joint(this.torso,.249,.45,0)]
  private readonly legs=[joint(this.rig,-.107,.50,0),joint(this.rig,.107,.50,0)]
  private readonly hand=joint(this.arms[1],0,-.36,-.085)
  private readonly boxes:Cube[]=[]
  private readonly transform=new T.Matrix4()
  private readonly glint=new T.Object3D()
  private readonly shadow=new T.Mesh(new T.PlaneGeometry(1.45,1.45),new T.ShaderMaterial({
    uniforms:{gold:{value:0},grounded:{value:1}},
    transparent:true,depthWrite:false,
    vertexShader:`varying vec2 vUv; void main(){vUv=uv;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 vUv;uniform float gold,grounded;
    void main(){
      float r=length(vUv-.5);
      float light=gold*(.76*max(0.,1.-abs(r-.36)*80.)+.21*(1.-smoothstep(.0,.135,abs(r-.36))));
      gl_FragColor=vec4(mix(vec3(.06,.07,.1),vec3(1.,.8,.31),step(.30,r)),
        light+.34*grounded*(1.-smoothstep(.05,.30,r)));
    }`
  }))
  private readonly sparks=new T.InstancedMesh(this.model.geometry,new T.MeshBasicMaterial({
    vertexColors:true,toneMapped:false,transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  }),20)
  private readonly bare:number
  private item=0
  private time=0
  private readonly offset:number
  private stride=0
  private gait=0
  private hitTime=0
  private waveTime=0
  private master=false

  constructor(id:string,readonly role:Role) {
    this.tint=titleTint(id,role)
    const seed=partySeed(id)
    this.offset=(seed&1023)/161
    this.group.name='online-player'
    this.group.add(this.model,this.shadow,this.sparks)
    this.shadow.rotation.x=-Math.PI/2
    this.shadow.position.y=.012
    this.shadow.renderOrder=1
    this.sparks.visible=false
    this.sparks.name='trail-stars'
    this.sparks.instanceMatrix.setUsage(T.DynamicDrawUsage)
    this.sparks.boundingSphere=this.model.boundingSphere
    for(let i=0;i<20;i++)this.sparks.setColorAt(i,color(i%3===0?0xffac29:0xffeda6))
    this.outfit(seed)
    this.model.count=this.bare=this.boxes.length
  }

  private box(joint:Joint,x:number,y:number,z:number,w:number,h:number,d:number,c:Paint,k=1) {
    const offset=new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z)
    this.model.setColorAt(this.boxes.length,color(c,k))
    this.boxes.push({joint,offset})
  }

  private outfit(seed:number) {
    const {torso:t,head:h,tint}=this
    const skin=[0xffd299,0xe89c70,0x965437,0xf7b787][(seed>>>6)%4]
    const hair=[0x472842,0x773e2d,0x343152,0x9c5737,0x513831][(seed>>>10)%5]
    const officer=this.role==='police', bandit=this.role==='thief', oni=this.role==='it'
    const accent=officer?brass:oni?light:0xffda80
    const hood=bandit?ink:officer?0x34579b:tint
    const hat=(seed>>>16)%3
    const b=this.box.bind(this)
    // Jacket, scarf ends, belt and brass buckle.
    b(t,0,.244,0,.39,.53,.29,hood,.77)
    if(bandit)for(let n=0;n<3;n++)b(t,0,.16+.10*n,0,.40,.047,.302,tint)
    b(t,0,.29,-.152,.045,.391,.024,light)
    b(t,0,.055,0,.412,.09,.306,leather)
    b(t,0,.055,-.159,.096,.076,.033,brass)
    b(t,0,.487,0,.402,.088,.339,accent)
    b(t,-.094,.392,-.176,.089,.145,.04,accent,.91)
    b(t,-.096,.337,-.19,.090,.022,.024,light)
    // Rolled blanket, padded pack and enamel star badge on both sides.
    b(t,0,.235,.206,.332,.371,.155,leather)
    b(t,0,.252,.28,.294,.24,.048,tint,.86)
    b(t,0,.424,.234,.42,.124,.128,tint)
    for(const x of [-.115,.115]) {
      b(t,x,.424,.234,.039,.131,.139,leather)
      b(t,x,.291,-.15,.038,.324,.02,leather)
    }
    for(const [x,y,z,s] of [[0,.26,.309,.124],[.116,.325,-.168,.082]]){
      b(t,x,y,z,s,s*.36,.013,accent);b(t,x,y,z,s*.36,s,.01,accent)
    }
    // Eyes are a single joint. Only this part flattens during a blink.
    b(h,0,.213,0,.434,.414,.41,skin)
    b(h,0,.23,.145,.45,.34,.163,hair)
    b(h,0,.117,-.206,.057,.016,.009,0x813b35)
    b(h,-.036,.129,-.206,.016,.016,.009,0x813b35)
    b(h,.036,.129,-.206,.016,.016,.009,0x813b35)
    b(h,-.098,.352,-.21,.14,.07,.027,hair)
    b(h,.032,.344,-.21,.07,.09,.028,hair)
    for(const [i,s] of [-1,1].entries()){
      b(h,s*.211,.27,-.023,.043,.235,.32,hair)
      b(h,s*.223,.159,-.05,.046,.082,.089,skin)
      b(h,s*.14,.148,-.207,.062,.021,.009,0xe38474)
      b(h,s*.099,.272,-.207,.073,.018,.012,hair)
      b(this.eyes,s*.096,.008,0,.047,.063,.021,ink)
      b(this.eyes,s*.096+.008,.022,-.012,.018,.02,.01,0xfff9eb)
      const arm=this.arms[i],leg=this.legs[i]
      b(arm,0,-.132,0,.145,.34,.192,hood)
      b(arm,0,-.255,0,.155,.048,.202,accent)
      b(arm,0,-.32,0,.144,.083,.175,leather)
      b(arm,0,-.376,-.024,.138,.081,.138,skin)
      b(leg,0,-.156,.0,.169,.34,.179,ink)
      b(leg,0,-.355,-.025,.181,.206,.223,leather)
      b(leg,0,-.29,-.027,.193,.061,.231,tint)
      b(leg,0,-.398,-.116,.177,.085,.084,leather,1.39)
      b(leg,0,-.473,-.038,.19,.049,.254,sole)
    }
    // Roles have distinguishing silhouettes even when colour is difficult to see.
    b(h,0,.419,0,.49,.125,.469,hood,.77)
    b(h,0,.501,.015,.436,.089,.439,hood)
    if(oni){
      for(const x of [-.139,.139]){
        b(h,x,.555,-.06,.111,.103,.123,brass)
        b(h,x,.618,-.076,.063,.059,.072,light)
      }
    }else if(officer){
      b(h,0,.496,0,.527,.115,.499,hood)
      b(h,0,.411,-.226,.466,.05,.198,ink)
      b(h,0,.494,-.255,.102,.083,.03,brass)
      b(h,0,.459,-.255,.057,.053,.029,brass)
    }else if(bandit){
      b(h,0,.425,0,.496,.047,.482,tint)
      b(h,0,.56,.053,.252,.054,.222,hood)
      b(h,0,.09,-.21,.425,.093,.026,tint)
    }else if(hat===0){
      b(h,0,.409,0,.602,.055,.569,tint)
      b(h,0,.458,0,.498,.044,.474,leather)
      b(h,.155,.463,-.241,.071,.064,.018,accent)
    }else if(hat===1){
      b(h,0,.401,-.014,.517,.074,.489,light)
      b(h,0,.583,.009,.123,.112,.124,accent)
    }else{
      b(h,0,.439,0,.5,.064,.482,leather)
      for(const x of [-.108,.108]){
        b(h,x,.447,-.243,.157,.128,.04,accent)
        b(h,x,.447,-.266,.118,.087,.022,0x344260)
        b(h,x+.02,.46,-.279,.057,.024,.012,0xc6f5ef)
      }
    }
  }

  equip(held=0) {
    const id=this.role==='builder'&&Object.hasOwn(ITEMS,held)?held:0
    if(id===this.item)return
    this.item=id
    this.boxes.length=this.bare
    const b=this.box.bind(this,this.hand)
    if(id>=17&&id<=20){
      const head=id%2?0xdca05d:0xa8bcc1
      b(0,0,-.077,.054,.054,.443,0x9d5929)
      b(0,0,-.222,.067,.075,.077,brass)
      if(id<19){
        b(0,0,-.298,.074,.271,.082,head)
        for(const s of [-1,1])b(0,s*.159,-.264,.067,.083,.066,head)
      }else{
        b(0,-.049,-.302,.082,.18,.152,head)
        b(0,-.155,-.301,.077,.055,.179,0xd7dbc8)
      }
    }else if(id===45){
      for(let i=-2;i<=2;i++){
        const tip=.25-.037*Math.abs(i)
        b(.034*i,0,-.044,.018,.023,tip,0xd1863b)
        b(.034*i,0,-tip/2-.085,.033,.059,.116,0xffce56)
      }
    }else if(id===46){
      b(0,0,-.114,.284,.126,.168,0xba5725)
      b(0,0,-.152,.25,.124,.157,0xf5a048)
      for(const x of [-.067,0,.067])b(x,0,-.231,.024,.123,.012,light)
    }else if(id===16){
      b(0,0,-.093,.052,.053,.375,0xbb8755)
    }else if(id){
      const paint=ITEMS[id].color
      b(0,0,-.105,.21,.208,.215,id===1?0x976744:paint)
      b(0,0,-.197,.218,.215,.046,paint,1.12)
      if(id===7||id===42)for(const dy of [-.041,.035])b(0,dy,-.105,.214,.013,.218,paint,.51)
      if(id===12||id===25)for(const dx of [-.102,.102])for(const dy of [-.102,.102])
        b(dx,dy,-.102,.022,.022,.228,leather)
    }
    this.model.count=this.boxes.length
    this.model.instanceColor!.needsUpdate=true
  }

  setMaster(value:boolean){this.master=value&&this.role==='builder'}
  swing(){if(this.role==='builder')this.hitTime=.46}
  wave(){if(this.role==='builder')this.waveTime=1.58}

  update(p:Player,dt:number,light:number,seated:boolean,acting=false) {
    if(acting&&this.hitTime===0)this.swing()
    const d=Math.min(.08,Math.max(0,dt))
    this.time+=d
    this.waveTime=Math.max(0,this.waveTime-d)
    this.hitTime=Math.max(0,this.hitTime-d)
    const moving=seated||p.flying?0:Math.min(1,Math.hypot(p.vx,p.vz)/3)
    this.gait=T.MathUtils.damp(this.gait,moving,16,d)
    this.stride=(this.stride+d*(p.crouched?6:10))%(2*Math.PI)
    const t=this.time+this.offset,step=Math.sin(this.stride)*this.gait
    const wave=Math.min(1,6*this.waveTime,6*(1.58-this.waveTime))
    const hit=this.hitTime/.46, swing=Math.sin(Math.PI*hit)*(.3+.77*Math.sin(2*Math.PI*(hit-.49)))
    this.group.position.set(p.x,p.y,p.z)
    this.group.rotation.y=p.yaw
    this.rig.scale.y=p.crouched?.54:1
    this.torso.position.y=.54+.01*Math.sin(t*2.6)+.035*Math.abs(step)
    this.torso.rotation.y=.13*step+.24*swing
    this.torso.rotation.x=-.1*Math.abs(step)-.11*wave
    this.head.rotation.x=.04*Math.sin(t*2.6)+.12*swing+T.MathUtils.clamp(p.pitch*.27,-.22,.21)
    this.head.rotation.y=-.11*step+.085*Math.sin(1.89*t)
    this.head.rotation.z=.04*step+.1*wave
    this.eyes.scale.y=t%3.41<.112?.113:1
    for(let i=0;i<2;i++){
      const leg=this.legs[i],arm=this.arms[i],s=i===0?-1:1
      leg.rotation.x=seated?1.08:s*(p.flying?.18:.56*step)
      arm.rotation.x=seated?.4:-.53*s*step
      arm.rotation.z=s*(p.flying?.76:.065)
    }
    this.arms[0].rotation.z-=wave*(2.23+.31*Math.sin(t*16))
    this.arms[0].rotation.x*=1-wave
    if(this.item||hit)this.arms[1].rotation.x=.76+.89*swing-.13*step
    const tool=this.item>=17&&this.item<=20
    this.hand.rotation.set(tool?.50:.68,tool?-.48:0,tool?1.05:0,'YXZ')
    this.rig.updateMatrixWorld()
    this.boxes.forEach(({joint,offset},i)=>this.model.setMatrixAt(i,this.transform.multiplyMatrices(joint.matrixWorld,offset)))
    this.model.instanceMatrix.needsUpdate=true
    this.model.material.color.setRGB(.57+light*.43,.65+light*.35,.78+light*.22)
    const shadow=p.grounded&&!p.inWater&&!p.flying
    this.shadow.visible=shadow||this.master
    this.shadow.material.uniforms.grounded.value=Number(shadow)
    this.shadow.material.uniforms.gold.value=this.master?.9+.1*Math.sin(t*3):0
    this.updateStars(t,hit)
  }

  private updateStars(time:number,hit:number) {
    if(this.role!=='builder')return
    const enter=this.time/.77
    let count=0
    const point=this.glint
    const draw=(size:number)=>{
      point.scale.setScalar(size)
      point.rotation.set(time*5,count*2,time*3)
      point.updateMatrix()
      this.sparks.setMatrixAt(count++,point.matrix)
    }
    for(let i=0;i<8;i++){
      if(this.master||enter<1){
        const p=enter<1?Math.pow(enter,1+i*.12):(.54*time+i/8)%1
        const angle=i*2.4+time*1.48,r=.48+.107*Math.sin(i)+.21*p
        point.position.set(Math.cos(angle)*r,(.09+1.56*p)*this.rig.scale.y,Math.sin(angle)*r)
        draw((enter<1?.066:.041)*Math.sin(p*Math.PI))
      }
      if(hit>.05&&hit<.65){
        const p=(.65-hit)/.6
        point.position.set(.23+.28*p*Math.cos(i*2.4),(.78+.33*p*Math.sin(i*2.4)-.21*p*p)*this.rig.scale.y,-.53-.33*p)
        draw(.048*(1-p))
      }
    }
    this.sparks.count=count
    this.sparks.visible=count>0
    if(count)this.sparks.instanceMatrix.needsUpdate=true
  }

  dispose(){
    this.group.removeFromParent()
    this.model.dispose();this.model.geometry.dispose();this.model.material.dispose()
    this.shadow.material.dispose();this.shadow.geometry.dispose()
    this.sparks.material.dispose();this.sparks.dispose()
  }
}
