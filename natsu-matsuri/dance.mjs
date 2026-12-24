import * as T from './vendor/three.module.min.js'
import {portraits} from './portraits.mjs?v=10'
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
  // A smaller repeating dye pattern, with a second pass for veins,
  // metallic edging, loose petals, wind and water lines.
  for(let j=0;j<8;j++)for(let k=0;k<7;k++){
    const x=k*65+((j%2)*32)-18,y=j*58-7
    c.save();c.translate(x,y)
    if(i%3===1){
      for(let r=1;r<=6;r++){
        c.lineWidth=r%2?2:1;c.strokeStyle=r%2?print:light
        c.beginPath();c.arc(0,0,r*5.6,PI,0);c.stroke()
      }
      flower(c,0,9,8,light,belt,6)
      for(const s of [-1,1])ellipse(c,12*s,6,2,6,light,s*.78)
    }else if(i%3===2){
      c.rotate(j*.4)
      for(let m=0;m<16;m++){
        c.rotate(tau/16)
        c.fillStyle=m%2?print:light;c.fillRect(-.9,5,1.8,16);c.fillRect(-1.4,22,2.8,2.5)
        if(m%2)ellipse(c,0,10,1.7,4,belt)
      }
      flower(c,25,24,8,print,belt,5)
    }else{
      c.rotate(j+k*3)
      c.lineWidth=.9;c.strokeStyle=belt
      c.beginPath();c.moveTo(-5,5);c.quadraticCurveTo(44,26,24,58);c.stroke()
      ellipse(c,21,18,10,4,print,.83)
      ellipse(c,24,12,9,3,light,-.26)
      const r=(k*j)%3?17:22
      flower(c,0,0,r,light,belt,6)
      for(let m=0;m<6;m++){
        c.rotate(PI/3)
        ellipse(c,0,-r*.53,1,r*.38,print)
        ellipse(c,0,-r*.25,1.35,1.35,belt)
      }
      flower(c,-20,21,10,print,belt,5)
      ellipse(c,-11,-27,1.8,4.2,belt,1.19)
    }
    c.restore()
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
    // Each of nine collars has a white lining, a contrasting silk fold,
    // a thread of metallic piping and a shadowed outside edge.
    palettes.forEach(([ground,print,belt,light],i)=>{
      const x=384,y=768+41*i
      ;['#fff1cc',light,ground,ground,belt,ground,'#421a31'].forEach((col,j)=>{
        c.fillStyle=col;c.fillRect(x+j*54,y,54,41)
      })
    })
    const tones=['#ffd3ad','#ffc298','#ffccac']
    tones.forEach((col,i)=>{
      const shade=c.createLinearGradient(0,1152,0,1536)
      shade.addColorStop(0,'#cf8065');shade.addColorStop(.43,col);shade.addColorStop(1,col)
      c.fillStyle=shade;c.fillRect(i*384,1152,384,384)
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
    collar:[panel(10,5,9),panel(10,5,9)],style:i,
    sleeves:[panel(10,14,i),panel(10,14,i)],fan:!isVendor&&i%3===0?panel(2,24,11):null
  })
  const geo=new T.BufferGeometry()
  geo.setIndex(indices)
  const xyz=new T.Float32BufferAttribute(positions,3)
  xyz.setUsage(T.DynamicDrawUsage)
  geo.setAttribute('position',xyz);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  for(const person of people) {
    for(const start of person.collar){
      for(let i=0;i<60;i++)geo.attributes.uv.setXY(start/3+i,(406+i%6*63)/1536,1-(788+41*person.style)/1536)
    }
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
      if(!painted&&mesh.instanceColor)mesh.instanceColor.needsUpdate=true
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
  [-2.53,-2.95,.89,'fan'],
  [2.60,-3.45,-.79,'look'],
  [2.91,-7.48,-2.52,'talk'],
  [-2.81,-10.06,.78,'fan'],
  [2.50,-8.09,.64,'talk'],
  [-2.54,-14.21,-2.60,'talk'],
  [2.77,-16.63,-.62,'fan'],
  [-2.91,-14.83,.59,'talk'],
  [-2.87,-21.07,-2.18,'look']
]
function dancer(surface,n,index,ball,cube,roll,shade,band,guest,shop,portrait){
  const person=surface.people[n],xyz=surface.xyz
  const [robe,flower,belt,contrast]=palettes[index]
  const boy=index%3===1
  const skin=['#ffd3ad','#ffc298','#ffccac'][index%3]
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
      const hang=(j===7?0:shop?.091:boy?.13:.21)*Math.sqrt(u)
      const width=j===7?.023:j===-2?.012:j===-1?.056:.078-.022*u
      for(let i=0;i<=14;i++){
        const a=tau*i/14
        const x=width*sin(a)
        const y=width*cos(a)
        const fall=(1-cos(a))*.5*hang
        set(xyz,k,mat,
          joint.x+x*radial.x+y*drape.x+side*.025*u,
          shop?Math.max(1.142,joint.y+y*drape.y-fall):joint.y+y*drape.y-fall,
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
  // Props are fixed to the raised hand, never drawn as floating signs.
  function offer(side,t){
    const x=wrist.x,y=wrist.y+.04,z=wrist.z+.048
    const red='#f13437',ivory='#fff1c9',gold='#ffc132',navy='#142052'
    const id=shop?.id??(guest?.[3]==='talk'?'candy':'wheel')
    if(['goldfish','ring','mole','tako','banana','yaki','cotton','candy','wheel'].includes(id)){
      const h=y+.19, cx=x+side*.045
      roll.link(mat,id==='goldfish'?red:'#b17031',a.set(x-.019*side,y-.08,z),
        (id==='goldfish'||id==='ring')?b.set(x+.024*side,h-(id==='ring'?.103:.085),z):b.set(cx,h,z),.009)
      if(id==='goldfish'||id==='ring'){
        const r=id==='ring'?.112:.09
        band.shape(mat,id==='ring'?'#ffc10e':red,cx,h,z,r,r,r,.03,.18*side)
        if(id==='goldfish'){
          roll.shape(mat,ivory,cx,h,z,.088,.003,.088,PI/2,0,-.18*side)
          band.shape(mat,'#ffbf59',cx,h,z+.007,.081,.081,.017,0,.18*side)
        }
      }else if(id==='mole'){
        roll.shape(mat,gold,cx,h,z,.057,.085,.057,0,0,PI/2+.20)
        for(const s of [-1,1])for(let j=0;j<4;j++)roll.shape(mat,red,
          cx+s*(.069+.014*j),h+s*(.014+.0028*j),z,.078,.005,.078,0,0,PI/2+.20)
      }else if(id==='tako'){
        for(let j=-1;j<=1;j++){
          const ax=cx+.01*j*side,ay=h+j*.053
          ball.shape(mat,'#ffad53',ax,ay,z,.03,.03,.03)
          ball.shape(mat,'#88291c',ax,ay+.014,z,.03,.019,.031)
          ball.shape(mat,ivory,ax,ay+.018,z+.02,.024,.003,.014,0,0,-.31)
        }
      }else if(id==='yaki'){
        cube.shape(mat,'#e8e4d6',cx,h,z,.123,.12,.011,0,0,-side*.22)
        for(let j=-1;j<=1;j++)cube.shape(mat,navy,cx+j*.032,h-j*.007*side,z+.007,.008,.061,.004,0,0,-side*.22)
      }else if(id==='cotton'||id==='banana'){
        if(id==='cotton')for(let j=0;j<9;j++){
          ball.shape(mat,j%2?'#ffc3e2':'#fdaed3',cx+.035*cos(j*2.3),h+.058*sin(j*2.3),
            z+.024*sin(j),.073,.078,.07)
        }else{
          ball.shape(mat,'#662e39',cx,h,z,.045,.118,.044,0,0,-side*.22)
          for(let j=0;j<9;j++){
            const u=(j-4)*.02
            cube.shape(mat,[ivory,'#8df3cf',red][j%3],cx+.21*side*u+.021*sin(j*2),h+u,z+.035,.007,.018,.006,0,0,j)
          }
        }
      }else if(id==='wheel'){
        for(let j=0;j<4;j++){
          const ang=t*3+j*PI/2
          ball.shape(mat,[red,ivory,gold,'#00cdc3'][j],cx+.054*cos(ang),h+.054*sin(ang),z,.079,.031,.012,0,0,ang+.56)
        }
        ball.shape(mat,gold,cx,h,z+.016,.02,.02,.02)
      }else{
        ball.shape(mat,'#ef1538',cx,h,z,.064,.067,.064)
        ball.shape(mat,ivory,cx-.027,h+.025,z+.052,.011,.015,.007)
      }
    }else if(id==='drink'){
      roll.shape(mat,'#45cfd3',x,y+.045,z,.042,.067,.042)
      ball.shape(mat,'#6cdfe2',x,y+.111,z,.042,.046,.042)
      roll.shape(mat,navy,x,y+.057,z,.044,.025,.044)
      roll.shape(mat,'#99eeee',x,y+.157,z,.023,.028,.023)
      roll.shape(mat,navy,x,y+.191,z,.03,.011,.03)
    }else if(id==='ice'){
      roll.shape(mat,'#43badd',x,y+.053,z,.077,.048,.077)
      roll.shape(mat,ivory,x,y+.094,z,.085,.009,.085)
      ball.shape(mat,ivory,x,y+.112,z,.079,.071,.077)
      ball.shape(mat,red,x,y+.143,z,.071,.047,.068)
      roll.shape(mat,ivory,x+.052,y+.166,z,.006,.084,.006,0,0,-.37)
    }else if(id==='lottery'||id==='shoot'){
      cube.shape(mat,id==='shoot'?navy:red,x,y+.085,z,.137,.13,.13)
      cube.shape(mat,gold,x,y+.085,z,.026,.132,.134)
      cube.shape(mat,gold,x,y+.099,z,.139,.025,.134)
      for(const s of [-1,1])ball.shape(mat,gold,x+s*.026,y+.166,z,.036,.016,.017,0,0,s*.46)
    }else{
      const r=id==='cans'?.068:.047
      ball.shape(mat,id==='cans'?red:ivory,x,y+r+.014,z,r,r,r)
      band.shape(mat,id==='cans'?ivory:red,x,y+r+.014,z,r,r,r*.54,1.27,.29,.75)
    }
  }
  function arm(side,pose,u,t,hello){
    const n=side>0?0:1
    let swing=0,wave=0
    const showing=shop?side!==shop.side:guest&&side===1&&guest[3]!=='fan'
    if(shop){
      // Behind the counter, keep the wrists high enough to clear the worktop.
      if(side===shop.side){
        wave=.18+.26*(1+cos(t*1.36))+.29*hello
        wrist.set(.303+.036*wave*sin(6*t),1.296+.16*wave,.241-.071*wave)
      }else{
        wrist.set(.315+.028*sin(t*1.56),1.267+.019*cos(3*t)+.036*hello,.235)
      }
    }else if(guest){
      const gesture=.5+.5*sin(t*2.3)
      if(showing){
        wrist.set(.209,1.002+.063*gesture,.251)
      }else if(guest[3]==='fan'&&side===1){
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
    fore.subVectors(wrist,elbow).normalize()
    // A rounded taper under the sleeve joins the moving palm without a flat cap.
    a.copy(elbow).lerp(wrist,.43)
    b.copy(wrist).addScaledVector(fore,.028)
    ball.link(mat,skin,a,b,.032,.03)
    ball.shape(mat,skin,wrist.x,wrist.y,wrist.z,.026,.028,.026)
    if(showing){
      offer(side,t)
      ball.shape(mat,skin,wrist.x,wrist.y+.024,wrist.z+.03,.039,.042,.042)
      for(let i=0;i<4;i++){
        ball.shape(mat,skin,wrist.x-side*.008,wrist.y+i*.014,wrist.z+.062,.028+.004*Math.sin(i),.0108,.014,0,0,side*.075)
      }
      ball.shape(mat,skin,wrist.x-side*.031,wrist.y+.036,wrist.z+.039,.014,.028,.015,.67)
      return
    }
    if(shop){
      // Rotate palm and phalanges together from a relaxed cup to a wave.
      const tilt=wave*.32*sin(t*6),pitch=(1-wave)*1.44
      const tx=(x,y,z,out)=>{
        const v=y*cos(pitch)-z*sin(pitch)
        return out.set(wrist.x+x*cos(tilt)-v*sin(tilt),
          wrist.y+x*sin(tilt)+v*cos(tilt),wrist.z+y*sin(pitch)+z*cos(pitch))
      }
      tx(0,.039,0,joint)
      ball.shape(mat,skin,joint.x,joint.y,joint.z,.039,.055,.022,pitch,0,tilt)
      for(let j=0;j<4;j++){
        const len=[.052,.066,.071,.064][j],x=(j-1.5)*.017*-side
        const spread=x*(1.09+.32*wave)
        tx(x,.064,0,a)
        tx((spread+x)*.5,.068+len*.57,.004,b)
        tx(spread,.069+len,.006+(1-wave)*.015,joint)
        roll.link(mat,skin,a,b,.0101)
        roll.link(mat,skin,b,joint,.0096)
        ball.shape(mat,skin,joint.x,joint.y,joint.z,.0096,.0098,.0096)
        ball.shape(mat,skin,b.x,b.y,b.z,.0106,.0106,.0106)
      }
      tx(-.016*side,.018,0,a);tx(-.053*side,.072,.014,b)
      ball.link(mat,skin,a,b,.015)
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
  // Folded lapels follow the chest, broadening over the shoulder and
  // tucking under the obi. One continuous strip per fold, no tube joints.
  function lapel(side,k){
    for(let j=0;j<10;j++){
      const p=j/9, u=side===1?p:p*2.14
      const x=side*.091*(1-u)
      const y=1.351-.125*u-(u>1&&boy?(u-1)*.04:0)
      const z=u<=1?.067+.098*(1-(1-u)**2):.165-.042*(u-1)**1.26
      for(let i=0;i<6;i++){
        const dx=(i-1.5)*.009
        set(xyz,k,mat,x+side*dx,y-.6*dx,z+.005*sin(PI*i/5)-(u<1?1-u:u-1)*dx*.44+(side<0?.008:0))
        k+=3
      }
    }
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
      lapel(side,person.collar[side>0?0:1])
      roll.shape(mat,flower,0,.965+side*(boy?.057:.095),0,.191,.005,.156)
      ball.shape(mat,belt,side*.022,.961,.161,.024,.013,.008,0,0,side*.4)
    }
    cube.shape(mat,belt,0,.977,-.19,.078,.131,.082,.18)
    roll.shape(mat,skin,0,1.36,0,.057,.09,.059)
    let k=person.neck
    for(let j=0;j<3;j++){
      const u=j*.5
      for(let dx=-1;dx<=1;dx++){
        set(xyz,k,mat,dx*.09*u,1.226+u*.128,.157-u*u*.1-(1-Math.abs(dx))*.009*u*u)
        k+=3
      }
    }
  }
  function foot(side,period,bob,walking) {
    // Each foot plants for half a stride. Its rearward local motion cancels
    // the body's forward travel while planted.
    const part=(period*.5+(side>0?.5:0))%1
    const lift=part>.5?.091*walking*sin((part-.5)*tau):0
    const z=.037*side*(1-walking)+walking*(part<.5?.12-part*.48:-.12*cos((part-.5)*tau))
    const x=.08*side,base=lift-bob
    roll.link(mat,skin,a.set(x,.253,z*.54),b.set(x,base+.064,z),.037)
    cube.shape(mat,'#49302c',x,base+.024,z+.049,.103,.031,.227,lift*.4)
    ball.shape(mat,skin,x,base+.06,z+.05,.048,.032,.107)
    for(const s of [-1,1]){
      roll.link(mat,hair,a.set(x+s*.043,base+.068,z+.019),b.set(x,base+.087,z+.121),.011)
    }
  }
  return (time,current,age)=>{
    const hello=shop&&current===shop.id&&age<2.3?sin(PI*age/2.3):0
    const period=time/beat+index*.025
    const pos=period%16,pose=Math.floor(pos),fraction=pos-pose
    const u=.5-.5*cos(fraction*PI),phase=period*PI
    const angle=index*tau/9+time*.096
    const t=time*(1+.035*index)+index*1.72
    // Visitors with pinwheels take a few steps between two stalls, slowing
    // into a turn at either end. Keep the central walking lane clear.
    const stroll=guest?.[3]==='look', turn=time*.30+index*1.15
    const walking=stroll?Math.abs(cos(turn)):guest||shop?0:1
    const gait=stroll?time*2.13:period
    const sway=(guest||shop)?.15*sin(t)+.38*walking*sin(gait*PI):sin(phase)
    const bob=.019*walking*(1-cos(gait*tau))
    const radius=4+.049*sway
    if(shop){
      root.position.set(shop.x+shop.side*.46,0,shop.z+14+.032*sin(t))
      root.rotation.set(.014*cos(t*1.3)+.036*hello,-shop.side*PI/2+.045*sin(t*.9),.018*cos(t*.83),'YXZ')
    }else if(guest){
      root.position.set(guest[0],bob*root.scale.y,guest[1]+14+(stroll?1.72*sin(turn):0))
      const heading=stroll?Math.atan2(-.23*Math.sign(guest[0]),cos(turn)):guest[2]
      root.rotation.set(0,heading+.028*sin(t),0)
    }else{
      root.position.set(radius*sin(angle),bob*root.scale.y,radius*cos(angle))
      root.rotation.set(0,angle+PI/2+.11+.12*sin(phase*.5),0)
    }
    root.updateMatrix()
    shade.shape(mat,0xffffff,0,.005-bob,0,.44,.44,1,-PI/2)
    foot(-1,gait,bob,walking);foot(1,gait,bob,walking)
    clothes(sway)
    head.position.set(.012*sway,1.512,.014)
    head.rotation.set(.036*cos(phase*2),.16*sin(phase*.5)+.12,.066*sway)
    if(guest)head.rotation.set((guest[3]==='look'?.23:.03)+.057*sin(t*2.12),.117*sin(t),.041*sin(t*.8))
    if(shop)head.rotation.set(.011+.036*sin(t*1.4)+.052*hello,.086*sin(t*.8),.054*sin(t*.7)+shop.side*.063*hello)
    head.scale.setScalar(boy?1.047:1.085)
    head.updateMatrix();h.multiplyMatrices(mat,head.matrix)
    portrait(h,time)
    arm(-1,pose,u,t,hello);arm(1,pose,u,t,hello)
  }
}

export async function makeDancers(scene,camera) {
  const parade=new T.Group()
  parade.position.z=-34;parade.name='盆踊りの輪';scene.add(parade)
  parade.userData.radius=5.5
  const street=new T.Group()
  street.position.z=-14;street.name='夜店の来場者';scene.add(street)
  street.userData.radius=14
  const cast=await portraits(camera)
  const map=atlas()
  const cloth=new T.MeshLambertMaterial({map,emissiveMap:map,emissive:0x898389,side:T.DoubleSide})
  const skin=new T.MeshLambertMaterial({emissive:0x291015})
  // A warm fill for hands and neck softens the very dark backs of jointed
  // fingers. Props, clogs and sashes use the same batch but keep their shading.
  skin.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      if(diffuseColor.r > .91 && diffuseColor.g > .51 && diffuseColor.b > .28)
        outgoingLight = mix(outgoingLight, diffuseColor.rgb * vec3(1.,.86,.82), .6);
      #include <opaque_fragment>`)
  }
  const floor=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:canvas(64,c=>{
    const g=c.createRadialGradient(32,32,2,32,32,32)
    g.addColorStop(0,'#1b0d13c9');g.addColorStop(1,'#19051a00')
    c.fillStyle=g;c.fillRect(0,0,64,64)
  })})
  const shoe=new T.BoxGeometry(1,1,1),shadow=new T.PlaneGeometry(2,2)
  function collection(parent,visitors,shops,styles=[0,1,2,3,4,5,6,7,8]){
    const surf=surface(parent,cloth,styles,!!shops)
    const parts=[
      batch(parent,visitors?new T.SphereGeometry(1,8,5):new T.SphereGeometry(1,10,7),skin,shops?280:240),
      batch(parent,shoe,skin,90),
      batch(parent,new T.CylinderGeometry(1,1,2,visitors?9:12),skin,220),
      batch(parent,shadow,floor,9),
      batch(parent,new T.TorusGeometry(1,.10,6,32),skin,12)
    ]
    const people=styles.map((style,i)=>dancer(surf,i,style,...parts,visitors?.[i],shops?.[i],cast(parent,style,i+1,shops?{...shops[i],rowId:booths.indexOf(shops[i])}:null)))
    return (t,current,age)=>{
      for(const b of parts)b.start()
      for(const step of people)step(t,current,age)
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
    return {group,shops,step:collection(group,null,shops,side?[4,3,2,1,5,8,7]:[5,4,7,2,1,4,3])}
  })
  let lastVisit=-1,lastStaff=-1,lastShop
  function animate(time,current,age){
    parade.visible=!current||current==='bon'||current==='fire'
    if(parade.visible)dance(time)
    street.visible=!current||current==='bon'
    if(street.visible&&(time<lastVisit||time-lastVisit>=1/24)){visit(time);lastVisit=time}
    if(lastShop!==current||time<lastStaff||time-lastStaff>=1/30){
      for(const {group,shops,step} of staff){
        group.visible=!current||shops.some(shop=>shop.id===current)
        if(group.visible)step(time,current,age)
      }
      lastStaff=time;lastShop=current
    }
  }
  animate(0)
  return animate
}
