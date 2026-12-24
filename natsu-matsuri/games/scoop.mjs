import {ink,gold,white,mint,tau,rand,clamp,stamp,grad,side,radial,circle,box,path,line,star,shadow,cache,label,wood} from './art.mjs'

const palettes=[
  ['#fffac9','#ff6a23','#ef1f25','#771039','#ffc39a'],
  ['#adffff','#4963a1','#242849','#0b0e2b','#ad96f4'],
  ['#fffdec','#fff36f','#ffab0f','#d55409','#fff6af']
]
// One lobe of a double tail. The tips lag behind the peduncle.
function fin(c,col,v,w,len,depth){
  const edge=side(c,-len,0,col[4],col[1],col[2],col[3])
  path(c,[[0,0],[-len*.38,v+2,-len*.57,w+depth,-len,w+depth*.84],
    [-len*.72,w+depth*.29,-len*.9,w+5,-len*.64,w+1],
    [-len*.43,v+1,-len*.43,v+3,0,0]],edge,col[0],.85)
  for(let j=0;j<5;j++){
    const d=j/5
    path(c,[[-3,0],[-len*.59,v+1+d*2,-len*.53,w+depth*d,-len*(.67+d*.32),w+(depth-4)*d+2]],null,col[0]+'9c',.77,false)
  }
}
function fish(c,x,y,a,type,t,s,pattern=0){
  const col=palettes[type],beat=sin(t*7),v=4*beat,w=12*sin(t*7-1.1)
  const black=type===1
  shadow(c,x+7,y+15,50*s,19*s)
  stamp(c,x,y,()=>{
    c.save()
    c.globalAlpha*=.88
    for(const f of [-1,1]){
      c.save()
      c.translate(-15,v-3*f);c.scale(1,f)
      fin(c,col,v*f,w*f,45+3*beat,30+beat*4)
      c.restore()
      c.save()
      c.translate(10,10*f);c.rotate(-f*(.48+.17*sin(t*10)))
      c.scale(1,f);fin(c,col,1,5,26,13);c.restore()
    }
    c.restore()
    stamp(c,-21,v,()=>fin(c,col,0,-4,34,11),-.02*v,.84)
    const curve=[[28,0],[25,-22,-5,-25,-16,v-8],[-20,v-4,-27,v-5,-28,v],
      [-26,v+5,-23,v+3,-17,v+8],[-1,26,26,19,28,0]]
    path(c,curve,radial(c,8,-6,28,col[0],col[1],col[2],col[3]),col[3],1.3)
    c.save();c.clip()
    if(!type){
      if(pattern===0)path(c,[[4,-19],[-4,-7,8,-2,-9,4],[-12,9,-3,17,6,22],[12,13,4,6,10,3],[15,-4,12,-16,15,-18]],grad(c,-18,19,'#fff','#fff5d8','#ffbf96'))
      if(pattern===1){
        path(c,[[-18,-14],[-8,-24,13,-15,8,-11],[1,-3,-7,-4,-18,10]],'#fff4cf')
        path(c,[[19,1],[1,1,-1,5,3,11],[14,29,32,15,30,6]],'#fff6d9')
      }
      circle(c,6*pattern,-3,3.2,'#ff421e')
    }
    // Interlocking rows of scales follow the back.
    for(let i=-3;i<2;i++)for(let j=-2;j<=2;j++){
      const X=i*4+2*(j&1),Y=j*4-i*v*.12
      path(c,[[X,Y-2],[X-4,Y,X,Y+2]],null,j<=0?'#fff9c897':'#ffa88388',.83,false)
    }
    path(c,[[15,-12],[9,-10,9,-6]],null,col[3]+'72',1.2,false)
    path(c,[[15,12],[9,10,9,6]],null,col[0]+'82',1.2,false)
    c.restore()
    path(c,[[4,0],[-4,-2+v,-15,-7+v,-23,v],[-7,-2+v,-2,3,4,0]],col[1],col[0],.75)
    for(const f of [-1,1]){
      const u=18,d=f*(black?13:10),r=black?6.8:4.7
      circle(c,u,d,r+1.3,col[2],col[3],.8)
      circle(c,u,d,r,radial(c,u,d-2,r,ink,ink,col[3],col[0]),white,1)
      circle(c,u+1,d-1.4,r*.35,'#fff')
      circle(c,u-2,d+2,.8,col[4])
    }
    circle(c,28,0,1+sin(t*5)*.6,col[3],col[1],1,2.6)
    circle(c,14,-3,4,'#fffff0c4',null,0,1.8)
    circle(c,11,-6,1,'white')
  },a,s)
}

const limit=30,capacity=6,points=[50,65,80]
const {sin,cos,hypot}=Math
function lily(c,x,y,r,bloom=false){
  shadow(c,x+5,y+10,r*1.34,r*.82)
  stamp(c,x,y,()=>{
    const a=rand(-2,2)
    c.scale(1,.78);c.rotate(a)
    c.beginPath();c.moveTo(-2,1);c.arc(0,0,r,.31,6.18);c.closePath()
    c.fillStyle=radial(c,4,-6,r*1.1,'#d2ef85','#31a76e','#045366')
    c.fill();c.strokeStyle='#78d4a9';c.lineWidth=1.3;c.stroke()
    for(let k=.38;k<6;k+=.43){
      const R=r*rand(.75,.98)
      line(c,0,0,R*cos(k),R*sin(k),'#104d564d',1.3)
    }
    for(let i=1;i<5;i++){
      const X=.58*r*sin(i*2),Y=.59*r*cos(i*4)
      circle(c,X,Y,i,'#0749659c','#dbffcf',.62)
      circle(c,X-i*.4,Y-i*.4,i*.36,white)
    }
    if(!bloom)return
    c.rotate(-a)
    for(let j=0;j<2;j++)for(let i=0;i<9;i++){
      stamp(c,0,0,()=>{
        path(c,[[0,3],[-9,-7,-12,-15,0,-27],[10,-17,10,-5,0,3]],grad(c,-27,1,'#fffde7','#ffb5cd','#dc3371'),'#fffde4',.8)
      },(i+j*.48)*tau/9,1-j*.33)
    }
    circle(c,0,0,7,radial(c,0,0,8,'#fffccc','#ffc040','#ff6617'))
    for(let k=0;k<11;k++)circle(c,7*cos(k*.57),7*sin(k*.57),1.5,white)
  })
}
function pond(c){
  wood(c,0,0,960,600)
  for(const x of [24,936]){
    const y=573
    circle(c,x,y,11,radial(c,x-4,y-6,17,white,gold,'#914628',ink),ink,1)
    line(c,x-3,y+3,x+3,y-3,'#763428',2)
  }
  box(c,18,38,924,515,56,grad(c,42,523,'#073669','#9cdcff','#235987'),gold,4)
  box(c,31,52,898,484,48,radial(c,447,269,523,'#31d7cd','#028fad','#044879','#051e43'),'#022840',9)
  c.clip()
  for(let i=0;i<540;i++){
    const x=rand(25,937),y=rand(43,546)
    circle(c,x,y,rand(2,5),i%2?'#fffbd31f':'#062e6033',null,0,rand(1,4))
  }
  for(let i=0;i<250;i++){
    const x=i%2?rand(20,102):rand(858,936),y=rand(75,543),r=rand(4,18)
    const color=['#536eac','#0d7295','#159c9c','#549fb5','#154373'][i%5]
    circle(c,x+3,y+5,r,'#000e3840',null,0,r*.62)
    circle(c,x,y,r,radial(c,x-r*.32,y-r*.36,r*1.5,'#9adfd28c',color,'#031f61'),null,0,r*.62)
  }
  for(let i=0;i<17;i++){
    const x=i%2?rand(12,81):rand(882,940),y=rand(94,562)
    for(let j=0;j<9;j++){
      const k=rand(-45,45),r=rand(36,103)
      path(c,[[x,y],[x+k*1.4,y-r*.33,x+k*.65,y-r],[x+k*.82,y-r*.56,x,y]],grad(c,y-r,y,'#73efd2a3','#0eb382','#073266'),'#70eaaba2',.91)
    }
  }
  for(let i=0;i<101;i++){
    const x=rand(36,927),y=rand(70,529),r=rand(2,7)
    circle(c,x,y,r,'#b0fbff0d','#c7fdff73',1)
    circle(c,x-r*.33,y-r*.4,r*.28,'#e0ffffad')
  }
  for(const [x,y,r,bloom] of [[58,120,41],[104,73,25],[43,70,47,true],[909,360,34],[884,326,26],[911,310,42,true],[866,510,22],[901,517,31],[57,490,44],[96,507,23],[45,450,33,true]]){
    lily(c,x,y,r,bloom)
  }
  for(let i=0;i<8;i++){
    const x=25+130*i
    circle(c,x,54,107,radial(c,x,54,107,'#fffcb795','#ff9e595c','#f3652100'))
  }
}
// Shallow water caustics. An offset hex lattice shares all vertices so the
// refracted edges never tear apart. Limit animation to the luminous lines.
function caustics(c,t){
  c.save()
  box(c,32,53,896,481,48,null);c.clip()
  c.beginPath()
  for(let i=0;i<14;i++)for(let j=0;j<17;j++){
    const u=i*3+j*.65,v=j*4-i*.7
    const x=i*75+37.5*(j%2)+11*sin(u+t*.85)+9*sin(v+t)
    const y=41+j*32+8*sin(v+t*.91)+5*cos(u+t*.78)
    c.moveTo(x,y)
    const X=x+25+7*sin(u+t*.65),Y=y+9*cos(v+t*.55)
    c.quadraticCurveTo(x+7,y+sin(v+t)*7,X,Y)
    for(const d of [-1,1]){
      const U=u+3*(j%2)+d*.65,V=v+d*4-.7*(j%2)
      const a=i*75+37.5+37.5*(j%2)+11*sin(U+t*.85)+9*sin(V+t)
      const b=41+(j+d)*32+8*sin(V+t*.91)+5*cos(U+t*.78)
      c.moveTo(X,Y);c.quadraticCurveTo((X+a)/2+5*cos(u+t*.86),(Y+b)/2+6*sin(v+t*.7),a,b)
    }
  }
  c.lineWidth=6;c.strokeStyle='#bcffff12';c.stroke()
  c.lineWidth=1.8;c.strokeStyle='#adffff28';c.stroke()
  c.restore()
}
function waterlight(c,t){
  c.save()
  box(c,32,53,896,481,48,null);c.clip()
  for(let i=0;i<98;i++){
    const u=t*2+i*3.03
    const x=54+(i*623)%861+sin(u)*8,y=68+(i*79)%462
    c.globalAlpha=.19+.15*sin(i+t*3)
    if(i%3)line(c,x,y,x+10*sin(u)+20,y+2*sin(u*3),white,2+i%4)
    else star(c,x,y,9+4*cos(u),white)
  }
  // lantern ribbons split into fragments by wavelets
  for(let i=0;i<8;i++){
    for(let k=0;k<13;k++){
      const x=i*130+25+sin(k*7+i+t*3)*9,y=54+k*9
      c.globalAlpha=.57-k*.043
      circle(c,x,y,14+11*cos(i+k*.4+t*2),k%4<2?'#ffb355':'#fff6be',null,0,3.5)
    }
  }
  c.restore()
}
function paper(c,durability,immersed,ready){
  const color=ready?mint:durability<25?'#ff6654':'#ff9a70'
  shadow(c,9,17,77,62)
  line(c,35,35,167,169,ink,21)
  line(c,35,35,167,169,'#a11230',17)
  line(c,35,34,167,166,'#ff5e5c',10)
  line(c,36,34,167,166,'#ffbb95',3)
  for(let i=0;i<5;i++)line(c,123+i*8,135+i*8,135+i*8,123+i*8,'#b92532',4)
  for(const d of [60,69,111,151,157]){
    line(c,d-5,d+6,d+6,d-5,'#8c1e21',6)
    line(c,d-5,d+6,d+6,d-5,gold,3)
  }
  for(const d of [79,91,103])star(c,d,d,5,white)
  c.beginPath()
  c.ellipse(0,0,60,52,0,0,tau)
  const holes=durability>0?[[9,24,17,72],[-29,-11,21,51],[29,-17,17,29]]:[[0,0,52,12]]
  for(const [x,y,r,at] of holes){
    if(durability>=at)continue
    for(let i=0;i<39;i++){
      const a=tau*i/39,R=r*(.23+.77*(1-durability/at))*(.78+.22*sin(i*21.4))
      if(i)c.lineTo(x+cos(a)*R,y+sin(a)*R)
      else c.moveTo(x+R,y)
    }
    c.closePath()
  }
  c.fillStyle=immersed?'#e7fffb50':'#fffdefa8'
  c.fill('evenodd')
  c.lineWidth=1.8;c.strokeStyle='#eeffffc7';c.stroke()
  circle(c,0,0,61,null,'#811934',10,53)
  circle(c,0,-2,61,null,'#f74950',6,53)
  circle(c,0,-4,60,null,color,2,53)
  for(let j=0;j<4;j++){
    c.beginPath();c.ellipse(0,-3,61,53,0,j*tau/4-.28,j*tau/4+.16)
    c.strokeStyle='#ffefadc7';c.lineWidth=3;c.stroke()
  }
  if(immersed)circle(c,0,0,49,null,'#fffde493',1.5,43)
}
function status(c,hp,spares,hits,colors){
  box(c,244,10,480,51,15,grad(c,10,61,'#3e233a','#17142bef'),'#f8ce81',2)
  label(c,'ポイ '+spares+'枚',310,37,24,white)
  box(c,371,26,128,21,10,'#454563')
  if(hp>0)box(c,371,26,128*hp/100,21,10,hp<25?'#ff6168':hp<52?gold:mint)
  for(let k=0;k<3;k++){
    const x=528+k*31,p=palettes[k],lit=colors[k]>0,outline=['#ff9470','#abbcf6',gold][k]
    circle(c,x,36,13,lit?radial(c,x-4,30,21,...p):'#151329',lit?white:outline,2)
    label(c,lit?(colors[k]>1?colors[k]:'✓'):['赤','黒','金'][k],x,37,17,lit?white:outline,lit?ink:null,2)
  }
  label(c,hits+' / 6匹',661,37,24,gold)
}
function ideal(f,t,x,y,entered){
  const p=swim(f,t)
  return t-entered<.68&&hypot(p.x-x,p.y-y)<26
}
function swim(f,t){
  // Preserve a continuous trajectory even through a sudden burst of speed.
  const p=f.phase+t*f.rate+.14*sin(f.phase)*sin(t*1.75)
    +f.offset+f.burst*(1-Math.exp(-4*Math.max(0,t-f.start)))
  return {x:f.x+83*sin(p),y:f.y+37*cos(1.5*p),a:Math.atan2(-55.5*sin(1.5*p),83*cos(p))}
}
export function goldfish(g){
  const water=cache(pond),colors=[0,0,0]
  const school=Array.from({length:16},(_,i)=>({
    pattern:i%3,start:-3,burst:0,offset:0,phase:rand(0,tau),rate:rand(.41,.66)+(i%8===0 ? .21 : 0),type:i%8===0?2:i%3===0?1:0,
    y:136+i%4*105,x:170+Math.floor(i/4)*207,hidden:0
  }))
  let x=480,y=308,hp=100,spares=2,hits=0,down=false,entered=-9,wetAt=0,movedAt=0,readyAt=0
  let trios=0,raised=-9,caught=null,rip=-9,fast=-9,swipe=0,tip='',done=false
  function end(t){
    if(done)return
    done=true;down=false
    const why=hits===capacity?'6匹達成！ +20点':(spares?'時間切れ':'ポイが破れた！')+'　'+hits+'匹すくえた！'
    g.end(t,why+(trios?'　3色ぞろい ×'+trios:''),1.15)
  }
  function damage(amount,t){
    hp=Math.max(0,hp-amount)
    if(hp>0)return
    down=false;spares--;rip=t;readyAt=t+1.05
    g.sfx('miss');g.gain(x,y,0,t,'ビリッ！')
    if(!spares)end(t)
  }
  // Integrate soak over elapsed contact, even if input samples or frames are sparse.
  function soak(t){
    if(!down||t<=wetAt)return
    const loss=s=>13*s+20*Math.max(0,s-.68)**1.25
    damage(loss(t-entered)-loss(wetAt-entered),t)
    wetAt=t
  }
  // A fast sweep frightens nearby fish but a steady follow does not.
  function scatter(t){
    for(const f of school){
      if(f.hidden>t||t-f.start<1.25)continue
      const p=swim(f,t)
      if(hypot(p.x-x,p.y-y)>116)continue
      f.offset+=f.burst*(1-Math.exp(-4*(t-f.start)))
      f.burst=f.type===2 ? .85 : .67;f.start=t
    }
  }
  function target(t){
    let dist=1,near=null
    for(const f of school){
      if(f.hidden>t)continue
      const p=swim(f,t),q=hypot((p.x-x)/49,(p.y-y)/43)
      if(q<dist){dist=q;near=f}
    }
    return near
  }
  function progress(t,f){
    return down?clamp((t-entered)/[.21,.26,.31][f?.type||0]):0
  }
  function release(t){
    const f=target(t),ready=progress(t,f)>=1
    down=false;raised=t;readyAt=t+.52;caught=null
    if(f&&ready){
      caught=f;f.hidden=t+2.6;hits++
      const clean=ideal(f,t,x,y,entered)
      colors[f.type]++
      const trio=colors.every(n=>n>0)
      if(trio){
        trios++
        for(let i=0;i<3;i++)colors[i]--
      }
      // Even 2 complete sets total 470 including the capacity bonus.
      // Six golden fish reach exactly 500.
      const reward=points[f.type]+(hits===capacity?20:0)+(trio?30:0)
      g.gain(x,y,reward,t,trio?'三色！ +'+reward:null)
      g.sfx('bell')
      tip=trio?'赤・黒・金がそろった！ ボーナス30点':clean?'お見事！ 紙の傷み半分':['赤い金魚！','黒出目金！','黄金の金魚！'][f.type]
      damage([8,10,13][f.type]*(clean ? .5 : 1),t)
      if(hits===capacity)end(t)
    }else{
      scatter(t)
      tip=ready?'魚を輪の中心に入れよう':'もう少し長押し！'
      g.gain(x,y,0,t,ready?'するり…':'早い！')
      damage(5,t)
    }
  }
  return {
    pointer(kind,px,py,t){
      if(done||t>=limit||t<readyAt)return
      if(kind==='cancel'){down=false;return}
      if(kind==='down'){
        if(down||px<31||px>929||py<59||py>536)return
        if(!hp)hp=100
        down=true;swipe=0;entered=wetAt=movedAt=t;x=px;y=py;g.sfx('water')
        return
      }
      const nx=clamp(px,39,921),ny=clamp(py,64,524)
      if(!down){if(kind==='move'){x=nx;y=ny}return}
      const d=hypot(nx-x,ny-y),speed=d/Math.max(1/90,t-movedAt)
      movedAt=t
      soak(t)
      if(!down)return
      x=nx;y=ny
      if(d>0){
        if(speed>450){
          swipe=t-fast<.16?swipe+d:d
          fast=t
          if(swipe>34)scatter(t)
        }
        damage(d*(.043+.19*clamp((speed-260)/820)),t)
      }
      if(down&&kind==='up')release(t)
    },
    draw(c,t){
      if(!done){
        if(t>=limit)end(t)
        else if(!hp&&t>=readyAt)hp=100
        else soak(t)
      }
      water(c);caustics(c,t)
      const f=target(t),p=progress(t,f),ready=down&&f&&p===1
      const lift=clamp((t-raised)/.52),broken=t-rip<1.05
      if(down)stamp(c,x,y,()=>paper(c,hp,true,ready))
      c.save()
      box(c,32,53,896,481,48,null);c.clip()
      for(const item of school)if(t>=item.hidden){
        const pos=swim(item,t)
        // A tiny wake trails the nose. Gold scales sparkle even under a reflection.
        stamp(c,pos.x,pos.y,()=>{
          for(let i=0;i<2;i++){
            const q=(t*1.34+i*.5+item.phase)%1
            c.globalAlpha*=1-q
            c.beginPath();c.ellipse(-q*18+4,0,29+q*10,16+q*11,0,-1.37,1.37)
            c.strokeStyle='#e5ffff7b';c.lineWidth=1.55;c.stroke()
            c.globalAlpha=1
          }
        },pos.a)
        if(ready&&f===item)circle(c,pos.x,pos.y,46,radial(c,pos.x,pos.y,46,'#eaff96b0','#6fffc200'))
        const dart=1-Math.exp(-4*(t-item.start))
        fish(c,pos.x,pos.y,pos.a,item.type,t+item.phase+item.burst*dart,item.type===2?1.08:1.19,item.pattern)
        const bubble=(t+item.phase)%3.17
        if(bubble<.92){
          const origin=swim(item,t-bubble)
          const bx=origin.x+37*cos(origin.a)+sin(bubble*8)*7,by=origin.y+37*sin(origin.a)-50*bubble
          c.save();c.globalAlpha=clamp(2-2.2*bubble)
          circle(c,bx,by,2+5*bubble,'#7bffff45','#e2ffffa5',1.2)
          circle(c,bx-1.8,by-2,1.65,white)
          c.restore()
        }
        if(item.type===2)star(c,pos.x-21,pos.y-17,6+5*sin(t*6+item.phase),white)
      }
      c.restore()
      waterlight(c,t)
      const q=t-Math.max(raised,entered,rip)
      if(q<.96){
        c.save();c.globalAlpha=.75*clamp(1-q)
        for(let i=0;i<3;i++)circle(c,x,y,53+q*88+i*16,null,'#b8fbff',3,42+q*63+i*13)
        if(q<.55)for(let i=0;i<14;i++){
          const a=i*tau/14,speed=112+54*cos(i*31),z=q*(1-q/.55)
          const X=x+cos(a)*(48+q*speed),Y=y+sin(a)*(40+.75*q*speed)-z*(127+70*sin(i*82))
          circle(c,X,Y,2.8+cos(i*4),'#86fdff9c',white,1.5,6)
        }
        c.restore()
      }
      if(down){
        if(ready){
          if(ideal(f,t,x,y,entered)){
            for(const k of [-1,1]){
              star(c,x+k*95,y-9,17,gold,t)
              star(c,x+k*108,y+8,7,white,t)
            }
          }
          circle(c,x,y,70,null,'#35ffc07c',12,62)
          for(let i=0;i<8;i++)star(c,x+cos(i*tau/8+t)*76,y+sin(i*tau/8+t)*71,8+sin(t*7)*3,white)
        }
        c.beginPath();c.ellipse(x,y,68,60,0,-tau/4,p*tau-tau/4)
        c.strokeStyle=ready?mint:f?gold:white;c.lineWidth=6;c.stroke()
      }else{
        stamp(c,x,y-sin(lift*Math.PI)*41,()=>{
          if(lift>=1&&!broken)c.globalAlpha=.73
          paper(c,hp,false,false)
          if(lift<1&&caught&&!broken){
            const fly=clamp((lift-.48)/.52),destination=528+caught.type*31
            const dx=(destination-x)*fly,dy=(42-y)*fly-38*sin(fly*Math.PI)
            fish(c,dx,dy,-.6-fly,caught.type,t*2,1-.72*fly,caught.pattern)
          }
        },broken?(t-rip)*-.63:0)
        if(broken)for(let i=0;i<7;i++){
          const u=t-rip,a=i*tau/7
          stamp(c,x+cos(a)*107*u,y+sin(a)*94*u+126*u*u,()=>{
            c.globalAlpha=clamp(1-u)
            path(c,[[-7,-5],[-3,-2],[4,-6],[9,2],[0,4],[-3,9]],'#fffeecc4')
          },u*17+i)
        }
      }
      status(c,hp,spares,hits,colors)
      const msg=broken?'新しいポイに交換中…':
        t-raised<1.12&&!down?tip:
        ready?'いま離そう！':
        t-fast<.5?'魚が逃げるよ！ ゆっくり動かそう':
        down?'金魚を中央に入れて 緑を待とう':
        hp<25?'紙が薄い！ 短めにすくおう':
        hits?'赤50・黒65・金80点　3色で＋30点！':
        '金魚を長押し → 緑で離す　3色で＋30点'
      return ['残り '+Math.max(0,Math.ceil(limit-t))+' 秒',msg]
    }
  }
}
