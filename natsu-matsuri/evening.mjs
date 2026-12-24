import * as T from './vendor/three.module.min.js'
import {booths} from './festival.mjs'
import {texture,haze} from './materials.mjs'

// A summer breeze moves the paper tails on the glass bells and catches
// the steam over the two hot plates. No simulation state survives a frame.
export function evening(scene){
  const active=booths.slice(0,14)
  const pane=new T.PlaneGeometry(1,1)
  const glass=new T.SphereGeometry(1,18,12,0,Math.PI*2,0,2.27)
  const paint=texture(256,144,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h)
    for(const [n,col] of [[0,'#efffffac'],[.38,'#7ecfc549'],[.86,'#acfbfbad'],[1,'#1d93b6ea']])g.addColorStop(n,col)
    c.fillStyle=g;c.fillRect(0,0,w,h)
    for(let j=0;j<4;j++){
      c.fillStyle='#ec4632'
      const x=j*64+30,y=82+Math.sin(j*6)*22
      c.beginPath();c.ellipse(x,y,11,12,0,0,7);c.fill()
      c.beginPath();c.moveTo(x+7,y);c.lineTo(x+22,y-11);c.lineTo(x+20,y+10);c.fill()
      c.fillStyle='#fffbe9'
      c.beginPath();c.ellipse(x-4,y-31,3,16,.1,0,7);c.fill()
      c.beginPath();c.ellipse(x+11,y+33,3,4,.1,0,7);c.fill()
    }
  })
  const wish=texture(64,192,(c,w,h)=>{
    c.fillStyle='#64666c';c.fillRect(0,0,w,h)
    for(let j=0;j<4;j++)for(let k=0;k<6;k++){
      const x=k*17-8,y=h-15*j
      c.fillStyle=j%2?'#ffffffa8':'#fff9c789'
      c.beginPath();c.arc(x,y,7,0,Math.PI*2);c.fill()
    }
    c.fillStyle='#663224';c.beginPath();c.arc(32,9,4,0,7);c.fill()
    c.fillStyle='#fff9e7';c.font='bold 45px Matsuri,serif';c.textAlign='center'
    c.fillText('夏',32,67);c.fillText('祭',32,125)
  })
  function batch(geometry,params,n=active.length){
    const mesh=new T.InstancedMesh(geometry,new T.MeshBasicMaterial(params),n)
    mesh.frustumCulled=false;scene.add(mesh)
    return mesh
  }
  const bells=batch(glass,{map:paint,transparent:true,depthWrite:false})
  const silk=batch(pane,{map:wish,side:T.DoubleSide})
  const rope=batch(new T.CylinderGeometry(.0019,.0019,.44,5),{color:'#ecc585'})
  const world=new T.Object3D(),part=new T.Object3D(),matrix=new T.Matrix4()
  const fixed=active.map(({x,z,side},i)=>{
    world.position.set(x,0,z)
    world.rotation.y=-side*Math.PI/2
    world.updateMatrix()
    const dx=-.733*side
    function put(mesh,x,y,z,w,h,d){
      part.position.set(x,y,z);part.scale.set(w,h,d);part.updateMatrix()
      mesh.setMatrixAt(i,matrix.multiplyMatrices(world.matrix,part.matrix))
    }
    put(rope,dx,1.991,-.13,1,1,1)
    put(bells,dx,1.864,-.13,.071,.075,.071)
    silk.setColorAt(i,new T.Color(i%2?'#ff9f85':'#80f6ff'))
    return {matrix:world.matrix.clone(),dx}
  })
  const mist=texture(96,96,c=>haze(c,48,48,48,48,'#ffefe2a3'))
  const steam=batch(pane,{map:mist,side:T.DoubleSide,transparent:true,depthWrite:false,opacity:.24},42)
  const hot=active.filter(b=>b.id==='yaki'||b.id==='tako')
  const glint=texture(64,64,c=>{
    haze(c,32,32,32,32,'#ff9439a8');haze(c,32,32,9,9,'#fffad6ff')
  })
  const dots=batch(pane,{map:glint,transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending},128)
  const {cos,sin,PI}=Math
  return t=>{
    fixed.forEach(({matrix:base,dx},i)=>{
      const w=.29*sin(t*2.3+i*3)*(.74+.26*sin(t*.67))
      part.position.set(dx+.087*sin(w),1.771-.087*cos(w),-.13)
      part.rotation.set(0,.26*sin(t+i),w)
      part.scale.set(.062,.174,1);part.updateMatrix()
      silk.setMatrixAt(i,matrix.multiplyMatrices(base,part.matrix))
    })
    for(let i=0;i<42;i++){
      const {x,z}=hot[i%2],u=(t*.69+.22*i+sin(i)*.1)%1
      const size=.075+.27*u
      part.position.set(x-.16+.078*cos(i*2)+u*.054,1.18+u*.44,z-.27+.69*sin(i*2.16)+.11*u*sin(7*u+t+i))
      part.scale.set(size*sin(PI*u),size*1.4,1)
      part.rotation.set(0,-PI/2,0);part.updateMatrix();steam.setMatrixAt(i,part.matrix)
    }
    for(let i=0;i<dots.count;i++){
      const s=i%2?1:-1,p=i*1.32+t*.7
      const size=.075*(.59+.46*sin(i+t))+.003
      part.position.set(s*(2.4+.65*sin(p)),.65+(i%23)*.13+.26*sin(p*1.22),3-i*.289+.33*cos(p))
      part.scale.set(size,size,1);part.rotation.set(0,-s*.78,0);part.updateMatrix()
      dots.setMatrixAt(i,part.matrix)
    }
    for(const m of [silk,steam,dots])m.instanceMatrix.needsUpdate=true
  }
}
