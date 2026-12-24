import * as T from './vendor/three.module.min.js'
import {texture,haze,shade} from './materials.mjs?v=12'
import {danceBeat,clapPulse} from './rhythm.mjs?v=13'
import {booths,lane} from './festival.mjs'

const {PI,sin,cos}=Math,tau=PI*2
function ellipse(c,x,y,w,h,color,a=0){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fill()
}

// Hand-drawn resist-dye emblems. Every counter gets a crest of its own, even
// when seen very close to the ground on a narrow screen.
function crest(c,id){
  const gold='#ffe1a3',dark='#361333'
  const dot=(x,y,r,ink=gold)=>ellipse(c,x,y,r,r,ink)
  const stroke=(d,width=3,ink=gold,fill=false)=>{
    const path=new Path2D(d)
    c.lineJoin='round';c.lineCap='round';c.lineWidth=width
    c.strokeStyle=c.fillStyle=ink;fill?c.fill(path):c.stroke(path)
  }
  const path=d=>stroke(d,1,gold,true)
  const arc=(x,y,r,w,ink=gold,a=0,b=tau)=>{
    c.lineWidth=w;c.strokeStyle=ink
    c.beginPath();c.arc(x,y,r,a,b);c.stroke()
  }
  const face=()=>{
    for(const x of [-7,7])dot(x,-2,2,dark)
    stroke('M-4 4Q0 8 4 4',2,dark)
  }
  c.save()
  arc(0,0,32,1.3);arc(0,0,28.5,2.4)
  switch(id){
    case 'goldfish':
      path('M5 -4 Q13 -19 22 -11 Q18 -4 22 3 Q13 6 5 3 L-8 12 L1 15 L-3 6 L3 -9 L-3 -16 L-7 -7Z')
      ellipse(c,-6,0,14,10,gold,-.21);dot(-12,-1,2.1,dark)
      stroke('M-6 -7 Q-2 0 -5 8',1.9,dark);dot(-19,-11,2);dot(-14,-17,2.7)
      break
    case 'tako':
      dot(0,-7,14)
      for(let i=-1;i<=1;i++)stroke('M'+i*9+' 1q6 6 0 10t1 7',5)
      dot(-7,-8,2,dark);dot(7,-8,2,dark);arc(0,-2,3.4,2,dark)
      break
    case 'shoot':
      for(let i=0;i<3;i++)arc(0,0,4+8*i,4)
      stroke('M-22 0h44M0 -22v44',2)
      break
    case 'ice':
      path('M-19 -2Q-22 -12 -14 -12Q-14 -23 -5 -18Q2 -28 8 -17Q18 -18 16 -10Q22 -9 19 -2Z')
      path('M-20 1H20Q15 11 3 12V17H10V20H-10V17H-3V12Q-16 11 -20 1Z')
      break
    case 'lottery':
      stroke('M0 18 Q4 -6 0 -10 Q-4 -23 -14 -15 Q-19 -7 0 -8 Q18 -7 14 -16 Q5 -22 0 -8',3)
      path('M-20 -5H-3V1H-20ZM3 -5H20V1H3ZM-16 4H-3V15H-16ZM3 4H16V15H3Z')
      break
    case 'yaki':
      path('M-22 1H22Q15 20 0 20Q-16 20 -22 1Z')
      stroke('M-10 -13L13 -18M-10 -10L16 -13M-8 -11V-4M-3 -11V-4M2 -11V-4',2.6)
      break
    case 'ring':
      for(const [x,y] of [[-9,5],[9,5],[0,-8]])arc(x,y,10,3.7)
      break
    case 'drink':
      stroke('M-6 -19H6V-6L10 0V17Q10 19 7 19H-7Q-10 19 -10 17V0L-6 -6Z',3)
      dot(0,-2,3);stroke('M-7 -14H7M-7 7H7M-7 12H7',3.1)
      break
    case 'cans':
      for(let i=0;i<3;i++)for(let j=0;j<=i;j++){
        const x=(j-i/2)*12,y=i*12-15
        c.fillStyle=gold;c.fillRect(x-4.5,y,9,10)
        c.fillStyle=dark;c.fillRect(x-4.5,y+2,9,1)
      }
      break
    case 'banana':
      path('M-20 -5 Q-16 24 8 18Q22 12 15 -16L18 -20L12 -21Q9 6 -16 -7Z')
      stroke('M-12 2Q2 12 11 -5',2,dark)
      break
    case 'pong':
      path('M-17 -3H14L10 18H-11Z');stroke('M-10 3H9',2,dark)
      dot(5,-13,6);dot(-6,-17,2.5);dot(-12,-11,2.2)
      break
    case 'cotton':
      for(let i=0;i<7;i++)dot(10*sin(tau*i/7),-5+9*cos(tau*i/7),7.4)
      dot(0,-5,9);stroke('M0 3V20',4);face()
      break
    case 'smart':
      arc(0,0,20,2.3)
      for(let i=0;i<6;i++)dot(13*sin(tau*i/6),13*cos(tau*i/6),2.1)
      dot(0,0,7)
      break
    case 'mole':
      dot(0,0,15);dot(-12,-11,6);dot(12,-11,6);face()
      stroke('M-18 11H18',3)
  }
  c.restore()
}

export function aprons(){
  // The two columns correspond to the two sides of the street. Index the
  // atlas by instance position so culling can reorder instances freely.
  const mat=shade(texture(1568,1232,c=>{
    booths.slice(0,14).forEach((b,i)=>{
      c.save();c.translate(8+784*(i%2),8+176*Math.floor(i/2))
      c.beginPath();c.rect(-8,-8,784,176);c.clip()
      draw(c,b,768,160)
      c.restore()
    })
  }))
  mat.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
       #include <uv_vertex>
       vec2 booth=vec2(step(.0,instanceMatrix[3].x),6.+floor(.5+instanceMatrix[3].z/${lane}));
       vMapUv=(vec2(8.)+booth*vec2(784.,176.)+vMapUv*vec2(768.,160.))/vec2(1568.,1232.);`)
  }
  return mat
  function draw(c,b,w,h){
    c.fillStyle=b.color;c.fillRect(-8,-8,w+16,h+16)
    c.fillStyle='rgba(9,5,45,.42)';c.fillRect(0,0,w,h)
    for(let j=0;j<8;j++)for(let i=-1;i<=14;i++)for(let r=4;r<32;r+=6){
      c.strokeStyle='#ffefcc49';c.lineWidth=2.1
      c.beginPath();c.arc(i*58+29*(j%2),45+j*19,r,PI,0);c.stroke()
    }
    const ink=c.createLinearGradient(0,0,0,h)
    ink.addColorStop(0,'#0d0509ed');ink.addColorStop(.46,'#713e2f54');ink.addColorStop(1,'#160818a5')
    c.fillStyle=ink;c.fillRect(0,0,w,h)
    for(let j=0;j<3;j++){
      c.save()
      c.translate(384+248*(j-1),84)
      const size=j===1?1.59:.94
      c.scale(size,size)
      haze(c,0,4,49,48,'#130320be')
      ellipse(c,0,0,32,32,'#361333')
      crest(c,b.id)
      c.restore()
    }
    for(const y of [13,17,143,147]){
      c.fillStyle='#ffc875a3'
      c.fillRect(0,y,w,1.6)
    }
    for(let i=0;i<w;i+=2){
      c.fillStyle='rgba(15,0,23,'+(.18+.13*cos(i*.12)+.05*cos(i*.31))+')';c.fillRect(i,0,2,h)
    }
    for(const x of [62,702])haze(c,x,30,194,129,'#ff924033')
  }
}

export function sidePanel(){
  return shade(texture(384,384,(c,w,h)=>{
    c.fillStyle='#211942';c.fillRect(0,0,w,h)
    haze(c,164,182,240,287,'#385b92e6')
    for(let j=0;j<4;j++){
      const x=[115,277,313,73][j],y=[128,205,65,243][j],r=[94,69,37,27][j]
      const ink=['#ffba62','#ff7c5c','#74ddd0','#ee7ac8'][j]
      haze(c,x,y,r,r,ink+'52')
      for(let i=0;i<28;i++){
        const a=2*PI*i/28,L=r*(i%2?.8:1)
        c.lineWidth=1.6;c.strokeStyle=ink
        c.beginPath();c.moveTo(x+.18*r*sin(a),y+.18*r*cos(a))
        c.lineTo(x+.86*L*sin(a),y+.86*L*cos(a));c.stroke()
        ellipse(c,x+L*sin(a),y+L*cos(a),2,2.6,'#ffeba6',-a)
      }
    }
    for(let j=0;j<5;j++)for(let i=-1;i<8;i++)for(let k=1;k<5;k++){
      c.strokeStyle='#9fe8d198';c.lineWidth=2
      c.beginPath();c.arc(i*66+j%2*33,322+j*18,k*8,PI,tau);c.stroke()
    }
    c.strokeStyle='#fec887';c.lineWidth=2
    c.strokeRect(9,9,w-18,h-18);c.strokeRect(14,14,w-28,h-28)
    for(let i=0;i<w;i+=2){
      c.fillStyle='rgba(19,0,24,'+(.21+.16*cos(i*.13)+.042*sin(i*.28))+')';c.fillRect(i,0,2,h)
    }
  }))
}

export function lattice(){
  // Screens catch the lantern light at both ends of the serving window.
  return shade(texture(480,288,(c,w,h)=>{
    c.fillStyle='#29122b';c.fillRect(0,0,w,h)
    for(const x of [48,432])haze(c,x,118,247,183,'#ff7039d9')
    for(const x of [51,427])haze(c,x,112,114,99,'#ffdc8dce')
    for(let i=0;i<30;i++){
      c.fillStyle='#1f0c20b0';c.fillRect(i*16,0,4,h)
      c.fillStyle='#fec1765a';c.fillRect(i*16+4,0,1,h)
    }
    for(let i=0;i<7;i++){
      c.fillStyle='#371525';c.fillRect(0,i*48,w,6)
      c.fillStyle='#dc7545';c.fillRect(0,i*48,w,1)
    }
    for(let i=0;i<5;i++){
      c.fillStyle='#4c1d1e';c.fillRect(i*120,0,10,h)
      c.fillStyle='#985536';c.fillRect(i*120+8,0,2,h)
    }
  }))
}

// Camera-independent stage light. The fans tilt on the beat, but their bases
// stay planted behind the yagura. The fan and flecks use two shared draws.
export function danceLights(scene){
  const luminous=map=>shade(map,{depthWrite:false,transparent:true,blending:T.AdditiveBlending,side:T.FrontSide})
  const shafts=luminous(texture(192,512,(c,w,h)=>{
    for(let j=0;j<h;j++){
      const k=1-j/h,s=3+k*92
      const glow=c.createLinearGradient(96-s,0,96+s,0)
      glow.addColorStop(0,'#00000000');glow.addColorStop(.2,'#b5ceff64')
      glow.addColorStop(.5,'#ffffffc1');glow.addColorStop(.8,'#b5ceff64');glow.addColorStop(1,'#00000000')
      c.fillStyle=glow;c.globalAlpha=(1-k)**1.1*Math.min(1,k*34);c.fillRect(0,j,w,1)
    }
  }))
  const ray=new T.InstancedMesh(new T.PlaneGeometry().translate(0,.5,0),shafts,10)
  const flecks=luminous(texture(64,64,c=>{
    haze(c,32,32,32,32,'#ffffff52')
    haze(c,32,32,29,4,'#fff4c180')
    haze(c,32,32,5,31,'#fff4c180')
    haze(c,32,32,8,8,'#ffffffff')
  }))
  const gems=new T.InstancedMesh(new T.PlaneGeometry(),flecks,72)
  for(const mesh of [ray,gems]){
    mesh.position.z=-34;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.boundingSphere=new T.Sphere(new T.Vector3(0,3,0),12)
    scene.add(mesh)
  }
  const glow={value:0},phase={value:0},pose=new T.Object3D()
  const palette=[0xffb451,0xfa5e69,0x1d84ff,0xff7f48,0xfeccb9].map(cl=>new T.Color(cl))
  for(let i=0;i<ray.count;i++)ray.setColorAt(i,palette[i%5])
  for(let i=0;i<gems.count;i++)gems.setColorAt(i,palette[(i+3)%5])
  function step(time,z,playing){
    if(z>-13&&!playing){
      ray.visible=gems.visible=false;glow.value=0
      return
    }
    ray.visible=gems.visible=true
    const beat=danceBeat(time),pulse=clapPulse(time)
    const light=(playing?.95:.62)*(.57+.14*cos(beat*tau)+.29*pulse)
    glow.value=light;phase.value=beat
    shafts.opacity=.71*light
    for(let i=0;i<ray.count;i++){
      const side=i<5?-1:1,k=i%5
      pose.position.set(side*2.97,.26,-1.47)
      pose.scale.set(1.25+.3*k,7.1+.29*k,1)
      pose.rotation.set(0,0,-side*(.08+.208*k+.126*sin(.53*beat+.41*k)))
      pose.updateMatrix();ray.setMatrixAt(i,pose.matrix)
    }
    for(let i=0;i<gems.count;i++){
      const angle=i*2.39996+.033*beat
      const rise=(i*.147+beat*.087)%1
      const radius=2.92+1.61*rise+.57*sin(3*i+rise)
      const size=(.12+.116*light)*sin(rise*PI)*(.61+.37*sin(7.8*i+beat*2.24))
      pose.position.set(radius*sin(angle),.074+rise*3.16,radius*cos(angle))
      pose.rotation.set(0,0,.38*sin(angle-.34*beat));pose.scale.set(size,size,1)
      pose.updateMatrix();gems.setMatrixAt(i,pose.matrix)
    }
    ray.instanceMatrix.needsUpdate=gems.instanceMatrix.needsUpdate=true
  }
  return {glow,phase,step}
}
