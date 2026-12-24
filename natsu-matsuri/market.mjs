import * as T from './vendor/three.module.min.js'
import {texture,shade} from './materials.mjs?v=9'

// The counter samples use the same colours and garnishes as the cooking games.
// Shapes are emitted into world.mjs's static batches. There are no per-item
// meshes, lights, animation callbacks or render targets.
export function kitchenDisplay({box,flat,part,rod,bulb,ivory,gold,shadow}){
  const {PI,sin,cos}=Math,half=PI/2
  const tin='#93b6c8',cream='#fff1d6',ink='#2d1621'
  const hues=['#ff3e59','#149de8','#44bb79']
  let seed=41791
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const rim=new T.CylinderGeometry(.5,.5,1,24)
  const cup=new T.CylinderGeometry(.50,.315,1,24)
  const disk=(g,col,x,y,z,w,h)=>part(g,rim,col,x,y,z,w,h,w)
  function badge(text){
    return shade(texture(144,144,c=>{
      c.fillStyle='#fff5da'
      c.beginPath();c.arc(72,72,66,0,PI*2);c.fill()
      c.strokeStyle='#10517a';c.lineWidth=6;c.stroke()
      c.fillStyle='#125985';c.textAlign='center';c.textBaseline='middle'
      c.font='bold 98px Matsuri,serif';c.fillText(text,72,76)
    }),{alphaTest:.45})
  }
  const iceMark=badge('氷'),drinkMark=badge('涼')
  const dots=['#ff597d','#ffd94d','#f1edcd','#65c9f8','#adff6a']
  // A fixed grain layer makes the syrup break up along the snow line.
  const snow=new T.SphereGeometry(.5,48,26)
  const pos=snow.attributes.position
  const colors=[]
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),s=1+.035*sin(137*x+73*y)*cos(91*z)
    pos.setXYZ(i,x*s,y*s,z*s)
    const q=.7+rand()*.3
    colors.push(q,q,q)
  }
  snow.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const frost=new T.MeshLambertMaterial({vertexColors:true,emissive:'#877375'})
  // Tube geometry for the noodles is baked once, including per-strand colours.
  function yakisoba(){
    const xyz=[],norm=[],color=[],indices=[]
    for(let k=0;k<70;k++){
      const x=rand()*1.27-.753,z=rand()*.36+.045
      const path=[]
      const height=(1-Math.abs(x)*1.19)*.114+rand()*.056
      for(let i=0;i<8;i++)path.push(new T.Vector3(
        x+.39*sin(i*.75+2*k)*(.6+.4*rand()),1.118+height*(.8+.3*sin(k+i*2)),z+.103*cos(i+k)*1.35))
      const geo=new T.TubeGeometry(new T.CatmullRomCurve3(path),24,.011,5)
      const base=xyz.length/3
      xyz.push(...geo.attributes.position.array)
      norm.push(...geo.attributes.normal.array)
      const tint=new T.Color(['#c76421','#f2a338','#eca542','#af511b','#e3872c'][k%5])
      for(let i=0;i<geo.attributes.position.count;i++)color.push(tint.r,tint.g,tint.b)
      for(const index of geo.index.array)indices.push(base+index)
    }
    const noodles=new T.BufferGeometry()
    for(const [name,arr] of [['position',xyz],['normal',norm],['color',color]])noodles.setAttribute(name,new T.Float32BufferAttribute(arr,3))
    noodles.setIndex(indices)
    return noodles
  }
  // Curved chocolate shell and a fluted glass bottle with a marble neck.
  const banana=new T.SphereGeometry(.5,16,19)
  const verts=banana.attributes.position
  for(let i=0;i<verts.count;i++){
    const y=verts.getY(i)
    verts.setX(i,verts.getX(i)+2.4*y*y-.22)
  }
  banana.computeVertexNormals()
  const soda=new T.LatheGeometry([[0,0],[.077,0],[.083,.02],[.081,.19],[.077,.21],[.065,.235],[.077,.263],[.075,.286],[.045,.343],[.04,.377],[0,.377]].map(p=>new T.Vector2(...p)),22)
  return (g,id)=>{
    const shadeAt=(x,z,w,d)=>flat(g,shadow,x,1.018,z,w,d,-half)
    const ball=(col,x,y,z,w,h=w,d=w,...r)=>part(g,bulb,col,x,y,z,w,h,d,...r)
    if(id==='tako'||id==='yaki'){
      for(const z of [-.222,.642])box(g,tin,-.28,1.099,z,2.18,.035,.015)
      for(const x of [1.06,1.23,1.4]){
        part(g,rod,cream,x,1.196,.01,.145,.13,.145)
        ball(x===1.23?'#ad2d1d':'#ffaf36',x,1.196,.083,.086,.087,.016)
      }
    }
    if(id==='tako'){
      for(let i=0;i<4;i++)for(let j=0;j<12;j++){
        const x=j*.17-1.21,z=.51-i*.2
        part(g,rod,'#110c19',x,1.095,z,.17,.026,.17)
        ball(i>=2?'#e7b159':'#e2882f',x,1.106,z,.16,.14,.16)
        if(i>1)continue
        ball('#8e321c',x,1.143,z,.145,.083,.145)
        for(const d of [-1,0,1])ball(cream,x+.031*d,1.182-.006*Math.abs(d),z,.012,.011,.1,0,.49,d*.24)
        for(let d=0;d<9;d++){
          const u=sin(d*1.8+j),v=cos(d*7+i)
          box(g,d%3?'#498b36':'#f1bc71',x+.037*u,1.191-.011*(u*u+v*v),z+.04*v,d%3?.008:.015,.007,.023,0,d,d*.4)
        }
      }
    }
    if(id==='yaki'){
      part(g,yakisoba(),new T.MeshLambertMaterial({vertexColors:true}),0,0,0,1,1,1)
      for(let i=0;i<172;i++){
        const x=rand()*1.56-.92,z=rand()*.555-.012
        const h=1.232-.14*Math.abs(x)+rand()*.031
        box(g,['#a3c549','#4d8528','#f7e199','#cf854c','#ff7b2f'][i%5],x,h,z,.034+rand()*.053,.012,.019+rand()*.041,i,i*4,i*.47)
      }
      for(let i=0;i<68;i++)box(g,i%3?'#e32e37':'#ff735d',.132*cos(i*2),1.274+.033*rand(),.27+.084*sin(i*5),.118,.011,.012,.08,i,sin(i)*.4)
    }
    if(id==='ice'){
      for(const j of [-1,0,1]){
        const x=.45*j,z=j?.175:.241,hue=hues[j+1]
        shadeAt(x,z,.71,.66)
        part(g,cup,hue,x,1.121,z,.31,.212,.31)
        disk(g,cream,x,1.037,z,.217,.016)
        disk(g,cream,x,1.225,z,.336,.04)
        flat(g,iceMark,x,1.126,z+.139,.132,.132,.23)
        part(g,snow,frost,x,1.276,z,.354,.30,.354)
        ball(hue,x,1.327,z,.322,.215,.322)
        for(let i=0;i<15;i++){
          const a=i*2*PI/15,r=.128
          ball(hue,x+r*cos(a),1.323,z+r*sin(a),.065,.108+.081*rand(),.068,-sin(a)*.49,0,cos(a)*.49)
        }
        for(let i=0;i<23;i++){
          const a=i*.68,r=.145*rand()
          ball(cream,x+r*cos(a),1.439-r*r*3.25,z+r*sin(a),.019,.012,.028)
        }
        part(g,rod,cream,x+.132,1.394,z-.043,.024,.298,.024,0,0,-.398)
        ball(cream,x+.187,1.530,z-.043,.047,.065,.009,0,0,-.398)
      }
    }
    if(id==='banana'||id==='cotton'){
      const sweet=id==='banana',dx=sweet?.286:.455
      shadeAt(0,.35,2.3,.55)
      box(g,'#e49a48',0,1.052,.285,dx*4+.25,.075,.21)
      box(g,'#ffdb86',0,1.072,.397,dx*4+.25,.011,.012)
      for(let j=-2;j<=2;j++){
        const x=j*dx+(sweet?Math.sign(j)*.092:0),z=.287,y=1.36+Math.abs(j)*.059
        // Keep the space in front of the shopkeeper open.
        if(j===0)continue
        part(g,rod,'#ffda89',x,1.18+.034*Math.abs(j),z,.021,.265+.068*Math.abs(j),.021)
        if(sweet){
          const flavor=['#fff4cf','#ff8eb6','#6c2918','#753427','#ff8eb6'][j+2]
          part(g,banana,flavor,x,y,z,.132,.348,.135)
          // A zigzag of contrasting icing follows the front of each curve.
          for(let i=0;i<50;i++){
            const h=(i-24.5)/69,u=.73*sin(21*h),r=.068*Math.sqrt(1-h*h*4)
            ball(j===-2?'#67291a':'#fff4bf',x+.132*(2.4*h*h-.22)+r*u,y+.348*h,z+r*Math.sqrt(1-u*u),.017,.012,.009,0,0,.32*cos(21*h))
          }
          for(let i=0;i<28;i++){
            const h=rand()*.84-.42,a=rand()*PI,r=.068*Math.sqrt(1-h*h*4)
            box(g,dots[i%5],x+r*cos(a)+.132*(2.4*h*h-.22),y+h*.348,z+r*sin(a),.011,.023,.009,a,a,i)
          }
        }else{
          const hue=['#ffafd2','#ffe8b2','#ffe6a7','#83e1ff','#d5b4ff'][j+2]
          ball(hue,x,y,z,.372,.335,.335)
          for(let i=0;i<12;i++)ball(hue,x+.121*cos(i*.524),y+.104*sin(i*.524),z,.164,.172,.172)
          for(const s of [-1,1]){
            ball(hue,x+.111*s,y+.163,z,.155,.151,.16)
            ball('#fc8d9f',x+.111*s,y+.163,z+.06,.092,.094,.05)
            ball(ink,x+s*.056,y+.011,z+.16,.025,.035,.012)
            ball(ivory,x+s*.056-.003,y+.017,z+.167,.008)
            ball('#f67594',x+s*.094,y-.02,z+.145,.049,.022,.009)
          }
          ball(ink,x,y-.026,z+.165,.032,.025,.015)
          ball('#ff7881',x,y-.034,z+.169,.018,.012,.011)
        }
      }
    }
    if(id==='drink'){
      shadeAt(0,.24,2.6,.84)
      box(g,'#195788',0,1.079,.255,1.79,.115,.494)
      box(g,tin,0,1.139,.255,1.815,.029,.515)
      box(g,'#65c5d8',0,1.154,.255,1.775,.01,.478)
      for(let i=0;i<80;i++){
        const x=rand()*1.66-.83,z=rand()*.381+.063
        box(g,i%3?'#b0ecf5':'#ecf9ff',x,1.151,z,.078,.056,.074,i,i*.8,0)
      }
      for(let i=-3;i<=3;i++){
        if(!i)continue
        const x=i*.236,z=i%2?.20:.302,hue=hues[(i+4)%3]
        part(g,soda,'#34b5c0',x,1.078,z,1,1,1)
        disk(g,hue,x,1.237,z,.167,.105)
        flat(g,drinkMark,x,1.238,z+.085,.085,.085)
        disk(g,hue,x,1.463,z,.115,.068)
        disk(g,cream,x,1.494,z,.119,.009)
        for(let k=0;k<10;k++)box(g,hue,x+.055*cos(k*.314),1.500,z+.055*sin(k*.314),.009,.024,.008)
        ball('#9ddffe',x,1.35,z+.059,.051,.048,.036)
        ball(ivory,x-.013,1.36,z+.078,.016,.016,.005)
        ball('#aaffff',x+.034,1.326,z+.067,.009,.045,.02)
        box(g,ivory,x-.047,1.237,z+.071,.004,.071,.005)
        for(let k=0;k<9;k++)ball('#ccfafe',x-.054+rand()*.046,1.31+rand()*.086,z+.065,.008)
      }
    }
  }
}
