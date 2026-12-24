import * as T from './vendor/three.module.min.js'
import {approach,illumination,river,drapes,taiko} from './approach.mjs?v=12'
import {booths,lane,lookup} from './festival.mjs'
import {rand,texture,shade,haze,lamp,wood,sign,ticket,sky,pavement,tree} from './materials.mjs?v=12'
import {aprons,danceLights,lattice,sidePanel} from './miyabi.mjs?v=14'
import {makeDancers} from './dance.mjs?v=14'
import {pond} from './shoal.mjs?v=7'
import {evening} from './evening.mjs?v=7'
import {stockroom} from './stalls.mjs?v=9'
import {kitchenDisplay} from './market.mjs?v=9'
import {createNight} from './night.mjs?v=14'
import {fieldDanceTime} from './sound.mjs?v=14'

const PI=Math.PI,half=PI/2,tau=2*PI
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const dist=(x,z)=>Math.hypot(x,z)
const delta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
const vec=(x,y,z)=>new T.Vector3(x,y,z)

// Batch static objects by shape and material. Interactive volumes stay separate.
function build(scene,lights){
  const footprints=[]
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
  const cloth=aprons(),screen=lattice(),sideCloth=sidePanel()
  const flame=new T.MeshBasicMaterial({map:sprite,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.77})
  flame.onBeforeCompile=shader=>{
    shader.uniforms.danceLight=lights.glow
    shader.vertexShader='uniform float danceLight;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      vec4 mvPosition = modelViewMatrix * instanceMatrix[3];
      float scale = instanceMatrix[3].z < -29. ? .92+danceLight*.61 : 1.;
      mvPosition.xy += position.xy * length(instanceMatrix[0].xyz) * scale;
      gl_Position = projectionMatrix * mvPosition;`)
  }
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
    part(g,plane,flame,x,y,z,w*3.3,w*3.3,w*3.3)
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
        if(n===12&&i%2===1){
          // Small mizuhiki knots and tassels only on the cross-street cords.
          const baseY=y-size*1.47
          part(base,rod,'#d9311e',x,baseY-.1,z,.034,.2,.034)
          for(const d of [-1,1])part(base,hoop,gold,x+d*.041,baseY-.065,z,.41,.28,.52,0,0,d*.43)
          part(base,bead,ivory,x,baseY-.133,z,.043,.051,.043)
          for(const d of [-1,1])part(base,rod,'#d12c33',x+.014*d,baseY-.217,z,.024,.118,.024,0,0,d*.11)
        }
      }
      last=p
    }
  }
  function target(g,b,x,y,z,w,h,d){
    const obj=new T.Mesh(cube,new T.MeshBasicMaterial({side:T.DoubleSide}))
    g.add(obj);obj.position.set(x,y,z);obj.scale.set(w,h,d)
    obj.userData.id=b.id;obj.visible=false;clickable.push(obj)
  }
  const hoop=new T.TorusGeometry(.1,.011,6,28)
  const inlay=shade(texture(480,540,c=>{
    const ink=c.createLinearGradient(0,0,0,540)
    ink.addColorStop(0,'#432047');ink.addColorStop(.42,'#183054');ink.addColorStop(1,'#0e6268')
    c.fillStyle=ink;c.fillRect(0,0,480,540)
    c.strokeStyle='#ffd783';c.lineWidth=4;c.strokeRect(4,4,472,532)
    c.strokeStyle='#ffec9a';c.lineWidth=1;c.strokeRect(12,12,456,516)
    for(let i=0;i<3;i++)for(let j=0;j<24;j++){
      const a=j*PI/12,x=[91,377,223][i],y=[116,181,330][i]
      c.strokeStyle=['#fa9188','#ffc366','#8ee9de'][i]
      c.beginPath();c.moveTo(x+22*Math.sin(a),y+22*Math.cos(a))
      c.lineTo(x+(j%2?58:75)*Math.sin(a),y+(j%2?58:75)*Math.cos(a));c.stroke()
    }
    for(let j=0;j<4;j++)for(let i=0;i<8;i++)for(let r=12;r<=31;r+=6){
      c.strokeStyle='#93ffff55';c.beginPath()
      c.arc((i+(j%2)*.5)*64,433+j*28,r,PI,2*PI);c.stroke()
    }
    c.textAlign='center';c.fillStyle='#ffedb1';c.font='bold 36px Matsuri,serif'
    c.fillText('宵 ま つ り',240,68)
  }))
  const shadow=shade(texture(128,128,c=>haze(c,64,64,64,64,'#100813ff')),{transparent:true,depthWrite:false})
  const gold=shade(null,{color:'#ffce69'}),ivory=shade(null,{color:'#fff0ad'})
  const stock=stockroom({part,box,flat,light,bulb,rod,timber,ivory,gold,shadow})
  const meals=kitchenDisplay({box,flat,part,rod,bulb,ivory,gold,shadow})
  function stall(b,index){
    const g=new T.Group()
    // Keep a conservative margin for flags, lamps, contact shadows and the
    // overhang of the roof. The raycast volumes are never culled.
    g.userData.stallBit=1<<index
    footprints.push(new T.Box3().setFromCenterAndSize(vec(b.x,1.55,b.z),vec(5.2,3.8,6.1)))
    g.position.set(b.x,0,b.z);g.rotation.y=-b.side*half
    base.add(g)
    const red=index%3===0,main=b.color
    // The back wall, stock, staff and counter occupy different depth planes.
    box(g,'#3c1525',0,1.4,-1.55,4.3,2.8,.12)
    stock(g,b,index)
    // Cloth clears the fascia (front z=.77) and the post collars (.7755).
    // Keeping the hem off the paving also avoids flicker at glancing angles.
    box(g,'#28131e',0,.432,.42,4.12,.828,.70)
    flat(g,cloth,0,.432,.79,4.1,.814)
    box(g,timber,0,.908,.25,4.24,.13,1.19)
    box(g,'#df8e50',0,.947,.84,4.19,.026,.032)
    box(g,'#451726',0,.985,.233,4.16,.06,1.14)
    box(g,main,0,3.109,-.3,4.31,.09,3.35,.091)
    box(g,timber,0,2.963,1.248,4.38,.089,.104)
    box(g,gold,0,2.964,1.305,4.34,.017,.019)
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
      flat(g,screen,f*2.052,1.522,-.542,2.36,1.41,0,-f*half)
      if(index<2||index>=12){
        const outer=index<2?b.side:-b.side
        if(f===outer)flat(g,sideCloth,f*2.147,1.495,-.729,2.55,2.624,0,f*half)
      }
      for(const y of [.156,.743,1.941,2.78]){
        box(g,'#492129',2.043*f,y,-.481,.128,.054,2.533)
        box(g,gold,2.043*f,y,.798,.089,.029,.011)
      }
      for(const z of [.72,-1.26]) {
        box(g,timber,f*2.04,1.48,z,.082,2.96,.082)
        for(const y of [.83,1.99,2.68])box(g,'#c09156',f*2.04,y,z,.111,.072,.111)
      }
      connect(g,timber,[f*2.04,2.05,.7],[f*2.04,2.68,1.31],.061)
      connect(g,'#4b241d',[f*1.77,2.44,1.17],[f*1.77,2.01,1.17],.016)
      light(g,f*1.77,1.88,1.16,.412,!red)
      box(g,ivory,f*1.14,2.22,.49,.53,.058,.066)
    }
    flat(g,ticket(b.cost),b.side*(b.kind==='food'?1.64:1.24),1.19,.694,.565,.32,-.18)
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
    if(b.kind==='food')meals(g,b.id)
    if(b.id==='goldfish'){
      box(g,'#107f94',0,1.029,.214,3.16,.158,.94)
      for(const s of [-1,1]){
        box(g,'#4ab8cb',0,1.091,.214+s*.45,3.11,.138,.043)
        box(g,'#bef4e8',0,1.16,.214+s*.45,3.12,.012,.046)
        box(g,'#44b4c9',s*1.529,1.09,.214,.065,.131,.94)
      }
    } else if(b.id==='tako'||b.id==='yaki'){
      box(g,'#272334',-.28,1.043,.206,2.16,.102,.86)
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
    } else if(b.id==='pong'){
      for(let j=-3;j<=3;j++){
        const x=j*.29
        part(g,rod,j===0?'#ea9816':j%2?'#bf2a31':'#0d7483',x,1.117,.035,.245,.222,.245)
        for(const y of [1.044,1.188])part(g,rod,gold,x,y,.035,.249,.009,.249)
        for(let k=0;k<5;k++)part(g,bulb,ivory,x+.03*Math.sin(k*tau/5),1.117+.03*Math.cos(k*tau/5),.156,.027,.051,.01,0,0,-k*tau/5)
        part(g,bulb,gold,x,1.117,.162,.023,.023,.01)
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
        box(g,'#411e22',i*.86+.086,1.082,.701,.115,.123,.028,0,.25)
        for(let k=0;k<2;k++)box(g,gold,i*.86+.04+k*.028,1.082,.53+.108*k,.107,.118,.016,0,.25)
        for(let j=-1;j<=1;j++){
          part(g,rod,'#d79349',i*.86+.261+j*.059,1.052,.28,.049,.074,.048)
          part(g,rod,'#ecba70',i*.86+.261+j*.059,1.09,.28,.052,.013,.052)
        }
        part(g,rod,'#291c27',i*.86-.132,1.098,-.136,.06,.558,.06,half,.25)
      }
    } else if(b.id==='smart'){
      for(let i=-1;i<=1;i++){
        // All pins, rails and cups share the inclination of the board.
        const table=new T.Group()
        g.add(table);table.position.set(.88*i,1.168,.149);table.rotation.x=.205
        box(table,timber,0,0,0,.83,.15,.916)
        flat(table,inlay,0,.079,0,.737,.818,-half)
        for(const d of [-1,1]){
          box(table,'#942e21',d*.387,.086,0,.044,.069,.916)
          box(table,gold,d*.387,.123,0,.018,.008,.909)
        }
        for(let j=0;j<5;j++)for(let k=0;k<4-(j%2);k++){
          const x=.16*(k-1.5+.5*(j%2)),z=-.224+j*.118
          part(table,rod,'#c88d4f',x,.103,z,.019,.054,.019)
          part(table,bulb,ivory,x,.129,z,.029,.015,.029)
        }
        for(const d of [-1,1]){
          part(table,rod,'#d9382d',d*.224,.104,-.05,.106,.046,.106)
          part(table,rod,gold,d*.224,.129,-.05,.086,.006,.086)
          part(table,rod,'#d83120',d*.224,.134,-.05,.054,.008,.054)
          part(table,bulb,'#effdff',.052*d,.108,.192*d,.061,.061,.061)
        }
        for(let j=-2;j<=2;j++){
          part(table,rod,gold,j*.138,.084,.326,.1,.006,.1)
          part(table,rod,'#130d2a',j*.138,.089,.326,.085,.007,.085)
        }
      }
    }else if(b.id==='lottery'){
      for(let j=-2;j<3;j++){
        const x=j*.288
        box(g,['#bf3740','#14315c','#22736b'][Math.abs(j)],x,1.112,.09,.246,.18,.294)
        box(g,gold,x,1.114,.24,.036,.184,.01)
        box(g,ivory,x,1.205,.09,.035,.012,.306)
        box(g,gold,x,1.206,.088,.252,.015,.029)
        for(const d of [-1,1])part(g,bulb,'#ffb224',x+.046*d,1.235,.084,.116,.048,.045,0,0,d*.46)
        part(g,bulb,gold,x,1.23,.09,.044,.042,.052)
        connect(g,'#ffcf77',[x,1.211,.077],[x*.6,1.025,.694],.012)
        part(g,bulb,'#bf4031',x*.6,1.055,.694,.049,.065,.053)
      }
    }else if(b.id==='ring'){
      for(let i=0;i<6;i++){
        const x=i*.23-.63,h=.14+.24*rand()
        part(g,rod,[main,'#ffcb52','#fde0cf','#3ca6b6'][i%4],x,1.013+h*.5,0,.145,h,.145)
        part(g,rod,gold,x,1.03+h,0,.09,.035,.09)
        part(g,rod,'#f4c974',x,1.014+h-.026,0,.148,.015,.148)
        for(const d of [-1,1])part(g,bulb,'#301731',x+d*.031,1.014+h-.071,.066,.015,.026,.012)
        part(g,bulb,'#dc3520',x,1.014+h-.095,.072,.037,.013,.012)
        if(i%2===1)part(g,hoop,i===3?'#eb342a':ivory,x,1.032,.303,1,1,1,half)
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
  const clothDrum=drapes(),drumhead=taiko()
  const g=new T.Group();base.add(g);g.position.z=-34
  target(g,lookup('bon'),0,2.6,0,5,5.5,5)
  box(g,'#67141b',0,1.35,0,4,2.7,4)
  box(g,timber,0,2.69,0,4.6,.19,4.6)
  for(let i=0;i<4;i++){
    const face=new T.Group();g.add(face);face.rotation.y=i*half
    flat(face,clothDrum,0,1.34,2.035,3.97,2.63)
    for(const d of [-1,1]){
      box(face,gold,d*1.922,1.34,2.069,.023,2.25,.024)
      for(let j=0;j<3;j++)box(face,gold,d*1.937,.31+j*1.071,2.09,.12,.11,.054)
    }
    box(face,timber,0,.089,2.055,4.12,.153,.064)
    box(face,gold,0,.176,2.055,4.08,.018,.054)
    for(let j=0;j<8;j++){
      box(face,'#b22a12',-2+.55*j,3.16,2.064,.064,.86,.08)
      light(face,-1.88+j*.54,4.89,2.235,.41,j%2===0)
    }
    box(face,'#b42b17',0,3.6,2.06,4.36,.09,.1)
    box(face,gold,0,3.652,2.06,4.375,.017,.115)
    box(face,gold,0,2.71,2.312,4.582,.036,.026)
    for(const d of [-1,1]){
      box(face,'#83172b',1.814*d,3.214,2.126,.348,.839,.054)
      box(face,gold,1.814*d,3.214,2.16,.223,.223,.024,0,0,PI/4)
      box(face,'#cd3923',1.814*d,3.214,2.181,.17,.17,.02,0,0,PI/4)
      for(let j=0;j<5;j++)part(face,bead,ivory,1.814*d+.066*Math.sin(j*tau/5),3.214+.066*Math.cos(j*tau/5),2.2,.055,.076,.024,0,0,-j*tau/5)
    }
    box(face,timber,-2,2.65,2,.145,5.3,.145)
    flat(face,sign(lookup('bon')),0,2.229,2.11,3,.64)
  }
  part(g,houseRoof,'#233055',0,5.87,0,5.7,1.38,5.7)
  for(let i=0;i<5;i++){
    const width=5.821-i*.55
    part(g,houseRoof,'#8d2b23',0,5.31+i*.25,0,width,.061,width)
    box(g,gold,0,5.305+i*.25,0,width,.025,width)
  }
  box(g,timber,0,5.23,0,5.78,.148,5.78)
  part(g,rod,'#942d18',0,3.98,0,1.54,1.65,1.54,half)
  part(g,rod,'#f7d8a7',0,3.98,.82,1.45,.058,1.45,half)
  for(const s of [-1,1]){
    flat(g,drumhead,0,3.98,s*.864,1.496,1.496,0,s<0?PI:0)
    for(let j=0;j<3;j++)part(g,rod,j===1?'#eec56c':'#4e2126',0,3.98,s*(.705+j*.049),1.59,.039,1.59,half)
  }
  part(g,bulb,gold,0,6.73,0,.38,.43,.38)
  const f=new T.Group();base.add(f);f.position.set(5.6,0,-34);f.rotation.y=-.6
  f.userData.stallBit=1<<footprints.length
  footprints.push(new T.Box3().setFromCenterAndSize(vec(5.6,1.8,-34),vec(5.5,4,4.5)))
  for(const v of [-1,1]){
    box(f,timber,1.98*v,1.84,0,.117,3.68,.117)
    light(f,v*1.64,2.345,0,.49,true)
  }
  box(f,timber,0,3.55,0,4.5,.146,.16)
  flat(f,sign(lookup('fire')),0,3.08,.05,4.01,.86)
  target(f,lookup('fire'),0,1.75,0,4.3,3.7,1.7)
  for(const d of [-1,1]){
    rope([d*2,5.3,-36.2],[d*9.75,4.75,-38.45],11,1.18,.332)
    box(base,timber,d*9.75,2.413,-38.45,.122,4.826,.122)
    box(base,gold,d*9.75,4.859,-38.45,.142,.093,.142)
  }
  for(let i=0;i<16;i++){
    const x=-15+i*2
    box(base,timber,x,.62,-39,.109,1.24,.109)
    light(base,x,1.48,-39,.38,i%2===0)
  }
  box(base,timber,0,1,-39,30,.12,.12)
  const wind=approach({base,box,flat,part,connect,light,timber,ivory,gold,shadow})
  const stones=pavement(illumination(),wind,lights)
  flat(base,stones,0,0,-2.62*lane,11.95,lane*12.24,-half)
  for(const s of [-1,1])flat(base,stones,8.015*s,0,-33.347,4.08,11.046,-half)
  flat(base,'#352932',0,-.02,-7.987,12.35,39.674,-half)
  const water=river(wind)
  flat(base,water,0,-.27,-49.113,92,20.34,-half)
  for(const d of [-1,1])flat(base,water,d*27.128,-.27,-11.46,54.966,42.06,-half,0,-d*half)
  flat(base,shade(null,{color:'#112039'}),0,-.4,0,160,160,-half)
  part(base,new T.CylinderGeometry(86,86,123,60,1,true),sky(),0,19,0,1,1,1)
  for(let i=0;i<78;i++){
    const x=rand()>.5?1:-1
    const z=rand()*55-44
    const h=6+rand()*7
    const tx=x*(10.9+rand()*4)
    if(z>2||z< -28){
      // Tree-covered spits rise above the water level outside the fence.
      box(base,'#14212b',tx,-.148,z,2.718,.347,2.512,0,z*.83)
    }
    flat(base,leaves,tx,h*.5,z,.74*h,h,0,-x*(.1+rand()*.85))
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
  const drawGroups=[]
  base.updateMatrixWorld(true)
  for(const {geo,m,list} of batches.values()){
    const mesh=new T.InstancedMesh(geo,m,list.length)
    list.forEach(({obj,color},i)=>{
      mesh.setMatrixAt(i,obj.matrixWorld)
      if(color)mesh.setColorAt(i,new T.Color(color))
    })
    // Keep the original transforms and colours grouped by stall. Compact a
    // batch only when a stall crosses the frustum, never per individual prop.
    const spans=[]
    list.forEach(({obj},i)=>{
      let root=obj
      while(root.parent&&root.parent!==base)root=root.parent
      const bit=root.userData.stallBit||0
      if(i&&spans.at(-1).bit===bit)spans.at(-1).count++
      else spans.push({bit,start:i,count:1})
    })
    if(spans.some(s=>s.bit)){
      mesh.computeBoundingSphere()
      const matrices=mesh.instanceMatrix.array.slice(),colors=mesh.instanceColor?.array.slice()
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      mesh.instanceColor?.setUsage(T.DynamicDrawUsage)
      drawGroups.push(mask=>{
        let count=0
        for(const {bit,start,count:n} of spans){
          if(bit&&!(bit&mask))continue
          mesh.instanceMatrix.array.set(matrices.subarray(start*16,(start+n)*16),count*16)
          if(colors)mesh.instanceColor.array.set(colors.subarray(start*3,(start+n)*3),count*3)
          count+=n
        }
        mesh.count=count
        mesh.visible=!!count
        mesh.instanceMatrix.needsUpdate=true
        if(colors)mesh.instanceColor.needsUpdate=true
      })
    }
    scene.add(mesh)
  }
  const frustum=new T.Frustum(),clip=new T.Matrix4()
  let lastMask=(1<<footprints.length)-1
  function cull(camera,show=false){
    camera.updateMatrixWorld()
    frustum.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    let mask=0
    // The two end banners fall between the stage camera and the dancers.
    if(!show)for(let i=0;i<footprints.length;i++)if(frustum.intersectsBox(footprints[i]))mask|=1<<i
    if(mask===lastMask)return
    for(const fill of drawGroups)fill(mask)
    lastMask=mask
  }
  // Non-rendered interaction volumes are kept outside the renderer.
  return {clickable,wind,cull}
}

export async function createWorld(canvas){
  const context=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'})
  if(!context)throw Error('3D描画に対応していません')
  const renderer=new T.WebGLRenderer({canvas,context,antialias:true})
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(65,1,.045,140)
  scene.background=new T.Color('#030724')
  scene.fog=new T.FogExp2('#283054',.018)
  scene.add(new T.HemisphereLight(0xfff1db,0xb9949d,1.6))
  const sun=new T.DirectionalLight(0xffd297,2.1)
  sun.position.set(5,10,6);scene.add(sun)
  const lights=danceLights(scene)
  const {clickable:places,wind,cull}=build(scene,lights),swim=pond(scene,lookup('goldfish'))
  const dance=await makeDancers(scene,camera),night=createNight(scene),air=evening(scene)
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
    const time=fieldDanceTime(clock)
    lights.step(time,z,false)
    dance(time,undefined,undefined,clock)
    night(clock);air(clock);wind.value=clock;cull(camera);renderer.render(scene,camera)
  }
  // Off-axis projection keeps the counter and the host in the part of the
  // screen not covered by the receipt. Never move the walking camera state.
  function stage(id,rect,dt,time){
    resize()
    if(!width||!height)return
    clock+=dt
    const b=lookup(id),rh=Math.max(1,rect.height),rw=Math.max(1,rect.width)
    // Changing songs may seek the audio clock. Keep the camera and unrelated
    // animation on wall time while the parade and the stage follow the music.
    const t=time??fieldDanceTime(clock)
    let field
    if(b.kind==='show'){
      const isFire=id==='fire',a=.2*Math.sin(clock*.32)
      if(isFire){
        camera.position.set(2.7,1.49,-29)
        camera.lookAt(5.6,3.48,-34)
      }else{
        camera.position.set(8.31*Math.sin(a),2.55+.17*Math.cos(clock*.43),8.31*Math.cos(a)-34)
        camera.lookAt(0,1.485,-34)
      }
      field=Math.max(49,53*Math.min(1.45,rh/rw))
    }else{
      const pan=.19*Math.sin(clock*.5)
      // Pull back enough to keep both the chef and counter in the frame.
      if(b.id==='smart')camera.position.set(b.x-b.side*2.26,2.05,b.z+pan*.62)
      else if(b.kind==='food')camera.position.set(b.x-b.side*2.46,1.90,b.z+pan*.75)
      else camera.position.set(b.x-b.side*1.83,1.59,b.z+pan+.072)
      camera.lookAt(b.x,1.435,b.z)
      const visible=Math.max(1.14,1.35*rh/rw)
      field=2*Math.atan(visible/(2*2.29))*180/PI
    }
    camera.fov=field
    // The closest banners are culled explicitly. A nearer clip plane keeps
    // the paving continuous below the game overlay on portrait phones.
    camera.near=id==='bon'?.72:.045
    camera.setViewOffset(rw,rh,-rect.left,-rect.top,width,height)
    if(id==='goldfish')swim(clock)
    lights.step(t,camera.position.z,id==='bon')
    dance(t,id,clock-greetedAt,clock)
    night(clock);air(clock);wind.value=clock;cull(camera,id==='bon');renderer.render(scene,camera)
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
