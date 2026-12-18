import {ink,gold,white,red,mint,tau,rand,clamp,ease,stamp,grad,side,radial,circle,box,path,line,star,ball,shadow,cache,label,wood,booth,badge,toy,crosshair} from './art.mjs'

function meter(c,value){
  box(c,295,16,370,37,14,ink,gold,2)
  box(c,302,23,356*value,23,8,side(c,302,658,'#33d7f4','#8ff599','#ffee58','#ff6240'))
  for(let i=1;i<10;i++)line(c,302+35.6*i,24,302+35.6*i,45,'#240c4a55',2)
}
const power=(t,start)=>(1-Math.cos((t-start)*3.9))/2
function hoop(c,x,y,rx,ry,color,part=0){
  // Split the ring at the peg's centreline to keep landed rings behind the peg.
  for(const [dy,w,col] of [[3,13,ink],[1,10,color],[-2,3,'#fff8bfbc']]){
    c.beginPath();c.ellipse(x,y+dy,rx,ry,0,part<0?Math.PI:0,part>0?Math.PI:tau)
    c.lineWidth=w;c.strokeStyle=col;c.stroke()
  }
}
export function ring(g){
  const pegs=Array.from({length:9},(_,i)=>({
    x:480+(i%3-1)*(177+30*Math.floor(i/3)),y:181+130*Math.floor(i/3),
    points:[120,90,60][Math.floor(i/3)],color:[gold,red,mint][Math.floor(i/3)],landed:0
  }))
  const scene=cache(c=>{
    booth(c,'#683163')
    path(c,[[16,528],[172,102],[788,102],[944,528]],grad(c,110,520,'#14505f','#196a73','#0f4b51'),gold,5)
    for(let i=0;i<20;i++){
      const y=120+20*i,x=175-i*7.6
      line(c,x,y,960-x,y,'#ffffff12',2)
    }
    for(const p of pegs){
      circle(c,p.x,p.y,71,'#142435',p.color,3,36)
      circle(c,p.x,p.y,52,null,'#ffe79277',2,24)
      if(p.x===480)badge(c,855,p.y+5,p.points+'点',p.color===red?'#ff9480':p.color)
    }
  })
  let left=5,hit=0,start=null,x=480,flight=null
  const aim=t=>476-331*power(t,start)
  return {
    pointer(kind,px,py,t){
      if(!left||flight)return
      if(kind==='cancel'){start=null;return}
      if(kind==='down'){start=t;g.sfx('tap')}
      if(start===null)return
      x=clamp(px,142,818)
      if(kind==='up'){
        flight={x,y:aim(t),t}
        start=null;left--;g.sfx('throw')
      }
    },
    draw(c,t){
      scene(c)
      for(const p of pegs){
        const {x:X,y,color}=p
        function rings(part){
          for(let j=0;j<p.landed;j++)hoop(c,X,y-8-8*j,49,22,'#ff783b',part)
        }
        rings(-1)
        box(c,X-12,y-89,24,89,9,side(c,X-12,X+12,'#8d3528','#ffd27f','#a04d2b'),ink,2)
        ball(c,X,y-81,21,color,'#a5452f')
        rings(1)
      }
      if(flight){
        const p=clamp((t-flight.t)/.67),y=flight.y
        const X=480+(flight.x-480)*p,Y=502+(y-502)*p
        shadow(c,X,Y,69,26)
        hoop(c,X,Y-220*Math.sin(Math.PI*p),66-18*p,18+20*Math.abs(Math.cos(Math.PI*p*2.5)),'#ff7034')
        if(p>=1&&!flight.checked){
          const peg=pegs.find(o=>Math.hypot(o.x-X,(o.y-Y)*1.28)<46)
          if(peg){peg.landed++;hit++;g.sfx('bell')}else g.sfx('miss')
          g.gain(X,Y,peg?.points||0,t)
          flight.checked=true
          if(!left)g.end(t,hit+' 本 成功！')
        }
        if(t-flight.t>.83)flight=null
      }else if(start!==null){
        const y=aim(t)
        meter(c,power(t,start))
        line(c,x,103,x,512,'#fff6b997',3)
        const target=pegs.find(o=>Math.hypot(o.x-x,(o.y-y)*1.28)<46)
        if(target){
          circle(c,target.x,target.y,73,null,white,4,37)
          star(c,target.x,target.y-81,19,white,t*3)
        }
        hoop(c,x,y,48,24,mint)
        circle(c,x,y,5,gold,ink)
      }else hoop(c,480,510,68,22,'#ff6c30')
      return ['残り '+left+' 本',start!==null?'棒の先がキラッと光ったら離そう！':'ねらう棒の上で長押し　左右に動かせるよ']
    }
  }
}

function can(c,x,y,kind,a=0){
  const color=[red,'#1faac0','#faa52f'][kind]
  stamp(c,x,y,()=>{
    const metal=side(c,-35,35,'#6f7089','#f9f6ff','#a3a8ba','#fffbe9','#696b79')
    box(c,-35,-35,70,70,12,metal,ink,2)
    box(c,-35,-29,70,59,4,color)
    box(c,-35,-29,70,59,4,side(c,-35,35,'#3609139f','#fff1a33c','#fff1f700','#39113e38','#3a16165a'))
    for(const h of [-32,31])circle(c,0,h,35,metal,'#232337',1,4)
    circle(c,0,-32,30,'#514e5a',null,0,2)
    circle(c,0,0,23,'#fff4d7',color,2)
    if(kind===0)star(c,0,0,20,color,0,5)
    else label(c,kind===1?'祭':'夏',0,2,30,kind===1?'#2587b2':'#d55c24')
    box(c,-25,-27,9,53,5,'#ffffff41')
  },a)
}
export function cans(g){
  const scene=cache(c=>{
    booth(c,'#ab3427')
    for(let i=0;i<24;i++){
      const a=i*tau/24
      path(c,[[480,400],[480+680*Math.cos(a),400+680*Math.sin(a)],[480+680*Math.cos(a+.11),400+680*Math.sin(a+.11)]],'#ffd99613')
    }
    wood(c,128,468,704,66)
    for(let i=0;i<11;i++)path(c,[[129+i*64,479],[193+i*64,479],[161+i*64,528]],i%2?'#b52b3c':'#fbdeb0')
  })
  const pile=[]
  for(let j=0;j<5;j++)for(let i=0;i<5-j;i++){
    pile.push({x:480+(i-2+j*.5)*82,y:431-j*71,j,i,kind:(i+j)%3})
  }
  let left=4,broken=0,start=null,flight=null,x=480,y=345
  function hit(shot,t){
    const before=broken
    for(const p of pile){
      if(p.gone)continue
      const d=Math.hypot(p.x-shot.x,p.y-shot.y)
      const caught=d<50+shot.power*50
      // bottom-up pass: a can tumbles if it has lost both supports.
      const aboveAir=p.j>0&&!pile.some(q=>!q.gone&&q.j===p.j-1&&(q.i===p.i||q.i===p.i+1))
      if(caught||aboveAir){
        p.gone=true;p.start=t+(caught?d*.001:.054*p.j)
        p.vx=(p.x<shot.x?-1:1)*rand(160,450)
        p.vy=rand(-420,-190);broken++
      }
    }
    const n=broken-before
    if(n)g.sfx('hit');else g.sfx('miss')
    g.gain(shot.x,shot.y,n*55+(broken===15&&n?25:0),t)
    if(!left||broken===15)g.end(t,broken===15?'全缶クリア！ ボーナス25点':'15 缶中 '+broken+' 缶 落とした！',1.16)
  }
  return {
    pointer(kind,px,py,t){
      if(!left||flight)return
      if(kind==='cancel'){start=null;return}
      if(kind==='down'){start=t;g.sfx('tap')}
      x=px;y=py
      if(kind==='up'&&start!==null){
        flight={x,y,power:power(t,start),t}
        g.sfx('throw');left--;start=null
      }
    },
    draw(c,t){
      scene(c)
      for(const p of pile){
        const q=p.gone?Math.max(0,t-p.start):0
        if(q>.89)continue
        shadow(c,p.x+3,p.y+33,48*(1-q))
        can(c,p.x+(p.vx||0)*q,p.y+(p.vy||0)*q+1010*q*q,p.kind,q*(p.vx<0?-8:8))
      }
      if(flight){
        const p=clamp((t-flight.t)/.48)
        const X=480+(flight.x-480)*p,Y=520+(flight.y-520)*p-96*Math.sin(p*Math.PI)
        if(p<1)ball(c,X,Y,43-16*p,'#ff9064','#c52137')
        if(p===1&&!flight.checked){hit(flight,t);flight.checked=true}
        if(t-flight.t>1.12)flight=null
      }else{
        ball(c,480,515,40,'#ff9064','#c52137')
        crosshair(c,x,y,31)
        if(start!==null){
          meter(c,power(t,start))
          circle(c,x,y,50+power(t,start)*50,'#fcbb4b29',gold,2)
        }
      }
      return ['残り '+left+' 球','缶を長押し　ゲージが満ちたら離そう！']
    }
  }
}

export function pong(g){
  const scene=cache(c=>{
    booth(c,'#2a2958')
    path(c,[[0,547],[105,213],[855,213],[960,547]],grad(c,210,548,'#112c49','#396395','#14254b'),gold,6)
    for(let i=0;i<10;i++)line(c,99+86*i,218,23+102*i,535,'#97f9fe33',2)
    for(let i=0;i<6;i++)line(c,98-17*i,233+57*i,862+17*i,233+57*i,'#b4d3ff3c',2)
    circle(c,480,412,186,null,'#fffbdb42',4,57)
    for(let j=0;j<4;j++){
      const x=225+170*j,y=119
      star(c,x,y,23,gold,0,5)
    }
  })
  let left=5,golden=2,flight=null,hits=0
  const aim=t=>480+378*Math.sin(1.86*t-.9)
  const cup=i=>146+i*167
  return {
    pointer(kind,x,y,t){
      if(!left||flight||kind!=='down')return
      flight={x:aim(t),t};left--;g.sfx('throw')
    },
    draw(c,t){
      scene(c)
      const p=flight?clamp((t-flight.t)/1.09,0,1.45):-1
      const X=flight?flight.x:aim(t)
      const index=Math.round((X-146)/167)
      const sink=Math.abs(cup(index)-X)<49
      for(let i=0;i<5;i++){
        const x=cup(i),high=i===golden
        const edge=high?gold:white
        const color=high?'#ffbc22':i%2?'#19b8bc':'#eb425c'
        if(high){
          circle(c,x,215,112,radial(c,x,215,112,'#ffe397ba','#f4cd6700'))
          for(let k=0;k<6;k++)star(c,x+82*Math.cos(t+k*3.14/3),217+78*Math.sin(t+k*3.14/3),9,gold)
        }
        shadow(c,x,296,82)
        path(c,[[x-68,176],[x-49,291],[x,310,x+49,291],[x+68,176]],color,ink,4)
        path(c,[[x-68,176],[x-49,291],[x,310,x+49,291],[x+68,176]],side(c,x-65,x+65,'#260f3499','#fff2d551','#fff2d503','#340f2c8a'))
        for(const j of [263,275])path(c,[[x-51,j],[x,j+15,x+51,j]],null,'#ffefb4b5',3,false)
        circle(c,x,176,67,grad(c,143,202,'#251331',color),edge,7,26)
        label(c,high?'130':'80',x,240,31,white,ink,4)
      }
      if(!flight){
        path(c,[[480,499],[X*.48+250,339],[X,176]],null,'#f6ecb982',4,false)
        crosshair(c,X,176,30,sink?mint:gold)
        ball(c,480,505,24,'#fffadc','#da934a')
      }else{
        const bounce=.43
        const bx=480+(X-480)*p,by=p<bounce?505-142*p/bounce:363-(p-bounce)/(1-bounce)*187
        const h=p<bounce?78*Math.sin(Math.PI*p/bounce):190*Math.sin(Math.PI*(p-bounce)/(1-bounce))
        if(p<1||!sink){
          shadow(c,bx,by+14,36)
          ball(c,bx,by-h,25-7*p,'#fff4ca','#d87d29')
        }else if(p<1.15){
          c.save();c.beginPath();c.rect(0,0,960,198);c.clip()
          ball(c,bx,by-h,18,'#fff4ca','#d87d29')
          c.restore()
          circle(c,cup(index),176,66,null,index===golden?gold:white,7,26)
        }
        if(p>=bounce&&p<bounce+.21){
          const ring=(p-bounce)/.21
          circle(c,480+(X-480)*bounce,379,26+ring*42,null,'#b3ffffad',4*(1-ring),12+ring*14)
        }
        if(p>=bounce&&!flight.bounce){flight.bounce=true;g.sfx('pop')}
        if(p>=1&&!flight.checked){
          flight.checked=true
          if(sink){hits++;g.sfx('bell')}else g.sfx('miss')
          g.gain(X,176,sink?(index===golden?130:80):0,t)
          if(!left)g.end(t,hits+' 球 カップイン！')
        }
        if(p>1.44){
          golden=(golden+1+Math.floor(Math.random()*4))%5
          flight=null
        }
      }
      return ['残り '+left+' 球','的が重なったらタップ　金のカップ 130点']
    }
  }
}

// Ball coordinates are physical board coordinates. Fixed physics steps keep
// the ball's travel below the peg radius even on low frame rate devices.
export function smart(g){
  const scores=[40,90,65,160,65,90,40],X=i=>201+93*i,pegs=[]
  for(let row=0;row<5;row++)for(let i=0;i<(row%2?6:7);i++){
    pegs.push({x:X(i)+(row%2?46.5:0),y:148+57*row,blink:-1})
  }
  const scene=cache(c=>{
    booth(c,'#841931')
    box(c,123,26,765,521,33,grad(c,20,550,'#ee5737','#672037','#e64a26'),gold,5)
    box(c,151,69,658,448,22,grad(c,69,525,'#2b345e','#106974','#123655'),ink,6)
    box(c,152,69,656,451,23,null,'#a9f5e7',2)
    box(c,818,69,53,447,24,side(c,818,871,'#26132b','#643e4d','#1b1b31'),gold,2)
    path(c,[[844,146],[844,99,786,99]],null,'#e2d4b1',44,false)
    path(c,[[844,146],[844,99,786,99]],null,'#30223f',38,false)
    for(let i=0;i<5;i++)path(c,[[834,207+i*34],[844,198+i*34],[854,207+i*34]],null,'#eee1aa87',4,false)
    for(let i=0;i<16;i++)line(c,176+i*40,82,176+i*40,492,'#f6ffdb15',2)
    for(let i=0;i<18;i++){
      const x=160+37*i
      ball(c,x,49,7,'#ffdf75','#c3392b')
      if(i%2===0)star(c,x+10,101,17,'#ffe19838',0,5)
    }
    circle(c,480,290,149,null,'#fbffef22',12)
    label(c,'祭',480,290,172,'#baf9ea22')
    scores.forEach((n,i)=>{
      const x=X(i)
      box(c,x-43,412,86,103,10,grad(c,412,514,'#261e46',i===3?'#b3412b':'#235d65'),gold,2)
      circle(c,x,446,31,ink,i===3?gold:mint,3,21)
      label(c,String(n),x,491,29,i===3?gold:white)
    })
    for(const p of pegs){
      shadow(c,p.x+4,p.y+8,24,12)
      ball(c,p.x,p.y,10,'#ffed9e','#91504d')
    }
  })
  let left=3,b=null,start=null,tail=[],last=-1
  const step=1/150
  function physics(t){
    b.vy+=980*step
    b.x+=b.vx*step;b.y+=b.vy*step
    if(b.x<169||b.x>791){
      b.x=clamp(b.x,169,791);b.vx*=-.73
    }
    if(b.y<83){b.y=83;b.vy=Math.abs(b.vy)*.65}
    for(const p of pegs){
      const dx=b.x-p.x,dy=b.y-p.y,d=Math.hypot(dx,dy)
      if(d>=23||d===0)continue
      const nx=dx/d,ny=dy/d,v=b.vx*nx+b.vy*ny
      b.x=p.x+nx*23;b.y=p.y+ny*23
      if(v<0){
        b.vx-=1.53*v*nx;b.vy-=1.53*v*ny
        if(Math.abs(b.vx)<18)b.vx=dx<0?-40:40
        p.blink=t
        if(t-last>.08){g.sfx('pop');last=t}
      }
    }
  }
  return {
    pointer(kind,x,y,t){
      if(!left||b)return
      if(kind==='down'){start=t;g.sfx('tap')}
      if(kind==='cancel')start=null
      if(kind==='up'&&start!==null){
        const force=power(t,start)
        b={x:784,y:99,vx:-138-740*force,vy:-26,acc:0,launch:t,force}
        left--;g.sfx('throw');start=null
      }
    },
    draw(c,t,dt){
      scene(c)
      for(const p of pegs){
        if(t-p.blink<.26)circle(c,p.x,p.y,12+(t-p.blink)*54,null,gold,3)
      }
      const force=start===null?0:power(t,start)
      const age=b?t-b.launch:Infinity
      const y=369+66*(age<.12?b.force*(1-age/.12):force)
      for(let i=0;i<14;i++){
        const y0=y+22+(495-y-22)*i/14
        line(c,829,y0,860,y0+5,'#ccccce',3)
      }
      box(c,826,y+14,37,11,3,grad(c,y+14,y+25,gold,'#ff5332'))
      box(c,827,488,35,18,4,grad(c,488,506,'#fbb467',red))
      if(start!==null){
        meter(c,force)
        line(c,759,99,750-180*force,99,gold,4)
        path(c,[[731-180*force,99],[751-180*force,90],[751-180*force,108]],gold)
      }
      if(!b){
        ball(c,844,y,14,'#d3ffff','#5794c7')
      }else if(age<.38){
        const q=clamp((age-.28)*10)
        const x=844-60*q*q,y=146+(369+b.force*66-146)*(1-clamp(age/.28))-47*q*(2-q)
        line(c,x,y,x+19*q,y+31*(1-q),'#b8fffb65',14)
        ball(c,x,y,14,'#d3ffff','#5794c7')
      }else{
        b.acc+=dt
        while(b.acc>=step&&!b.scored){
          b.acc-=step;physics(t)
          if(b.y>=407||t-b.launch>4.3){
            b.scored=t;b.bin=Math.round((b.x-201)/93)
            g.gain(X(b.bin),425,scores[b.bin],t)
            g.sfx('bell')
            if(!left)g.end(t,'3 球 入った！')
          }
        }
        const progress=b.scored?clamp((t-b.scored)/.33):0
        const x=progress?b.x+(X(b.bin)-b.x)*progress:b.x,y=b.y+(447-b.y)*progress
        tail.push([x,y]);if(tail.length>10)tail.shift()
        tail.forEach(([px,py],j)=>circle(c,px,py,4+j*.69,'#a2eafa44'))
        ball(c,x,y,14-11*progress,'#d3ffff','#5794c7')
        if(progress===1){tail=[];b=null}
      }
      return ['残り '+left+' 球','長押しでパワーを調整　離して発射！']
    }
  }
}
