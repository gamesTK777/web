import {ink,gold,white,red,mint,tau,rand,clamp,stamp,grad,side,radial,circle,box,path,line,star,shadow,cache,label,wood} from './art.mjs'

function fish(c,x,y,a,type,t,s){
  const colors=[['#ffffc1','#ff7338','#b61a28'],['#a1b2d0','#293353','#121226'],['#fffcc9','#ffdd44','#ef7512']][type]
  const v=6*Math.sin(t*9)
  shadow(c,x+7,y+13,49*s,22*s)
  stamp(c,x,y,()=>{
    c.globalAlpha*=.88
    for(const f of [-1,1]){
      path(c,[[-15,v/3],[-30,v,-32,v+23*f,-54,v+21*f],[-50,v+5*f,-39,v-4*f,-15,v/3]],side(c,-54,-15,colors[0],colors[1],colors[2]),colors[0],.9)
      for(let k=1;k<=4;k++)line(c,-20,v*.25,-39-k*3,v+k*4.3*f,'#ffedd87d',1.2)
      path(c,[[4,9*f],[-3,(21+v)*f,-18,(19+v)*f],[-6,6*f]],colors[1],colors[0],1)
    }
    c.globalAlpha=1
    path(c,[[30,0],[24,-28,-10,-20,-24,v/3],[-1,22,25,23,30,0]],grad(c,-17,18,...colors),colors[2],1)
    if(!type){
      path(c,[[1,-17],[-12,-11,-4,4,-12,9],[-3,16,8,14],[13,11,-3,7,6,-14]],'#ffefda')
      circle(c,-3,-3,4,red)
    }
    path(c,[[4,0],[-3,-6,-25,v*.3]],null,colors[0],2,false)
    for(const f of [-1,1]){
      circle(c,19,f*9,4.4,ink,white,1);circle(c,20,f*9-1,1.4,'white')
    }
    for(let i=0;i<5;i++)circle(c,3-i*4,2+Math.sin(i)*3,1.5,'#fffdc482')
    circle(c,9,-6,5,'#fffbdbaf',null,0,2.5)
  },a,s)
}


const limit=30,capacity=6,points=[50,65,80]
const {sin,cos,hypot}=Math
function pond(c){
  wood(c,0,0,960,600)
  box(c,18,38,924,515,56,grad(c,42,523,'#073669','#9cdcff','#235987'),gold,4)
  box(c,31,52,898,484,48,radial(c,408,245,542,'#4fdad8','#0598b5','#085882','#142d4e'),'#022840',9)
  c.clip()
  for(let i=0;i<530;i++){
    const x=rand(25,937),y=rand(43,546)
    circle(c,x,y,rand(2,5),i%2?'#fffbd31f':'#062e6033',null,0,rand(1,4))
  }
  for(let i=0;i<16;i++){
    const x=i%2?rand(20,100):rand(867,936),y=rand(91,530)
    for(let j=0;j<9;j++){
      const k=rand(-48,48),r=rand(26,71)
      path(c,[[x,y],[x+k,y-r*.33,x+k*.65,y-r],[x+k*.82,y-r*.56,x,y]],'#12796799','#70eaaba2',1)
    }
  }
  for(let i=0;i<70;i++){
    const x=rand(36,927),y=rand(70,529),r=rand(2,8)
    circle(c,x,y,r,'#b0fbff0d','#c7fdff93',1)
    circle(c,x-r*.33,y-r*.4,r*.28,'#e0ffffad')
  }
  for(let j=0;j<13;j++)for(let i=0;i<19;i++){
    const x=i*56+rand(-12,12),y=j*44+rand(-13,13)
    circle(c,x,y,rand(30,47),null,'#acf6f32d',rand(.5,3),rand(22,40))
  }
  for(let i=0;i<10;i++){
    const x=20+100*i
    circle(c,x,60,110,radial(c,x,60,110,'#ffd08e9e','#ff845000'))
  }
}
function waterlight(c,t){
  c.save()
  box(c,32,53,896,481,48,null);c.clip()
  for(let i=0;i<131;i++){
    const u=t*2+i*3.03
    const x=54+(i*623)%861+sin(u)*8,y=68+(i*79)%462
    c.globalAlpha=.19+.15*sin(i+t*3)
    if(i%3)line(c,x,y,x+10*sin(u)+20,y+2*sin(u*3),white,2+i%4)
    else star(c,x,y,9+4*cos(u),white)
  }
  // lantern ribbons split into fragments by wavelets
  for(let i=0;i<7;i++){
    for(let k=0;k<13;k++){
      const x=i*153+24+sin(k*7+i+t*3)*9,y=54+k*9
      c.globalAlpha=.26-k*.019
      circle(c,x,y,13+11*cos(i+k*.4+t*2),'#fff4ab',null,0,3.5)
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
  if(immersed)circle(c,0,0,45,null,'#fffde493',1.5,40)
}
function status(c,hp,spares,hits){
  box(c,244,10,480,51,16,'#151028ed','#ffdf9977',2)
  label(c,'ポイ '+spares+'枚',312,37,24,white)
  box(c,378,26,210,21,10,'#454563')
  if(hp>0)box(c,378,26,210*hp/100,21,10,hp<25?'#ff6168':hp<52?gold:mint)
  label(c,hits+' / 6匹',656,37,25,gold)
}
function swim(f,t){
  const p=f.phase+t*f.rate
  return {x:f.x+83*sin(p),y:f.y+37*cos(1.5*p),a:Math.atan2(-55.5*sin(1.5*p),83*cos(p))}
}
export function goldfish(g){
  const water=cache(pond)
  const school=Array.from({length:16},(_,i)=>({
    phase:rand(0,tau),rate:rand(.41,.66)+(i%8===0?.21:0),type:i%8===0?2:i%3===0?1:0,
    y:136+i%4*105,x:170+Math.floor(i/4)*207,hidden:0
  }))
  let x=480,y=308,hp=100,spares=2,hits=0,down=false,entered=-9,wetAt=0,movedAt=0,readyAt=0
  let raised=-9,caught=null,rip=-9,fast=-9,tip='',done=false
  function end(t){
    if(done)return
    done=true;down=false
    const why=hits===capacity?'6匹達成！ ボーナス20点':(spares?'時間切れ':'ポイが破れた！')+'　'+hits+'匹すくえた！'
    g.end(t,why,1.15)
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
      g.gain(x,y,points[f.type]+(hits===capacity?20:0),t)
      g.sfx('bell');tip=['赤い金魚！','黒出目金！','黄金の金魚！'][f.type]
      damage([8,10,13][f.type],t)
      if(hits===capacity)end(t)
    }else{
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
        down=true;entered=wetAt=movedAt=t;x=px;y=py;g.sfx('water')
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
        if(speed>450)fast=t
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
      water(c)
      const f=target(t),p=progress(t,f),ready=down&&f&&p===1
      const lift=clamp((t-raised)/.52),broken=t-rip<1.05
      if(down)stamp(c,x,y,()=>paper(c,hp,true,ready))
      c.save()
      box(c,32,53,896,481,48,null);c.clip()
      for(const item of school)if(t>=item.hidden){
        const pos=swim(item,t)
        if(ready&&f===item)circle(c,pos.x,pos.y,46,radial(c,pos.x,pos.y,46,'#eaff96b0','#6fffc200'))
        fish(c,pos.x,pos.y,pos.a,item.type,t+item.phase,item.type===2?1:1.14)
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
          circle(c,x,y,70,null,'#35ffc07c',12,62)
          for(let i=0;i<8;i++)star(c,x+cos(i*tau/8+t)*76,y+sin(i*tau/8+t)*71,8+sin(t*7)*3,white)
        }
        c.beginPath();c.ellipse(x,y,68,60,0,-tau/4,p*tau-tau/4)
        c.strokeStyle=ready?mint:f?gold:white;c.lineWidth=6;c.stroke()
      }else{
        stamp(c,x,y-sin(lift*Math.PI)*41,()=>{
          if(lift>=1&&!broken)c.globalAlpha=.73
          paper(c,hp,false,false)
          if(lift<1&&caught)fish(c,1,0,-.6,caught.type,t*2,1)
        },broken?(t-rip)*-.63:0)
        if(broken)for(let i=0;i<7;i++){
          const u=t-rip,a=i*tau/7
          stamp(c,x+cos(a)*107*u,y+sin(a)*94*u+126*u*u,()=>{
            c.globalAlpha=clamp(1-u)
            path(c,[[-7,-5],[-3,-2],[4,-6],[9,2],[0,4],[-3,9]],'#fffeecc4')
          },u*17+i)
        }
      }
      status(c,hp,spares,hits)
      const msg=broken?'新しいポイに交換中…':t-raised<.85&&!down?tip:ready?'いま離そう！':t-fast<.5?'ゆっくり動かして！':down?'金魚を中央に入れて 緑を待とう':hp<25?'紙が薄い！ 短めにすくおう':'長押し → 緑で離す　赤50・黒65・金80点'
      return ['残り '+Math.max(0,Math.ceil(limit-t))+' 秒',msg]
    }
  }
}
