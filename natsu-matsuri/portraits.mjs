import {hosts} from './games/challenges.mjs?v=10'
import * as T from './vendor/three.module.min.js'

// The portrait atlas is an orthographic paint layer, not a billboard. Coordinates
// below are local to each 512px cell: facial centre, chin, eye line, half spacing,
// eye height, base and rim colours. Different skull and hair silhouettes share UVs.
const styles=[
  [272,462,263,61,17,0x2c1716,0x804034],
  [259,449,273,63,26,0x30171e,0x874641],
  [270,470,247,65,0,0x99909d,0xffe5d2],
  [285,465,284,58,29,0x271924,0x744536],
  [266,454,284,60,29,0x371c1e,0x8e4936],
  [255,461,271,60,18,0xaa959f,0xffefe5],
  [292,448,271,61,23,0x231422,0x633443],
  [257,448,245,58,16,0x9b5328,0xffca68],
  [240,449,266,58,22,0x32192b,0x905468],
  [280,444,220,62,15,0x22161e,0x66382b],
  [250,452,272,61,24,0x4a211a,0xb6592c],
  [269,444,248,64,14,0x251722,0x683642]
]
// Alternating sides of the lane in festival.mjs order. Keep neighbouring stalls
// and corresponding dance/crowd members distinct.
const visitors=[6,3,8,10,7,4,1,11,5]
const dancers=[8,9,1,6,0,5,10,2,4]
const {sin,cos,PI,exp}=Math
function head(id,near){
  const [cx,chin,eye,spacing,eyeh,dark,rim]=styles[id]
  const mesh=new T.BufferGeometry(),positions=[],blink=[],colors=[],uv=[],indices=[]
  const tint=new T.Color(),base=new T.Color(dark),shine=new T.Color(rim)
  const cols=near?50:18,rows=near?64:19
  function grid(w,h,point){
    const start=positions.length/3
    for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
      const [x,y,z,col,u=-1,v=-1,dy=0]=point(i/w,j/h)
      positions.push(x,y,z);blink.push(x,y+dy,z)
      colors.push(col.r,col.g,col.b);uv.push(u,v)
      if(i&&j){
        const k=start+j*(w+1)+i
        indices.push(k-w-2,k-1,k,k-w-2,k,k-w-1)
      }
    }
  }
  // Curve the cheeks into the temples, round out the crown and taper the jaw.
  // The eyelids close by shortening the eye band, with the brows left in place.
  const scale=id===9?.000815:.000782
  grid(cols,rows,(u,v)=>{
    const px=4+504*u,py=4+504*v,dx=px-cx,dy=py-eye
    const x=dx*scale,y=(chin-py)*scale-.14
    const q=(x/.166)**2+((y-.031)/.177)**2
    const nose=.019*exp(-((dx/19)**2)-((dy-40)/25)**2)
    const z=.006+.141*Math.sqrt(Math.max(.018,1-.884*q))+nose-.03*Math.max(0,q-1)
    const w=Math.abs(Math.abs(dx)-spacing),f=Math.min(1,Math.max(0,(54-w)/21))
    const d=dy+6-7*(w/41)**2
    const close=eyeh?-Math.sign(d)*Math.min(Math.abs(d)*.95,Math.max(0,eyeh*1.8-.79*Math.abs(d)))*scale*f:0
    tint.set(0xffffff).multiplyScalar(1-.27*Math.max(0,Math.min(1,(q-.53)*1.65)))
    return [x,y,z,tint,(id%3+px/512)/3,1-(Math.floor(id%6/3)+py/512)/2,close]
  })
  // Rounded nape and jaw core. Face, hair and core share one draw call.
  function oval(x,y,z,w,h,d,hair){
    grid(near?64:24,near?22:10,(u,v)=>{
      const a=2*PI*u,b=PI*(v-.5),wave=sin(16*a+1.9*b+.7*sin(5*a-2*b))
      const r=cos(b)*(hair?1+.023*wave:1)
      if(hair){
        const gleam=exp(-(((b+.43+.06*sin(a*9))/.16)**2))
        tint.copy(base).lerp(shine,.09+.08*wave+(.24+.13*wave)*gleam+.11*(1-sin(b)))
        if(wave<-.86)tint.multiplyScalar(.63)
      }else tint.set(0xe58c68).lerp(shine,.35)
      return [x+w*r*sin(a),y-h*sin(b),z+d*r*cos(a),tint]
    })
  }
  oval(0,-.017,.034,.108,.113,.086,false)
  const bob=id===6,senior=id===2||id===5
  oval(0,bob?.013:.032,-.037,bob?.143:senior?.127:.133,bob?.149:.14,.132,true)
  if([1,5,8,10].includes(id))oval(id===10?0:.074,id===10?.129:.032,-.127,.073,.068,.068,true)
  if(id===4)for(const side of [-1,1])oval(.137*side,-.037,-.067,.053,.086,.059,true)
  // Swept locks tuck behind the temples. Small knotted ties keep the back
  // recognisable even while the dancers turn their faces away from the viewer.
  for(const side of [-1,1]){
    oval(.114*side,bob?.012:.04,-.012,.026,bob?.117:.071,.064,true)
  }
  // Kanzashi petals and hanging beads wrap around the bun. They pick up
  // the colour of the flowers on the painted fringe when seen from behind.
  // All these surfaces join the hair geometry, including the distant LOD.
  const ornament={
    1:[1,0xff90ac,0xffd0db],4:[1,0xbc1335,0xff573d],5:[1,0x158681,0x85dfd8],
    6:[-1,0xce1b28,0xff6957],8:[1,0x9545b1,0xebb1ff],10:[1,0xe58c19,0xffda47]
  }[id]
  if(ornament){
    const [side,shadow,petal]=ornament
    const silk=new T.Color(shadow),tip=new T.Color(petal)
    function drop(x,y,z,r,d,col){
      grid(near?10:6,near?7:4,(u,v)=>{
        const a=2*PI*u,b=PI*(v-.5)
        return [x*side+r*sin(a)*cos(b),y-d*sin(b),z+r*cos(a)*cos(b),tint.set(col).multiplyScalar(.79-.38*sin(b))]
      })
    }
    for(const sign of id===4?[1,-1]:[1]){
      const x=sign*(id===4?.121:.117),y=id===4?.072:.065,z=id===4?-.085:-.096
      const n=id===4?4:id===10?10:6,r=id===4?.039:.029
      for(let i=0;i<n;i++){
        const a=2*PI*(i+.5)/n
        grid(near?12:6,near?7:4,(u,v)=>{
          const theta=2*PI*u,b=PI*(v-.5)
          const p=r*(1+.72*sin(b)),q=r*.66*cos(b)*cos(theta)
          const dx=p*cos(a)-q*sin(a),dy=p*sin(a)+q*cos(a)
          tint.copy(silk).lerp(tip,.55+.38*sin(b)).multiplyScalar(.88+.27*sin(theta))
          return [side*(x+dx*.8),y-dy,z+dx*.6*sign-r*.31*cos(b)*sin(theta),tint]
        })
      }
      drop(x,y,z-.012,.014,.014,0xffce54)
      if(id!==4){
        for(let j=0;j<(near?5:3);j++){
          const at=j*(near?.015:.023)
          drop(x+.013+at*.29,y-.026-at,z+.01,.0055,near?.009:.013,j%2?petal:0xffcb61)
        }
        drop(x+.033,y-.108,z+.014,.011,.019,petal)
      }
    }
  }
  if(id===0||id===7){
    const red=id===7
    for(let i=0;i<19;i++){
      const a=PI*i/18
      const col=red?(i%2?0xb42421:0xe95038):(i%2?0x25224d:0xffefde)
      grid(10,6,(u,v)=>{
        const t=u*2*PI,b=(v-.5)*PI
        return [.126*cos(a)+.019*cos(t)*cos(b),.082-.052*sin(a)+.013*sin(b),-.034-.13*sin(a)+.018*sin(t)*cos(b),tint.set(col).multiplyScalar(.72-.25*sin(b))]
      })
    }
  }
  mesh.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  mesh.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  mesh.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  mesh.morphAttributes.position=[new T.Float32BufferAttribute(blink,3)]
  mesh.setIndex(indices)
  return mesh
}

export async function portraits(camera){
  const loader=new T.TextureLoader()
  const materials=await Promise.all(['a','b'].map(async sheet=>{
    const map=await loader.loadAsync(new URL('./art/hosts-'+sheet+'.webp',import.meta.url).href)
    map.colorSpace=T.SRGBColorSpace
    const mat=new T.MeshBasicMaterial({map,vertexColors:true,alphaTest:.49,alphaToCoverage:true})
    // The untextured back of the hair has negative UVs.
    mat.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
        'if(vMapUv.x >= 0.0) diffuseColor *= texture2D(map,vMapUv);')
    }
    return mat
  }))
  const library=new Map()
  return (group,index,seed,shop)=>{
    const id=shop?hosts[shop.rowId]:(group.position.z===-34?dancers:visitors)[index]
    if(!library.has(id))library.set(id,[head(id,true),head(id,false)])
    const geo=library.get(id)
    const mesh=new T.Mesh(geo[0],materials[Math.floor(id/6)])
    group.add(mesh);mesh.matrixAutoUpdate=false
    mesh.name=shop?.name||'祭りの装い・'+index
    return (matrix,t)=>{
      const m=matrix.elements
      const far=(camera.position.x-m[12])**2+(camera.position.z-group.position.z-m[14])**2>6**2
      mesh.geometry=geo[+far]
      mesh.matrix.copy(matrix);mesh.matrixWorldNeedsUpdate=true
      const cycle=(t+seed*1.42)%(3.4+index*.13)
      mesh.morphTargetInfluences[0]=far?0:Math.max(0,Math.min(1,(.1-Math.abs(cycle-.1))*14))
    }
  }
}
