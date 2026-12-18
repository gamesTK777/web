import * as T from './vendor/three.module.min.js'
import {booths,lane,lookup} from './festival.mjs'
import {rand,texture,shade,haze,lamp,wood,sign,runner,ticket,sky,pavement,tree} from './materials.mjs'
import {makeDancers} from './dance.mjs'
import {createNight} from './night.mjs'

const PI=Math.PI,half=PI/2,tau=2*PI
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const dist=(x,z)=>Math.hypot(x,z)
const delta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
const vec=(x,y,z)=>new T.Vector3(x,y,z)

// Batch static objects by shape and material. Interactive volumes stay separate.
function build(scene,pictures){
  const base=new T.Group(),batches=new Map(),paints=new Map(),clickable=[]
  const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry()
  const rod=new T.CylinderGeometry(.5,.5,1,10)
  const bulb=new T.SphereGeometry(.5,14,10)
  const shadeGeo=new T.LatheGeometry([[-.44,.24],[-.37,.37],[-.22,.47],[0,.5],[.22,.47],[.37,.37],[.44,.24]].map(([y,r])=>new T.Vector2(r,y)),16)
  const houseRoof=new T.CylinderGeometry(.33,.706,1,4,1,false,PI/4)
  const timber=wood(),paper=[lamp(false),lamp(true)],leaves=tree()
  const sprite=texture(128,128,c=>{
    haze(c,64,64,64,64,'#ff651143')
    haze(c,64,64,38,38,'#ff933b72')
    haze(c,64,64,24,24,'#ffcf8578')
  })
  const flame=new T.SpriteMaterial({map:sprite,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.77})
  const cloth=[runner('#24376a'),runner('#bd2c1c'),runner('#136450')]
  function paint(color){
    if(typeof color!=='string')return color
    if(!paints.has(color))paints.set(color,new T.MeshLambertMaterial({color,side:T.DoubleSide}))
    return paints.get(color)
  }
  function part(parent,geo,mat,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    const obj=new T.Object3D()
    obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(rx,ry,rz)
    parent.add(obj)
    const lit=typeof mat==='string',m=lit?paint('#ffffff'):mat
    const key=geo.id+':'+m.id
    if(!batches.has(key))batches.set(key,{geo,m,list:[]})
    batches.get(key).list.push({obj,color:lit?mat:null})
    return obj
  }
  const box=(g,m,...args)=>part(g,cube,m,...args)
  const flat=(g,m,x,y,z,w,h,rx=0,ry=0,rz=0)=>part(g,plane,m,x,y,z,w,h,1,rx,ry,rz)
  function connect(g,m,a,b,r){
    const A=vec(...a), B=vec(...b), direction=B.clone().sub(A)
    const mid=A.lerp(B,.5),o=part(g,rod,m,mid.x,mid.y,mid.z,r,direction.length(),r)
    o.quaternion.setFromUnitVectors(vec(0,1,0),direction.normalize())
  }
  function light(g,x,y,z,w,red){
    part(g,shadeGeo,paper[+red],x,y,z,w,w*1.30,w)
    for(const f of [-1,1])part(g,rod,'#27121b',x,y+f*w*.58,z,w*.54,w*.13,w*.54)
    const gl=new T.Sprite(flame)
    gl.position.set(x,y,z);gl.scale.setScalar(w*3.3);g.add(gl)
  }
  function rope(a,b,n,sag,size){
    let last=a
    for(let i=0;i<=n;i++){
      const t=i/n,p=a.map((v,j)=>v+(b[j]-v)*t)
      p[1]-=sag*4*t*(1-t)
      if(i>0)connect(base,'#201527',last,p,.022)
      if(i&&i<n){
        const [x,y,z]=p
        light(base,x,y-size*.85,z,size,i%2===1)
        connect(base,'#34232b',p,[x,y-size*.29,z],.018)
      }
      last=p
    }
  }
  function target(g,b,x,y,z,w,h,d){
    const obj=new T.Mesh(cube,new T.MeshBasicMaterial({side:T.DoubleSide}))
    g.add(obj);obj.position.set(x,y,z);obj.scale.set(w,h,d)
    obj.userData.id=b.id;obj.visible=false;clickable.push(obj)
  }
  const shadow=shade(texture(128,128,c=>haze(c,64,64,64,64,'#100813ff')),{transparent:true,depthWrite:false})
  const gold=shade(null,{color:'#ffce69'}),ivory=shade(null,{color:'#fff0ad'})
  const photoMaps={}
  function backdrop(b){
    const k=b.photo+b.row
    if(!photoMaps[k]){
      const tex=pictures[b.photo].clone()
      tex.repeat.set(.995,.246);tex.offset.set(.0025,(3-b.row)*.25+.002)
      tex.needsUpdate=true
      photoMaps[k]=shade(tex)
    }
    return photoMaps[k]
  }
  function stall(b,index){
    const g=new T.Group()
    g.position.set(b.x,0,b.z);g.rotation.y=-b.side*half
    base.add(g)
    const red=index%3===0,main=b.color
    // Framed photographic backdrop, counter, fabrics and paired side panels
    box(g,'#3c1525',0,1.4,-1.55,4.3,2.8,.12)
    flat(g,backdrop(b),0,1.76,-.54,4.11,1.88)
    box(g,'#28131e',0,.42,-.1,4.12,.85,1.70)
    flat(g,cloth[[1,0,2,1,0][index%5]],0,.448,.77,4.12,.84)
    box(g,timber,0,.908,.003,4.24,.13,1.69)
    box(g,'#df8e50',0,.947,.84,4.19,.026,.032)
    box(g,'#451726',0,.985,.003,4.16,.06,1.60)
    box(g,main,0,3.109,-.3,4.31,.09,3.35,.091)
    // Noren with folded awning, brass piping and brass eyelets
    const nameplate=sign(b)
    flat(g,nameplate,0,2.534,1.09,4.25,.83,-.035)
    for(let i=0;i<8;i++){
      const x=-1.855+i*.53
      box(g,main,x,2.09,1.1,.509,.135,.03,0,0,.03*Math.cos(i*2))
      box(g,'#f5bb68',x,2.045,1.122,.492,.014,.014)
    }
    for(const f of [-1,1]){
      box(g,'#681b21',f*2.1,1.52,-.72,.07,2.67,2.62)
      for(const z of [.72,-1.26]) {
        box(g,timber,f*2.04,1.48,z,.082,2.96,.082)
        for(const y of [.83,1.99,2.68])box(g,'#c09156',f*2.04,y,z,.111,.072,.111)
      }
      connect(g,timber,[f*2.04,2.05,.7],[f*2.04,2.68,1.31],.061)
      connect(g,'#4b241d',[f*1.77,2.44,1.17],[f*1.77,2.01,1.17],.016)
      light(g,f*1.77,1.88,1.16,.412,!red)
      box(g,ivory,f*1.14,2.22,.49,.53,.058,.066)
    }
    flat(g,ticket(b.cost),b.side*1.24,1.19,.694,.565,.32,-.18)
    const fx=-b.side*1.993
    box(g,timber,fx,1.54,1.276,.04,3.15,.04)
    const pennant=sign(b,true)
    pennant.side=T.FrontSide
    for(const f of [-1,1])flat(g,pennant,fx+f*.002,2.115,1.57,.54,1.947,0,f*half)
    box(g,timber,fx,3.11,1.558,.046,.04,.69)
    flat(g,shadow,0,.011,.6,5.8,2.8,-half)
    flat(g,shadow,0,.012,.61,5.4,1.95,-half)
    target(g,b,0,1.47,.3,4.26,2.93,1.63)
    target(g,b,fx,2.11,1.55,.13,1.92,.60)
    // Stall-specific merchandise and cooking tools at the near edge.
    if(b.id==='goldfish'){
      box(g,'#1494b0',0,1.03,.03,3.12,.16,1.13)
      box(g,shade(null,{color:'#3195b0'}),0,1.118,.03,3,.012,1.02)
      for(let i=0;i<45;i++)part(g,bulb,i%4?'#ff5020':'#ffbe43',rand()*2.8-1.4,1.129,rand()*.87-.41,.132,.025,.055,0,rand()*6)
    } else if(b.id==='tako'||b.id==='yaki'){
      box(g,'#272334',-.28,1.043,.075,2.16,.102,.97)
      if(b.id==='tako')for(let i=0;i<4;i++)for(let j=0;j<12;j++)
        part(g,bulb,(i*j)%3?'#dd752a':'#ed9c42',j*.17-1.21,1.111,.399-i*.2,.16,.14,.16)
      for(let i=0;i<3;i++){
        part(g,rod,['#e7b952','#964537','#c5b298'][i],1.06+i*.17,1.2,.01,.141,.36,.141)
        part(g,rod,'#fee9cf',1.06+i*.17,1.42,.01,.05,.11,.05)
      }
    } else if(b.id==='cans'){
      for(let j=0;j<3;j++)for(let i=j;i<3;i++)
        part(g,rod,'#d1b285',.32*(i-j*.5)-.34,1.17+j*.31,0,.255,.31,.255)
    } else if(b.id==='banana'||b.id==='cotton'){
      for(let j=-3;j<=3;j++){
        const y=b.id==='banana'
        part(g,rod,'#deb66a',j*.34,1.2,.1,.024,.35,.024)
        part(g,bulb,(y?['#642e21','#ffa1b3','#884326']:['#ffbccc','#fff1ce','#bdf2ff'])[Math.abs(j%3)],j*.34,1.48,.1,y?.114:.35,.42,y?.12:.34,.13,0,.15)
      }
    } else if(b.id==='pong'){
      for(let j=-3;j<=3;j++)part(g,rod,j%2?'#cf2027':'#f7eedb',j*.29,1.117,.035,.245,.222,.245)
    } else if(b.id==='mole'){
      box(g,'#745030',0,1.092,0,2.42,.223,.895)
      for(let i=-2;i<=2;i++){
        part(g,rod,'#190f22',i*.42,1.209,0,.31,.015,.31)
        if(i%2===0)part(g,bulb,'#b36536',i*.42,1.261,0,.27,.3,.27)
      }
    }else if(b.id==='shoot'){
      for(let i=-1;i<=1;i++){
        box(g,timber,i*.86,1.081,.34,.091,.114,.75,0,.25)
        part(g,rod,'#291c27',i*.86-.14,1.098,-.24,.06,.6,.06,half,.25)
      }
    } else if(b.id==='smart'){
      for(let i=-1;i<=1;i++){
        box(g,timber,i*.88,1.148,.145,.83,.16,.93,.21)
        box(g,'#dea45b',i*.88,1.23,.145,.734,.02,.818,.21)
        for(let j=0;j<11;j++)part(g,bulb,ivory,i*.88+rand()*.59-.3,1.249+j*.014,.5-j*.07,.047,.047,.047)
      }
    }else{
      for(let i=0;i<6;i++){
        const x=i*.23-.63,h=.14+.24*rand()
        part(g,rod,[main,'#ffcb52','#fde0cf','#3ca6b6'][i%4],x,1.013+h*.5,0,.145,h,.145)
        part(g,rod,gold,x,1.03+h,0,.09,.035,.09)
      }
    }
  }
  booths.slice(0,14).forEach(stall)
  for(let i=0;i<7;i++){
    const z=-lane*i+2.21
    for(const d of [-1,1])box(base,timber,d*3.65,2.45,z,.092,4.9,.092)
    if(i%2===0)rope([-3.65,4.85,z],[3.65,4.85,z],12,.68,.297)
  }
  for(const d of [-1,1]){
    rope([d*3.4,4.78,2.21],[d*3.4,4.78,-24.5],39,1.08,.276)
    rope([d*3.65,4.85,-24.49],[d*1.94,5.89,-32.1],10,.81,.31)
  }
  // Striped yagura, drum, timber rails and suspended lanterns.
  const g=new T.Group();base.add(g);g.position.z=-34
  target(g,lookup('bon'),0,2.6,0,5,5.5,5)
  box(g,'#67141b',0,1.35,0,4,2.7,4)
  box(g,timber,0,2.69,0,4.6,.19,4.6)
  for(let i=0;i<4;i++){
    const face=new T.Group();g.add(face);face.rotation.y=i*half
    for(let j=0;j<5;j++)box(face,'#f4dfcd',-1.8+.8*j,1.34,2,.40,2.63,.035)
    for(let j=0;j<8;j++){
      box(face,'#b22a12',-2+.55*j,3.16,2.064,.064,.86,.08)
      light(face,-1.88+j*.54,4.89,2.235,.41,j%2===0)
    }
    box(face,'#b42b17',0,3.6,2.06,4.36,.09,.1)
    box(face,timber,-2,2.65,2,.145,5.3,.145)
    flat(face,sign(lookup('bon')),0,2.229,2.11,3,.64)
  }
  part(g,houseRoof,'#51191e',0,5.87,0,5.7,1.38,5.7)
  box(g,timber,0,5.23,0,5.78,.148,5.78)
  part(g,rod,'#942d18',0,3.98,0,1.54,1.65,1.54,half)
  part(g,rod,'#f7d8a7',0,3.98,.82,1.45,.058,1.45,half)
  part(g,bulb,gold,0,6.73,0,.38,.43,.38)
  const f=new T.Group();base.add(f);f.position.set(5.6,0,-34);f.rotation.y=-.6
  for(const v of [-1,1]){
    box(f,timber,1.98*v,1.84,0,.117,3.68,.117)
    light(f,v*1.64,2.345,0,.49,true)
  }
  box(f,timber,0,3.55,0,4.5,.146,.16)
  flat(f,sign(lookup('fire')),0,3.08,.05,4.01,.86)
  target(f,lookup('fire'),0,1.75,0,4.3,3.7,1.7)
  for(let i=0;i<16;i++){
    const x=-15+i*2
    box(base,timber,x,.62,-39,.109,1.24,.109)
    light(base,x,1.48,-39,.38,i%2===0)
  }
  box(base,timber,0,1,-39,30,.12,.12)
  flat(base,pavement(),0,0,-2.5*lane,11.95,lane*12,-half)
  flat(base,'#362833',0,-.02,-14,32,56,-half)
  flat(base,shade(null,{color:'#112039'}),0,-.4,0,160,160,-half)
  part(base,new T.CylinderGeometry(86,86,123,60,1,true),sky(),0,19,0,1,1,1)
  for(let i=0;i<78;i++){
    const x=rand()>.5?1:-1
    const z=rand()*55-44
    const h=6+rand()*7
    flat(base,leaves,x*(9+rand()*5),h*.5,z,.74*h,h,0,-x*(.1+rand()*.85))
  }
  for(let i=0;i<9;i++)flat(base,leaves,-11+i*2.8,4.6,11+rand()*2,7.75,9.2,0,rand()*.4)
  // Torii at the entrance.
  for(const side of [-1,1]){
    part(base,rod,'#c63d26',side*2.32,2.69,8,.44,5.38,.44,0,0,side*.035)
    part(base,rod,'#1e202f',side*2.39,.49,8,.515,.98,.515)
    light(base,side*2.98,3.81,8,.57,true)
  }
  box(base,'#b63617',0,4.29,8,7.11,.29,.24)
  box(base,'#ae301e',0,5.25,8,7.98,.34,.52)
  box(base,'#282133',0,5.51,8,8.36,.21,.69)
  for(const x of [-2.4,2.4])flat(base,shadow,x,.021,8,3.8,1.88,-half)
  base.updateMatrixWorld(true)
  for(const {geo,m,list} of batches.values()){
    const mesh=new T.InstancedMesh(geo,m,list.length)
    list.forEach(({obj,color},i)=>{
      mesh.setMatrixAt(i,obj.matrixWorld)
      if(color)mesh.setColorAt(i,new T.Color(color))
    })
    scene.add(mesh)
  }
  // Non-rendered interaction volumes are kept outside the renderer.
  base.traverse(o=>{if(o.isSprite){
    const gl=o.clone()
    gl.position.copy(o.getWorldPosition(new T.Vector3()))
    scene.add(gl)
  }})
  return clickable
}

export async function createWorld(canvas){
  const context=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'})
  if(!context)throw Error('3D描画に対応していません')
  const renderer=new T.WebGLRenderer({canvas,context,antialias:true})
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(65,1,.045,140)
  scene.background=new T.Color('#172d5b')
  scene.fog=new T.FogExp2('#283054',.018)
  scene.add(new T.HemisphereLight(0xfff1db,0xb9949d,1.6))
  const sun=new T.DirectionalLight(0xffd297,2.1)
  sun.position.set(5,10,6);scene.add(sun)
  const loader=new T.TextureLoader(),photos={}
  await Promise.all(['play','cook','extra','fair'].map(async n=>{
    const tex=await loader.loadAsync('art/'+n+'.webp')
    tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
    photos[n]=tex
  }))
  const places=build(scene,photos)
  const dance=makeDancers(scene),night=createNight(scene)
  const ray=new T.Raycaster()
  let x,z,yaw,pitch,bob,walk,aim,clock=0
  function reset(){x=0;z=6.25;yaw=0;pitch=.037;walk=0;bob=0;aim=null}
  reset()
  let width=0,height=0
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h||w===width&&h===height)return
    width=w;height=h
    camera.aspect=w/h
    camera.fov=Math.min(92,Math.max(56,68/Math.pow(camera.aspect/1.48,.55)))
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.8,Math.sqrt(2450000/(w*h))))
    renderer.setSize(w,h,false)
  }
  function render(){
    resize()
    camera.position.set(x,1.56+bob,z)
    camera.rotation.set(pitch,-yaw,0,'YXZ')
    dance(clock);night(clock);renderer.render(scene,camera)
  }
  function visit(id){
    const b=lookup(id)
    if(b.kind==='show'){
      x=id==='bon'?0:2.1;z=id==='bon'?-26.17:-27.81;pitch=id==='bon'?.085:.14
    }else{
      x=-b.side*Math.min(1.63,camera.aspect<1?1.4:.04)
      z=b.z+.56;pitch=.021
    }
    yaw=Math.atan2(b.x-x,z-b.z)
    aim=null;bob=0;render()
  }
  function move(dt,dx,dz,turn){
    clock+=dt
    if(dx||dz||turn)aim=null
    yaw+=turn*dt*1.83
    if(aim){
      const vx=aim.x-x,vz=aim.z-z,mag=dist(vx,vz)
      if(mag<.1)aim=null
      else{
        dx=(vx*Math.cos(yaw)+vz*Math.sin(yaw))/mag
        dz=(vx*Math.sin(yaw)-vz*Math.cos(yaw))/mag
      }
    }
    const step=dt*4.48/Math.max(1,dist(dx,dz))
    z=clamp(z+(dx*Math.sin(yaw)-dz*Math.cos(yaw))*step,-28.53,7.33)
    x=clamp(x+(dx*Math.cos(yaw)+dz*Math.sin(yaw))*step,-2.14,2.14)
    walk+=dist(dx,dz)*dt*10
    bob+=((dx||dz?Math.sin(walk)*.034:0)-bob)*Math.min(1,dt*11)
    render()
    let which=null, weight=100
    for(const p of booths){
      const d=dist(p.x-x,p.z-z),a=Math.abs(delta(yaw,Math.atan2(p.x-x,z-p.z)))
      if(d<(p.kind==='show'?9:6.85)&&a<.91&&a*7+d<weight){which=p;weight=a*7+d}
    }
    return {which,volume:Math.pow(1-Math.min(1,dist(x,z+34)/43),2),z}
  }
  function pick(u,v){
    ray.setFromCamera({x:u*2-1,y:1-v*2},camera)
    const hit=ray.intersectObjects(places,false)[0]
    if(hit)return hit.object.userData.id
    const pt=ray.ray.intersectPlane(new T.Plane(vec(0,1,0),0),new T.Vector3())
    if(pt)aim={x:clamp(pt.x,-2.14,2.14),z:clamp(pt.z,-28.53,7.33)}
    return null
  }
  function look(dx,dy){
    aim=null
    yaw+=dx*3.26;pitch=clamp(pitch-dy*2.18,-.84,1.05)
  }
  render()
  return {move,visit,pick,look,reset,render,stop:()=>aim=null}
}
