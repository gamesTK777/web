import * as T from './vendor/three.module.min.js'
import {portraits} from './portraits.mjs'
import {booths} from './festival.mjs'
import {beat} from './sound.mjs?v=5'

const {sin,cos,PI}=Math, tau=2*PI
const palettes=[
  ['#172f66','#d4494e','#ffe19b','#ffe1d7'],
  ['#da4548','#fff4bc','#213255','#ffd9ac'],
  ['#317578','#b2e4d1','#fbd24d','#ffecb7'],
  ['#574089','#db9dd5','#ffcb6a','#fce7ee'],
  ['#292540','#8daddc','#d05a57','#fff0d9'],
  ['#ec9aa8','#fff6d4','#b51e39','#f65268'],
  ['#154b68','#9fc8f2','#edd478','#d6ffef'],
  ['#d3ecd8','#d65459','#2b5684','#286292'],
  ['#b53040','#fbbb54','#2d3656','#fff3ce']
]
function canvas(size,paint){
  const g=document.createElement('canvas');g.width=g.height=size
  paint(g.getContext('2d'),size)
  const map=new T.CanvasTexture(g)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;return map
}
function ellipse(c,x,y,w,h,color,a=0){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fill()
}
function flower(c,x,y,r,ink,middle,n){
  c.save();c.translate(x,y)
  for(let i=0;i<n;i++){
    c.rotate(tau/n);ellipse(c,0,-r*.56,r*2.3/n,r*.47,ink)
  }
  ellipse(c,0,0,r*.22,r*.22,middle)
  c.restore()
}
function fabric(c,[ground,print,belt,light],i){
  c.fillStyle=ground;c.fillRect(0,0,384,384)
  c.save();c.beginPath();c.rect(0,0,384,384);c.clip()
  for(let j=0;j<6;j++)for(let k=0;k<5;k++){
    const x=96*k+((j%2)*45)-16,y=j*78-7
    if(i%3===1){
      for(let r=1;r<=5;r++){
        c.lineWidth=r%2?3:1;c.strokeStyle=r%2?print:light
        c.beginPath();c.arc(x+11,y,9*r,PI,0);c.stroke()
      }
      flower(c,x,y+26,(k+2*j)%3?8:19,light,belt,6)
    }else if(i%3===2) {
      c.save();c.translate(x,y)
      for(let m=0;m<18;m++){
        c.rotate(tau/18)
        c.fillStyle=m%2?print:light;c.fillRect(-1.4,6,2.8,20);c.fillRect(-2,31,4,5)
      }
      c.restore()
      flower(c,x+45,y-20,11,print,light,7)
    }else{
      c.save();c.translate(x,y);c.rotate(j+k)
      ellipse(c,18,16,21,7,print,.64)
      ellipse(c,25,7,19,6,light,-.4)
      flower(c,0,0,24+k%2*8,light,belt,9)
      flower(c,-23,27,14,print,light,5)
      c.restore()
    }
  }
  // Fine lengthwise folds catch the rim light, even on the mobile renderer.
  for(let i=0;i<384;i++){
    c.fillStyle='rgba(25,9,25,'+(.05+.05*sin(i*.12)+.1*Math.abs(sin(.39*i)))+')'
    c.fillRect(i,0,1,384)
  }
  c.restore()
}
function atlas(){
  return canvas(1536,c=>{
    for(let i=0;i<12;i++){
      if(i===9||i===10)continue
      c.save();c.translate(i%4*384,Math.floor(i/4)*384)
      if(i<9)fabric(c,palettes[i],i)
      else{
        c.fillStyle='#d03439';c.fillRect(0,0,384,384)
        for(let r=177;r>0;r-=16){
          c.lineWidth=6;c.strokeStyle='#ffaf78';c.beginPath();c.arc(192,192,r,0,tau);c.stroke()
        }
        ellipse(c,192,192,145,145,'#ad162f')
        c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff7c9'
        c.font='bold 224px Matsuri,serif';c.fillText('祭',192,200)
      }
      c.restore()
    }
    const tones=['#ffc79e','#e6a773','#f4b888']
    tones.forEach((col,i)=>{
      c.fillStyle=col;c.fillRect(i*384,1152,384,384)
    })
  })
}
const HEM=[
  [.135,.183,.154],[.22,.19,.156],[.43,.183,.147],[.67,.191,.147],
  [.83,.203,.144],[.96,.166,.117]
]
const DRESS=[
  [.96,.166,.117],[1.04,.167,.12],[1.19,.206,.146],
  [1.30,.223,.116],[1.335,.154,.099],[1.35,.085,.076],[1.35,.043,.042]
]
// All garments share a single atlas and one dynamic surface batch. The ring
// profile includes the shoulder slope, flared lower hem.
function surface(scene,mat,styles,isVendor){
  const positions=[],uv=[],indices=[],people=[]
  function panel(rows,n,tile){
    const start=positions.length/3
    for(let j=0;j<rows;j++)for(let i=0;i<=n;i++){
      positions.push(0,0,0)
      const v=j/(rows-1)
      uv.push((tile%4+.015+.97*i/n)/4,1-(Math.floor(tile/4)+.985-.97*v)/4)
      const k=start+j*(n+1)+i
      if(i<n&&j<rows-1)indices.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1)
    }
    return start*3
  }
  for(const i of styles)people.push({
    hem:panel(HEM.length,20,i),torso:panel(DRESS.length,20,i),neck:panel(3,2,12+i%3),
    sleeves:[panel(10,10,i),panel(10,10,i)],fan:!isVendor&&i%3===0?panel(2,24,11):null
  })
  const geo=new T.BufferGeometry()
  geo.setIndex(indices)
  const xyz=new T.Float32BufferAttribute(positions,3)
  xyz.setUsage(T.DynamicDrawUsage)
  geo.setAttribute('position',xyz);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  for(const person of people) {
    if(person.fan===null)continue
    for(let j=0;j<2;j++)for(let k=0;k<=24;k++) {
      const a=tau*k/24
      geo.attributes.uv.setXY(person.fan/3+j*25+k,(3.5+.48*j*sin(a))/4,1-(2.5-.48*j*cos(a))/4)
    }
  }
  const cloth=new T.Mesh(geo,mat)
  cloth.boundingSphere=new T.Sphere(new T.Vector3(),scene.userData.radius)
  geo.boundingSphere=cloth.boundingSphere
  scene.add(cloth)
  return {
    people,xyz:xyz.array,flush(){
      xyz.needsUpdate=true
      geo.computeVertexNormals()
    }
  }
}
// Reusable matrices make the articulated silhouettes cheap to draw.
const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
function batch(scene,geo,mat,n){
  const mesh=new T.InstancedMesh(geo,mat,n)
  mesh.boundingSphere=new T.Sphere(vec(),scene.userData.radius)
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  scene.add(mesh)
  const color=new T.Color(),pose=new T.Object3D(),up=vec(0,1,0),dir=vec(),world=new T.Matrix4()
  let painted=false
  function add(base,col){
    pose.updateMatrix()
    world.multiplyMatrices(base,pose.matrix)
    mesh.setMatrixAt(mesh.count,world)
    if(!painted)mesh.setColorAt(mesh.count,color.set(col))
    mesh.count++
  }
  return {
    shape(base,col,x,y,z,w,h,d,rx=0,ry=0,rz=0){
      pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.set(rx,ry,rz);add(base,col)
    },
    link(base,col,a,b,size,depth=size){
      dir.subVectors(b,a)
      pose.position.copy(a).lerp(b,.5)
      pose.scale.set(size,dir.length()*.545,depth)
      pose.quaternion.setFromUnitVectors(up,dir.normalize());add(base,col)
    },
    start(){mesh.count=0},
    end(){
      mesh.instanceMatrix.needsUpdate=true
      if(!painted)mesh.instanceColor.needsUpdate=true
      painted=true
    }
  }
}
function set(surface,k,mat,x,y,z){
  const v=mat.elements
  surface[k]=v[0]*x+v[4]*y+v[8]*z+v[12]
  surface[k+1]=v[1]*x+v[5]*y+v[9]*z+v[13]
  surface[k+2]=v[2]*x+v[6]*y+v[10]*z+v[14]
}
function profile(surface,k,mat,rows,step=0){
  for(const [y,w,d,z=0] of rows){
    for(let i=0;i<=20;i++){
      const a=tau*(i/20-.5)
      const flex=Math.max(0,.89-y)*step
      const scale=1+.024*cos(8*a)
      const neck=rows===DRESS&&y>=1.3&&Math.abs(i-10)<=2
      set(surface,k,mat,w*sin(a)*scale,y,(neck?.58:1)*d*cos(a)*scale+z+sin(a)*flex*.12)
      k+=3
    }
  }
}
// Elbow and wrist positions in local metres (side, elevation, forward).
// Two scoops, reach high, hold out a fan, clap twice and repeat.
const motion=[
  [[.33,.96,.22],[.13,1.42,.45]],[[.19,.96,.37],[.33,1.21,.30]],
  [[.46,1.22,.23],[.05,1.08,.41]],[[.30,1.55,.29],[.25,1.03,.25]],
  [[.13,1.42,.45],[.33,.96,.22]],[[.33,1.21,.30],[.19,.96,.37]],
  [[.05,1.08,.41],[.46,1.22,.23]],[[.25,1.03,.25],[.30,1.55,.29]],
  [[.42,1.61,.13],[.19,1.55,.32]],[[.19,1.54,.31],[.44,1.61,.13]],
  [[.64,1.35,.06],[.64,1.35,.06]],[[.48,1.07,.29],[.48,1.07,.29]],
  [[.33,1.32,.41],[.33,1.32,.41]],[[.03,1.35,.47],[.03,1.35,.47]],
  [[.31,1.33,.42],[.31,1.33,.42]],[[.03,1.35,.47],[.03,1.35,.47]]
]
// Market guests occupy the shoulders of the lane. Keep the stall centre,
// the approach to the counter and the projecting flags clear.
const guests=[
  [-2.71,-5.55,.91,'fan'],
  [2.89,-5.62,1.01,'look'],
  [2.91,-7.48,-2.52,'talk'],
  [-2.81,-10.06,.78,'fan'],
  [2.50,-8.09,.64,'talk'],
  [-2.54,-14.21,-2.60,'talk'],
  [2.77,-16.63,-.62,'fan'],
  [-2.91,-14.83,.59,'talk'],
  [-2.87,-21.07,-2.18,'look']
]
function dancer(surface,n,index,ball,cube,roll,shade,guest,shop,portrait){
  const person=surface.people[n],xyz=surface.xyz
  const [robe,flower,belt,contrast]=palettes[index]
  const boy=index%3===1
  const skin=['#ffc79e','#e6a773','#f4b888'][index%3]
  const hair=['#23161c','#1e1820','#3b231d','#16141b'][index%4]
  const root=new T.Object3D(),head=new T.Object3D(),mat=root.matrix,h=new T.Matrix4()
  const shoulder=vec(),elbow=vec(),wrist=vec(),joint=vec(),a=vec(),b=vec(),fore=vec()
  const height=[1.61,1.77,1.56,1.63,1.70,1.60,1.57,1.75,1.65][index]
  root.scale.setScalar(shop?1.035+(index%3)*.012:height/1.68)
  const dir=vec(),radial=vec(),drape=vec(),up=vec(0,1,0)
  function sleeve(k,side){
    // Gravity keeps the excess fabric below the moving hand.
    dir.subVectors(wrist,shoulder).normalize()
    radial.crossVectors(up,dir).normalize()
    drape.crossVectors(dir,radial).normalize()
    for(let j=-2;j<8;j++){
      const u=Math.min(1,Math.max(0,j/6))
      joint.copy(shoulder).lerp(elbow,u)
      b.copy(elbow).lerp(wrist,.923*u)
      joint.lerp(b,u)
      if(j<0)joint.addScaledVector(dir,j*.027)
      const hang=(j===7?0:(boy||shop) ? .12 : .20)*Math.sqrt(u)
      const width=j===7?.023:j===-2?.012:j===-1?.056:.078-.022*u
      for(let i=0;i<=10;i++){
        const a=tau*i/10
        const x=width*sin(a)
        const y=width*cos(a)
        const fall=(1-cos(a))*.5*hang
        set(xyz,k,mat,
          joint.x+x*radial.x+y*drape.x+side*.025*u,
          joint.y+y*drape.y-fall,
          joint.z+x*radial.z+y*drape.z)
        k+=3
      }
    }
  }

  function fan(swing){
    // Flat, flared paper blade, tilted toward the procession.
    const tilt=.57*swing
    const x=wrist.x+.049,y=wrist.y+.216*cos(tilt),z=wrist.z+.063+.186*sin(tilt)
    roll.link(mat,'#bb762c',a.set(wrist.x+.012,wrist.y-.019,wrist.z+.033),b.set(x,y-.095,z),.009)
    let k=person.fan
    for(let j=0;j<2;j++)for(let i=0;i<=24;i++){
      const angle=i*tau/24
      const dx=sin(angle)*.103*j,dy=cos(angle)*.112*j
      set(xyz,k,mat,x+dx*.72+dy*.22,y+dy*cos(tilt),z-dx*.69+dy*(.1+sin(tilt)))
      k+=3
    }
  }
  function arm(side,pose,u,t){
    const n=side>0?0:1
    let swing=0,wave=0
    if(shop){
      // Behind the counter, keep the wrists high enough to clear the worktop.
      if(side===shop.side){
        wave=.5+.5*cos(t*1.36)
        wrist.set(.276+.058*wave*sin(6*t),1.225+.243*wave,.315-.097*wave)
      }else{
        wrist.set(.145+.05*sin(t*1.56),1.206+.028*cos(3*t),.315)
      }
    }else if(guest){
      const gesture=.5+.5*sin(t*2.3)
      if(guest[3]==='fan'&&side===1){
        swing=sin(t*6.6)
        wrist.set(.176,1.073+.037*gesture,.29+.022*swing)
      }else if(guest[3]==='talk'&&side===(index%2?1:-1)){
        wrist.set(.128+.04*gesture,.95+.18*gesture,.216+.068*gesture)
      }else if(guest[3]==='look'&&side===1){
        wrist.set(.115,.95+.072*gesture,.291)
      }else wrist.set(.228,.774+.01*gesture,.08)
    }else{
      const from=motion[pose][n],to=motion[(pose+1)%motion.length][n]
      wrist.set(...from).lerp(a.set(...to),u)
    }
    wrist.x*=side
    shoulder.set(side*.182,1.258,0)
    joint.subVectors(wrist,shoulder)
    const dist=joint.length()
    // A two-link chain with fixed length during reach and some softness
    // under the loose sleeves when folded.
    if(dist>.526)wrist.copy(shoulder).addScaledVector(joint,.526/dist)
    joint.normalize()
    fore.set(side*.65,-1,-.58)
    fore.addScaledVector(joint,-fore.dot(joint)).normalize()
    elbow.copy(shoulder).lerp(wrist,.5).addScaledVector(fore,Math.sqrt(Math.max(.0004,.27**2-.25*dist*dist)))
    sleeve(person.sleeves[n],side)
    roll.link(mat,skin,a.copy(elbow).lerp(wrist,.55),wrist,.028)
    fore.subVectors(wrist,elbow).normalize()
    if(shop){
      // In the close view use an open palm and separate, slightly splayed fingers.
      const curl=1-wave, tilt=wave*.38*sin(t*6.0), hand=joint
      const tx=(dx,dy,dz,p)=>p.set(wrist.x+dx*cos(tilt)-dy*sin(tilt),wrist.y+dx*sin(tilt)+dy*cos(tilt)*wave+dz*curl,wrist.z+dy*curl+dz*wave)
      const lightSkin=skin
      ball.shape(mat,lightSkin,wrist.x,wrist.y,wrist.z,.029,.029,.03)
      tx(0,.041,0,hand)
      ball.shape(mat,lightSkin,hand.x,hand.y,hand.z,.042,.056,.022,Math.atan2(curl,wave),0,tilt)
      for(let j=0;j<4;j++){
        const len=[.058,.074,.079,.069][j],x=(j-1.5)*.019*side
        tx(x,.067,0,a)
        tx(x*1.4,.077+len,-curl*.019,b)
        ball.link(mat,lightSkin,a,b,.0102)
      }
      tx(.022*side,.023,0,a);tx(.069*side,.069,.012,b)
      ball.link(mat,lightSkin,a,b,.014)
      return
    }
    const gripping=side===1&&person.fan!==null
    a.copy(wrist).addScaledVector(fore,-.032)
    b.copy(wrist).addScaledVector(fore,gripping?.094:.14)
    ball.link(mat,skin,a,b,.035,gripping?.033:.021)
    joint.copy(wrist).addScaledVector(fore,.042)
    ball.shape(mat,skin,joint.x-side*.023,joint.y+.023,joint.z,.014,.03,.015,.67)
    if(side===1&&person.fan!==null)fan(swing)
  }
  function clothes(sway){
    profile(xyz,person.hem,mat,HEM,sway)
    profile(xyz,person.torso,mat,DRESS)
    roll.shape(mat,belt,0,.965,0,.19,boy?.073:.113,.154)
    roll.shape(mat,contrast,0,.963,0,.191,.012,.156)
    ball.shape(mat,flower,0,.957,.157,.025,.019,.012)
    for(const side of [-1,1]){
      if(!boy){
        cube.shape(mat,belt,side*.083,.972,-.173,.162,.168,.081,.35,-side*.17,side*.32)
        cube.shape(mat,flower,side*.069,.896,-.172,.089,.17,.043,.23,0,side*.24)
      }
      const start=a.set(side*.095,1.348,.065)
      const end=b.set(-side*.094,boy?1.031:1.071,.112)
      const mid=joint.set(0,1.226,.152+(side<0?.01:0))
      roll.link(mat,contrast,start,mid,.021)
      if(side<0)roll.link(mat,contrast,mid,end,.021)
      roll.link(mat,robe,start.addScaledVector(fore.set(side,0,0),.012),
        mid.addScaledVector(fore,.014),.018)
      if(side<0)roll.link(mat,robe,mid,end.addScaledVector(fore,.012),.018)
    }
    cube.shape(mat,belt,0,.977,-.19,.078,.131,.082,.18)
    roll.shape(mat,skin,0,1.36,0,.061,.09,.066)
    let k=person.neck
    for(let j=0;j<3;j++){
      const u=j*.5
      for(let dx=-1;dx<=1;dx++){
        set(xyz,k,mat,dx*.09*u,1.226+u*.128,.157-u*u*.1-(1-Math.abs(dx))*.009*u*u)
        k+=3
      }
    }
  }
  function foot(side,period,bob) {
    // Each foot plants for half a stride. Its rearward local motion cancels
    // the body's forward travel while planted.
    const part=(period*.5+(side>0?.5:0))%1
    const lift=!shop&&!guest&&part>.5?.091*sin((part-.5)*tau):0
    const z=(guest||shop)?.037*side:part<.5?.12-part*.48:-.12*cos((part-.5)*tau)
    const x=.08*side,base=lift-bob
    roll.link(mat,skin,a.set(x,.253,z*.54),b.set(x,base+.064,z),.037)
    cube.shape(mat,'#49302c',x,base+.024,z+.049,.103,.031,.227,lift*.4)
    ball.shape(mat,skin,x,base+.06,z+.05,.048,.032,.107)
    for(const s of [-1,1]){
      roll.link(mat,hair,a.set(x+s*.043,base+.068,z+.019),b.set(x,base+.087,z+.121),.011)
    }
  }
  return time=>{
    const period=time/beat+index*.025
    const pos=period%16,pose=Math.floor(pos),fraction=pos-pose
    const u=.5-.5*cos(fraction*PI),phase=period*PI
    const angle=index*tau/9+time*.096
    const t=time*(1+.035*index)+index*1.72
    const sway=(guest||shop)?.15*sin(t):sin(phase),bob=(guest||shop)?0:.021*(1-cos(phase*2))
    const radius=4+.049*sway
    if(shop){
      root.position.set(shop.x+shop.side*.46,0,shop.z+14+.032*sin(t))
      root.rotation.set(.03*cos(t*1.3),-shop.side*PI/2+.09*sin(t*.9),.015*cos(t*.83),'YXZ')
    }else if(guest){
      root.position.set(guest[0],0,guest[1]+14)
      root.rotation.set(0,guest[2]+.028*sin(t),0)
    }else{
      root.position.set(radius*sin(angle),bob*root.scale.y,radius*cos(angle))
      root.rotation.set(0,angle+PI/2+.11+.12*sin(phase*.5),0)
    }
    root.updateMatrix()
    shade.shape(mat,0xffffff,0,.005-bob,0,.44,.44,1,-PI/2)
    foot(-1,period,bob);foot(1,period,bob)
    clothes(sway)
    head.position.set(.012*sway,1.488,-.004)
    head.rotation.set(.036*cos(phase*2),.16*sin(phase*.5)+.12,.066*sway)
    if(guest)head.rotation.set((guest[3]==='look'?.23:.03)+.057*sin(t*2.12),.117*sin(t),.041*sin(t*.8))
    if(shop)head.rotation.set(.025+.075*sin(t*1.4),.155*sin(t*.8),.054*sin(t*.7))
    head.updateMatrix();h.multiplyMatrices(mat,head.matrix)
    portrait(h,time)
    arm(-1,pose,u,t);arm(1,pose,u,t)
  }
}

export function makeDancers(scene) {
  const parade=new T.Group()
  parade.position.z=-34;parade.name='盆踊りの輪';scene.add(parade)
  parade.userData.radius=5.5
  const street=new T.Group()
  street.position.z=-14;street.name='夜店の来場者';scene.add(street)
  street.userData.radius=10.7
  const cast=portraits()
  const map=atlas()
  const cloth=new T.MeshLambertMaterial({map,emissiveMap:map,emissive:0x898389,side:T.DoubleSide})
  const skin=new T.MeshLambertMaterial({emissive:0x36190f})
  const floor=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:canvas(64,c=>{
    const g=c.createRadialGradient(32,32,2,32,32,32)
    g.addColorStop(0,'#1b0d13c9');g.addColorStop(1,'#19051a00')
    c.fillStyle=g;c.fillRect(0,0,64,64)
  })})
  const shoe=new T.BoxGeometry(1,1,1),shadow=new T.PlaneGeometry(2,2)
  function collection(parent,visitors,shops,styles=[0,1,2,3,4,5,6,7,8]){
    const surf=surface(parent,cloth,styles,!!shops)
    const parts=[
      batch(parent,visitors?new T.SphereGeometry(1,8,5):new T.SphereGeometry(1,10,7),skin,240),
      batch(parent,shoe,skin,90),
      batch(parent,new T.CylinderGeometry(1,1,2,visitors?9:12),skin,180),
      batch(parent,shadow,floor,9)
    ]
    const people=styles.map((style,i)=>dancer(surf,i,style,...parts,visitors?.[i],shops?.[i],cast(parent,style,i+1)))
    return t=>{
      for(const b of parts)b.start()
      for(const step of people)step(t)
      surf.flush()
      for(const b of parts)b.end()
    }
  }
  const dance=collection(parade),visit=collection(street,guests)
  const staff=[0,1].map((side)=>{
    const group=new T.Group()
    group.name=side?'食べ物の店主':'遊びの店主';group.position.z=-14;group.userData.radius=16
    scene.add(group)
    const shops=booths.slice(0,14).filter((_,i)=>i%2===side)
    return collection(group,null,shops,side?[2,3,1,8,6,0,5]:[0,4,5,6,1,7,2])
  })
  let lastVisit=-1,lastStaff=-1
  function animate(time){
    dance(time)
    if(time<lastStaff||time-lastStaff>=1/30){for(const group of staff)group(time);lastStaff=time}
    // Smaller, quieter movements at the counters need fewer pose updates.
    if(time<lastVisit||time-lastVisit>=1/18){visit(time);lastVisit=time}
  }
  animate(0)
  return animate
}
