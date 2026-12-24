import * as T from './vendor/three.module.min.js'
import {sfx} from './sound.mjs?v=14'

// Every launch, star and ember shares one static vertex buffer. The GPU evaluates
// the ballistic curves using festival time, without uploading any new positions.
const shells=[
  [0,  -9,16.8,7.3,0xffaf30,0xff1838],
  [2.7, 15,14,6.7,0x20deff,0xb653ff],
  [5.2,-17,13.4,6,0xff2057,0xffd743],
  [5.8,  4,17.1,8.3,0xffcc79,0x4aff86],
  [9.4, 12,15.9,7.6,0x9881ff,0xffc25e],
  [12, -13,14.8,7.4,0x42ff9c,0xff5142],
  [14.6,-15,15,6.8,0xff553f,0xffd681],
  [14.9,15,14,6.4,0xff3766,0xffd681],
  [15.3, 0,17.8,9.2,0xffdf90,0xff9148],
]
const cycle=19
export function createNight(scene){
  const positions=[],motion=[],clock=[],colors=[]
  let seed=918
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296
  for(const [start,x,y,r,outer,inner] of shells){
    const z=-62-rnd()*3
    const glow=new T.Color(outer)
    positions.push(x,y,z)
    motion.push(0,0,0,0)
    colors.push(glow.r,glow.g,glow.b)
    clock.push(start,0,1.4)
    for(let i=-1;i<169;i++){
      const core=i>119
      const d=r*(core?.55:1)*(.95+rnd()*.08)
      const col=new T.Color(core?inner:outer)
      const a=i*2.39996+.056*rnd(),h=rnd()*2-1,flat=Math.sqrt(1-h*h)
      const size=5.9+rnd()*4.1,life=1.28+rnd()*.7
      const rocket=i<0
      for(let j=0;j<(rocket?22:9);j++){
        positions.push(x,y,z)
        motion.push(d*Math.cos(a)*flat,d*Math.sin(a)*flat,d*h,rocket?-1:size)
        colors.push(col.r,col.g,col.b)
        clock.push(start,j,life)
      }
    }
  }
  const geo=new T.BufferGeometry()
  for(const [name,arr,size] of [['position',positions,3],['motion',motion,4],['timing',clock,3],['tint',colors,3]])
    geo.setAttribute(name,new T.Float32BufferAttribute(arr,size))
  const time={value:0}
  const material=new T.ShaderMaterial({
    uniforms:{time},fog:false,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,
    vertexShader:`
      uniform float time;
      attribute vec4 motion;
      attribute vec3 timing;
      attribute vec3 tint;
      varying vec3 hue;
      varying float light;
      void main(){
        float age=mod(time-timing.x+19.,19.);
        float j=timing.y;
        float t=age-.92;
        bool rocket=motion.w<0.;
        if((rocket && t>.15)||(!rocket && (t<0.||t>timing.z))){
          gl_Position=vec4(2.,2.,2.,1.);
          gl_PointSize=1.;
          light=0.;
          hue=vec3(0.);
          return;
        }
        vec3 p=position;
        float size;
        if(rocket){
          float k=clamp((age-.006*j)/.92,0.,1.);
          p.y*=1.-pow(1.-k,1.4);
          p.x-=p.x*(1.-k)*.15+.04*sin(k*38.);
          hue=vec3(1.,.55,.20);
          light=(1.-j*.046)*(1.-smoothstep(.0,.15,t));
          size=j==0.?10.:4.;
        }else if(motion.w==0.){
          hue=tint;
          light=.54*exp(-t*4.4)+.11*(1.-smoothstep(.12,1.4,t));
          size=78.+163.*(1.-exp(-3.3*t));
        }else{
          float u=max(0.,t-.028*j);
          float lag=j*.108;
          p+=motion.xyz*(1.-exp(-2.36*u));
          p.y-=u*u*1.4;
          p.x-=u*u*.17;
          hue=mix(tint,vec3(1.,.71,.32),smoothstep(.32,.99,u/timing.z));
          light=(1.-smoothstep(timing.z*.58,timing.z,t))*(1.-lag);
          float glitter=.82+.18*sin(34.*t+motion.w*126.);
          size=motion.w*glitter;
          if(j>0.){size*=.61;light*=.48*smoothstep(.0,.08,u);}
        }
        vec4 v=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*v;
        gl_PointSize=clamp(size*58./max(1.,-v.z),1.,motion.w==0.?228.:23.);
      }
    `,
    fragmentShader:`
      varying vec3 hue;
      varying float light;
      void main(){
        vec2 d=gl_PointCoord*2.-1.;
        float r2=dot(d,d);
        if(r2>1.)discard;
        float core=exp(-32.*r2);
        float shine=.56*exp(-4.*r2)+.6*exp(-16.*r2);
        gl_FragColor=vec4(mix(hue,vec3(1.),core*.76),light*shine);
        #include <colorspace_fragment>
      }
    `
  })
  const sparks=new T.Points(geo,material)
  sparks.frustumCulled=false
  scene.add(sparks)
  let prev=-1
  return seconds=>{
    time.value=seconds%cycle
    if(prev>=0&&seconds-prev<.34){
      for(const [start,x] of shells){
        const now=seconds-start-1.23
        if(Math.floor(now/cycle)>Math.floor((prev-start-1.23)/cycle))sfx('distant',.16,x/32)
      }
    }
    prev=seconds
  }
}
