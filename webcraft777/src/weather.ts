import * as T from "three";
import {HEIGHT, SIZE, scatter, type World} from "./world";

export type WeatherMode = 'auto' | 'clear' | 'rain';

// The same saved time (or shared room clock) gives the same shower. Each
// world gets its own start within the afternoon, well clear of spawn at .39.
export function shower(day:number,seed:number) {
  const phase=day-.59-(scatter(91,47,seed)-.5)*.068;
  return 1-T.MathUtils.smoothstep(Math.abs(phase),.034,.053);
}

// G stores the first exposed surface *including* glass roofs and lake water.
// R is the original light map, which intentionally lets those pass sunlight.
export function updateColumn(world:World,columns:Uint8Array,index:number) {
  const solid=world.highest[index];
  let top=HEIGHT-1;
  while(top>solid && world.data[top*SIZE*SIZE+index]===0) top--;
  const opaque=Math.max(0,solid);
  if(columns[index*2]===opaque && columns[index*2+1]===top+1) return false;
  columns[index*2]=opaque;
  columns[index*2+1]=top+1;
  return true;
}

// A periodic volume of drops stays anchored in the world while the camera
// moves. No per-drop CPU work, uploads or particle allocation during play.
export class RainCurtain {
  readonly streaks:T.LineSegments<T.BufferGeometry,T.ShaderMaterial>;
  constructor(scene:T.Scene,columnHeights:T.DataTexture,seed:number) {
    const count=5200;
    const points=new Float32Array(count*2*3);
    const tips=new Float32Array(count*2);
    for(let i=0;i<count;i++) {
      const x=28*scatter(83,i,seed),y=21*scatter(100,i,seed),z=28*scatter(129,i,seed);
      points.set([x,y,z,x,y,z],i*6);
      tips[2*i+1]=1;
    }
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.BufferAttribute(points,3));
    geometry.setAttribute('tip',new T.BufferAttribute(tips,1));
    const material=new T.ShaderMaterial({
      transparent:true,depthWrite:false,
      uniforms:{columnHeights:{value:columnHeights},seconds:{value:0},opacity:{value:0}},
      vertexShader:`
        attribute float tip;
        uniform sampler2D columnHeights;
        uniform float seconds,opacity;
        varying float strength;
        void main(){
          vec3 q=position;
          q.y-=seconds*13.;
          vec3 span=vec3(28.,21.,28.);
          vec3 offset=mod(q-cameraPosition+span*.5,span)-span*.5;
          vec3 p=cameraPosition+offset;
          float roof=texture2D(columnHeights,(floor(p.xz)+.5)/256.).g*255.;
          strength=opacity*step(roof,p.y)*(1.-smoothstep(8.,13.,length(offset)));
          strength*=mix(.85,.10,tip)*smoothstep(.75,2.,length(offset));
          p.y+=tip*(.29+fract(position.x)*.26);
          gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
        }`,
      fragmentShader:`
        varying float strength;
        void main(){
          gl_FragColor=vec4(.57,.78,.93,strength);
          #include <colorspace_fragment>
        }`
    });
    this.streaks=new T.LineSegments(geometry,material);
    this.streaks.frustumCulled=false;
    this.streaks.renderOrder=2;
    this.streaks.visible=false;
    scene.add(this.streaks);
  }
  update(time:number,rain:number,daylight:number,quality:'high'|'standard'|'low',underwater:boolean) {
    this.streaks.visible=rain>.02&&!underwater;
    if(!this.streaks.visible) return;
    const uniforms=this.streaks.material.uniforms;
    uniforms.seconds.value=time%210;
    uniforms.opacity.value=(.31+.22*daylight)*rain;
    this.streaks.geometry.setDrawRange(0,quality==='high'?10400:quality==='low'?2400:6800);
  }
  dispose() {
    this.streaks.removeFromParent();
    this.streaks.geometry.dispose();
    this.streaks.material.dispose();
  }
}
