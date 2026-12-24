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
// Each merchant has a palette, haircut, hair ornament and expression. We paint
// the albedo in face space. The blank corner is sampled by the coloured volume
// meshes in the same draw call (locks, ears, mask, jewellery).
const looks=[
  // hair style, iris, ornament, smile, swept fringe
  ['tie',0,'fish',2,1],['bun',1,'sakura',0,-1],['crop',2,'band',1,-1],
  ['braid',3,'bell',2,1],['bob',1,'mask',1,-1],['crop',0,'band',2,1],
  ['twin',3,'sakura',0,1],['tie',1,'bell',2,-1],['spike',1,'band',2,-1],
  ['bob',2,'bell',1,1],['spike',0,'plain',0,1],['twin',2,'mask',2,-1],
  ['braid',0,'sakura',1,-1],['bun',3,'fish',2,1]
]
const irises=[
  ['#19172f','#105e7c','#61fce0'],['#2f152d','#9a3d25','#ffc348'],
  ['#25183c','#59399e','#f9a2da'],['#182133','#116859','#cdff94']
]
function features(style,variation,shut){
  const boy=style%3===1,[,eyeKind,,smile]=looks[variation]
  const sheet=document.createElement('canvas');sheet.width=sheet.height=shut?256:512
  const c=sheet.getContext('2d')
  c.scale(sheet.width/512,sheet.height/512)
  function dot(x,y,w,h,col,a=0){
    c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fill()
  }
  function draw(d,col,w=0){
    const p=new Path2D(d)
    if(w){c.lineWidth=w;c.strokeStyle=col;c.stroke(p)}
    else{c.fillStyle=col;c.fill(p)}
  }
  function grad(y,h,...colors){
    const g=c.createLinearGradient(0,y,0,y+h)
    colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g
  }
  function blush(x,y,w,h,col){
    const g=c.createRadialGradient(x,y,0,x,y,w)
    g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
    dot(x,y,w,h,g)
  }
  const tint=[['#ffd3a8','#ffe6ca'],['#efb184','#ffdaac'],['#ffcaab','#ffdfc1']][style%3]
  c.fillStyle=grad(80,434,'#98413f','#e98f68',tint[0],tint[1],tint[1],'#ed9b86')
  c.fillRect(0,0,512,512)
  const ink='#30152b'
  for(const s of [-1,1]){
    c.save();c.translate(256,270);c.scale(s,1)
    blush(114,53,63,63,boy?'#ef684270':'#ff575a99')
    for(let j=0;j<4;j++)draw('M'+(96+j*10)+' 51l-6 10','#c831406b',2.4)
    dot(100,47,5,2.8,'#ffeed699')
    if([0,5,11,13].includes(variation))for(let j=0;j<3;j++)dot(44+13*j,51-6*(j%2),2.1,1.9,'#b94f4288')
    c.scale(1,boy?.83:variation%3===2?.97:1.07)
    draw(boy?'M26 -56Q77 -93 145 -73Q91 -78 30 -43Z':'M22 -56Q72 -104 144 -69Q81 -93 24 -49Z',colors[style][0]+'db')
    draw('M28 -19Q75 -70 139 -39Q79 -59 28 -19','#a34b3bb3')
    if(shut){
      draw('M26 14Q69 -26 122 -8L145 -17L136 -6L151 -10L137 4Q82 -14 26 14Z',ink)
    }else{
      const eye='M29 6C47 -33 92 -45 134 -26Q130 34 66 29Q37 28 29 6Z'
      draw(eye,grad(-33,60,'#9e7387','#ffefe7','#fff9e9'))
      c.save();c.clip(new Path2D(eye))
      c.translate(76,0)
      const iris=irises[eyeKind]
      dot(0,-5,34,40,ink)
      dot(0,-4,30,36,grad(-24,55,...iris))
      dot(0,-11,16,28,iris[0])
      draw('M-25 5Q-13 27 22 9Q-6 42 -25 5Z',iris[2])
      dot(-15*s,-20,10,9,'#fffdf2');dot(-5*s,-10,3,3,'#fffef7')
      dot(18*s,7,5,4.5,'#f2ffff');dot(-13*s,17,3,2,'#ffffdf')
      c.restore()
      draw('M28 9Q48 -48 117 -37L148 -47L137 -34L152 -38L132 -17L123 -1Q127 -23 114 -24Q64 -39 28 9',ink)
      draw('M66 29Q112 34 132 -9Q126 30 66 29','#722c35')
      if(!boy)draw('M127 -26L147 -55L136 -27M115 -30L123 -52L124 -31M126 10l10 2l-14 3',ink)
    }
    c.restore()
  }
  blush(254,344,35,29,'#ef855766')
  draw('M248 342L262 354L247 350Z','#c5725a')
  dot(257,336,4.4,5.6,'#fff4df')
  c.translate(256,391);c.scale(smile===0?.9:1,smile===1?.63:1)
  if(!smile){
    draw('M-52 -3Q-8 23 49 -4Q3 41 -52 -3','#f28e7d')
    draw('M-52 -3Q-4 17 49 -4Q1 25 -52 -3','#812a37')
  }else{
    draw('M-47 -6Q-3 9 47 -6C24 48 -20 53 -47 -6Z','#7a2935')
    draw('M-42 -3Q-6 9 43 -3L33 8Q-6 15 -34 7Z','#fff9ef')
    draw('M-26 18Q-6 5 22 20Q-1 43 -26 18','#fa8179')
  }
  dot(3,smile?40:21,9,1.8,'#ffffe6')
  c.setTransform(1,0,0,1,0,0);c.fillStyle='#fff';c.fillRect(0,0,24,24)
  const map=new T.CanvasTexture(sheet)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=2
  return new T.MeshBasicMaterial({map,side:T.DoubleSide,vertexColors:true})
}
function sculpture(style,variant){
  const boy=style%3===1,[dark,hair,shine,flower]=colors[style]
  const pos=[],uv=[],col=[],idx=[],low=[]
  const color=new T.Color(),warm=new T.Color('#ffb267')
  function vertex(x,y,z,tint,u=.021,v=.979){
    pos.push(x,y,z);uv.push(u,v);col.push(tint.r,tint.g,tint.b)
  }
  function grid(n,m,add){
    let start=pos.length/3
    // Decimate the regular grid at distance. Reuse every vertex buffer.
    const dx=n>40?4:2,dy=n>40?1:2
    for(let j=0;j<m;j+=dy)for(let i=0;i<n;i+=dx){
      const a=start+j*(n+1)+i, b=a+Math.min(n-i,dx), step=Math.min(m-j,dy)*(n+1)
      low.push(a,b,a+step,b,b+step,a+step)
    }
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const k=start+j*(n+1)+i
      add(i/n,j/m,j)
      if(i<n&&j<m)idx.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1)
    }
  }
  function gem(x,y,z,w,h,d,tint,tilt=0){
    grid(10,6,(u,v)=>{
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
  const shade=new T.Color('#af4a4a')
  grid(56,rows.length-1,(u,v,j)=>{
    const [y,w,d,o]=rows[j],a=tau*(u-.5),x=w*sin(a)
    const nose=(j===4?.014:j===5?.009:j===6?.005:0)*Math.exp(-((x/.014)**2))
    const z=o+d*cos(a)+(cos(a)>0?nose:0)
    color.set('#fff').lerp(shade,.8*Math.pow(Math.abs(sin(a)),3)+.14*Math.max(0,sin(a)))
    if(y<-.11)color.lerp(shade,.24)
    if(y>.02&&y<.06)color.lerp(shade,.16)
    vertex(x,y,z,color,.5+x/.299,.5+y/.298)
  })
  for(const s of [-1,1]){
    gem(.115*s,-.031,.007,.021,.034,.021,'#ffa98a',s*-.31)
    gem(.119*s,-.033,.022,.011,.02,.009,'#d8856d')
  }
  gem(0,.029,-.055,.144,.153,.126,dark)
  gem(0,.103,-.001,.126,.079,.119,hair)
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
      const band=Math.max(0,1-Math.abs((p.y+.008*sin(2*a)-.097)*53))
      color.copy(lo).lerp(tone,.03+.9*Math.max(0,h)**.7)
      color.lerp(spec,Math.max(0,h)*(.02+band*.77+(s<-.65?.2:0)))
      if(p.x<-.1&&p.y>.02||p.x>.12&&h>.65)color.lerp(warm,.14)
      vertex(p.x+width*(across.x*s+round*normal.x*h),p.y+width*(across.y*s+round*normal.y*h),p.z+width*(across.z*s+round*normal.z*h),color)
    })
  }
  const [cut,eye,ornament,,side]=looks[variant]
  const gold='#ffbe45',cream='#fff1c3',red='#db2235'
  // Overlapping, tapered locks. Front and back use the same curved volume,
  // with a sharp highlight on the crown and a thin amber edge light.
  const part=side*(cut==='bob'?.012:.043)
  for(let i=0;i<18;i++){
    const a=.99+i*(tau-1.98)/17,x=sin(a),z=cos(a)
    const length=(boy?.068:cut==='bob'?.148:cut==='braid'?.162:.10)+sin(i*4)*.012
    const spike=cut==='spike'?.043*(i%2):0
    lock([[0,.174,0],[x*.106,.143,z*.119],[x*.132,.036,z*.143],
      [x*(.126+spike),-length,z*(.127+spike)-.033]],.035,.48,hair,shine,.03,10)
  }
  for(const s of [-1,1]){
    const near=part*s>0, count=near?4:6
    for(let j=0;j<count;j++){
      const a=j/(count-1), fringe=(boy?.029:cut==='bob'?.045:.018)
      const dx=s*(.051+.082*a),y=fringe+.01*sin(j*5.3)-.068*a*a
      lock([[part,.169,-.021],[part*.85+s*(.014+.06*a),.153,.078-.033*a],
        [part*.45+dx*.83,.098,.134-.066*a*a],[dx,.064-.039*a,.131-.068*a*a],
        [dx+s*((near?-.013:.009)+.02*a),y,.128-.087*a*a]],.027+.005*sin(j*3.1+2),.50)
    }
    if(!boy){
      const length=cut==='bob'?.154:.124
      lock([[s*.087,.116,.077],[s*.122,.009,.087],[s*.109,-.063,.09],
        [s*.091,-length,.081],[s*.11,-length-.016,.075]],.018)
      lock([[s*.123,.09,.018],[s*.14,.01,.03],[s*.129,-.06,.07],[s*.146,-.111,.057]],.009)
      gem(s*.125,-.062,.044,.008,.009,.008,gold)
      gem(s*.128,-.087,.046,.002,.024,.003,gold)
      gem(s*.129,-.113,.045,.007,.013,.007,flower)
    }
  }
  if(!boy){
    lock([[part,.158,.067],[part-side*.042,.117,.125],[-part*.57,.071,.145],
      [-part*.12,cut==='bob'?.031:.004,.14]],.013,.39)
    lock([[part,.161,.065],[part+.016*side,.124,.129],[part*.62,.078,.135],[part*1.32,.021,.116]],.006,.42)
    // Broad satin ribbon with a gold piping line down the fold.
    function bow(x,y,z,s){
      for(const d of [-1,1]){
        gem(x+.032*d,y+.014,z,.031,.047,.026,flower,-.88*d)
        gem(x+.029*d,y+.014,z+.022,.008,.035,.005,red,-.88*d)
        lock([[x,y,z],[x+.034*d,y-.052,z],[x+.043*d,y-.122,z+.021],[x+.059*d,y-.137,z+.039]],.019,.18,flower,cream,.77,6)
      }
      gem(x,y,z+.014,.017,.021,.022,gold)
    }
    if(cut==='bun'||cut==='twin'){
      for(const s of (cut==='twin'?[1,-1]:[side])){
        const x=s*(cut==='bun'?.065:.131),z=cut==='bun'?-.124:-.056,y=cut==='bun'?.158:.117
        gem(x,y,z,.075,.078,.074,dark)
        for(let j=0;j<7;j++){
          const a=j*tau/7
          lock([[x,y,z-.069],[x+.063*sin(a+.45),y+.066*cos(a+.45),z-.046],
            [x+.067*sin(a),y+.069*cos(a),z+.041],[x,y,z+.073]],.033,.53,hair,shine,.4,9)
        }
        bow(x+.016*s,y-.045,z+.047,s)
      }
    }
    if(cut==='tie'){
      gem(0,.159,-.127,.071,.058,.077,flower)
      for(let i=-3;i<=3;i++){
        const dx=i*.014,dy=cos(i*1.4)*.026
        lock([[0,.152,-.124],[.047*side+dx,.201+dy,-.21],[.126*side+dx,.116+dy,-.23],
          [.194*side+dx,-.076+dy,-.213],[.22*side+dx,-.179+dy,-.166],
          [.264*side+dx,-.162+dy*1.5,-.137]],.036,.76,hair,shine,.04,15)
      }
    }
    if(cut==='braid'){
      for(let j=0;j<8;j++){
        const a=j/7,x=side*(.116+.086*sin(a*1.7))
        gem(x,.032-a*.275,-.107+a*.167,.052-.021*a,.052-.01*a,.05-.017*a,hair,(j%2?.52:-.52))
        gem(x+.014*side,.038-a*.275,-.068+a*.152,.032-.012*a,.007,.006,shine,j%2?.61:-.61)
      }
      bow(.205*side,-.234,.076,side)
    }
  }
  if(ornament==='mask'){
    // A small painted fox mask sits at an angle on the temple, with its own
    // raised ears, lacquer markings, eye slits, nose and cord.
    function mask(x,y,z,w,h,d,col,r=0){
      gem(side*(.131+.89*x+.455*y),.09+.89*y-.455*x,.10+z,w,h,d,col,side*(r-.473))
    }
    mask(0,0,0,.069,.074,.029,red)
    mask(0,.003,.009,.067,.073,.033,cream)
    for(const s of [-1,1]){
      mask(.046*s,.054,.007,.024,.05,.019,cream,-s*.39)
      mask(.047*s,.065,.02,.013,.029,.012,red,-s*.39)
      mask(.03*s,.012,.036,.018,.005,.004,red,s*.45)
      mask(.028*s,-.002,.039,.019,.006,.005,'#421528',s*.3)
      mask(.043*s,-.016,.032,.012,.004,.004,red,s*.28)
      mask(.038*s,-.025,.031,.011,.003,.003,red,s*.28)
    }
    mask(0,.032,.04,.008,.015,.004,red)
    mask(0,-.028,.04,.022,.021,.009,'#fffbe7')
    mask(0,-.02,.05,.009,.006,.003,dark)
  }else if(ornament==='band'||ornament==='plain'){
    const c=ornament==='plain'?flower:cream
    grid(44,5,(u,v,j)=>{
      const a=tau*u,y=.064+.042*v-.019*cos(a)+.012*sin(a)
      color.set(j===1||j===4?red:c).multiplyScalar(.8+.18*cos(a)+.06*sin(a))
      vertex(.156*sin(a),y,.161*cos(a),color)
    })
    for(const s of [-1,1]){
      lock([[.141*side,.073,-.048],[.18*side,.098+s*.023,-.06],[.22*side,.07+s*.063,-.073]],.02,.36,c,'#ffffff',.64,6)
    }
    gem(side*.145,.072,-.05,.027,.029,.027,c)
    if(ornament==='band')gem(0,.067,.161,.017,.017,.004,red)
  }else if(ornament==='fish'){
    const s=side
    gem(.118*s,.081,.122,.044,.031,.021,red,.2*s)
    gem(.112*s,.07,.128,.037,.018,.016,'#ff8821')
    gem(.101*s,.085,.142,.016,.015,.006,cream)
    gem(.10*s,.086,.148,.008,.009,.004,dark)
    for(const d of [-1,1])gem(.162*s,.091+.015*d,.12,.033,.012,.012,red,s*d*.68)
    for(let j=0;j<5;j++)gem(s*(.103+.011*j),.114+sin(j*4)*.008,.103,.008,.008,.008,j%2?cream:gold)
  }else if(!boy){
    for(let j=0;j<3;j++){
      const x=side*(.12+.023*sin(j*2)),y=.083+.043*sin(j*3.9),z=.091-.017*j
      const r=j===0?.024:.016
      for(let i=0;i<5;i++){
        const a=i*tau/5
        gem(x+r*sin(a),y+r*cos(a),z,r*.71,r*1.13,r*.5,[flower,cream,red][j],-a)
        gem(x+r*.52*sin(a),y+r*.52*cos(a),z+.009,r*.31,r*.75,.005,j?gold:red,-a)
      }
      gem(x,y,z+.014,r*.46,r*.46,.009,gold)
    }
  }
  if(!boy){
    for(let j=0;j<7;j++)gem(side*(.153+.006*sin(j*.65)),.056-j*.017,.071,.005,.009,.005,j%2?gold:cream)
    gem(.15*side,-.067,.072,.012,.017,.011,ornament==='bell'?gold:flower)
  }
  const geo=new T.BufferGeometry()
  for(const [key,data,n] of [['position',pos,3],['uv',uv,2],['color',col,3]])geo.setAttribute(key,new T.Float32BufferAttribute(data,n))
  geo.setIndex(idx);geo.computeBoundingSphere()
  const simplified=new T.BufferGeometry()
  for(const [name,attr] of Object.entries(geo.attributes))simplified.setAttribute(name,attr)
  simplified.setIndex(low)
  simplified.boundingSphere=geo.boundingSphere
  return [geo,simplified]
}
export function portraits(camera){
  const library=new Map()
  return (group,index,seed,shop)=>{
    // Reuse the detailed models on the street and in the dance circle.
    const variant=shop?shop.rowId:[0,5,1,3,2,13,7,10,9][index]
    if(!library.has(variant))library.set(variant,{
      geometry:sculpture(index,variant),
      faces:[features(index,variant,false),features(index,variant,true)]
    })
    const {geometry,faces}=library.get(variant)
    const mesh=new T.Mesh(geometry[0],faces[0])
    group.add(mesh);mesh.matrixAutoUpdate=false
    mesh.name=shop?.name||'祭りの装い・'+index
    return (matrix,t,smile)=>{
      const m=matrix.elements
      const far=(camera.position.x-m[12])**2+(camera.position.z-group.position.z-m[14])**2>7**2
      mesh.geometry=geometry[+far]
      mesh.matrix.copy(matrix);mesh.matrixWorldNeedsUpdate=true
      mesh.material=faces[+(smile||(t+seed*1.42)%(3.4+index*.13)<.125)]
    }
  }
}
