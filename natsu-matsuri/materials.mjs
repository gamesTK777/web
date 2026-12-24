import * as T from './vendor/three.module.min.js'
import {lane} from './festival.mjs'
const tau=2*Math.PI
let seed=747
export const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
export const shade=(map,props={})=>new T.MeshBasicMaterial({map,side:T.DoubleSide,...props})
export function texture(w,h,draw){
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  const c=canvas.getContext('2d')
  draw(c,w,h)
  const tex=new T.CanvasTexture(canvas)
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  return tex
}
function noise(c,w,h,power){
  const image=c.getImageData(0,0,w,h),data=image.data
  for(let i=0;i<data.length;i+=4){
    const k=(rand()+rand()-1)*power
    data[i]+=k;data[i+1]+=k;data[i+2]+=k
  }
  c.putImageData(image,0,0)
}
function wash(c,h,colors){
  const g=c.createLinearGradient(0,0,0,h)
  colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s))
  return g
}
export function haze(c,x,y,w,h,color){
  c.save();c.translate(x,y);c.scale(w,h)
  const g=c.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}
export function lamp(red){
  const material=shade(texture(128,192,(c,w,h)=>{
    c.fillStyle=wash(c,h,red?['#2f100b','#c82710','#ff6628','#ffb451','#ff531e','#9e1f16','#491313']:['#5b2511','#ed9125','#ffdc78','#fffbd7','#ffe084','#ff9d30','#952e12'])
    c.fillRect(0,0,w,h)
    for(let j=0;j<h;j+=6){
      c.fillStyle='#6f290b65';c.fillRect(0,j,w,1.7)
      c.fillStyle='#fff9c149';c.fillRect(0,j+2,w,1)
    }
    noise(c,w,h,14)
  }))
  // The folded paper appears darker when viewed along the lantern's rim.
  material.onBeforeCompile=shader=>{
    shader.vertexShader='varying float paper;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      vec3 n=normalize(normalMatrix*mat3(instanceMatrix)*normal);
      paper = abs(dot(n,normalize(mvPosition.xyz)));`)
    shader.fragmentShader='varying float paper;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      outgoingLight *= vec3(.46,.30,.39) + vec3(.98,.95,.89) * paper;
      #include <opaque_fragment>`)
  }
  return material
}
export function wood(){
  return shade(texture(128,768,(c,w,h)=>{
    const bark=c.createLinearGradient(0,0,w,0)
    for(const [k,color] of [[0,'#4a1e1e'],[.03,'#b87039'],[.08,'#9d5830'],[.66,'#723221'],[.96,'#52201e'],[1,'#d57d39']])
      bark.addColorStop(k,color)
    c.fillStyle=bark;c.fillRect(0,0,w,h)
    for(let i=0;i<240;i++){
      c.fillStyle=i%2?'#40221a28':'#ffc87b27'
      c.fillRect(rand()*w,rand()*h,rand()*4,rand()*h*.7)
    }
    noise(c,w,h,23)
  }))
}
export function sign(b,vertical=false){
  const w=vertical?208:1024,h=vertical?768:204
  return shade(texture(w,h,c=>{
    c.fillStyle=b.color;c.fillRect(0,0,w,h)
    // Cloth folds and the wave crest used throughout the market.
    c.fillStyle='#fff1bf38'
    for(let j=0;j<3;j++)for(let i=-1;i<17;i++){
      for(let r=6;r<36;r+=7){
        c.strokeStyle='#fff8d830';c.lineWidth=2
        c.beginPath();c.arc(i*72+36*(j%2),h-34+j*20,r,Math.PI,0);c.stroke()
      }
    }
    if(!vertical){
      for(const x of [81,943]){
        c.save(); c.translate(x,102);c.rotate(.2)
        for(let k=0;k<18;k++){
          c.rotate(tau/18);c.fillStyle='#ffde8a';c.fillRect(-2,12,4,35);c.fillRect(-2,51,4,6)
        }
        c.restore()
      }
      haze(c,240,70,275,195,'#ffc65867');haze(c,805,70,260,197,'#ffd45666')
    }
    c.fillStyle=wash(c,h,['#0f0a2185','#ffffff00','#50151800','#2b0a2352']);c.fillRect(0,0,w,h)
    c.textAlign='center';c.textBaseline='middle'
    const n=b.name.length
    c.font=`${vertical?Math.min(128,635/n):Math.min(134,810/n)}px Matsuri,serif`
    c.lineJoin='round';c.lineWidth=10;c.strokeStyle='#33142794';c.shadowColor='#2d1616';c.shadowBlur=6;c.shadowOffsetY=6;c.fillStyle='#fff4d2'
    function letter(text,x,y){c.strokeText(text,x,y);c.fillText(text,x,y)}
    if(vertical) {
      const str=b.id==='pong'?'ピンポン':b.name
      for(let i=0;i<str.length;i++)letter(str[i]==='ー'?'丨':str[i],w/2,375+(i-(str.length-1)/2)*Math.min(155,665/str.length))
    }else{
      const sep=Math.min(160,788/n)
      for(let i=0;i<n;i++)letter(b.name[i],512+(i-(n-1)/2)*sep,96)
    }
    c.shadowBlur=c.shadowOffsetY=0
    c.strokeStyle='#f6ce8b';c.lineWidth=4;c.strokeRect(8,7,w-16,h-14)
    for(let i=0;i<w;i+=3){
      c.fillStyle=`rgba(25,0,25,${.13*(.6+.4*Math.cos(i*.17)+.6*Math.cos(i*.035))})`;c.fillRect(i,0,3,h)
    }
    noise(c,w,h,16)
  }))
}
export function ticket(price){
  return shade(texture(256,148,(c,w,h)=>{
    c.fillStyle='#f7d796';c.fillRect(0,0,w,h)
    c.strokeStyle='#8b2519';c.lineWidth=6;c.strokeRect(8,8,w-16,h-16)
    c.fillStyle='#4c1b18';c.font='bold 58px sans-serif';c.textAlign='center';c.fillText(price+'円',128,95)
    noise(c,w,h,22)
  }))
}
export function sky(){
  return shade(texture(2048,768,(c,w,h)=>{
    c.fillStyle=wash(c,h,['#080522','#11113c','#242e76','#388cba','#e37265','#492454'])
    c.fillRect(0,0,w,h)
    // Soft, overlapping bands painted along the Milky Way. Keep the sky
    // random stream stable so that the distant treeline does not move.
    for(let k=0;k<130;k++){
      const x=430+k*10,y=660-x*.49+24*Math.cos(k*.22)
      haze(c,x,y,43+26*Math.sin(1.7*k),19+11*Math.cos(k*6),k%3?'#66bbff13':'#f3a5ec1e')
      if(k%4===1){
        const X=x+11*Math.cos(k*.7),Y=y+24*Math.sin(k*.3)
        haze(c,X,Y,8,14,'#95c8ff7a');haze(c,X,Y,6,1.6,'#fcf8e8e8')
        haze(c,X,Y,1.3,9,'#fcf8e8d4')
      }
    }
    for(let i=0;i<2600;i++){
      c.fillStyle='rgba(210,233,255,'+rand()*.84+')'
      c.fillRect(rand()*w,rand()*500,rand()*2+.4,1.5)
    }
    // Compensate for the cylindrical panorama's uneven X/Y density.
    c.save()
    c.translate(1001,232);c.scale(1,1.66)
    haze(c,0,0,122,122,'#5484f960')
    haze(c,0,0,39,39,'#ffeca777')
    haze(c,0,0,18,18,'#fff1bccc')
    c.fillStyle='#fffdeb'
    c.beginPath();c.arc(0,0,10,0,tau);c.fill()
    c.clip()
    haze(c,-5,6,9,8,'#f7b664aa')
    for(let i=1;i<=15;i++)haze(c,9*Math.cos(i*1.3),7*Math.sin(i*.84),2,3,'#e5945449')
    c.restore()
    for(let k=0;k<16;k++){
      const x=842+k*21,y=272+19*Math.sin(k*.53)
      haze(c,x,y,49,6+k%5,'#a6affc24')
    }
    for(let j=0;j<3;j++){
      c.fillStyle=['#222952','#141d36','#0b132a'][j]
      for(let x=0;x<w;x++){
        const t=x/w*tau
        const y=428+26*j+Math.sin(5*t+j*5)*23+Math.sin(13*t+j)*9+Math.cos(32*t)*4+rand()*8
        c.fillRect(x,y,1,500)
      }
    }
    for(let i=0;i<460;i++){
      const x=rand()*w,y=508+rand()*33
      c.fillStyle=rand()<.7?'#ffc280':'#8ac5ec';c.fillRect(x,y,1+rand()*4,2)
      haze(c,x,y,13,7,'#ff862532')
    }
  }),{fog:false,depthWrite:false})
}
export function pavement(fish,wind,lights){
  // Four repeating rows contain warm pools of light from the canopies.
  const tex=texture(1024,1536,(c,w,h)=>{
    c.fillStyle='#273045';c.fillRect(0,0,w,h)
    for(let y=0;y<h;y+=64)for(let x=(y%128?-48:0);x<w;x+=96){
      c.fillStyle='rgba(5,8,19,'+rand()*.28+')';c.fillRect(x,y,96,64)
      c.fillStyle='#020616b8';c.fillRect(x,y,96,2);c.fillRect(x,y,2,64)
      c.fillStyle='#92868950';c.fillRect(x+3,y+3,93,1)
    }
    for(let i=-1;i<5;i++){
      for(let s of [-1,1]){
        const x=512+s*317,y=(i+.5)*384
        haze(c,x,y,335,326,'#ec6a2073')
        haze(c,x-s*31,y,230,214,'#ffbd6a77')
        for(let j=0;j<120;j++){
          c.fillStyle='#ffd27214';c.fillRect(x-134+rand()*215,y-190+rand()*380,rand()*59,rand()*3)
        }
      }
      haze(c,512,(i+.5)*384,200,182,'#ff954132')
    }
    for(let i=0;i<55000;i++){
      c.fillStyle=i%2?'#c2b39932':'#1a132842'
      c.fillRect(rand()*w,rand()*h,rand()*4,rand()*3)
    }
    noise(c,w,h,23)
  })
  tex.wrapS=T.RepeatWrapping;tex.wrapT=T.RepeatWrapping
  tex.repeat.set(1,3)
  const m=shade(tex)
  // View-dependent broken specular streaks on the damp paving stones.
  m.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 pavement;\n'+shader.vertexShader.replace('#include <worldpos_vertex>',`#include <worldpos_vertex>
      vec4 stone=vec4(position,1.);
      #ifdef USE_INSTANCING
        stone=instanceMatrix*stone;
      #endif
      pavement=(modelMatrix*stone).xyz;
      // Continuous coordinates even where the street widens at the river.
      vMapUv=vec2(.5+pavement.x/11.95, .875-pavement.z/17.8);`)
    shader.uniforms.festivalKoi={value:fish}
    shader.uniforms.festivalTime=wind
    shader.uniforms.danceLight=lights.glow
    shader.uniforms.dancePhase=lights.phase
    shader.fragmentShader='uniform sampler2D festivalKoi; uniform float festivalTime, danceLight, dancePhase; varying vec3 pavement;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 eye=normalize(cameraPosition-pavement);
      // Sample the awnings and the two rows of overhead lanterns at
      // their reflected elevations. Broken surface grain blurs the image.
      vec2 reflected=pavement.xz-eye.xz*2.06/max(eye.y,.04);
      float col=min(abs(reflected.x-3.95),abs(reflected.x+3.95));
      float row=abs(mod(reflected.y+${lane*.5},${lane})-${lane*.5});
      float roughness=clamp((diffuseColor.r*5.0+diffuseColor.b*6.-.19),0.,1.);
      float shine=(1.-smoothstep(.12,2.85,col))*(1.-smoothstep(.0,2.37,row));
      vec2 lamps=pavement.xz-eye.xz*4.15/max(eye.y,.04);
      float wave=abs(mod(lamps.y-2.21+4.45,8.9)-4.45);
      float bulb=abs(mod(lamps.x+.304,.608)-.304);
      float lightrow=(1.-smoothstep(2.85,3.55,abs(lamps.x)))
          *(1.-smoothstep(.0,.29,bulb))*(1.-smoothstep(.0,1.76,wave));
      float shineWeight=clamp((diffuseColor.r+diffuseColor.b)*10.-.29,0.,1.);
      float stage=1.-smoothstep(-30.,-27.,pavement.z);
      outgoingLight+=vec3(.43,.18,.063)*(shine*roughness+.82*lightrow*shineWeight)*(1.-eye.y)*(1.-stage);
      // Small circles of summer light project over the uneven joints in the
      // paving. The footprint fades towards grazing angles to avoid aliasing.
      vec2 pos=vec2(pavement.x,mod(pavement.z+2.75,8.90)-4.45);
      float phi=.27*festivalTime+.45*sin(pavement.z*.3);
      vec2 spin=mat2(cos(phi),sin(phi),-sin(phi),cos(phi))*pos;
      vec2 uv=.5+.235*spin + .007*sin(pos.yx*8.+festivalTime*2.);
      vec3 projection=texture2D(festivalKoi,clamp(uv,0.,1.)).rgb;
      float mask=(1.-smoothstep(1.65,2.,length(pos)))*smoothstep(.06,.28,eye.y)*(1.-smoothstep(7.,8.,pavement.z));
      outgoingLight+=projection*mask*(.38+roughness*.7)*(1.-stage);
      if(stage>0.){
        // A double ring of light and nine slow, overlapping petals follow the
        // circle of dancers. Feather the edges over the bricks at a distance.
        vec2 offset=pavement.xz-vec2(0.,-34.);
        float r=length(offset);
        float angle=atan(offset.y,offset.x+.00001);
        float around=cos(9.*angle+.31*dancePhase);
        float skirt=abs(r-4.);
        float rim=1.-smoothstep(.0,.66,skirt);
        float line=1.-smoothstep(.014,.062,abs(skirt-.57));
        float petals=1.-smoothstep(.024,.113,abs(skirt-.43*around));
        float spill=1.-smoothstep(.0,1.47,skirt);
        vec3 ink=mix(vec3(.09,.39,.99),vec3(1.,.18,.035),.49+.48*sin(4.*angle-dancePhase*.64));
        vec3 pool=ink*(.11*spill+.24*rim+.22*petals)+vec3(1.,.58,.22)*(.19*line+.28*rim);
        outgoingLight=mix(outgoingLight,.57*outgoingLight+pool*(.35+roughness)*(.49+danceLight),stage);
      }
      #include <opaque_fragment>`)
  }
  return m
}
export function tree(){
  return shade(texture(384,512,(c,w,h)=>{
    c.fillStyle='#141326';c.fillRect(182,188,18,324)
    for(let i=0;i<150;i++){
      const x=189+Math.sin(i*26)*rand()*151,y=55+rand()*267
      c.beginPath();c.moveTo(191,375);c.lineTo(x,y)
      c.strokeStyle='#131527';c.lineWidth=3;c.stroke()
      for(let j=0;j<51;j++){
        const tx=x+(rand()-.5)*77,ty=y+(rand()-.5)*75
        c.fillStyle=j>40?'#1a303e':j>26?'#122539':'#0c1b2b'
        c.beginPath();c.ellipse(tx,ty,4+rand()*11,3+rand()*6,rand()*4,0,tau);c.fill()
      }
    }
    c.globalCompositeOperation='source-atop'
    haze(c,84,69,244,121,'#3877c099')
    haze(c,209,299,231,95,'#ff75442e')
    for(let i=0;i<198;i++){
      const x=193+149*Math.sin(i*.973),y=321+22*Math.sin(i*8.3)-51*(i%3)
      c.fillStyle=i%3?'#ffb87e26':'#c474463e'
      c.beginPath();c.ellipse(x,y,8,2.5,i*.72,0,tau);c.fill()
    }
  }),{alphaTest:.45})
}
