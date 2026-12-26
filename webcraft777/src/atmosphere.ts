import * as T from "three";
import {scatter} from "./world";

type Uniform<TValue>={value:TValue};
export const vector=(r:number,g:number,b:number)=>new T.Vector3(r,g,b);
export class Atmosphere {
  readonly sun={value:vector(0,1,0)};
  readonly horizon={value:vector(.78,.87,.83)};
  readonly zenith={value:vector(.23,.64,.8)};
  readonly day={value:1};
  readonly warm={value:0};
  readonly rain={value:0};
  private readonly seconds={value:0};
  private readonly extras={value:1};
  private readonly linearColor=new T.Color();
  readonly sky:T.Mesh<T.SphereGeometry,T.ShaderMaterial>;
  readonly clouds:T.InstancedMesh<T.BoxGeometry,T.ShaderMaterial>;
  constructor(scene:T.Scene,seed:number) {
    const uniforms={sun:this.sun,horizon:this.horizon,zenith:this.zenith,lightness:this.day,sunset:this.warm,
      rain:this.rain,seconds:this.seconds,extras:this.extras};
    const skyMat=new T.ShaderMaterial({ uniforms,side:T.BackSide,depthWrite:false,depthTest:true,
      vertexShader:`varying vec3 direction;
        void main(){
          direction=normalize(position);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
          gl_Position.z=gl_Position.w;
        }`,
      fragmentShader:`varying vec3 direction;
        uniform vec3 sun,horizon,zenith;
        uniform float lightness,sunset,rain,seconds,extras;
        void main(){
          vec3 d=normalize(direction);
          float h=max(d.y,0.),sd=dot(d,sun),moon=-sd,clear=1.-rain;
          vec3 col=mix(horizon,zenith,smoothstep(-.04,.74,h));
          float band=smoothstep(.02,.25,h)*(1.-smoothstep(.25,.60,h));
          col+=vec3(.135,.023,.059)*band*sunset;
          float sunHalo=pow(max(sd,0.),22.)*.18+pow(max(sd,0.),240.)*.35;
          float moonHalo=pow(max(moon,0.),38.)*.10;
          col+=clear*(vec3(1.,.56,.20)*sunHalo+vec3(.26,.45,.89)*moonHalo);
          if(lightness<.98 && d.y>.03 && rain<.95){
            vec2 skyGrid=d.xz/(1.+d.y)*180.;
            vec3 hash=fract(vec3(floor(skyGrid).xyx)*vec3(.1031,.1030,.0973));
            hash+=dot(hash,hash.yzx+33.33);
            float seed=fract((hash.x+hash.y)*hash.z);
            float star=step(.971,seed)*(1.-smoothstep(.04,.24,length(fract(skyGrid)-.5)));
            float night=(1.-lightness)*smoothstep(.03,.26,h)*clear;
            float twinkle=.72+extras*.23*sin(seconds*2.+seed*780.);
            col+=mix(vec3(.53,.78,1.),vec3(1.,.86,.59),fract(seed*232.))*star*twinkle*night;
            if(extras>.5){
              // Slowly folding bands of polar light over the northern sky.
              float arc=.46+.09*sin(d.x*6.+seconds*.056)+.043*sin(d.x*14.+d.z*4.-seconds*.073);
              float y=h-arc;
              float curtain=smoothstep(-.10,.01,y)*(1.-smoothstep(.01,.31,y));
              float fold=.58+.25*sin(d.x*45.+d.z*24.+seconds*.18)+.12*sin(d.x*134.-seconds*.63);
              col+=mix(vec3(.004,.19,.145),vec3(.068,.023,.15),smoothstep(.0,.21,y))
                *night*curtain*fold*smoothstep(.12,.90,-d.z);
            }
          }
          col=mix(col,vec3(1.,.92,.69),smoothstep(.9978,.9984,sd)*clear);
          col=mix(col,vec3(.81,.91,1.),smoothstep(.9985,.9990,moon)*clear);
          gl_FragColor=vec4(col,1.);
          #include <colorspace_fragment>
        }`
    });
    this.sky=new T.Mesh(new T.SphereGeometry(270,32,16),skyMat);
    // Opaque chunks go first. The far-depth sky now shades only visible sky
    // pixels; transparent water and glass still composite over it afterwards.
    this.sky.frustumCulled=false;this.sky.renderOrder=2;
    scene.add(this.sky);
    const cloudMat=new T.ShaderMaterial({uniforms,
      vertexShader:`varying float shade;varying float dist;uniform vec3 sun;
        void main(){vec4 pos=modelMatrix*instanceMatrix*vec4(position,1.);
        shade=.75+.13*normal.y+.11*dot(normal,sun);dist=length(pos.xyz-cameraPosition);
        gl_Position=projectionMatrix*viewMatrix*pos;}`,
      fragmentShader:`varying float shade;varying float dist;uniform float lightness,sunset,rain;uniform vec3 horizon;
        void main(){vec3 col=mix(vec3(.065,.102,.163),vec3(1.22,1.24,1.26),lightness)*shade;
          col=mix(col,vec3(1.,.48,.29)*shade,sunset*.77);
          col=mix(col,horizon*shade,rain*.86);
          gl_FragColor=vec4(mix(col,horizon,.12+.69*smoothstep(95.,260.,dist)),1.);
          #include <colorspace_fragment>
        }`
    });
    const clusters=68, parts=6;
    this.clouds=new T.InstancedMesh(new T.BoxGeometry(),cloudMat,clusters*parts);
    const dummy=new T.Object3D();
    for(let i=0;i<clusters;i++) {
      const x=scatter(i,11,seed)*480-112,z=scatter(i,12,seed)*480-112;
      const y=66+scatter(i,13,seed)*17;
      for(let j=0;j<parts;j++){
        const crest=1-Math.abs(j-2.5)/2.5;
        dummy.position.set(x+j*4.4,y+crest*1.5,z+scatter(i,j,seed)*6);
        dummy.scale.set(6+scatter(i+7,j,seed)*6,.82+crest*(3+scatter(i+12,j,seed)*5),4+scatter(i+77,j,seed)*7);
        dummy.updateMatrix();this.clouds.setMatrixAt(i*parts+j,dummy.matrix);
      }
    }
    this.clouds.computeBoundingSphere();scene.add(this.clouds);
  }
  update(t:number,camera:T.Camera,elapsed:number,rain=0,extras=true) {
    const a=(t-.25)*Math.PI*2;
    // Sunset sits across the inlet. Cloud colours and haze follow the same sun.
    this.sun.value.set(Math.cos(a)*.80,Math.sin(a),Math.cos(a)*.60).normalize();
    const e=this.sun.value.y, light=T.MathUtils.smoothstep(e,-.27,.32);
    const warm=Math.exp(-Math.pow((e-.065)/.25,2));
    this.day.value=light;this.warm.value=warm*(1-rain*.8);
    this.rain.value=rain;this.seconds.value=elapsed;this.extras.value=Number(extras);
    const skyColor=(out:T.Vector3,r:number,g:number,b:number)=>{
      this.linearColor.setRGB(Math.min(1,r),Math.min(1,g),Math.min(1,b),T.SRGBColorSpace);
      out.set(this.linearColor.r,this.linearColor.g,this.linearColor.b);
    };
    const haze=(sunny:number,storm:number)=>T.MathUtils.lerp(sunny,storm,rain);
    skyColor(this.zenith.value,haze(.047+light*.20+warm*.18,.11+light*.31),
      haze(.087+light*.51-warm*.12,.15+light*.35),haze(.20+light*.68-warm*.05,.23+light*.35));
    skyColor(this.horizon.value,haze(.23+light*.56+warm*.40,.21+light*.46),
      haze(.31+light*.60-warm*.22,.28+light*.48),haze(.46+light*.51-warm*.35,.37+light*.43));
    this.sky.position.copy(camera.position);
    this.clouds.position.x=Math.sin(elapsed/130)*45;
  }
  dispose(scene:T.Scene) {
    scene.remove(this.sky,this.clouds);
    this.sky.geometry.dispose();this.sky.material.dispose();this.clouds.geometry.dispose();this.clouds.material.dispose();this.clouds.dispose();
  }
}
interface LightUniforms {
  lampPositions:Uniform<T.Vector3[]>; lampCount:Uniform<number>; fogEnd:Uniform<number>; clock:Uniform<number>;
  shadows:Uniform<number>; submerged:Uniform<number>; extras:Uniform<number>; lampColors:Uniform<T.Vector3[]>; schoolLight:Uniform<number>;
}
export function terrainMaterial(atlas:T.DataTexture,heightMap:T.DataTexture,sky:Atmosphere,shared:LightUniforms,transparent:boolean) {
  return new T.ShaderMaterial({transparent,depthWrite:!transparent,uniforms:{
    ...shared, atlas:{value:atlas}, columnHeights:{value:heightMap},sun:sky.sun, lightness:sky.day,
    sunset:sky.warm,horizon:sky.horizon,zenith:sky.zenith,rain:sky.rain},
    vertexShader:`
      attribute vec3 surface;
      uniform sampler2D columnHeights;uniform vec3 sun;uniform vec3 lampPositions[4],lampColors[4];
      uniform float clock,lightness,sunset,shadows,extras,schoolLight,rain;uniform int lampCount;
      // Material IDs are categorical; perspective interpolation can turn 13
      // into 12.999999 and break the water branch halfway across a triangle.
      varying vec2 tex;varying vec3 lighting;varying float depth;flat varying float kind;varying vec3 point;varying float waterDepth;
      float heightAt(vec2 xz){return texture2D(columnHeights,(floor(xz)+.5)/256.).r*255.;}
      void main(){
        vec3 p=position;kind=surface.z;
        if(extras>.5 && (kind==6. || kind==41.)) {float strength=kind==6.?.012:.044;
          p.x+=sin(clock*1.35+p.x*.66+p.z*.48+p.y*.32)*strength*(1.+rain*.7);
        }
        if(extras>.5 && kind==13. && fract(p.y)>.5){p.y+=sin(clock*.82+p.x*.63+p.z*.48)*.016;}
        vec3 outside=p+normal*.055;
        vec2 uvh=outside.xz;
        // Four neighbouring columns blend at a corner. Sample cover even on
        // low quality so lanterns keep their purpose underground.
        vec2 offs=vec2(.19,.19);
        float overhead=heightAt(uvh+offs)-outside.y;
        waterDepth=kind==13.?max(0.,-overhead-.9):0.;
        float cover=smoothstep(.20,3.8,overhead);
        float shade=1.;
        if(shadows>.5){
          cover=.25*(cover+smoothstep(.20,3.8,heightAt(uvh-offs)-outside.y)
            +smoothstep(.20,3.8,heightAt(uvh+vec2(offs.x,-offs.y))-outside.y)
            +smoothstep(.20,3.8,heightAt(uvh+vec2(-offs.x,offs.y))-outside.y));
          vec2 dir=normalize(sun.xz+vec2(.00001));
          float castShade=0.;
          for(int i=1;i<=5;i++){
            if(i>3 && shadows<1.5)break;
            float s=float(i)*1.35;
            float delta=heightAt(uvh+dir*s)+.90-(outside.y+s*max(sun.y,.14)/max(length(sun.xz),.10));
            castShade=max(castShade,smoothstep(.25,1.65,delta));
          }
          float nearShade=1.-smoothstep(18.,shadows>1.5?50.:34.,distance(cameraPosition,p));
          shade=1.-.42*castShade*nearShade;
        }
        float face=.86+.14*normal.y+.044*normal.x-.037*normal.z;
        float diffuse=max(0.,dot(normal,sun));
        vec3 ambient=mix(vec3(.225,.31,.51),vec3(.56,.665,.73),lightness);
        ambient*=mix(vec3(1.),vec3(.77,.88,1.),rain);
        vec3 sunlight=mix(vec3(.68,.56,.39),vec3(1.20,.40,.13),sunset)*(1.-rain*.83);
        vec3 ambientLight=max(ambient*mix(1.,.30,cover),schoolLight*vec3(.38,.43,.46));
        lighting=(ambientLight+sunlight*diffuse*lightness*shade*(1.-cover))*
          surface.x*face*surface.y;
        if(rain>.0 && extras>.5 && normal.y>.9 && kind!=13. && kind<40.){
          float sky=1.-step(.18,texture2D(columnHeights,(floor(uvh)+.5)/256.).g*255.-outside.y);
          float sheen=1.-abs(normalize(cameraPosition-p).y);
          lighting+=vec3(.13,.22,.28)*rain*sky*sheen*sheen;
        }
        for(int i=0;i<4;i++){
          if(i>=lampCount)break;
          vec3 d=lampPositions[i]-p;float lengthD=length(d);
          float reach=max(0.,1.-lengthD/8.);
          lighting+=lampColors[i]*reach*reach*(.45+.55*max(0.,dot(normal,d/max(lengthD,.01))));
        }
        if(kind==12. || kind==25.) lighting=max(lighting,vec3(1.10,1.04,.98));
        if(kind==23.)lighting=max(lighting,vec3(.25,.38,.40));
        tex=uv;point=p;vec4 mv=viewMatrix*vec4(p,1.);depth=length(mv.xyz);gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`
      uniform sampler2D atlas,columnHeights;uniform vec3 horizon,sun,zenith;uniform float fogEnd,clock,submerged,extras,rain,lightness;
      varying vec2 tex;varying vec3 lighting;varying float depth;flat varying float kind;varying vec3 point;varying float waterDepth;
      // An approximate silhouette of hills and trees from the same edited
      // height map as sunlight. No second world render or reflection buffer.
      float shoreReflection(vec3 origin,vec3 ray){
        float land=0.,dist=1.6;
        for(int i=0;i<7;i++){
          vec3 p=origin+ray*dist;
          float top=texture2D(columnHeights,p.xz/256.).r*255.+1.;
          land=max(land,smoothstep(-.65,2.1,top-p.y)*(1.-smoothstep(14.,44.,dist)));
          dist*=1.69;
        }
        return land;
      }
      void main(){
        vec2 dx=dFdx(tex),dy=dFdy(tex);
        // No derivative may reach a mip containing colours from another cell.
        float lodCap=min(1.,.045/max(.00001,max(length(dx),length(dy))));
        vec4 raw=textureGrad(atlas,tex,dx*lodCap,dy*lodCap);
        if(raw.a<.1)discard;
        if((kind==6. || kind==40. || kind==41.) && raw.a<.48)discard;
        vec3 col=raw.rgb*lighting;
        if(kind==13.){
          vec3 eye=normalize(cameraPosition-point);
          float fres=pow(max(0.,1.-abs(eye.y)),3.);
          float deep=smoothstep(.3,3.9,waterDepth);
          col=mix(col*vec3(.70,1.13,1.14),vec3(.009,.118,.224)*lighting,deep*.72);
          vec3 reflection=mix(horizon,zenith,smoothstep(.025,.74,abs(eye.y)));
          if(extras>.5 && submerged<.5){
            float swell=sin(point.z*.73+point.x*.47+clock*.42)+cos(point.x*.69-point.z*.93-clock*.64);
            float wave=sin(point.x*1.18+point.z*.78+clock+swell)*sin(point.x*.37-point.z*2.2+clock*.5);
            float glint=sin(point.z*5.7+point.x*1.53+depth*8.+clock*1.67+wave*2.+swell);
            vec3 ripple=normalize(vec3(wave*.048+glint*.023,1.,cos(point.z*.8+clock)*.023+wave*.018));
            vec3 ray=reflect(-eye,ripple);
            float land=shoreReflection(point,vec3(ray.x,max(.01,ray.y),ray.z));
            reflection=mix(reflection,vec3(.044,.116,.103)*lighting,land*.86);
            col=mix(col,reflection,.09+.54*fres);
            float sparkle=pow(max(0.,dot(reflect(sun.y>0.?-sun:sun,ripple),eye)),96.);
            col+=mix(vec3(.24,.39,.54),vec3(.92,.68,.41),lightness)*sparkle*(1.-rain);
            float crest=smoothstep(.48,.93,wave)*smoothstep(.78,.99,glint);
            float shore=(1.-smoothstep(.1,1.30,waterDepth))*smoothstep(.92,1.,glint);
            col+=vec3(.29,.41,.42)*(crest+.38*shore)*(.26+.65*lightness)*(1.-rain*.67);
            if(rain>.0 && depth<19. && texture2D(columnHeights,point.xz/256.).g*255.<point.y+.22){
              vec2 uv=point.xz*1.23;
              vec3 hash=fract(vec3(floor(uv).xyx)*vec3(.109,.113,.127));
              hash+=dot(hash,hash.yzx+31.47);
              hash=fract((hash.xxy+hash.yzz)*hash.zyx);
              float pulse=fract(clock*1.85+hash.x);
              vec2 center=.26+.48*hash.yz;
              float ring=abs(length(fract(uv)-center)-pulse*.24);
              col+=vec3(.25,.33,.41)*rain*(1.-pulse)*(1.-smoothstep(.012,.040,ring))*(1.-smoothstep(12.,19.,depth));
            }
          } else col=mix(col,reflection,.10+.43*fres);
          raw.a=mix(mix(raw.a,.85,deep),.93,fres);
        }
        float d=depth/fogEnd;
        float f=mix(.078,.34,rain)*smoothstep(.26,.94,d);
        f=mix(f,1.,smoothstep(.73-rain*.28,1.,d));
        col=mix(col,horizon,f);
        if(submerged>.5)col=mix(col,vec3(.026,.19,.20),.18+.78*smoothstep(1.,19.,depth));
        gl_FragColor=vec4(col,raw.a);
        #include <colorspace_fragment>
      }`});
}

/** Four camera-facing glows share the renderer's existing nearest-light list.
 * Place each at the nearest corner's depth so normal depth testing still
 * conceals it behind walls, without a post-process or a framebuffer copy. */
export function lampHalos(shared:LightUniforms,sky:Atmosphere) {
  const geometry=new T.InstancedBufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
  geometry.setIndex([0,1,2,0,2,3]);
  geometry.instanceCount=4;
  const material=new T.ShaderMaterial({
    uniforms:{...shared,lightness:sky.day},blending:T.AdditiveBlending,
    transparent:true,depthWrite:false,
    vertexShader:`
      uniform vec3 lampPositions[4],lampColors[4];
      uniform float lightness;
      varying vec2 corner;
      varying vec3 glow;
      varying float power;
      void main(){
        int i=gl_InstanceID;
        vec3 p=lampPositions[i];
        vec3 dir=cameraPosition-p;
        float distanceToLight=max(length(dir),.001);
        dir/=distanceToLight;
        vec3 a=abs(dir);
        float face=.51*(a.x+a.y+a.z);
        vec4 center=viewMatrix*vec4(p+dir*face,1.);
        center.xy+=position.xy*1.42;
        gl_Position=projectionMatrix*center;
        corner=position.xy;
        glow=lampColors[i];
        power=(.51-.24*lightness)*smoothstep(1.1,2.35,distanceToLight)
          *(1.-smoothstep(13.,23.,distanceToLight));
      }`,
    fragmentShader:`
      varying vec2 corner;
      varying vec3 glow;
      varying float power;
      void main(){
        float halo=max(0.,1.-dot(corner,corner));
        halo*=halo;
        gl_FragColor=vec4(glow,halo*halo*power);
        #include <colorspace_fragment>
      }`
  });
  const mesh=new T.Mesh(geometry,material);
  mesh.renderOrder=2;
  mesh.frustumCulled=false;
  mesh.visible=false;
  return mesh;
}
