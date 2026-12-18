// Local +Z points out of the face. All distances are in metres.
// One indexed mesh per head, including the sculpted profile and swept locks.
import * as T from './vendor/three.module.min.js'

const {sin,cos,PI}=Math, tau=2*PI
const vec=(...a)=>new T.Vector3(...a)
const colors=[
  ['#671831','#c44023','#ffad5c','#da2435'],['#191427','#50302b','#bf845d','#fc8934'],
  ['#111732','#333463','#8677a3','#ffa49d'],['#542239','#a2414a','#ff9a85','#ffe990'],
  ['#191627','#47486b','#828bb6','#e2525a'],['#321a30','#814334','#e5935f','#f5aec2'],
  ['#201933','#43274b','#a8626d','#ff5c44'],['#482232','#9e4025','#ffab64','#ff7041'],
  ['#131528','#274356','#74abb5','#ffe385']
]
function features(boy,blink){
  const sheet=document.createElement('canvas');sheet.width=sheet.height=512
  const c=sheet.getContext('2d')
  function blob(x,y,w,h,col){
    c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fill()
  }
  function draw(d,col,stroke=false,w=2){
    const p=new Path2D(d)
    if(stroke){c.lineWidth=w;c.strokeStyle=col;c.stroke(p)}
    else{c.fillStyle=col;c.fill(p)}
  }
  function grad(y,h,...colors){
    const g=c.createLinearGradient(0,y,0,y+h)
    colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g
  }
  c.fillStyle=grad(0,512,'#c87365','#ec9975','#ffdbb3','#ffe4bf','#ffccaa')
  c.fillRect(0,0,512,512)
  for(const sign of [-1,1]){
    c.save();c.translate(256,270);c.scale(sign,boy?.81:1)
    const pink=c.createRadialGradient(105,49,0,105,49,67)
    pink.addColorStop(0,'#fa674479');pink.addColorStop(1,'#ff896300')
    blob(105,49,67,58,pink)
    for(let i=0;i<4;i++)draw('M'+(89+i*10)+' 43l-5 9','#d95b4266',true,2)
    const ink='#341630'
    draw(boy?'M25 -49Q83 -87 147 -71Q89 -69 30 -38Z':'M23 -58Q87 -98 146 -68Q91 -86 26 -51Z','#76372d')
    if(blink){draw('M31 8Q91 29 144 -6L132 9Q86 35 31 8',ink);c.restore();continue}
    draw('M30 -13Q75 -62 135 -38Q71 -52 30 -13','#c87661')
    const eye='M33 3Q60 -41 130 -24C126 20 89 37 39 16Z'
    draw(eye,grad(-30,47,'#bc838c','#f8e4da','#fffbee'))
    c.save();c.clip(new Path2D(eye))
    blob(76,-4,29,34,'#22152a')
    blob(76,-5,25,33,boy?grad(-28,58,'#1d1b2b','#6b3c23','#fcab37'):grad(-28,58,'#111c3c','#155472','#43eced'))
    blob(76,-7,13,23,'#131628')
    blob(68,-18,8.6,7,'#fffdf2');blob(95,6,4.7,4.3,'#e5ffff')
    blob(64,15,3,3,'#fffec6')
    c.restore()
    draw('M30 7Q61 -47 122 -32L146 -40L134 -28L151 -32L130 -16L121 0Q122 -12 119 -19Q63 -33 30 7',ink)
    draw('M87 26Q113 19 128 1Q118 21 87 26','#853b32')
    if(!boy)draw('M125 -26L146 -50L133 -23M113 -26L124 -47L120 -25',ink)
    c.restore()
  }
  draw('M249 343L261 355L248 352Z','#cc765e')
  blob(257,337,3.8,5,'#fff4df')
  draw('M219 398Q256 428 294 397Q254 410 219 398',boy?'#ac543f':'#f08b75')
  draw('M216 395Q254 411 297 394Q256 417 216 395','#7e3839')
  blob(260,410,12,1.6,'#fff8df')
  c.fillStyle='#fff';c.fillRect(0,0,24,24)
  const map=new T.CanvasTexture(sheet)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return new T.MeshBasicMaterial({map,side:T.DoubleSide,vertexColors:true})
}
function sculpture(style){
  const boy=style%3===1,[dark,hair,shine,flower]=colors[style]
  const pos=[],uv=[],col=[],idx=[]
  const color=new T.Color(),warm=new T.Color('#ffb267')
  function vertex(x,y,z,tint,u=.021,v=.979){
    pos.push(x,y,z);uv.push(u,v);col.push(tint.r,tint.g,tint.b)
  }
  function grid(n,m,add){
    let start=pos.length/3
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const k=start+j*(n+1)+i
      add(i/n,j/m,j)
      if(i<n&&j<m)idx.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1)
    }
  }
  function gem(x,y,z,w,h,d,tint,tilt=0){
    grid(10,7,(u,v)=>{
      const a=u*tau,b=v*PI,X=w*sin(b)*sin(a),Y=h*cos(b)
      color.set(tint).multiplyScalar(.48+.48*(.5+.5*cos(b))+.15*sin(b)*cos(a))
      vertex(x+X*cos(tilt)-Y*sin(tilt),y+Y*cos(tilt)+X*sin(tilt),z+d*sin(b)*cos(a),color)
    })
  }
  // Facial rings taper down to the chin. The nose and bridge are part of the surface.
  const rows=[
    [-.143,.008,.026,.066],[-.135,.035,.047,.05],[-.111,.069,.074,.035],
    [-.081,.095,.092,.023],[-.061,.107,.102,.018],[-.047,.111,.107,.014],
    [-.032,.114,.108,.012],[-.013,.116,.109,.009],[.009,.117,.11,.008],
    [.038,.119,.113,.005],[.078,.116,.112,.001],[.115,.099,.097,0],[.14,.05,.05,0]
  ]
  grid(56,rows.length-1,(u,v,j)=>{
    const [y,w,d,o]=rows[j],a=tau*(u-.5),x=w*sin(a)
    const nose=(j===4?.019:j===5?.011:j===6?.006:0)*Math.exp(-((x/.014)**2))
    const z=o+d*cos(a)+(cos(a)>0?nose:0)
    color.set('#fff').lerp(new T.Color('#cc715d'),Math.pow(Math.abs(sin(a)),4)*.65)
    if(y<-.11)color.multiplyScalar(.93)
    vertex(x,y,z,color,.5+x/.299,.5+y/.298)
  })
  for(const s of [-1,1]){
    gem(.115*s,-.031,.007,.021,.034,.021,'#ffa98a',s*-.31)
    gem(.119*s,-.033,.022,.011,.02,.009,'#d8856d')
  }
  gem(0,.029,-.055,.144,.153,.126,dark)
  gem(0,.103,-.001,.125,.086,.119,dark)
  // Flowing asymmetric ribbons vary width along a spline and carry a glint band.
  function lock(points,r,round=.56,base=hair,hi=shine,tip=.035,n=12){
    const path=new T.CatmullRomCurve3(points.map(p=>vec(...p)))
    const tangent=vec(),normal=vec(),across=vec()
    let p,width
    const lo=new T.Color(dark),tone=new T.Color(base),spec=new T.Color(hi)
    grid(8,n,(u,v,j)=>{
      if(u===0){
        p=path.getPoint(v);path.getTangent(v,tangent)
        normal.set(p.x*.67,Math.max(0,p.y-.055)*.9,p.z<-.155?.15:p.z).normalize()
        across.crossVectors(normal,tangent)
        if(across.lengthSq()<.0001)across.set(1,0,0)
        across.normalize();normal.crossVectors(tangent,across).normalize()
        width=r*(tip+(1-tip)*Math.pow(sin((.115+.885*v)*PI),.66))
      }
      const a=tau*u,h=cos(a),s=sin(a)
      const band=Math.max(0,1-Math.abs((p.y+.012*sin(a)-.094)*48))
      color.copy(lo).lerp(tone,.12+.82*Math.max(0,h))
      color.lerp(spec,Math.max(0,h)*(.02+band*.53+(s<-.65?.24:0)))
      if(p.x<-.105&&p.y>.02)color.lerp(warm,.10)
      vertex(p.x+width*(across.x*s+round*normal.x*h),p.y+width*(across.y*s+round*normal.y*h),p.z+width*(across.z*s+round*normal.z*h),color)
    })
  }
  const part=(style%2?1:-1)*.035
  for(let i=0;i<17;i++){
    const a=1.05+i*(tau-2.1)/16
    const x=sin(a),z=cos(a),len=boy?.071:style===2||style===5?.255:.106
    lock([[0,.18,0],[x*.10,.15,z*.116],[x*.134,.046,z*.144],[x*.12,-len,z*.117-.042]],.036,.5)
  }
  for(const s of [-1,1]){
    for(let j=0;j<4;j++){
      const a=j/3,edge=part*s<0
      lock([[part,.173,-.013],[part*.78+s*(.021+.037*a),.15,.084-.019*a],
        [part*.45+s*(.056+.047*a),.09+.018*a,.127-.057*a],
        [s*(.077+.051*a),.049-.066*a+(edge?-.006:.011),.114-.06*a],
        [s*(.045+.106*a),(boy?.045:.015)-.063*a,.123-.083*a]],.029-a*.004,.52)
    }
    if(!boy){
      lock([[s*.096,.11,.073],[s*.125,.02,.071],[s*.111,-.047,.087],[s*.094,-.092,.094],[s*.114,-.126,.073]],.015)
      lock([[s*.121,.09,.018],[s*.137,.01,.03],[s*.123,-.055,.061],[s*.142,-.096,.046]],.009)
      gem(s*.125,-.064,.026,.008,.009,.008,'#ffce69')
      gem(s*.128,-.087,.026,.003,.024,.003,'#ffce69')
      gem(s*.129,-.113,.026,.008,.015,.007,flower)
    }
  }
  if(!boy){
    lock([[part,.159,.061],[part+.022,.13,.117],[part+.01,.083,.142],[part+.059,.033,.132]],.014,.43)
    lock([[part,.16,.064],[part-.032,.117,.11],[part-.03,.068,.121],[part-.043,.029,.109]],.012,.49)
    if(style===0||style===3||style===6){
      gem(0,.152,-.123,.087,.078,.064,'#d2922a')
      for(let i=-4;i<=4;i++){
        const dx=i*.012,dy=cos(i*1.4)*.03
        lock([[0,.15,-.117],[.067+dx,.209+dy,-.205],[.153+dx,.114+dy,-.24],[.195+dx,-.095+dy,-.226],[.24+dx,-.233+dy,-.178],[.28+dx*1.6,-.236+dy*3,-.16]],.038,.78,hair,shine,.04,17)
      }
    }else gem(-.045,.127,-.154,.093,.106,.095,hair)
    for(let i=0;i<10;i++){
      const a=i*tau/10
      gem(.126+.027*sin(a),.084+.027*cos(a),.077,.018,.03,.016,flower,-a)
      gem(.126+.013*sin(a),.084+.013*cos(a),.093,.012,.015,.013,i%2?flower:'#ffc874')
    }
    gem(.126,.084,.105,.013,.013,.012,'#ffdc72')
    for(let i=0;i<5;i++)gem(.153,.054-i*.022,.06,.006,.011,.006,i%2?'#ffbd56':'#fff4d8')
  }
  const geo=new T.BufferGeometry()
  for(const [key,data,n] of [['position',pos,3],['uv',uv,2],['color',col,3]])geo.setAttribute(key,new T.Float32BufferAttribute(data,n))
  geo.setIndex(idx);geo.computeBoundingSphere()
  return geo
}
export function portraits(){
  const faces=[false,true].map(boy=>[features(boy,false),features(boy,true)])
  const models=colors.map((_,i)=>sculpture(i))
  return (group,index,seed)=>{
    const materials=faces[+(index%3===1)]
    const mesh=new T.Mesh(models[index],materials[0])
    group.add(mesh);mesh.matrixAutoUpdate=false
    mesh.name='祭りの装い・'+index
    return (matrix,t)=>{
      mesh.matrix.copy(matrix);mesh.matrixWorldNeedsUpdate=true
      mesh.material=materials[+((t+seed*1.42)%(3.4+index*.13)<.125)]
    }
  }
}
