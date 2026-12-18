import {ink,gold,white,red,mint,tau,rand,pick,clamp,ease,stamp,grad,side,radial,circle,box,path,line,star,ball,shadow,cache,label,wood,booth,badge,toy,crosshair} from './art.mjs'

function fish(c,x,y,a,type,t,s){
  const colors=[['#ffffc1','#ff7338','#b61a28'],['#a1b2d0','#293353','#121226'],['#fffcc9','#ffdd44','#ef7512']][type]
  const v=6*Math.sin(t*9)
  shadow(c,x+7,y+13,49*s,22*s)
  stamp(c,x,y,()=>{
    c.globalAlpha*=.88
    for(const f of [-1,1]){
      path(c,[[-15,v/3],[-24,v-3*f,-38,v+8*f,-54,v+23*f],[-35,v+19*f,-28,v,-15,v/3]],side(c,-54,-15,colors[0],colors[1],colors[2]),colors[0],.9)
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
    circle(c,9,-6,5,'#fffbdbaf',null,0,2.5)
  },a,s)
}

export function goldfish(g){
  const water=cache(c=>{
    wood(c,0,0,960,600)
    box(c,22,39,916,510,55,'#102739',gold,5)
    box(c,32,50,896,488,49,radial(c,413,245,545,'#48e4df','#13a0b5','#056283','#093549'),'#022d42',9)
    c.clip()
    for(let j=0;j<13;j++)for(let i=0;i<19;i++){
      const x=i*56+rand(-12,12),y=j*44+rand(-13,13)
      circle(c,x,y,rand(30,47),null,'#acf6f331',rand(.5,3),rand(22,40))
    }
    for(let i=0;i<170;i++){
      const y=rand(45,550)
      circle(c,rand(30,930),y,rand(1,6),null,'#c6fffc80',1)
    }
  })
  const school=Array.from({length:16},(_,i)=>({
    phase:rand(0,tau),rate:rand(.34,.72),type:i%8===0?2:i%3===0?1:0,
    y:124+(i%4)*111,x:180+Math.floor(i/4)*200,hidden:0
  }))
  const position=(f,t)=>{
    const p=f.phase+f.rate*t
    return {x:f.x+92*Math.sin(p),y:f.y+42*Math.cos(p*1.5),
      a:Math.atan2(-63*Math.sin(1.5*p),92*Math.cos(p))}
  }
  let tries=6,hit=0,x=480,y=305,start=-9,caught=null
  return {
    pointer(kind,px,py,t){
      if(t-start<.59||!tries)return
      if(kind==='move'){x=px;y=py}
      if(kind!=='down'||px<30||px>930||py<50||py>538)return
      x=px;y=py;start=t;tries--
      caught=null
      let nearest=55
      for(const f of school){
        const p=position(f,t)
        const d=Math.hypot(x-p.x,y-p.y)
        if(f.hidden<=t&&d<nearest){nearest=d;caught=f}
      }
      g.sfx('water')
      if(caught){
        caught.hidden=t+1.9;hit++
        g.gain(x,y,[50,65,80][caught.type]+(hit===6?20:0),t);g.sfx('bell')
      }else g.gain(x,y,0,t)
      if(!tries)g.end(t,hit===6?'6 匹 大成功！ ボーナス20点':hit+' 匹 すくえた！')
    },
    draw(c,t){
      water(c)
      c.save()
      box(c,33,51,894,486,48,null);c.clip()
      for(const f of school)if(t>=f.hidden){
        const p=position(f,t)
        fish(c,p.x,p.y,p.a,f.type,t+f.phase,f.type===2?.95:1.13)
      }
      for(let i=0;i<125;i++){
        const u=t*2+i*3.03
        const x=54+(i*623)%861+Math.sin(u)*8,y=68+(i*79)%470
        c.globalAlpha=.18+.14*Math.sin(i+t*3)
        if(i%3)line(c,x,y,x+10*Math.sin(u)+20,y+2*Math.sin(u*3),white,2+i%4)
        else star(c,x,y,9+4*Math.cos(u),white)
      }
      for(let i=0;i<10;i++){
        c.globalAlpha=.1+.12*(.5+.5*Math.sin(t+i*6))
        circle(c,42+90*i+8*Math.cos(t),85+Math.sin(i*513)*26,52,radial(c,42+90*i,70,68,'#ffea87','#ff796600'))
      }
      const p=t-start
      c.globalAlpha=clamp(1-p)
      for(let i=0;i<3;i++)circle(c,x,y,41+p*88+i*16,null,'#b8fbff',3,25+p*63+i*13)
      c.restore()
      stamp(c,x,y-Math.sin(clamp(p/.59)*Math.PI)*34,()=>{
        c.globalAlpha=p<.59?.95:.72
        shadow(c,8,19,72,47)
        line(c,37,30,175,167,'#ae233d',19);line(c,37,29,175,167,'#ff5760',13)
        line(c,38,29,175,166,'#ffbc95',4)
        circle(c,0,0,55,'#fffbee9c','#b21c39',11,44)
        circle(c,0,-2,55,null,'#ff695c',7,44)
        circle(c,0,-3,54,null,'#ffd29b',1.8,44)
        if(p<.59&&caught)fish(c,1,0,-.6,caught.type,t*2,1)
      })
      return ['残り '+tries+' 回','金魚をタップ　赤 50　黒 65　金 80']
    }
  }
}

export function shoot(g){
  const shelves=[147,287,427],value=[115,85,60],speed=[124,-86,60]
  const scene=cache(c=>{
    booth(c)
    shelves.forEach((y,i)=>{
      wood(c,100,y+45,760,26);badge(c,68,y+35,value[i]+'点')
      for(let j=0;j<21;j++)ball(c,117+j*36,y+59,5,'#fff584','#ed5218')
    })
  })
  let x=480,y=288,fired=-8,tries=6,hits=0
  const prizes=Array.from({length:15},(_,i)=>({i,row:Math.floor(i/5),removed:-6}))
  function pos(p,t){
    return {x:80+((p.i*156+t*speed[p.row]+7800+p.row*55)%780+780)%780,y:shelves[p.row]-5}
  }
  return {
    pointer(kind,px,py,t){
      if(!tries||t-fired<.38)return
      if(kind==='move'){x=px;y=py}
      if(kind!=='down')return
      x=px;y=py;fired=t;tries--;g.sfx('shot')
      const prize=prizes.find(p=>{
        const q=pos(p,t)
        return t-p.removed>1.75&&q.x>=127&&q.x<=829&&Math.hypot(q.x-x,(q.y-y)*.88)<54
      })
      if(prize){
        hits++;g.gain(x,y,value[prize.row]+(hits===6?30:0),t)
        prize.removed=t;g.sfx('hit')
      }else g.gain(x,y,0,t)
      if(!tries)g.end(t,hits===6?'全部命中！ ボーナス30点':hits+' 個の景品を落とした！')
    },
    draw(c,t){
      scene(c)
      for(const p of prizes){
        const q=t-p.removed
        if(q>.58&&q<1.75)continue
        const fall=q<.58?q:0
        const {x:X,y:Y}=pos(p,t-fall)
        const size=clamp(Math.min(X-118,840-X)/49)
        if(!size)continue
        if(!fall)shadow(c,X,Y+49,59)
        c.save();c.globalAlpha=(1-fall*1.65)*clamp(size*1.8)
        toy(c,p.i%4,X,Y+620*fall**2-90*fall,.92,fall*7+.045*Math.cos(p.i+t*2))
        c.restore()
      }
      const d=clamp((t-fired)*5)
      if(d<1){
        line(c,480,589,x,y,'#fff8bb95',5)
        ball(c,480+(x-480)*d,579+(y-579)*d,9,'#e7ac59','#512227')
      }
      stamp(c,481,628,()=>{
        const kick=33*(1-d)
        box(c,-34,-142+kick,68,174,22,side(c,-35,35,'#25192d','#eca967','#873726','#230f1d'),ink,4)
        box(c,-18,-172+kick,36,116,12,side(c,-18,18,'#1a1b28','#cadde1','#272137'),ink,4)
        box(c,-20,-181+kick,40,16,4,side(c,-20,20,'#87361c',gold,'#49232a'),ink,2)
        if(d<1)star(c,0,-184+kick,65*(1-d),gold,0,8)
      },Math.atan2(x-480,686-y))
      crosshair(c,x,y)
      return ['残り '+tries+' 発','おもちゃをタップ　上段は 115点！']
    }
  }
}

export function lottery(g){
  const scene=cache(c=>{
    booth(c,'#321f53')
    box(c,135,56,690,352,24,grad(c,64,410,'#612342','#aa304c','#521e40'),gold,5)
    for(let i=0;i<67;i++)star(c,rand(149,814),rand(70,347),rand(4,12),'#fff79f55',rand(0,tau))
    for(let i=0;i<4;i++){
      const x=258+148*i
      shadow(c,x,204,70)
      toy(c,i,x,144,1)
      badge(c,x,225,['特賞','一等','二等','三等'][i])
    }
    wood(c,106,192,748,15)
    for(let j=0;j<7;j++)for(let i=0;i<7;i++){
      const x=151+(i+.5)*94
      path(c,[[x,410],[x,350-(j%4)*39,477+rand(-17,17),365,480+rand(-25,25),282]],null,j%2?'#f5ad66':'#ffefb4',2,false)
    }
    circle(c,480,288,47,grad(c,252,321,gold,'#b9582c'),ink,4,22)
    circle(c,480,291,36,ink,null,0,14)
    wood(c,0,384,960,208)
  })
  let tries=3,result=null,start=-5,hover=-1,pending=0
  const slot=x=>Math.round((x-165)/157.5)
  return {
    pointer(kind,x,y,t){
      if(!tries||pending||t-start<1.7)return
      hover=slot(x)
      if(kind!=='down'||hover<0||hover>4||y<320||y>555)return
      tries--;start=t;g.sfx('tap')
      result=pick([0,1,1,2,2,3,3])
      pending=[100,75,50,30][result]
    },
    draw(c,t){
      scene(c)
      const p=t-start
      const show=p>.45&&(p<1.7||pending)
      for(let i=0;i<5;i++){
        const x=165+157.5*i,hot=hover===i,y=448+(hot?12:0)+5*Math.sin(t*2+i)
        const pull=hot?clamp(p*2.8)*clamp((1.7-p)*4):0
        path(c,[[480,290],[x,305+32*Math.sin(i+1),x,y-47+70*pull]],null,'#4b1a2b',8,false)
        path(c,[[480,290],[x,305+32*Math.sin(i+1),x,y-47+70*pull]],null,gold,5,false)
        stamp(c,x,y+70*pull,()=>{
          shadow(c,8,43,68)
          box(c,-45,-54,90,113,6,grad(c,-54,61,'#fff9e2','#fcd894'),ink,3)
          box(c,-38,-47,76,99,4,hot?red:'#972543',gold,2)
          circle(c,0,-39,5,ink)
          label(c,'福',0,-11,32,white)
          label(c,String(i+1),0,25,30,gold)
        },.06*Math.cos(i*8+t))
      }
      if(show){
        const q=ease((p-.45)*3)
        box(c,0,0,960,600,0,'#140a3277')
        circle(c,480,283,264,radial(c,480,283,264,'#fff8b4','#ffbb4a85','#ff843300'))
        for(let i=0;i<24;i++)star(c,480+Math.cos(t+i*2.62)*227,282+Math.sin(t+i*2.62)*157,10+Math.cos(t+i)*4,gold)
        toy(c,result,480,287,2.65*q,.05*Math.sin(8*t))
        const rank=['特賞　招き猫','一等　ロボット','二等　だるま','三等　くま'][result]
        label(c,rank,480,475,42,gold,ink,9)
        if(pending){
          g.gain(633,234,pending,t);g.sfx(result===0?'win':'bell');pending=0
          if(!tries)g.end(t,'おもちゃを3つ手に入れた！',1.25)
        }
      }
      return ['残り '+tries+' 回',p<1.7?'どれが出るかな？':'好きな番号のひもをタップ！']
    }
  }
}

function drawMole(c,x,y,t,p,golden){
  c.save();box(c,x-105,y-120,210,131,12,null);c.clip()
  const top=y+72-144*p
  const fur=radial(c,x-23,top-21,96,golden?'#fff6a2':'#ecad70',golden?'#f4b423':'#985435',golden?'#a4552a':'#3c1b2b')
  box(c,x-51,top-16,102,140,48,fur,ink,3)
  circle(c,x,top+44,37,'#ffe1ac',null,0,38)
  for(const f of [-1,1]){
    circle(c,x+f*45,top+57,18,fur,ink,3,15)
    for(let i=-1;i<=1;i++)line(c,x+f*45+i*8,top+55,x+f*45+i*8,top+63,white,4)
  }
  circle(c,x,top+13,54,fur,ink,3,51)
  circle(c,x,top+32,32,'#ffdaa3',null,0,18)
  line(c,x-6,top+37,x+6,top+37,ink,5)
  box(c,x-6,top+37,12,9,2,'white')
  for(const f of [-1,1]){
    const blink=Math.sin(t*13)>.97
    circle(c,x+f*20,top+8,6,ink,null,0,blink?1:9)
    if(!blink)circle(c,x+f*20-2,top+4,2,'white')
    circle(c,x+f*33,top+23,9,'#ff956e',null,0,4)
  }
  ball(c,x,top+22,12,'#ff8c8c','#982932')
  path(c,[[x-50,top-5],[x-26,top-22,x+26,top-22,x+50,top-5],[x+45,top-14],[x+5,top-39,x-12,top-38,x-44,top-16]],golden?red:'#fff5de',ink,2)
  circle(c,x,top-21,9,golden?gold:red)
  c.restore()
}

export function mole(g){
  const hole=i=>({x:246+(i%3)*234,y:189+Math.floor(i/3)*149})
  const scene=cache(c=>{
    booth(c,'#1b724f')
    box(c,103,46,754,508,33,grad(c,50,541,'#90e081','#168472','#10455b'),gold,7)
    for(let i=0;i<230;i++)circle(c,rand(125,831),rand(54,520),rand(1,5),'#cdffb731')
    for(let i=0;i<9;i++){
      const {x,y}=hole(i)
      circle(c,x,y,87,'#102e48','#6ed8aa',5,32)
      circle(c,x,y+4,80,grad(c,y-25,y+28,'#180e20','#3f2237'),null,0,23)
    }
  })
  let hits=0,round=-1,active=0,up=false,hx=0,hy=0,smack=-5,began=.4,period=1.17
  return {
    pointer(kind,x,y,t){
      if(kind!=='down'||t-smack<.19||round<0)return
      hx=x;hy=y;smack=t
      const p=hole(active)
      if(up&&Math.hypot(x-p.x,y-(p.y-32))<87){
        hits++;up=false;g.sfx('hit')
        g.gain(p.x,p.y-46,round%5===4?80:55,t)
      }else g.sfx('miss')
    },
    draw(c,t){
      scene(c)
      if(t>=began+period||round<0&&t>=began){
        began=t;round++
        if(round===15){up=false;g.end(t,hits+' 匹 たたいた！',.46)}
        else{
          active=(active+1+Math.floor(Math.random()*8))%9
          up=true;period=1.18-.033*round;g.sfx('pop')
        }
      }
      const p=t-began
      if(up){
        const {x,y}=hole(active)
        drawMole(c,x,y,t,ease(p*6)*clamp((period-p)*7),round%5===4)
        circle(c,x,y+16,59,'#16405974',null,0,6)
      }
      const d=t-smack
      if(d<.31){
        stamp(c,hx,hy,()=>{
          line(c,0,0,84,94,'#562237',20);line(c,0,0,84,94,gold,13)
          box(c,-38,-35,76,76,19,side(c,-38,38,'#e13833','#ff9a55','#b61637'),ink,3)
          for(let i=0;i<6;i++)line(c,-32,9*i-22,36,9*i-22,'#9e102e',4)
        },-.66+d*1.8,clamp(1.5-d*5))
      }
      return ['残り '+Math.min(15,15-round)+' 匹','モグラをタップ！　金のモグラは 80点']
    }
  }
}
