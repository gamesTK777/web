import * as T from './vendor/three.module.min.js'
import {texture,haze,shade} from './materials.mjs?v=12'
import {lane} from './festival.mjs'

const {PI,cos,sin}=Math, tau=PI*2
// Isolated decorative variation: adding a bush must never reshuffle the stalls.
function sequence(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
}
function oval(c,x,y,w,h,fill,angle=0){
  c.beginPath();c.ellipse(x,y,w,h,angle,0,tau);c.fillStyle=fill;c.fill()
}
function ribbon(c,path,ink,w){
  c.strokeStyle=ink;c.lineWidth=w;c.stroke(new Path2D(path))
}
function koi(c,x,y,a,primary,second,size){
  c.save();c.translate(x,y);c.rotate(a);c.scale(size,size)
  // Split veil tail, two trailing fins, translucent rays and scalloped scales.
  const brush=(d,fill,line=null)=>{
    const p=new Path2D(d);c.fillStyle=fill;c.fill(p)
    if(line){c.strokeStyle=line;c.lineWidth=2;c.stroke(p)}
  }
  const ts=c.createLinearGradient(-120,0,-25,0)
  ts.addColorStop(0,second+'5e');ts.addColorStop(1,primary)
  brush('M-19 8 Q-50 -45 -109 -35 Q-68 -17 -80 2 Q-59 -9 -19 11Z',ts,second)
  brush('M-24 9 C-77 -9 -57 46 -124 36 C-95 65 -68 68 -54 45 Q-42 21 -24 9Z',ts,second)
  for(let i=0;i<3;i++){
    ribbon(c,'M-24 9 Q-53 '+(23-i*9)+' -66 43 L-93 '+(56-i*5),second+'99',1.1)
    ribbon(c,'M-24 8 Q-54 '+(-i*12)+' -81 '+(-9-i*10),second+'99',1.2)
  }
  brush('M28 13 Q13 48 -16 46 Q3 34 4 12Z',primary,second)
  brush('M26 -20 Q0 -50 -29 -33 Q-2 -32 7 -9Z',primary,second)
  const g=c.createLinearGradient(-34,23,40,-14)
  g.addColorStop(0,second);g.addColorStop(.53,primary);g.addColorStop(1,second)
  brush('M-46 16 Q-11 -37 38 -28 C87 -19 72 24 28 23 Q-25 23 -46 16Z',g,second)
  ribbon(c,'M31 -25 Q15 -6 33 16',second,2.1)
  for(let row=-1;row<=1;row++)for(let i=0;i<3;i++){
    c.beginPath();c.arc(1+i*9+Math.abs(row)*4,row*10-1,6,.63*PI,1.32*PI)
    c.strokeStyle=second+'ac';c.lineWidth=1.8;c.stroke()
  }
  for(const dy of [-1,1]){
    oval(c,52,dy*13-3,7,6,second)
    oval(c,53,dy*13-3,4.7,4,'#312439')
    oval(c,55,dy*13-4.4,1.85,1.75,'#ffffff')
  }
  c.restore()
}

function andon(){
  const rand=sequence(104)
  return shade(texture(192,384,(c,w,h)=>{
    const g=c.createRadialGradient(96,162,3,96,162,226)
    g.addColorStop(0,'#fffdea');g.addColorStop(.52,'#ffe69d');g.addColorStop(1,'#ee7030')
    c.fillStyle=g;c.fillRect(0,0,w,h)
    c.fillStyle='#93502225'
    for(let i=0;i<1900;i++)c.fillRect(rand()*w,rand()*h,rand()*5,rand()*2)
    c.lineWidth=2;c.strokeStyle='#b65434';c.strokeRect(7,7,w-14,h-14)
    for(let j=0;j<5;j++)for(let i=-1;i<5;i++)for(let r=13;r<30;r+=4){
      c.beginPath();c.arc((i+(j%2)*.5)*59,331+j*18,r,PI,tau)
      c.strokeStyle='#29658982';c.lineWidth=2;c.stroke()
    }
    koi(c,120,143,-.9,'#d52e17','#ff8c36',.88)
    koi(c,67,266,2.53,'#162855','#45a2ad',.56)
    for(let i=0;i<5;i++)oval(c,[148,154,66,79,55][i],[68,41,60,80,107][i],5,5,'#d7371c99')
  }))
}

// A pair of light-painted fish on the stone path. Light is composed in the
// paving shader, so the projected design keeps the joints and grain underneath.
export function illumination(){
  const ticket=texture(512,512,c=>{
    c.fillStyle='#000';c.fillRect(0,0,512,512)
    for(const [x,y,r] of [[165,212,165],[316,328,120],[334,132,64]]){
      haze(c,x,y,r,r,'#378bff81')
      for(let i=0;i<3;i++){
        c.beginPath();c.arc(x,y,r*(.62+i*.14),i*.64,5.5+i*.64)
        c.strokeStyle='#79dfffad';c.lineWidth=2+i;c.stroke()
      }
    }
    c.shadowBlur=20;c.shadowColor='#ff9b38'
    koi(c,296,128,.36,'#ff5018','#fff6a7',1.46)
    c.shadowColor='#1dbbff'
    koi(c,200,369,3.51,'#4cefff','#ffeec8',1.05)
    c.shadowBlur=0
    for(let i=0;i<12;i++)oval(c,274+143*cos(i*.6),239+173*sin(i*.6),3+i%4,3+i%4,'#ffe5ce')
  })
  return ticket
}

function hydrangeas(){
  return shade(texture(512,256,(c,w,h)=>{
    const rand=sequence(123)
    c.fillStyle='#0f1a20';c.fillRect(0,204,w,52)
    for(let i=0;i<504;i++){
      const x=14+rand()*484,y=78+rand()*178,a=rand()*PI
      oval(c,x,y,15+rand()*22,7+9*rand(),['#0f2433','#1c4341','#154047','#285949'][i%4],a)
      if(i%2===1)oval(c,x+3,y-2,16,.78,'#a8d77c80',a)
    }
    const inks=['#7759aa','#385faa','#b44986','#4b85ce','#7d6dcc']
    for(let n=0;n<11;n++){
      const x=43+(n%6)*84+40*(n>5),y=42+60*rand()+(n>5?68:0)
      haze(c,x,y+14,55,49,'#110c24ef')
      for(let f=36;f>=0;f--){
        const a=f*2.4,u=x+5.8*Math.sqrt(f)*cos(a),v=y+4.95*Math.sqrt(f)*sin(a)
        for(let i=0;i<4;i++){
          const angle=a+i*PI*.5
          const X=u+5*cos(angle),Y=v+5*sin(angle)
          oval(c,X,Y,5.6,4.4,inks[n%inks.length],angle)
          oval(c,X,Y-1.4,4.3,3.9,'#e4edff'+(f<13?'56':'29'),angle)
        }
        oval(c,u,v,1.7,1.7,'#fae5c4')
      }
    }
  }),{alphaTest:.48})
}
function skyline(){
  const rand=sequence(83)
  return shade(texture(2048,256,c=>{
    for(let i=-1;i<70;i++){
      const x=i*31,w=34+rand()*41,h=33+rand()**3*132
      c.fillStyle=i%2?'#132039':'#10192f';c.fillRect(x,256-h,w,h)
      c.fillRect(x+6,250-h,w*.35,14)
      if(h>148){
        c.fillRect(x+15,205-h,2,50)
        haze(c,x+16,205-h,9,9,'#ff3a2770');oval(c,x+16,205-h,1.8,2,'#ff6535')
      }
      for(let y=266-h;y<249;y+=9)for(let j=4;j<w-9;j+=9){
        if(rand()<.32){
          c.fillStyle=rand()>.45?'#ffdf8b':'#91c6ef';c.fillRect(x+j,y,5,2.5)
        }
      }
    }
    for(let i=0;i<96;i++){
      const x=rand()*2048,y=226+rand()*29
      haze(c,x,y,31,21,'#ff924852')
      oval(c,x,y,3,2.1,'#ffda8c')
    }
  }),{alphaTest:.32})
}

// Move the tips of the wish papers in the vertex shader. Their upper edges
// stay nailed to the bamboo and all slips share a single instanced batch.
function wishes(){
  const wind={value:0}
  const paper=shade(texture(128,256,(c,w,h)=>{
    c.fillStyle='#fffbed';c.fillRect(0,0,w,h)
    c.fillStyle='#e44224';c.fillRect(6,0,116,218)
    c.fillStyle='#ffe1a0';c.fillRect(14,6,100,205)
    c.fillStyle='#fffbdb';c.fillRect(17,9,94,199)
    c.fillStyle='#423142';c.font='54px Matsuri,serif';c.textAlign='center'
    for(let j=0;j<3;j++)c.fillText('夏祭り'[j],64,67+j*58)
    for(let j=0;j<4;j++)oval(c,17+j*31,234,12,11,'#c3472d')
  }))
  paper.onBeforeCompile=shader=>{
    shader.uniforms.wind=wind
    shader.vertexShader='uniform float wind;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec3 root=instanceMatrix[3].xyz;
      float wobble=.33*sin(wind*2.3+root.y*9.8)+.24*sin(wind*3.6+root.x*4.1);
      transformed.x+=wobble*(.5-position.y);
      transformed.y+=wobble*wobble*(.5-position.y)*.06;`)
  }
  return {paper,wind}
}

export function approach({base,box,flat,part,connect,light,timber,ivory,gold,shadow}){
  const rand=sequence(54)
  const garden=hydrangeas(),city=skyline(),panel=andon()
  const {paper,wind}=wishes()
  const pool=shade(texture(128,128,c=>haze(c,64,64,64,64,'#ff872eea')),{transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.64})
  const leaf=new T.IcosahedronGeometry(.5,0)
  const tassel=['#f5a07c','#8fccea','#f79baa','#98e2be']
  function lamp(x,z,h){
    box(base,'#341b26',x,.059,z,.49,.113,.49)
    box(base,timber,x,h+.05,z,.456,.065,.456)
    box(base,gold,x,h+.086,z,.346,.012,.346)
    for(const s of [-1,1]){
      for(const d of [-1,1])box(base,'#402026',x+.185*s,h*.5+.046,z+.185*d,.04,h,.04)
      flat(base,panel,x,h*.5+.07,z+.188*s,.347,h-.076,0,s<0?PI:0)
      flat(base,panel,x+.188*s,h*.5+.07,z,.347,h-.076,0,s*PI/2)
    }
    flat(base,pool,x,.013,z,2.26,2.26,-PI/2)
    flat(base,shadow,x,.017,z,1.15,1.15,-PI/2)
  }
  function fence(x,z,theta,n){
    const d=cos(theta),e=sin(theta)
    for(let i=-n;i<=n;i++){
      const a=x+i*d*1.54,b=z+i*e*1.54
      box(base,'#6b231c',a,.50,b,.119,1.02,.119)
      box(base,'#dc9e55',a,1.035,b,.134,.075,.134)
      if(i===n)continue
      if(i%3===0)light(base,a,1.431,b,.38,true)
      if(i%2===0){
        flat(base,garden,a+d*.63,.404,b+e*.63,2.25,.823,0,-theta+.18)
        flat(base,garden,a+d*.91,.287,b+e*.91,1.85,.592,0,-theta-.39)
      }
    }
    for(let j=0;j<2;j++)box(base,j?'#cf492e':'#822716',x,j?.94:.39,z,3.08*n,.108,.111,0,-theta)
  }
  // The spill of the entrance lanterns frames the path rather than the counter.
  for(const s of [-1,1]){
    for(let i=0;i<=7;i++)lamp(s*2.82,2.204-i*lane,i===0||i===7?.91:.694)
    for(const z of [2.94,-29.72]){
      // The approach can be seen from either end of the street. Fill the
      // planter in the round so the flowers never reveal a thin edge.
      const bed=new T.Group();base.add(bed)
      bed.position.set(4.13*s,0,z);bed.rotation.y=-s*.32
      box(bed,timber,0,.151,0,1.79,.30,.604)
      for(const y of [.076,.253])box(bed,'#97442a',0,y,0,1.815,.055,.628)
      for(const j of [-1,1]){
        box(bed,'#643124',j*.79,.169,0,.079,.324,.658)
        for(const d of [-1,1])box(bed,gold,j*.79,.247,d*.334,.029,.032,.014)
      }
      for(let i=0;i<7;i++){
        const xx=i*.238-.716,yy=.545+rand()*.17,zz=.093*(i%2?1:-1)
        part(bed,leaf,'#1a4245',xx,.361,0,.562,.46,.74)
        const hue=i%3===1?['#844f97','#bb8eb9']:['#3e60a8','#9eb5f1']
        part(bed,leaf,hue[0],xx,yy,zz,.312,.32,.317)
        for(let j=0;j<11;j++){
          const t=j*2.4,f=j*.148
          part(bed,leaf,hue[j%2],xx+.134*sin(f)*cos(t),yy+.117*cos(f),zz+.13*sin(f)*sin(t),.122,.123,.132)
        }
        for(const d of [-1,1])part(bed,leaf,i%2?'#3a846a':'#216451',xx,.423,d*.21,.188,.087,.385,.26*d,.51,0)
      }
      flat(base,shadow,s*4.13,.023,z,2.74,1.29,-PI/2)
    }
    fence(6.1*s,6.74,PI/2,3)
    fence(9.8*s,-33.95,PI/2,3)
    fence(4.93*s,-38.46,0,3)
    flat(base,city,s*35,3.32,-12,79,8.1,0,-s*PI/2)
    for(const z of [4.64,-30.74]){
      const x=4.63*s
      box(base,'#5f251b',x,.362,z,2.3,.086,.577,0,s*.36)
      for(const d of [-1,1])box(base,timber,x+.796*d,.172,z-.29*d*s,.137,.34,.422,0,s*.36)
      flat(base,shadow,x,.022,z,3.6,1.3,-PI/2,0,s*.36)
      const bamboo=x+.968*s
      box(base,timber,bamboo,.32,z,.364,.64,.364)
      for(let i=0;i<3;i++){
        const end=bamboo+s*(i-1)*.763,y=2.737+rand(),u=z+rand()*.42
        connect(base,'#84a046',[bamboo,.565,z],[end,y,u],.052)
        for(let j=1;j<=4;j++){
          const k=j*.23,dir=j%2?1:-1
          const a=bamboo+(end-bamboo)*k,h=.565+(y-.565)*k,f=z+(u-z)*k
          connect(base,'#6d903f',[a,h,f],[a+dir*.472,h+.29,f+.18],.027)
          flat(base,paper,a+dir*.31,h-.012,f+.115,.142,.406,.045,-s*.6+rand(),dir*.135)
          for(const l of [-1,1])flat(base,tassel[(i+j+Math.max(0,l))%4],a+dir*(.49+l*.064),h+.112,f+.16+l*.08,.093,.373,.17,-s*.56,l*.19)
          flat(base,'#558949',a+dir*.392,h+.238,f+.11,.37,.068,-.28,.2,dir*.18)
        }
      }
    }
  }
  flat(base,city,0,3.41,-59,114,10.3)
  // A small shrine seen through the torii when looking back up the lane.
  fence(-5.53,10.38,0,2);fence(5.53,10.38,0,2)
  for(let i=0;i<3;i++)box(base,'#51434a',0,.106+i*.16,10.38+i*.37,4.64-i*.27,.211,.672)
  box(base,'#481926',0,1.763,11.44,4.3,2.52,.32)
  box(base,'#411b2b',0,.204,10.274,3.457,.408,1.786)
  box(base,timber,0,.422,10.193,3.585,.048,1.822)
  box(base,'#dc6534',0,1.667,11.235,1.903,2.39,.068)
  for(let j=-1;j<=1;j++){
    box(base,'#3a1320',0,1.689+j*.533,11.063,1.962,.074,.057)
    box(base,gold,0,1.702+j*.533,11.029,1.92,.013,.026)
  }
  for(const d of [-1,1]){
    for(const a of [1.05,2.08])box(base,'#bf3421',a*d,1.707,10.989,.187,2.761,.188)
    box(base,'#e5924d',d*1.53,1.85,11.182,.781,1.638,.123)
    for(let j=0;j<4;j++)box(base,'#642720',d*1.53,1.24+j*.401,11.1,.805,.068,.058)
    for(let i=0;i<5;i++)box(base,'#461923',(.11+i*.197)*d,1.7,11.134,.068,2.3,.069)
    box(base,'#1b263f',d*1.5,3.466,11,3.36,.247,2.76,0,0,-d*.323)
    box(base,'#bd4124',d*1.51,3.338,11,3.28,.173,2.554,0,0,-d*.323)
    box(base,gold,d*1.51,3.415,9.603,3.36,.069,.047,0,0,-d*.323)
    light(base,1.51*d,2.233,10.147,.523,true)
    lamp(d*1.863,9.267,.746)
  }
  box(base,'#a1301f',0,2.914,10.648,5.736,.223,1.04)
  box(base,'#2f2133',0,3.984,11,.427,.297,2.877)
  for(let i=0;i<12;i++){
    const cord=j=>[(j-6)*.377,2.67+.218*((j-6)/6)**2,9.788]
    connect(base,'#b36c29',cord(i),cord(i+1),.066)
    if(i%2===1){
      const [x,y,z]=cord(i)
      for(let j=0;j<4;j++)box(base,ivory,x+.027*(j%2),y-j*.082,z+.035*j,.111,.154,.013,0,0,.41)
    }
  }
  box(base,gold,0,2.982,10.098,5.752,.051,.055)
  box(base,'#7d3428',0,.764,9.85,1.928,.75,.563)
  for(let i=0;i<8;i++)box(base,timber,-.88+i*.252,1.17,9.85,.098,.068,.597)
  for(const d of [-1,1]){
    box(base,timber,0,.773+d*.329,9.525,2,.081,.078)
    box(base,'#281824',.889*d,.773,9.515,.113,.743,.081)
    for(let j=0;j<4;j++)box(base,gold,.889*d,.542+j*.151,9.465,.03,.03,.022)
  }
  box(base,gold,0,.751,9.543,.391,.391,.02,0,0,PI/4)
  box(base,ivory,0,.751,9.532,.34,.34,.02,0,0,PI/4)
  for(let i=0;i<5;i++)box(base,'#ba341e',.086*sin(tau*i/5),.751+.086*cos(tau*i/5),9.514,.068,.091,.013,0,0,-tau*i/5)
  return wind
}
// Broad, broken reflections across the river. A repeating strip of ripples
// carries light from the town, without rendering a second camera to a target.
export function river(wind){
  const rand=sequence(72)
  const map=texture(512,512,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h)
    g.addColorStop(0,'#0a162d');g.addColorStop(.4,'#172849');g.addColorStop(1,'#0b1738')
    c.fillStyle=g;c.fillRect(0,0,w,h)
    for(let i=0;i<22;i++){
      const x=23+rand()*466
      const tint=['#fba349','#70caff','#ff7162','#ffd483'][i%4]
      haze(c,x,230,24,337,tint+'33')
      for(let j=0;j<78;j++){
        const y=rand()*511
        c.fillStyle=tint
        c.globalAlpha=.78*rand()*rand()
        c.fillRect(x+rand()*12-9,y,rand()*16,rand()*5+1)
      }
    }
    c.globalAlpha=1
  })
  map.wrapS=T.RepeatWrapping
  const water=shade(map)
  water.onBeforeCompile=shader=>{
    shader.uniforms.wind=wind
    shader.fragmentShader='uniform float wind;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
       vec2 p=vMapUv;
       float ripples=sin(p.y*194.+wind*1.3)+.56*sin(p.y*166.-wind*1.82);
       p.x=p.x*4.+.008*ripples;
       p.y+=.025*sin(p.x*17.+wind);
       diffuseColor.rgb*=texture2D(map,p).rgb;`)
  }
  return water
}

export function drapes(){
  return shade(texture(768,384,c=>{
    for(let x=0;x<768;x++){
      const light=1+.09*sin(x*.064)+.033*sin(x*.139+.6)
      const pale=Math.floor(x/76.8)%2===0
      const [r,g,b]=pale?[255,227,196]:[177,30,47]
      c.fillStyle='rgb('+r*light+','+g*light+','+b*light+')'
      c.fillRect(x,0,1,384)
    }
    const grad=c.createLinearGradient(0,0,0,384)
    grad.addColorStop(0,'#2d081dc9');grad.addColorStop(.48,'#ef542700');grad.addColorStop(1,'#44132d94')
    c.fillStyle=grad;c.fillRect(0,0,768,384)
    c.strokeStyle='#ffd491';c.lineWidth=6
    for(let i=0;i<8;i++){
      c.beginPath();c.arc(48+i*96,0,64,.23*PI,.77*PI);c.stroke()
      for(let j=0;j<6;j++)oval(c,49+i*96+13*sin(j*PI/3),60+11*cos(j*PI/3),8,13,'#ea9a57',-j*PI/3)
      oval(c,49+i*96,60,7,7,'#fff1bc')
    }
    for(let i=0;i<4;i++)for(let j=0;j<10;j++)for(let r=12;r<40;r+=7){
      c.strokeStyle='#ffdc9267';c.lineWidth=3
      c.beginPath();c.arc((j+(i%2)*.5)*78,326+i*22,r,PI,2*PI);c.stroke()
    }
    for(let j=0;j<3;j++){
      const x=(j+.5)*256,y=207
      oval(c,x,y,96,100,'#bd682e');oval(c,x,y,92,96,'#ffe599')
      oval(c,x,y,87,91,'#a6331f');oval(c,x,y,82,86,'#fff1d4')
      c.save();c.beginPath();c.ellipse(x,y,82,86,0,0,tau);c.clip()
      haze(c,x,y+70,175,97,'#f69a3cbd')
      if(j===1){
        c.fillStyle='#b4201c';c.font='134px Matsuri,serif';c.textAlign='center';c.textBaseline='middle'
        c.fillText('祭',x,y+4)
      }else if(j===0)koi(c,x+8,y-10,-.81,'#bd201f','#f99639',.94)
      else koi(c,x-9,y-10,PI+.81,'#112b58','#37a4ae',.94)
      c.restore()
    }
  }))
}

export function taiko(){
  return shade(texture(320,320,c=>{
    oval(c,160,160,160,160,'#713021')
    oval(c,160,160,156,156,'#fff4cd')
    for(let i=0;i<24;i++)oval(c,160+143*cos(tau*i/24),160+143*sin(tau*i/24),5,5,'#492b2c')
    oval(c,160,160,113,113,'#ab5242')
    oval(c,160,160,109,109,'#f6d093')
    for(let j=0;j<3;j++){
      c.save();c.translate(160,160);c.rotate(j*tau/3)
      c.fillStyle='#2a1932'
      c.fill(new Path2D('M -48 -34 C-83 -89 0 -126 62 -73 Q0 -87 -4 -73 C42 -23 -27 17 -48 -34'))
      c.restore()
    }
  }),{alphaTest:.4})
}
