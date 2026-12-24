import {ink,gold,white,red,mint,tau,rand,clamp,ease,stamp,grad,side,radial,circle,box,path,line,star,ball,shadow,cache,label,wood,toy,crosshair} from './art.mjs'
import {brass,waves,bloom,glints,screen,lantern,koi,firework,ripple,trail,meter} from './festival-print.mjs?v=7'

const power=(t,start)=>(1-Math.cos((t-start)*3.65))/2

// The same floor projection is used by the reticle, the shadow and the landing test.
function hoop(c,x,y,rx,ry,part=0,a=0){
  stamp(c,x,y,()=>{
    const start=part<0?Math.PI:0,end=part>0?Math.PI:tau
    for(const [dy,w,col] of [[4,15,ink],[3,12,'#b72c2e'],[0,10,'#ff7832'],[-2,4,'#ffdf63']]){
      c.beginPath();c.ellipse(0,dy,rx,ry,0,start,end)
      c.lineWidth=w;c.strokeStyle=col;c.stroke()
    }
    for(let i=start+.07;i<end;i+=tau/24){
      const X=rx*Math.cos(i),Y=ry*Math.sin(i)
      line(c,X-3*Math.cos(i-.5),Y-4*Math.sin(i-.5),X+3*Math.cos(i-.5),Y+4*Math.sin(i-.5),'#ffffdf',3)
    }
  },a)
}
export function ring(g){
  const pegs=Array.from({length:9},(_,i)=>{
    const row=Math.floor(i/3)
    return {x:480+(i%3-1)*(187+32*row),y:171+134*row,r:76+8*row,
      row,points:[100,80,60][row],color:[gold,'#ff7c63',mint][row],landed:0}
  })
  const scene=cache(c=>{
    screen(c,false,342,664)
    for(const s of [-1,1]){
      lantern(c,480+s*416,119,.95)
      lantern(c,480+s*337,76,.59)
    }
    const board=[[18,526],[156,108],[804,108],[942,526]]
    path(c,board.map(([x,y])=>[x,y+18]),grad(c,518,547,'#a64b24','#521537'),ink,5)
    path(c,board,grad(c,100,523,'#10506a','#158783','#0b354d'),brass(c,480,460),11)
    c.save();c.clip()
    waves(c,0,109,960,420,'#b5fff72a')
    for(const y of [232,366,492])line(c,0,y,960,y,'#1c254973',3)
    for(let i=0;i<44;i++)bloom(c,rand(50,932),rand(98,544),rand(8,22),'#e3fca634',rand(0,7))
    c.restore()
    path(c,[[31,517],[164,117],[796,117],[929,517]],null,'#ffeb9b9e',2)
    for(const p of pegs){
      const {x,y,r,color}=p
      shadow(c,x+3,y+16,r*1.45,r*.57)
      circle(c,x,y+8,r,'#501e2b',ink,2,r*.47)
      circle(c,x,y+3,r,brass(c,x,r),ink,2,r*.47)
      circle(c,x,y,r,grad(c,y-36,y+45,'#191335','#283051','#10132c'),color,4,r*.47)
      circle(c,x,y,r*.78,null,color+'75',2,r*.34)
      for(const s of [-1,1])bloom(c,x+s*(r-10),y,13,color)
    }
    for(const x of [36,924])bloom(c,x,517,20,'#f5925d')
  })
  let left=5,hit=0,perfect=0,start=null,x=480,flight=null
  function aim(t){
    const y=452-294*power(t,start)
    const dist=p=>Math.hypot(x-p.x,(y-p.y)*1.46)
    const peg=pegs.find(p=>dist(p)<51)
    return {x,y,peg,perfect:!!peg&&dist(peg)<23}
  }
  return {
    pointer(kind,px,py,t){
      if(!left||flight)return
      if(kind==='cancel'){start=null;return}
      if(kind==='down'){start=t;g.sfx('tap')}
      if(start===null)return
      x=clamp(px,94,866)
      if(kind==='up'){
        flight={...aim(t),t}
        start=null;left--;g.sfx('throw')
      }
    },
    draw(c,t){
      scene(c)
      const goal=start!==null?aim(t):null
      const f=flight,dt=f?t-f.t:0
      // Give longer throws enough loft to clear the far-row figures.
      function pathAt(p){
        const target=f||goal
        const loft=660+1.2*(439-target.y)
        return {x:480+(target.x-480)*p,y:503+(target.y-503)*p-loft*p*(1-p)}
      }
      if(f&&dt>=.64&&!f.checked){
        f.checked=true
        if(f.peg){hit++;f.peg.landed++;if(f.perfect)perfect++;g.sfx('bell')}else g.sfx('miss')
        const pts=f.peg?f.peg.points+(f.perfect?20:0):0
        g.gain(f.x,f.y-18,pts,t,f.perfect?'ど真ん中！ +'+pts:null)
        if(!left)g.end(t,hit+' 本 成功　ど真ん中 '+perfect+' 本！')
      }
      if(goal){
        const ready=goal.peg
        line(c,x,102,x,516,'#b8fff886',3)
        for(let i=1;i<24;i++){
          const a=pathAt(i/24)
          circle(c,a.x,a.y,i%5===0?5:2.7,'#fffbe5c1')
        }
        circle(c,x,goal.y,52,ready?'#77ffc09a':'#fffaca49',white,4,25)
        circle(c,x,goal.y,21,null,gold,3,12)
      }
      // Once the ring descends over a mascot, occlude only its back arc.
      const dropping=f&&f.peg&&!f.checked&&dt>.55
      const h=dt/.64
      function descending(part){
        const {x:X,y:Y}=pathAt(h)
        hoop(c,X,Y,64-15*h,21+11*Math.sin(h*tau*2),part,.22*Math.sin(h*7))
      }
      for(const p of pegs){
        const {x:X,y,color,row}=p,active=goal?.peg===p
        if(active){
          circle(c,X,y,92,radial(c,X,y,92,goal.perfect?'#ffbb21':'#68fbb9','#ffda5800'))
          circle(c,X,y,p.r+7,null,goal.perfect?gold:white,5,p.r*.47+4)
        }
        const settle=f?.peg===p&&f.checked?Math.exp(-12*(dt-.64)):0
        function rings(part){
          for(let j=0;j<p.landed;j++){
            const q=j===p.landed-1?settle:0
            hoop(c,X+(q?(f.x-X)*q:0),y-8-j*8-12*q,49,20,part,q*.15*Math.cos(dt*31))
          }
        }
        rings(-1)
        if(dropping&&f.peg===p)descending(-1)
        box(c,X-13,y-70,26,71,9,side(c,X-12,X+12,'#70242d','#ffe78b','#ab551e','#63282b'),ink,2)
        for(let j=0;j<3;j++)line(c,X-12,y-21-10*j,X+12,y-13-10*j,'#b3352b',4)
        circle(c,X,y-51,24,color,ink,2,9)
        const bob=settle*.35*Math.sin(dt*29)+(active ? .09 : .025)*Math.sin(t*6+row)
        toy(c,[0,2,3][row],X,y-74-5*settle,.53+row*.037,bob)
        rings(1)
        if(dropping&&f.peg===p)descending(1)
        const tag=X+62,bonus=active&&goal.perfect
        box(c,tag-33,y-45,66,31,14,bonus?gold:ink,color,2)
        label(c,String(p.points+(bonus?20:0)),tag,y-29,26,bonus?ink:color)
        if(active){
          star(c,X+31,y-81,18,white,t*3)
          star(c,X-32,y-64,10,gold,-t*3)
        }
      }
      if(f&&dt<.64){
        if(!dropping){
          shadow(c,pathAt(h).x,504+(f.y-504)*h,68,23)
          trail(c,Math.max(0,h-.12),h,pathAt,gold)
          descending(0)
        }
      }else if(f&&f.peg){
        ripple(c,f.peg.x,f.peg.y,(dt-.64)/.4,f.perfect?gold:mint,108,.48)
      }else if(f){
        const q=(dt-.64)/.37
        c.globalAlpha=clamp(2-2*q)
        hoop(c,f.x+(f.x<480?-35:35)*q,f.y-76*q+87*q*q,49,19,0,.55*q)
        c.globalAlpha=1
      }else hoop(c,480,498,66,22,0,.035*Math.sin(t*3))
      glints(c,t)
      if(goal)meter(c,power(t,start),true)
      if(f&&dt>=1.01)flight=null
      return ['残り '+left+' 本',goal?(goal.perfect?'ど真ん中！　今、離そう！':goal.peg?'チャンス！　指を離して投げよう':'左右に動かして 棒が光ったら離そう'):'長押しで奥行きを調整　ど真ん中は＋20点']
    }
  }
}

// Cylindrical foil labels. The five flavours are recognizable even in a pile.
function can(c,x,y,kind,a=0,s=1){
  const color=['#d62a39','#0188bd','#ef8325','#0e9676','#652472'][kind]
  stamp(c,x,y,()=>{
    const metal=side(c,-38,38,'#68758b','#ffffff','#c4c6d4','#ffffff','#516584')
    box(c,-37,-36,74,72,9,metal,ink,2.5)
    box(c,-37,-31,74,62,5,color)
    for(let h of [-28,25])path(c,[[-36,h],[0,h+9,36,h]],null,gold,2,false)
    for(let k=-3;k<4;k++)line(c,k*10,-21,k*10,24,'#fff9cd33',3)
    circle(c,0,0,24,'#fff7ce','#ffe478',2)
    if(kind===0||kind===4)toy(c,kind===4?2:0,0,0,.39,-.09)
    else if(kind===1){
      circle(c,6,-6,12,'#ed3830')
      path(c,[[-22,10],[-4,-14],[2,-14],[21,10]],'#224983')
      path(c,[[-12,-3],[-4,-14],[2,-14],[10,-4],[2,-7],[-4,-1],[-4,-7]],'#afddfe')
      for(let i=0;i<3;i++)line(c,-16+i*4,11+i*3,16-i*4,11+i*3,'#28b5de',2)
    }else if(kind===2){
      circle(c,0,1,17,'#ffb42e','#ffd533',3)
      for(let i=0;i<8;i++){
        const q=i*tau/8
        line(c,0,1,16*Math.sin(q),1+16*Math.cos(q),white,1.8)
      }
      path(c,[[0,-14],[2,-24,15,-19],[12,-11,0,-14]],'#19825d')
    }else label(c,'祭',0,2,36,'#145c61')
    box(c,-37,-31,74,63,6,side(c,-37,37,'#2e093cb0','#fffacd42','#fffac200','#46154400','#12082b8a'))
    for(const h of [-35,34])circle(c,0,h,36,metal,ink,1.4,5)
    circle(c,0,-35,31,'#6b6879',white,1,2.5)
    circle(c,10,-35,7,metal,null,0,2)
    box(c,-27,-29,6,58,3,'#fffeed56')
    line(c,30,-27,30,29,'#fff0dc78',1.1)
  },a,s)
}

function throwBall(c,x,y,r,a){
  stamp(c,x,y,()=>{
    ball(c,0,0,r,'#fff4bf','#e38649')
    for(const s of [-1,1])for(let j=-5;j<=5;j++){
      const k=j/6,dx=s*r*(.34+.4*k*k)
      line(c,dx-3,k*r*.9-2,dx+3,k*r*.9+2,'#bf2436',2)
    }
  },a)
}
export function cans(g){
  const scene=cache(c=>{
    screen(c,true,462,372)
    for(const s of [-1,1]){
      lantern(c,480+405*s,124,1.06)
      lantern(c,480+294*s,63,.74)
      const x=480+354*s
      line(c,x,185,x,480,ink,8)
      line(c,x-2,185,x-2,480,'#edb468',3)
      ball(c,x,182,12,'#fff287','#9a3524')
      for(let i=0;i<12;i++)bloom(c,x+rand(-135,140),rand(142,455),rand(7,18),'#fff0d84d',rand(0,7))
    }
    for(let j=0;j<2;j++){
      const y=388+44*j
      path(c,[[0,y],...[0,190,380,570,760].map(x=>[x+83,y-64,x+190,y]),[960,545],[0,545]],j?'#113657':'#224d73','#f0d69b',4)
    }
    waves(c,0,429,960,69,'#fff1ae34')
    shadow(c,480,503,476,56)
    path(c,[[74,488],[155,443],[805,443],[886,488]],grad(c,442,488,'#b94d24','#ffe59a'),ink,3)
    for(let i=0;i<17;i++)line(c,158+40*i,446,85+49*i,486,'#5a261f54',2)
    wood(c,75,487,810,55)
    for(let i=0;i<12;i++){
      const x=91+i*65
      path(c,[[x,498],[x+65,498],[x+65,521],[x+32,548],[x,521]],i%2?'#ffe2a4':'#c32339','#8e1730',1)
      bloom(c,x+32,517,14,i%2?'#da4845':'#ffdfa4')
    }
    line(c,76,496,884,496,gold,4)
  })
  const pile=[]
  for(let j=0;j<5;j++)for(let i=0;i<5-j;i++){
    const support=pile.filter(q=>q.j===j-1&&(q.i===i||q.i===i+1))
    pile.push({x:480+(i-2+j*.5)*86,y:428-j*76,j,i,kind:(i+2*j)%5,support})
  }
  let left=4,broken=0,start=null,flight=null,x=480,y=350,sx=139
  // Pressure falls off radially. A can balancing on just one edge is vulnerable
  // to a second hit. Propagate collapse upwards with the falling supports.
  function impact(x,y,power){
    const launch=new Map()
    for(const p of pile){
      if(p.gone)continue
      const d=Math.hypot(p.x-x,p.y-y)
      const direct=d<50+47*power**2+(p.lean?19:0)
      const supports=p.support.filter(q=>!q.gone&&!launch.has(q)).length
      if(direct||(p.j&&supports===0)){
        const delay=direct?d*.0009:Math.max(...p.support.map(q=>launch.get(q)?.delay||0))+.089
        launch.set(p,{direct,delay})
      }
    }
    return launch
  }
  function hit(shot,t){
    const launched=impact(shot.x,shot.y,shot.power)
    for(const p of pile){
      if(p.gone)continue
      const supports=p.support.filter(q=>!q.gone).length
      if(launched.has(p)){
        const {direct,delay}=launched.get(p)
        const sign=p.x===shot.x?(shot.x<480?1:-1):Math.sign(p.x-shot.x)
        p.gone=true;p.start=t+delay
        p.vx=sign*(direct?rand(217,388):rand(104,207))*(1+shot.power*.32)
        p.vy=direct?-130-shot.power*rand(120,300):rand(-95,30)
        p.spin=sign*rand(6,12);broken++
      }else if((p.j&&supports===1)||Math.hypot(p.x-shot.x,p.y-shot.y)<135){
        p.shake=t+.035
        p.lean=supports===1?(p.support[0].gone?-1:1):0
      }
    }
    const n=launched.size,pts=n*55+(broken===15&&n?25:0)
    if(n)g.sfx('hit');else g.sfx('miss')
    shot.chain=n
    g.gain(shot.x,shot.y,n?pts:0,t,n>1?n+' 連鎖！ +'+pts:null)
    if(!left||broken===15)g.end(t,broken===15?'全缶クリア！ ボーナス25点':'15 缶中 '+broken+' 缶 落とした！',1.16)
  }
  return {
    pointer(kind,px,py,t){
      if(!left||flight||broken===15)return
      if(kind==='cancel'){start=null;return}
      if(kind==='down'){start=t;g.sfx('tap')}
      x=px;y=py
      if(x<375)sx=821
      if(x>585)sx=139
      if(kind==='up'&&start!==null){
        flight={x,y,power:power(t,start),t}
        g.sfx('throw');left--;start=null
      }
    },
    draw(c,t){
      scene(c)
      for(const s of [-1,1])for(let i=0;i<2;i++){
        const angle=Math.sin(t*3+i*7+s)*.13
        stamp(c,480+354*s,210+i*64,()=>{
          c.scale(-s,1);koi(c,80-i*18,7,1.02-.22*i,.11+angle,i?red:'#1b678d')
        })
      }
      const f=flight,age=f?t-f.t:0
      if(f&&age>=.34&&!f.checked){f.checked=true;hit(f,t)}
      for(const p of pile){
        const q=p.gone?t-p.start:-1
        if(q>.87)continue
        if(q<0){
          const r=p.shake?t-p.shake:20
          const wobble=r>0 ? .23*Math.sin(r*29)*Math.exp(-r*5) : 0
          const a=wobble+(p.lean||0)*.13
          shadow(c,p.x+2,p.y+37,48)
          can(c,p.x+35*a,p.y,p.kind,a)
        }else{
          const Y=p.y+p.vy*q+1060*q*q
          if(!p.rang){
            p.rang=true
            if(f&&p.start-f.t>.43&&(!f.clang||t-f.clang>.1)){g.sfx('pop');f.clang=t}
          }
          c.globalAlpha=clamp((.81-q)*3.5)
          can(c,p.x+p.vx*q,Y,p.kind,q*p.spin,1-.22*q)
          c.globalAlpha=1
          ripple(c,p.x,p.y,q/.25,'#ffef9a',53)
        }
      }
      if(f){
        const u=clamp(age/.34)
        const pos=p=>({x:480+(f.x-480)*p,y:512+(f.y-512)*p-256*p*(1-p)})
        if(u<1){
          const pt=pos(u)
          trail(c,Math.max(0,u-.27),u,pos,gold)
          throwBall(c,pt.x,pt.y,45-18*u,9*u)
        }else{
          const q=age-.34
          if(f.chain){
            ripple(c,f.x,f.y,q/.32,gold,72+63*f.power)
            throwBall(c,f.x+(f.x<480?1:-1)*q*258,f.y-210*q+1150*q*q,27+19*q,-q*10)
          }else if(q<.46){
            c.globalAlpha=clamp(1-q/.46)
            throwBall(c,f.x+(f.x-480)*q*.49,f.y+64*q+1290*q*q,27-24*q,q*11)
            c.globalAlpha=1
          }
        }
        if(age>1.12)flight=null
      }else{
        const charge=start!==null?power(t,start):0
        throwBall(c,480,510,38,t*.5)
        if(start!==null){
          meter(c,charge)
          const r=50+47*charge**2
          circle(c,x,y,r,'#ffca3644',charge>.87?gold:white,3)
          const preview=impact(x,y,charge)
          for(const [p,{direct}] of preview){
            box(c,p.x-38,p.y-37,76,74,10,null,direct?(charge>.87?gold:white):mint,3)
          }
          // An unobscured diagram lets thumbs see the predicted chain.
          box(c,sx-90,292,180,157,22,'#1d1231ec',gold,3)
          for(const p of pile)if(!p.gone){
            const X=sx+(p.x-480)*.31,Y=397-p.j*21
            box(c,X-11,Y-9,22,18,4,preview.has(p)?(preview.get(p).direct?gold:mint):'#736883')
          }
          label(c,preview.size?'予想 '+preview.size+' 缶':'ねらって！',sx,427,24,preview.size?gold:white)
        }
        crosshair(c,x,y,29,charge>.87?gold:mint)
      }
      glints(c,t)
      return ['残り '+left+' 球　'+broken+'/15',start!==null?'ゲージが満ちたら離す！ 光る缶が飛ぶよ':'缶を長押し　下から崩して大連鎖を狙おう！']
    }
  }
}

const cupX=i=>146+i*167
const sweep=t=>480+378*Math.sin(1.86*t-.9)
const bounceAt=.56, landingAt=1.23, beatWindow=.165

function bowl(c,x,high,i,wobble){
  const rim=high?'#fff5ae':'#ffe7af'
  const color=high?'#ffb21f':i%2?'#0babad':'#db2c4a'
  const base=high?'#973317':i%2?'#133052':'#771334'
  shadow(c,x,284,95,30)
  stamp(c,x,284,()=>{
    circle(c,0,-6,48,base,ink,3,12)
    circle(c,0,-9,46,null,rim,3,10)
    path(c,[[-68,-106],[-65,-52,-50,-18,-40,-13],[0,1,40,-13],[50,-18,65,-52,68,-106]],grad(c,-106,0,color,color,base),ink,3)
    for(let j=-2;j<=2;j++)bloom(c,j*23,-30-j*j*4,9,'#ffe1a9a1',j*.26)
    for(const j of [-36,-83])path(c,[[-55,j-9],[0,j+14,55,j-9]],null,rim,2,false)
    path(c,[[-68,-106],[-65,-52,-50,-18,-40,-13],[0,1,40,-13],[50,-18,65,-52,68,-106]],side(c,-66,66,'#1104228f','#fffbc657','#ffd89105','#41062283','#ffe78844'))
    box(c,-52,-74,7,24,4,'#fff9c281')
    circle(c,0,-106,68,grad(c,-132,-77,ink,base,color),ink,9,26)
    circle(c,0,-106,68,null,rim,6,26)
    circle(c,0,-103,61,null,'#fffbe856',1.5,21)
    path(c,[[-42,-85],[-5,-76,21,-81]],null,white,3,false)
    label(c,high?'110':'80',0,-54,30,white,ink,4)
  },wobble)
}
export function pong(g){
  const scene=cache(c=>{
    screen(c,false,302,481)
    firework(c,240,99,102,'#ff9473')
    firework(c,725,116,107,'#a6ffde')
    firework(c,624,56,53,gold)
    lantern(c,43,124,.69);lantern(c,917,124,.69)
    box(c,0,233,960,340,1,grad(c,233,554,'#111738','#066881','#28a2a2','#0e3a62'))
    for(let i=0;i<400;i++){
      const x=rand(0,960),y=rand(241,536),w=rand(5,58)
      line(c,x,y,x+w,y,'#b1f4f421',rand(1,4))
    }
    for(const x of [102,858]){
      circle(c,x,427,100,null,'#cbfffc63',2,33)
      circle(c,x,427,85,null,'#cbfffc52',4,26)
    }
    for(let i=0;i<55;i++)bloom(c,rand(10,950),rand(345,543),rand(4,15),'#ffd9b581',rand(0,6))
    path(c,[[38,289],[92,255],[868,255],[922,289]],grad(c,255,289,'#ffbe6c','#9d4122'),gold,2)
    wood(c,38,289,884,22)
    line(c,40,309,920,309,'#542036',5)
    wood(c,0,519,960,65)
    for(let j=0;j<18;j++)line(c,55*j,520,55*j-10,558,'#7a251c82',3)
  })
  let left=5,golden=2,flight=null,hits=0
  return {
    pointer(kind,x,y,t){
      if(kind!=='down')return
      if(flight){
        // A second tap, on the bounce beat, puts backspin on the ball.
        const elapsed=t-flight.t
        if(!flight.second&&elapsed>.18&&elapsed<landingAt){
          flight.second=true
          if(Math.abs(elapsed-bounceAt)<=beatWindow){
            flight.soft=true;flight.spin=Math.max(bounceAt,elapsed);g.sfx('tap')
          }
        }
        return
      }
      if(!left)return
      const target=sweep(t)
      flight={x:target,t,index:Math.round((target-146)/167)}
      left--;g.sfx('throw')
    },
    draw(c,t){
      scene(c)
      for(const s of [-1,1])stamp(c,480+s*374,424+7*Math.sin(2*t+s),()=>{
        c.scale(-s,1)
        koi(c,0,0,1.12,.29+.08*Math.cos(t+s),s>0?'#e63c32':'#fe8530')
      })
      const f=flight,dt=f?t-f.t:0,X=f?f.x:sweep(t)
      const i=f?f.index:Math.round((X-146)/167)
      const dx=X-cupX(i),sink=Math.abs(dx)<(f?.soft?72:47)
      const bounceX=480+(X-480)*bounceAt/landingAt
      const q=dt-landingAt
      for(let j=0;j<5;j++){
        const x=cupX(j),high=j===golden
        if(high){
          circle(c,x,203,112,radial(c,x,203,112,'#ffc229b5','#f4cd6700'))
          for(let k=0;k<6;k++)star(c,x+78*Math.cos(t+k*tau/6),196+87*Math.sin(t+k*tau/6),8,gold)
        }
        const wobble=f&&i===j&&Math.abs(dx)<82&&q>=0?Math.sin(q*28)*Math.exp(-q*7)*.11*Math.sign(dx):0
        bowl(c,x,high,j,wobble)
      }
      function pos(age){
        const p=clamp(age/landingAt),first=age<=bounceAt
        const u=first?age/bounceAt:(age-bounceAt)/(landingAt-bounceAt)
        const base=first?502-127*u:375-197*u
        // A timed tap bleeds off speed and visibly bends a near miss onto the rim.
        const curve=f?.soft&&sink?ease((age-f.spin)/(landingAt-f.spin)):0
        return {x:480+(X-480)*p-dx*curve*.62,y:base-(first?350:515+68*curve)*u*(1-u),base}
      }
      if(!f){
        for(let k=0;k<26;k++){
          const pt=pos(k/26*landingAt)
          if(pt.y<195||pt.y>259)circle(c,pt.x,pt.y,k%3===0?3.8:2,'#fffbddb9')
        }
        circle(c,bounceX,395,41,null,'#fffae17b',4,16)
        if(sink)circle(c,cupX(i),178,68,null,mint,5,26)
        crosshair(c,X,178,26,sink?mint:gold)
        shadow(c,480,524,43,11)
        ball(c,480,502,24,'#fffadf','#f2862e')
      }else{
        const beat=dt-bounceAt
        if(beat<.29){
          const r=40+Math.abs(beat)*108
          circle(c,bounceX,395,r,Math.abs(beat)<beatWindow?'#9bff9090':'#ffedbf2d',Math.abs(beat)<beatWindow?mint:white,5,r*.4)
          circle(c,bounceX,395,42,null,gold,3,16)
        }
        if(beat>=0&&!f.bounce){f.bounce=true;g.sfx('pop')}
        ripple(c,bounceX,395,beat/.42,f.soft?mint:white,105,.4)
        if(beat>=0&&beat<.35)for(let k=0;k<12;k++){
          const p=beat/.35
          circle(c,bounceX+(k-5.5)*p*21,394-(165+k%3*65)*p*(1-p),5*(1-p),white,null,0,9*(1-p))
        }
        if(f.soft&&beat<.48)label(c,'ぴったり！',bounceX,434,30,mint,ink,6)
        if(q<0){
          const b=pos(dt)
          shadow(c,b.x,Math.max(292,b.base+20),35)
          trail(c,Math.max(0,dt-.085),dt,pos,f.soft?mint:white)
          ball(c,b.x,b.y,24-8*dt/landingAt,'#fff5da','#f48a29')
        }else{
          if(sink){
            if(q<.21){
              c.save()
              const cx=cupX(i)
              path(c,[[cx-90,120],[cx+90,120],[cx+69,178],[cx,230,cx-69,178]],null)
              c.clip()
              ball(c,cx+dx*(f.soft ? .38 : 1)*(1-ease(q/.17)),178+240*q,16,'#fff5da','#f48a29')
              c.restore()
            }
            ripple(c,cupX(i),178,q/.43,gold,96,.48)
          }else{
            const x=X+Math.sign(dx)*q*210
            ball(c,x,178-236*q+1920*q*q,16+q*11,'#fff5da','#f48a29')
          }
          if(!f.checked){
            f.checked=true
            if(sink){hits++;g.sfx('bell')}else g.sfx('miss')
            const pts=(i===golden?110:80)+(f.soft?20:0)
            g.gain(X,170,sink?pts:0,t,sink&&f.soft?'技あり！ +'+pts:null)
            if(!left)g.end(t,hits+' 球 カップイン！')
          }
          if(q>.47){
            golden=(golden+1+Math.floor(Math.random()*4))%5
            flight=null
          }
        }
      }
      glints(c,t)
      return ['残り '+left+' 球',!f?'照準が重なったらタップ　金の器を狙おう！':
        f.second?(f.soft?'やわらかい球で入れば＋20点！':'水面の輪が緑になる瞬間を狙おう'):'水面で跳ねる瞬間に もう一度タップ！']
    }
  }
}

// Marble, bumper and rail collisions use the same geometry as the painted board.
// Step size limits motion to < 6 logical pixels even at maximum launch speed.
export function smart(g){
  const scores=[40,90,65,160,65,90,40],X=i=>195+95*i,pegs=[]
  const leftEdge=X(0)-47.5,rightEdge=X(6)+47.5,r=14,step=1/180
  for(let row=0;row<5;row++)for(let i=0;i<(row%2?6:7);i++){
    const drum=row===2&&(i===1||i===5)
    pegs.push({x:X(i)+(row%2?47.5:0),y:151+56*row,r:drum?18:10,drum,blink:-1})
  }
  for(let i=0;i<6;i++)pegs.push({x:X(i)+47.5,y:418,r:4,rail:true,blink:-1})
  const scene=cache(c=>{
    screen(c,true)
    wood(c,82,29,827,511)
    box(c,91,36,805,498,31,grad(c,20,550,'#ff7841','#991934','#760d28','#ee452a'),ink,5)
    box(c,98,42,790,488,29,null,gold,3)
    box(c,117,59,759,463,22,grad(c,59,522,'#7a1d39','#4d1021'),ink,3)
    c.save()
    box(c,leftEdge,71,665,442,18,grad(c,70,510,'#18123c','#0c3360','#0b7579','#052149'),ink,8)
    c.clip()
    c.globalAlpha=.58
    firework(c,289,177,93,'#e6ae3b')
    firework(c,677,197,119,'#f0764a')
    circle(c,480,213,106,grad(c,98,320,'#f3da98','#fc7053','#d03738'))
    c.globalAlpha=1
    path(c,[[104,411],[274,359,441,200],[462,204,479,196,501,203],[519,200],[670,342,864,412]],
      grad(c,202,394,'#615485','#102451'))
    for(let i=-4;i<=4;i++)path(c,[[480+i*9,213],[480+i*34,332],[468+i*61,390],[480+i*29,337]],'#ffffff17')
    path(c,[[361,270],[440,199],[475,204,502,197,519,199],[596,265],[514,229],[527,251],[480,227],[448,264],[452,235]],'#ffdda4be')
    waves(c,126,313,730,172,'#85efed36',38)
    for(let i=0;i<31;i++)bloom(c,rand(143,809),rand(101,418),rand(6,15),'#fffab03a',rand(0,7))
    c.restore()
    box(c,leftEdge,71,665,442,18,null,'#ffe58c',3)
    box(c,824,95,49,416,23,side(c,824,873,'#190e30','#523150','#160e27'),gold,3)
    path(c,[[848,148],[848,96,788,96]],null,'#ffda85',45,false)
    path(c,[[848,148],[848,96,788,96]],null,'#281635',39,false)
    for(let i=0;i<5;i++)path(c,[[838,200+i*32],[848,192+i*32],[858,200+i*32]],null,'#ffe3ad87',4,false)
    scores.forEach((n,i)=>{
      const x=X(i),high=i===3
      box(c,x-46,419,92,91,11,grad(c,416,508,'#161333',high?'#dd3b28':'#0b5577'),high?gold:'#73d3df8a',2)
      circle(c,x,446,32,ink,brass(c,x,32),5,22)
      circle(c,x,446,29,grad(c,427,470,'#0f0d23','#2a1d45'),null,0,19)
      label(c,String(n),x,490,29,high?gold:white,ink,3)
    })
    for(const p of pegs){
      if(p.rail){box(c,p.x-4,p.y,8,54,4,brass(c,p.x,5));ball(c,p.x,p.y,4,gold,red);continue}
      shadow(c,p.x+5,p.y+8,p.r*1.86,p.r*1.18)
      if(p.drum){
        circle(c,p.x,p.y+3,19,'#9e1837',ink,3)
        circle(c,p.x,p.y,18,red,gold,2)
        bloom(c,p.x,p.y,15,white)
      }else{
        circle(c,p.x,p.y+2,12,'#b1582d',ink,2)
        ball(c,p.x,p.y,p.r,'#fff4a8','#b6623c')
      }
    }
    for(let i=0;i<10;i++)ball(c,123,92+45*i,7,'#ffe3a5','#b4342b')
    for(const s of [-1,1]){
      const x=s>0?940:43
      lantern(c,x,132,.64)
      bloom(c,x,430,17,'#ffbc56')
    }
  })
  let left=3,b=null,start=null,tail=[],last=-1
  const launch=force=>({x:788,y:96,vx:-138-740*force,vy:-25})
  function move(p){
    p.vy+=980*step;p.x+=p.vx*step;p.y+=p.vy*step
    if(p.x<leftEdge+r||p.x>rightEdge-r){
      p.x=clamp(p.x,leftEdge+r,rightEdge-r);p.vx*=-.72
    }
    if(p.y<71+r){p.y=71+r;p.vy=Math.abs(p.vy)*.65}
  }
  function physics(t){
    move(b)
    for(const p of pegs){
      const dx=b.x-p.x,dy=p.rail&&b.y>p.y?0:b.y-p.y,d=Math.hypot(dx,dy)
      if(d>=r+p.r||d===0)continue
      const nx=dx/d,ny=dy/d,v=b.vx*nx+b.vy*ny
      b.x+=nx*(r+p.r-d);b.y+=ny*(r+p.r-d)
      if(v<0){
        const kick=p.drum?1.92:1.54
        b.vx-=kick*v*nx;b.vy-=kick*v*ny
        if(Math.abs(b.vx)<16)b.vx=dx<0?-32:32
        p.blink=t
        if(t-last>.08){g.sfx(p.drum?'hit':'pop');last=t}
      }
    }
  }
  // Advance to the pointer's timestamp, so a given launch and nudge always
  // take the same path regardless of how often the screen is drawn.
  function advance(t){
    const elapsed=t-b.launch-.38
    const ticks=Math.min(1080,Math.floor(elapsed/step))
    while(b.ticks<ticks&&!b.scored){
      b.ticks++;physics(t)
      if(b.y>=446||b.ticks===1080){
        b.scored=t;b.bin=clamp(Math.round((b.x-X(0))/95),0,6)
        g.gain(X(b.bin),425,scores[b.bin],t)
        g.sfx('bell')
        if(!left)g.end(t,'3 球 入った！')
      }
    }
  }
  return {
    pointer(kind,x,y,t){
      if(b){
        if(kind==='down')advance(t)
        if(kind==='down'&&b.charges&&t-b.launch>=.38&&!b.scored&&b.y<411&&t-b.pulse>.14){
          b.dir=x<480?-1:1;b.pulse=t;b.charges--;b.px=b.x;b.py=b.y
          b.vx=clamp(.48*b.vx+350*b.dir,-640,640)
          b.vy=Math.min(b.vy,77)-110
          g.sfx('tap')
        }
        return
      }
      if(!left)return
      if(kind==='down'){start=t;g.sfx('tap')}
      if(kind==='cancel')start=null
      if(kind==='up'&&start!==null){
        const force=power(t,start)
        b={...launch(force),ticks:0,launch:t,force,charges:2,pulse:-1}
        left--;g.sfx('throw');start=null
      }
    },
    draw(c,t){
      scene(c)
      for(let i=0;i<19;i++){
        const x=151+38*i,col=(i+Math.floor(t*6))%3?gold:white
        ball(c,x,52,7,col,'#d54c26')
        if(col===white)star(c,x,52,10,white)
      }
      for(const p of pegs)ripple(c,p.x,p.y,(t-p.blink)/.24,p.drum?gold:mint,p.drum?48:24)
      const force=start===null?0:power(t,start)
      const age=b?t-b.launch:Infinity
      const y=369+66*(age<.12?b.force*(1-age/.12):force)
      for(let i=0;i<13;i++){
        const y0=y+22+(475-y-22)*i/13
        line(c,833,y0,863,y0+5,'#7c8099',5)
        line(c,833,y0-1,863,y0+4,'#fffacd',2)
      }
      box(c,830,y+14,37,11,3,grad(c,y+14,y+25,gold,'#ff5332'))
      box(c,831,478,35,22,5,grad(c,478,500,'#fbb467',red))
      if(start!==null){
        meter(c,force)
        // Show the first impact, using the same integrator as the actual shot.
        const preview=launch(force)
        for(let n=0;n<100;n++){
          move(preview)
          if(n%4===0)circle(c,preview.x,preview.y,3.4,gold)
          if(pegs.some(p=>Math.hypot(p.x-preview.x,p.y-preview.y)<p.r+r))break
        }
        circle(c,preview.x,preview.y,r,'#fffed047',gold,2)
      }
      if(!b){
        ball(c,848,y,r,'#d3ffff','#5794c7')
      }else if(age<.38){
        const q=clamp((age-.28)*10)
        const x=848-60*q*q,Y=148+(369+b.force*66-148)*(1-clamp(age/.28))-52*q*(2-q)
        line(c,x,Y,x+19*q,Y+31*(1-q),'#b8fffb65',14)
        ball(c,x,Y,r,'#d3ffff','#5794c7')
      }else{
        advance(t)
        const progress=b.scored?clamp((t-b.scored)/.39):0
        const x=b.x+(X(b.bin??0)-b.x)*progress,y=b.y+(446-b.y)*progress
        tail.push([x,y]);if(tail.length>9)tail.shift()
        tail.forEach(([px,py],j)=>circle(c,px,py,(3+j)*(1-progress),'#a2eafa4a'))
        ripple(c,b.px,b.py,(t-b.pulse)/.26,mint,57)
        if(b.scored)ripple(c,X(b.bin),446,progress,gold,60,.75)
        circle(c,x,y,36,radial(c,x,y,36,'#7effffd4','#1277ff00'))
        circle(c,x,y,r+1-13*progress,null,white,2)
        ball(c,x,y,r-13*progress,'#dcffff','#2f9fff')
        if(!b.scored){
          const n=b.charges
          box(c,355,13,250,46,23,ink,gold,2)
          label(c,'左右プッシュ '+n+' 回',480,38,24,n?mint:white)
          for(const s of [-1,1])stamp(c,s<0?47:931,285,()=>{
            const active=b.dir===s&&t-b.pulse<.24
            c.scale(s,1)
            circle(c,0,0,28,active?red:ink,n?mint:gold,3)
            path(c,[[-11,-13],[9,0],[-11,13]],null,n||active?white:'#846978',7,false)
          })
        }
        if(progress===1){tail=[];b=null}
      }
      return ['残り '+left+' 球',b&&age>=.38&&!b.scored?
        (b.charges?'画面の左か右をタップで球を押そう！':'中央の160点に入るかな？'):'長押しで強さを調整　離して発射！']
    }
  }
}
