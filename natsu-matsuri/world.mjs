import * as T from './vendor/three.module.min.js'
import {booths,lane,lookup} from './festival.mjs'
import {rand,texture,shade,haze,lamp,wood,sign,runner,ticket,sky,pavement,tree} from './materials.mjs'
import {makeDancers} from './dance.mjs?v=7'
import {pond} from './shoal.mjs?v=7'
import {evening} from './evening.mjs?v=7'
import {stockroom} from './stalls.mjs'
import {createNight} from './night.mjs?v=5'

const PI=Math.PI,half=PI/2,tau=2*PI
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const dist=(x,z)=>Math.hypot(x,z)
const delta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
const vec=(x,y,z)=>new T.Vector3(x,y,z)

// Batch static objects by shape and material. Interactive volumes stay separate.
function build(scene){
  const base=new T.Group(),batches=new Map(),paints=new Map(),clickable=[]
  const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry()
  const rod=new T.CylinderGeometry(.5,.5,1,10)
  const bulb=new T.SphereGeometry(.5,14,10)
  const bead=new T.SphereGeometry(.5,8,6)
  const shadeGeo=new T.LatheGeometry([[-.44,.24],[-.37,.37],[-.22,.47],[0,.5],[.22,.47],[.37,.37],[.44,.24]].map(([y,r])=>new T.Vector2(r,y)),16)
  const houseRoof=new T.CylinderGeometry(.33,.706,1,4,1,false,PI/4)
  const timber=wood(),paper=[lamp(false),lamp(true)],leaves=tree()
  const sprite=texture(128,128,c=>{
    haze(c,64,64,64,64,'#ff651143')
    haze(c,64,64,38,38,'#ff933b72')
    haze(c,64,64,24,24,'#ffcf8578')
  })
  // The lanterns share one camera-facing instanced quad. Their additive glow
  // doesn't require a separate sorted transparent draw for each light.
  const lamps=[]
  const flame=new T.MeshBasicMaterial({map:sprite,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.77})
  flame.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`
      vec4 mvPosition = modelViewMatrix * instanceMatrix[3];
      mvPosition.xy += position.xy * length(instanceMatrix[0].xyz);
      gl_Position = projectionMatrix * mvPosition;`)
  }
  const cloth=[runner('#24376a'),runner('#bd2c1c'),runner('#136450')]
  function paint(color){
    if(typeof color!=='string')return color
    if(!paints.has(color))paints.set(color,new T.MeshLambertMaterial({color,side:T.DoubleSide}))
    return paints.get(color)
  }
  function part(parent,geo,mat,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    if(geo===bulb&&Math.max(w,h,d)<.115)geo=bead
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
    const gl=new T.Object3D()
    gl.position.set(x,y,z);gl.scale.setScalar(w*3.3);g.add(gl);lamps.push(gl)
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
  const stock=stockroom({part,box,flat,light,bulb,rod,timber,ivory,gold,shadow})
  function stall(b,index){
    const g=new T.Group()
    g.position.set(b.x,0,b.z);g.rotation.y=-b.side*half
    base.add(g)
    const red=index%3===0,main=b.color
    // The back wall, stock, staff and counter occupy different depth planes.
    box(g,'#3c1525',0,1.4,-1.55,4.3,2.8,.12)
    stock(g,b,index)
    box(g,'#28131e',0,.42,.42,4.12,.85,.70)
    flat(g,cloth[[1,0,2,1,0][index%5]],0,.448,.77,4.12,.84)
    box(g,timber,0,.908,.25,4.24,.13,1.19)
    box(g,'#df8e50',0,.947,.84,4.19,.026,.032)
    box(g,'#451726',0,.985,.233,4.16,.06,1.14)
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
      box(g,'#107f94',0,1.029,.214,3.16,.158,.94)
      for(const s of [-1,1]){
        box(g,'#4ab8cb',0,1.091,.214+s*.45,3.11,.138,.043)
        box(g,'#bef4e8',0,1.16,.214+s*.45,3.12,.012,.046)
        box(g,'#44b4c9',s*1.529,1.09,.214,.065,.131,.94)
      }
    } else if(b.id==='tako'||b.id==='yaki'){
      box(g,'#272334',-.28,1.043,.206,2.16,.102,.86)
      if(b.id==='tako')for(let i=0;i<4;i++)for(let j=0;j<12;j++){
        const x=j*.17-1.21,z=.51-i*.2
        part(g,bulb,(i*j)%3?'#ed942a':'#ecae53',x,1.106,z,.16,.14,.16)
        if(i<2){
          part(g,bulb,'#8e321c',x,1.143,z,.142,.074,.142)
          for(const d of [-1,0,1])part(g,bulb,ivory,x+.034*d,1.179-.006*Math.abs(d),z,.012,.009,.095,0,.49,d*.24)
          for(let d=0;d<5;d++)box(g,d%3?'#498b36':'#d29259',x+.037*Math.sin(d*1.8),1.182-.011*(Math.sin(d*1.8)**2+Math.cos(d*7)**2),z+.04*Math.cos(d*7),.008,.004,.017,0,d,d*.1)
        }
      }
      for(let i=0;i<3;i++){
        part(g,rod,['#e7b952','#964537','#c5b298'][i],1.06+i*.17,1.2,.01,.141,.36,.141)
        part(g,rod,'#fee9cf',1.06+i*.17,1.42,.01,.05,.11,.05)
      }
    } else if(b.id==='cans'){
      for(let j=0;j<3;j++)for(let i=j;i<3;i++){
        const x=.228*(i-j*.5)-.756,y=1.126+j*.214
        part(g,rod,['#c33524','#146298','#c58321'][j],x,y,.098,.195,.213,.195)
        for(const side of [-1,1])part(g,rod,'#eadaba',x,y+side*.092,.098,.201,.021,.201)
        part(g,bulb,ivory,x,y,.186,.116,.116,.034)
        part(g,bulb,'#d52718',x,y,.2,.067,.067,.027)
      }
      for(let j=0;j<3;j++)part(g,bulb,['#ea4441','#eeb551','#eacda2'][j],.32+j*.201,1.114,.26,.194,.194,.194)
    } else if(b.id==='banana'||b.id==='cotton'){
      for(let j=-3;j<=3;j++){
        if(Math.abs(j)<2)continue
        const y=b.id==='banana'
        part(g,rod,'#deb66a',j*.34,1.2,.1,.024,.35,.024)
        part(g,bulb,(y?['#642e21','#ffa1b3','#884326']:['#ffbccc','#fff1ce','#bdf2ff'])[Math.abs(j%3)],j*.34,1.48,.1,y?.114:.35,.42,y?.12:.34,.13,0,.15)
      }
    } else if(b.id==='pong'){
      for(let j=-3;j<=3;j++){
        const x=j*.29
        part(g,rod,j%2?'#cf2027':'#f7eedb',x,1.117,.035,.245,.222,.245)
        part(g,rod,ivory,x,1.222,.035,.259,.018,.259)
        part(g,rod,'#421822',x,1.232,.035,.229,.004,.229)
        if(j%3===1)part(g,bulb,'#ffbc4d',x,1.241,.035,.156,.156,.156)
      }
    } else if(b.id==='mole'){
      box(g,'#745030',0,1.092,0,2.42,.223,.895)
      for(let i=-2;i<=2;i++){
        part(g,rod,'#190f22',i*.42,1.209,0,.31,.015,.31)
        if(i%2===0){
          const x=i*.42
          part(g,bulb,'#ad673e',x,1.285,0,.282,.33,.28)
          for(const s of [-1,1]){
            part(g,bulb,'#211420',x+.058*s,1.352,.114,.028,.042,.023)
            part(g,bulb,ivory,x+.061*s,1.363,.124,.012,.013,.012)
            part(g,bulb,'#ff9981',x+.086*s,1.307,.11,.039,.016,.022)
          }
          part(g,bulb,'#ffc280',x,1.293,.133,.125,.077,.046)
          part(g,bulb,'#342332',x,1.322,.153,.049,.035,.031)
        }
      }
    }else if(b.id==='shoot'){
      for(let i=-1;i<=1;i++){
        box(g,timber,i*.86,1.081,.37,.104,.114,.687,0,.25)
        box(g,gold,i*.86-.052,1.098,.167,.11,.119,.098,0,.25)
        part(g,rod,'#291c27',i*.86-.132,1.098,-.136,.06,.558,.06,half,.25)
      }
    } else if(b.id==='smart'){
      for(let i=-1;i<=1;i++){
        box(g,timber,i*.88,1.148,.145,.83,.16,.93,.21)
        box(g,'#dea45b',i*.88,1.23,.145,.734,.02,.818,.21)
        for(let j=0;j<11;j++)part(g,bulb,ivory,i*.88+rand()*.59-.3,1.249+j*.014,.5-j*.07,.047,.047,.047)
      }
    }else if(b.id==='lottery'){
      for(let j=-2;j<3;j++){
        const x=j*.288
        box(g,['#bf3740','#14315c','#22736b'][Math.abs(j)],x,1.112,.09,.246,.18,.294)
        box(g,gold,x,1.114,.24,.036,.184,.01)
        box(g,ivory,x,1.205,.09,.035,.012,.306)
        connect(g,'#ffcf77',[x,1.211,.077],[x*.6,1.025,.694],.012)
        part(g,bulb,'#bf4031',x*.6,1.055,.694,.049,.065,.053)
      }
    }else if(b.id==='drink'){
      for(let j=-2;j<3;j++){
        const x=j*.269
        part(g,rod,'#44b7b7',x,1.138,.166,.174,.24,.174)
        part(g,bulb,'#55d1cd',x,1.243,.166,.174,.152,.174)
        part(g,rod,'#3ebbc7',x,1.318,.166,.085,.1,.085)
        part(g,rod,'#205faf',x,1.378,.166,.103,.057,.103)
        part(g,rod,ivory,x,1.15,.166,.176,.112,.176)
        part(g,bulb,'#1a4993',x,1.15,.251,.092,.098,.02)
      }
    }else if(b.id==='ring'){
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
  const glow=new T.InstancedMesh(plane,flame,lamps.length)
  lamps.forEach((light,i)=>glow.setMatrixAt(i,light.matrixWorld))
  scene.add(glow)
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
  const places=build(scene),swim=pond(scene,lookup('goldfish'))
  const dance=makeDancers(scene,camera),night=createNight(scene),air=evening(scene)
  const ray=new T.Raycaster()
  let greetedAt=0,x,z,yaw,pitch,bob,walk,aim,clock=0
  function reset(){x=0;z=6.25;yaw=0;pitch=.037;walk=0;bob=0;aim=null}
  reset()
  let width=0,height=0,fieldFov=65
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h||w===width&&h===height)return
    width=w;height=h
    camera.aspect=w/h
    fieldFov=camera.fov=Math.min(92,Math.max(56,68/Math.pow(camera.aspect/1.48,.55)))
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.8,Math.sqrt(2450000/(w*h))))
    renderer.setSize(w,h,false)
  }
  function render(){
    resize()
    camera.clearViewOffset();camera.aspect=width/height;camera.near=.045
    camera.fov=fieldFov;camera.updateProjectionMatrix()
    camera.position.set(x,1.56+bob,z)
    camera.rotation.set(pitch,-yaw,0,'YXZ')
    if(z>-9)swim(clock)
    dance(clock);night(clock);air(clock);renderer.render(scene,camera)
  }
  // Off-axis projection keeps the counter and the host in the part of the
  // screen not covered by the receipt. Never move the walking camera state.
  function stage(id,rect,dt,time){
    resize()
    if(!width||!height)return
    clock+=dt
    const b=lookup(id),rh=Math.max(1,rect.height),rw=Math.max(1,rect.width)
    const t=time??clock
    let field
    if(b.kind==='show'){
      const isFire=id==='fire',a=.2*Math.sin(t*.32)
      if(isFire){
        camera.position.set(2.7,1.49,-29)
        camera.lookAt(5.6,3.48,-34)
      }else{
        camera.position.set(7.88*Math.sin(a),2.37+.23*Math.cos(t*.43),7.88*Math.cos(a)-34)
        camera.lookAt(0,1.32,-34)
      }
      field=Math.max(49,53*Math.min(1.45,rh/rw))
    }else{
      const pan=.19*Math.sin(t*.5)
      camera.position.set(b.x-b.side*1.83,1.59,b.z+pan+.072)
      camera.lookAt(b.x,1.435,b.z)
      const visible=Math.max(1.14,1.35*rh/rw)
      field=2*Math.atan(visible/(2*2.29))*180/PI
    }
    camera.fov=field
    camera.near=id==='bon'?2.6:.045
    camera.setViewOffset(rw,rh,-rect.left,-rect.top,width,height)
    if(id==='goldfish')swim(clock)
    dance(t,id,clock-greetedAt);night(clock);air(clock);renderer.render(scene,camera)
  }
  function visit(id){
    greetedAt=clock
    const b=lookup(id)
    if(b.kind==='show'){
      x=id==='bon'?0:2.1;z=id==='bon'?-26.17:-27.81;pitch=id==='bon'?.085:.14
    }else{
      x=b.side*(width<height?.06:.62)
      z=b.z+.36;pitch=.055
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
  return {move,visit,stage,pick,look,reset,render,stop:()=>aim=null}
}
