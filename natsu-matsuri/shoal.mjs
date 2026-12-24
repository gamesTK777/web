import * as T from './vendor/three.module.min.js'
import {texture,haze,shade} from './materials.mjs'

// The pond in the walking view uses one shoal of ellipsoids. The fins and
// tail follow the local heading of each fish, not the direction of the camera.
export function pond(scene,b){
  const pool=new T.Group()
  pool.position.set(b.x,1.12,b.z);pool.rotation.y=-b.side*Math.PI/2
  const water=texture(768,256,c=>{
    c.fillStyle='#0b6592';c.fillRect(0,0,768,256)
    for(let j=0;j<6;j++)haze(c,75+j*136,120,125,150,j%2?'#00f5c198':'#66f6ff73')
    c.strokeStyle='#c5fffe36';c.lineWidth=2
    for(let i=0;i<115;i++){
      const x=i*79%818-25,y=i*61%299-19
      c.beginPath();c.ellipse(x,y,22+10*Math.sin(i),22,.15,-i,5-i);c.stroke()
    }
    for(let s=1;s<5;s++)for(let i=0;i<32;i++){
      c.fillStyle=i%2?'#fff8c987':'#ffb66788'
      c.fillRect(170*s-55+Math.sin(i*3)*9,3+i*3,21+16*Math.cos(i),1.52)
    }
  })
  const shine=texture(384,128,c=>{
    for(let i=0;i<145;i++){
      const x=i*43%384,y=i*173%128
      c.fillStyle='#b6ffff91';c.fillRect(x,y,7+6*Math.sin(i),1)
    }
  })
  shine.wrapS=T.RepeatWrapping;shine.wrapT=T.RepeatWrapping
  for(const [map,y] of [[water,0],[shine,.032]]){
    const plane=new T.Mesh(new T.PlaneGeometry(3,.87),shade(map,{transparent:y>0,depthWrite:!y}))
    plane.position.set(0,y,.214);plane.rotation.x=-Math.PI/2;pool.add(plane)
  }
  const fish=new T.InstancedMesh(new T.SphereGeometry(1,9,6),new T.MeshLambertMaterial({emissive:0x231223}),24*12)
  fish.boundingSphere=new T.Sphere(new T.Vector3(),2)
  pool.add(fish);scene.add(pool)
  const obj=new T.Object3D(),color=new T.Color(),base=new T.Object3D(),m=new T.Matrix4()
  let first=true,n
  function part(tint,x,y,z,w,h,d,a=0){
    obj.position.set(x,y,z);obj.rotation.y=a;obj.scale.set(w,h,d);obj.updateMatrix()
    fish.setMatrixAt(n,m.multiplyMatrices(base.matrix,obj.matrix))
    if(first)fish.setColorAt(n,color.set(tint))
    n++
  }
  return t=>{
    n=0
    shine.offset.set(.03*t,.09*Math.sin(t))
    for(let i=0;i<24;i++){
      const p=t*(.64+.05*(i%7))+i*2.163
      const col=['#fb4717','#ffc225','#e02520','#fd6021','#201c37'][i%5]
      base.position.set((i%6-2.5)*.439+.218*Math.sin(p),.007+i*.00012,Math.floor(i/6)*.184-.058+.07*Math.cos(p))
      base.rotation.y=Math.atan2(.07*Math.sin(p),.218*Math.cos(p))
      base.updateMatrix()
      part(col,0,0,0,.062,.022,.032)
      part(i%3?'#ffc96b':'#fffbcf',.006,.019,0,.022,.006,.014)
      for(const s of [-1,1]){
        part(col,-.078,0,s*.012,.041,.008,.014,s*.36+.52*Math.sin(8*p))
        part('#ffbd42',.004,.003,s*.03,.018,.005,.01,s*.52)
        part('#ffa343',-.084,.004,s*.012,.041,.005,.006,s*.36+.52*Math.sin(8*p))
        part('#261225',.04,.014,s*.02,.008,.007,.007)
        part('#fffbdc',.043,.018,s*.024,.0032,.003,.0028)
      }
    }
    fish.instanceMatrix.needsUpdate=true;first=false
  }
}
