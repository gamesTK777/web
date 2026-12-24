import {press,trace,wind} from './coach.mjs?v=11'
// Two cold treats. Geometry is expressed in the festival's 960 × 600 coordinates.
import {ink,gold,white,mint,tau,clamp,stamp,grad,side,radial,label,circle,box,path,line,star,shadow} from '../games/art.mjs'

const {sin,cos,PI,hypot,abs}=Math
const navy='#112845',ruby='#b4183d'
const flavors=[
  {name:'いちご',color:'#ff1654',deep:'#bc1542',light:'#ffd3e2'},
  {name:'ブルー',color:'#0bbdec',deep:'#0066b7',light:'#a0f5ff'},
  {name:'メロン',color:'#0bd780',deep:'#008063',light:'#ccffa7'}
]
const steel=(c,l,r)=>side(c,l,r,'#344558','#84c5d1','#ffffeb','#ddd7b8','#8199b5','#fffdee','#405879')
function noise(i){const n=sin(1207.48*i+32.11)*43274;return n-Math.floor(n)}
function sparkles(c,t,x,y,w,h){
  for(let j=0;j<18;j++){
    const a=noise(j)*tau,light=sin(j*1.17+t*4)
    if(light>.32)star(c,x+w*sin(a),y+h*cos(a),light*11,j%2?white:gold,t*.27)
  }
}
function arrow(c,x,y,t,angle=0){
  stamp(c,x,y,()=>{
    const X=sin(6*t)*6
    for(const [co,w] of [[navy,16],[gold,9]]){
      line(c,X-27,0,X+23,0,co,w)
      path(c,[[X+8,-17],[X+26,0],[X+8,17]],null,co,w,false)
    }
  },angle)
}
function crystal(c,x,y,size,a){
  stamp(c,x,y,()=>{
    box(c,-25,-23,50,46,10,grad(c,-18,25,'#d5fcffe6','#75daffa1','#269bdec1'),'#e0ffffec',2)
    box(c,-22,-21,40,32,7,'#ffffff29','#eefeff70',2)
    path(c,[[-19,-7],[5,-20],[18,-19],[-18,9]],'#ffffffad')
    line(c,-14,18,9,18,'#ffffffb7',2)
    for(let i=0;i<4;i++)circle(c,5+10*cos(i*2.6),5+7*sin(i),2+sin(i),'#feffffc6')
  },a,size/50)
}

function action(c,text,active,t){
  const y=405
  box(c,724,y+7,192,92,20,'#461524')
  box(c,724,y,192,92,20,active?grad(c,y,y+92,'#ff6c30','#b5122b'):'#615462',active?gold:'#d5c9c5',3)
  box(c,731,y+7,178,78,14,null,'#fff4c65e',2)
  label(c,text,820,y+48,32,active?white:'#cec6c6')
  if(active)star(c,895,y+12,13+4*sin(t*5),white,t)
}
function note(c,text,x,y,width=202){
  box(c,x-width/2,y-24,width,49,22,'#0b2037f3','#fbe184',2)
  label(c,text,x,y+1,Math.min(25,(width-14)/text.length),white)
}
function arc(c,x,y,r,a,b,col,size){
  c.beginPath();c.arc(x,y,r,a,b);c.strokeStyle=col;c.lineWidth=size;c.stroke()
}

// Chilled fruit and cream are drawn at both prep and table scale.
function fruit(c,i,x,y,tilt=0,size=1){
  stamp(c,x,y,()=>{
    shadow(c,3,12,35,19)
    if(i===0){
      path(c,[[-7,-10],[-3,-26,15,-25,10,-46]],null,'#423413',5,false)
      path(c,[[6,-33],[14,-54,34,-48],[22,-34,6,-33]],grad(c,-50,-27,'#d2fc49','#347537'),'#265a24',2)
      line(c,7,-34,26,-45,'#98d840',1.4)
      circle(c,0,0,24,radial(c,-9,-10,34,'#ffcabf','#ff4551','#dc0933','#810f3a'),'#6d1437',1.6,22)
      circle(c,-10,-10,7,'#fff9e1dd',null,0,4)
      circle(c,-2,-12,2,white)
      arc(c,0,0,18,.22,1.35,'#ff967ea8',2.5)
    }else if(i===1){
      circle(c,0,0,29,grad(c,-27,22,'#ffe341','#ff8c17','#d84810'),'#bf491f',2)
      circle(c,0,0,25,'#fff8cc')
      for(let j=0;j<9;j++){
        c.rotate(tau/9)
        path(c,[[0,-2],[-6,-17,-6,-20],[0,-24,6,-20],[5,-16,0,-2]],grad(c,-22,-3,'#ff8826','#ffda4a'))
        line(c,3,-17,2,-12,'#fff4c7ce',2)
      }
    }else{
      // Fluted whipped cream, piped in three overlapping whorls.
      for(let j=0;j<3;j++){
        const w=31-j*7,y=8-j*13
        path(c,[[-w,y],[-w,y-11,-4,y-9,7,y-21],[18,y-10,w,y-6,w,y],[w,y+14,-w,y+15,-w,y]],
          grad(c,y-14,y+12,'#fffef7','#fffdf3','#f5dfab','#d19262'),'#f6cb8a',1.4)
        path(c,[[-w*.76,y+2],[-w*.44,y+3,12,y+1,9,y-10]],null,'#fff',4,false)
      }
    }
  },tilt,size)
}
const fruitNames=['チェリー','みかん','ホイップ']
function fruitPick(c,x,y,i,active){
  box(c,x-104,y-43,208,86,18,active?'#fff7df':'#17233bed',active?gold:'#e7deb0',active?5:2)
  fruit(c,i,x-64,y+4,-.23,.85)
  label(c,fruitNames[i],x+30,y+2,26,active?navy:white)
}
function spoon(c,s,t){
  stamp(c,0,0,()=>{
    stamp(c,83,-53,()=>{
      circle(c,0,0,23,steel(c,-25,25),navy,2,37)
      circle(c,0,3,17,steel(c,19,-21),'#e5f6ff',2,30)
    },.62)
    line(c,97,-63,207,-223,'#38516b',19)
    line(c,97,-63,207,-223,'#a2cfd7',15)
    line(c,94,-62,205,-223,'#f1ffff',4)
    line(c,174,-177,215,-234,s.deep,22)
    line(c,175,-179,215,-234,s.color,15)
    line(c,172,-177,213,-234,s.light,4)
    star(c,213,-234,8,white,t*.35)
  },0,.9)
}

// A porcelain cup with painted waves and the enamel 氷 sign. All ice,
// absorbed syrup, condensed milk and flakes use the same local profile.
function cup(c,last){
  const glaze=side(c,-185,185,'#194784','#b6ecf9','#fffdf3','#fffef0','#82cae6','#1b5e99')
  shadow(c,0,123,225,30)
  circle(c,0,124,85,'#275782',navy,3,17)
  box(c,-84,108,168,18,5,glaze,navy,2)
  path(c,[[-187,0],[-168,145,143,177,187,0]],glaze,navy,4)
  c.save();c.clip()
  for(let i=-5;i<=5;i++){
    for(let j=0;j<2;j++){
      const x=i*42+21*j
      for(const r of [21,14,7])arc(c,x,87+j*19-.0015*x*x,r,PI,tau, j?'#127cae':'#48bacc',3)
    }
  }
  c.restore()
  circle(c,0,0,189,glaze,navy,4,46)
  circle(c,0,-1,176,grad(c,-39,37,'#3978a8','#bdedfc'),white,4,39)
  if(last){
    circle(c,0,9,137,'#68bed59c',null,0,27)
    circle(c,-37,6,54,'#fff6',null,0,5)
  }
  circle(c,0,78,42,'#fffbea','#cf304a',3)
  label(c,'氷',0,81,60,'#d41d36')
  for(const s of [-1,1])for(let j=0;j<3;j++)star(c,s*(62+j*22),77-8*j,9,'#fff')
}
const topAt=(x,h)=>14-h*Math.sqrt(Math.max(0,1-(x/176)**2))
const flakes=Array.from({length:770},(_,i)=>[350*noise(i+407)-175,noise(i*1.43),1+3.3*noise(i+984)])
function snow(c,fill,syrup,milk,eaten=0){
  if(!fill||eaten===3)return
  const h=197*fill
  c.save()
  c.beginPath()
  for(let i=-176;i<=176;i+=2)c.lineTo(i,topAt(i,h)+3.7*sin(32*i)*sin(i*28))
  c.quadraticCurveTo(0,71,-176,14)
  c.closePath()
  c.fillStyle=radial(c,-63,23-h,h+152,'#ffffff','#d8faff','#8bcdf3','#4986c4');c.fill()
  c.clip()
  if(syrup)for(let j=0;j<syrup.length;j++){
    const v=syrup[j];if(!v)continue
    const x=j*8-176,y=topAt(x,h)-12,b=20-y
    const {color,deep}=flavors[v.id]
    const depth=clamp((v.amount*.41+.46+noise(j+1)*.17))*b
    c.strokeStyle=grad(c,y,y+depth+8,deep,color,color+'a8',color+'41')
    c.lineWidth=16;c.beginPath();c.moveTo(x,y)
    c.quadraticCurveTo(x+sin(j)*6,y+depth*.7,x+sin(j*7)*4,y+depth)
    c.stroke()
  }
  for(const [x,a,r] of flakes){
    const y=topAt(x,h)
    c.fillStyle=a<.7?'#ffffffe0':'#19527a5e'
    c.globalAlpha=.16+.39*noise(r)
    c.fillRect(x,y+(42-y)*a,r*1.65,r)
  }
  c.globalAlpha=1
  if(syrup){
    // A cold, semi-gloss band between the ice and the glazed rim.
    box(c,-181,-210,362,264,0,radial(c,-38,-127,213,'#ffffff21','#e8fbff00','#1f236829'))
    for(let j=0;j<45;j++){
      const f=syrup[j]
      if(!f||j%3)continue
      const x=j*8-176,y=topAt(x,h)
      const length=(20-y)*(.35+.35*f.amount)
      line(c,x,y+8,x+3,y+length,'#ffffff4d',3.4)
      circle(c,x+3,y+length+3,3.6,'#fffff68c',null,0,5)
    }
  }
  if(milk){
    for(const layer of [0,1]){
      c.beginPath()
      for(const [x,y,from] of milk){
        if(from)c.moveTo(x,y)
        c.lineTo(x+.04,y+.04)
      }
      c.lineWidth=layer?9:15
      c.strokeStyle=layer?'#fffce9':'#f8ca7e';c.stroke()
    }
  }
  c.restore()
  for(let j=0;j<138;j++){
    const x=(noise(j+23)-.5)*346
    const f=syrup?.[Math.round((x+176)/8)]
    circle(c,x,topAt(x,h)+noise(j)*8-4,noise(j)*5+.9,
      (f&&j%3)?flavors[f.id].color+'c4':'#ffffffdb')
  }
}
function machine(c,t,amount,turn,active){
  shadow(c,330,474,310,61)
  const metal=(x,y,w,h)=>box(c,x,y,w,h,8,steel(c,x,x+w),navy,2)
  const lacquer=(x,y,w,h)=>{
    box(c,x,y,w,h,15,grad(c,y,y+h,'#ff7742','#d71f30','#781030'),navy,4)
    line(c,x+13,y+9,x+w-13,y+9,'#ffd372',3)
  }
  lacquer(99,445,483,57)
  for(const x of [143,538]){
    metal(x-18,121,36,344)
    for(const y of [148,227,392])lacquer(x-32,y,64,53)
  }
  lacquer(91,95,496,59)
  label(c,'特　製　氷　削　機',340,128,27,white,navy,3)
  const drop=73*amount
  metal(315,155,53,drop+14);metal(208,155+drop,266,22)
  box(c,230,177+drop,220,75-drop,5,side(c,230,450,'#5aacc6','#fcffff','#7ce7ff','#96ebf5'),white,1)
  for(let j=0;j<35;j++)circle(c,236+204*noise(22+j),177+drop+(73-drop)*noise(j*.7),1+2*noise(j),'#ffffffbf')
  metal(171,251,340,30);metal(265,281,150,14)
  stamp(c,341,390,()=>{cup(c,false);snow(c,amount)},0,.55)
  if(active){
    for(let j=0;j<92;j++){
      const v=(noise(j)+t*2.58)%1
      circle(c,341+124*(noise(j+80)-.5),295+v*v*(95-75*amount),1+noise(2+j)*4,j%2?'#fff':'#b6e5ff')
    }
  }
  metal(571,288,135,20)
  stamp(c,735,298,()=>{
    circle(c,0,0,143,'#31152c99')
    for(let i=0;i<6;i++){
      const a=i*tau/6
      line(c,0,0,131*cos(a),131*sin(a),navy,30)
      line(c,0,0,131*cos(a),131*sin(a),'#da2f3f',23)
      line(c,0,0,131*cos(a),131*sin(a),'#ff8b51',6)
    }
    for(const [col,r,w] of [[navy,130,33],[ruby,130,26],['#fa6938',130,14],[gold,137,3]]){
      circle(c,0,0,r,null,col,w)
    }
    circle(c,0,0,54,steel(c,-31,35),navy,4)
    circle(c,0,0,40,'#17466d',gold,3)
    circle(c,130,4,28,navy)
    circle(c,130,0,26,radial(c,123,-14,33,white,gold,'#c16035','#743625'),white,3)
  },turn)
  label(c,Math.floor(amount*100)+'%',735,299,25)
  arc(c,735,298,156,-PI/2,1.5*PI,'#0d2d45cc',11)
  if(amount)arc(c,735,298,156,-PI/2,-PI/2+tau*amount,mint,9)
  if(!active&&amount<1){
    const a=(t*1.7)%tau
    arrow(c,735+132*cos(a),298+132*sin(a),t,a+PI/2)
  }
  note(c,'ぐるぐる回そう',735,479)
}
function flavorButton(c,id,selected){
  const x=140,y=165+125*id,{name,color,deep,light}=flavors[id]
  box(c,x-99,y-50,198,99,18,selected?'#fff7dc':'#112845eb',selected?gold:'#a4cde2',selected?5:2)
  const tone=side(c,x-85,x-31,deep,color,light,color,deep)
  box(c,x-86,y-18,54,53,13,tone,ink,2)
  box(c,x-74,y-34,30,20,4,tone,ink,2)
  box(c,x-74,y-40,30,12,4,'#fafad9',ink,2)
  star(c,x-60,y+9,14,white)
  label(c,name,x+29,y,26,selected?navy:white)
  if(selected)circle(c,x+83,y-35,8,color)
}

const droplets=[[342,295],[407,230],[480,295],[553,230],[618,295]]
export const ice={
  steps:['氷削り','シロップ','練乳'],
  how:'氷を削り、3色のシロップで好きな柄に。練乳で星を結んだら、果物やホイップを好きなところにのせよう！',
  make(g){
    const rev=2.5*tau, syrup=Array(45).fill(null),milk=[],hit=droplets.map(()=>false)
    let held=false,moving=false,turn=0,radians=0,backtrack=0,direction=0,last=-9,angle=null
    let choice=0,point=null,tip=null,spritz=false
    let tool=-1,carried=null
    const toppings=[]
    function garnish(x,y){
      const dx=clamp(x-480,-148,148)
      if(x<279||x>681||y<112||y>382)return
      const dy=clamp(y-338,topAt(dx,197)+5,9)
      if(toppings.length>=9)toppings.shift()
      toppings.push({dx,dy,tool,at:g.time,tilt:sin(dx+dy)*.34})
      g.sfx('pop',.65)
    }
    function decorated(c,eaten=0){
      snow(c,1,syrup,milk)
      for(const p of toppings){
        if(eaten&&p.dy<eaten*63-185)continue
        const u=clamp((g.time-p.at)/.24)
        fruit(c,p.tool,p.dx,p.dy-39*(1-u)**2,p.tilt,.91+.24*sin(PI*u))
      }
    }
    const target=()=>hit.filter(Boolean).length
    const coverage=()=>syrup.filter(Boolean).length/45
    // The crank responds to azimuth changes. Travel through the axle and
    // jumps after losing capture never count as part of a revolution.
    function crank(kind,x,y){
      const dx=x-735,dy=y-298,r=hypot(dx,dy)
      if(kind==='down'){
        held=r<=205
        angle=null
      }
      if(!held)return
      if(r<46||r>248){angle=null;return}
      const a=Math.atan2(dy,dx)
      if(angle!==null){
        const delta=Math.atan2(sin(a-angle),cos(a-angle))
        if(abs(delta)>.002&&abs(delta)<1.92){
          turn+=delta
          if(!direction)direction=Math.sign(delta)
          if(direction*delta<0)backtrack+=abs(delta)
          radians+=abs(delta);moving=true
          if(g.time-last>.36){g.sfx('scrape',.4);last=g.time}
          // Allow subpixel rounding on the final half turn of the handle.
          if(radians>=rev-.08){
            radians=rev
            const wrongWay=Math.min(backtrack,radians-backtrack)
            g.next(Math.round(100-63*wrongWay/radians),wrongWay<2?'ふわふわの雪山！':'山盛りの氷！')
          }
        }
      }
      angle=a
    }
    function pour(x,y,from){
      const dx=clamp(x-480,-176,176),dy=clamp(y-338,topAt(dx,197)+1,25)
      if(g.step===1){
        const j=Math.round((dx+176)/8)
        for(let i=Math.max(0,j-2);i<=Math.min(j+2,44);i++){
          const amount=syrup[i]?.id===choice?syrup[i].amount:0
          syrup[i]={id:choice,amount:Math.min(1,amount+.065)}
        }
      }else{
        if(milk.length>=1700){
          // A long freestyle drawing session should keep responding.
          milk.splice(0,150);milk[0][2]=true
        }
        milk.push([dx,dy,from])
        droplets.forEach(([u,v],i)=>{
          if(!hit[i]&&hypot(dx+480-u,dy+338-v)<35){
            hit[i]=true;g.sfx('pop');g.fx(u,v,'ミルク')
          }
        })
      }
      if(!spritz){g.sfx('water',.6);spritz=true}
      tip=[dx+480,dy+338]
    }
    function reset(){held=moving=spritz=false;angle=point=tip=carried=null}
    function pointer(kind,x,y){
      if(kind==='cancel'){reset();return}
      if(g.step===0){
        crank(kind,x,y)
        if(kind==='up')reset()
        return
      }
      if(kind==='down'){
        if(x>=716&&x<=926&&y>=395&&y<=505){
          if(g.step===1&&coverage()>0){
            const n=new Set(syrup.filter(Boolean).map(f=>f.id)).size
            g.next(Math.min(100,Math.round(35+coverage()*70)),n===3?'虹色のお山！':'シロップが染みた！')
          }else if(g.step===2&&milk.length){
            g.note?.({colors:new Set(syrup.filter(Boolean).map(f=>f.id)).size,toppings:toppings.length})
            g.next(25+15*target(),target()===5?'星空ミルク！':'自分だけの模様！')
          }else if(g.step===2){tool=-1;g.fx(812,431,'練乳をかけよう')}
          else g.fx(812,431,'氷をなぞろう')
          return
        }
        if(g.step===1&&x<=250){
          choice=clamp(Math.round((y-165)/125),0,2);g.sfx('tap')
        }
        if(g.step===2){
          if(x<=254){
            tool=clamp(Math.round((y-143)/106)-1,-1,2)
            g.sfx('tap')
          }else if(x>712&&y>=235&&y<375){
            if(toppings.length)toppings.pop()
            else{milk.length=0;hit.fill(false)}
            g.sfx('tap');return
          }
        }
        held=true;point=null;spritz=false
      }
      if(!held)return
      if(g.step===2&&tool>=0){
        carried=[x,y]
        if(kind==='up'){garnish(x,y);reset()}
        return
      }
      const inside=x>254&&x<707&&y>115&&y<394
      if(inside){
        const [a,b]=point||[x,y]
        const n=Math.max(1,Math.ceil(hypot(x-a,y-b)/5))
        for(let j=1;j<=n;j++)pour(a+(x-a)*j/n,b+(y-b)*j/n,!point)
        point=[x,y]
      }else point=tip=null
      if(kind==='up')reset()
    }
    return {
      pointer,
      guide(){
        if(g.step===0)return wind('ハンドルを回してね',735,298,130,130,turn,direction)
        const level=g.order?.level
        if(g.step===1){
          const n=level==null?1:level===0?2:3
          const colors=new Set(syrup.filter(Boolean).map(f=>f.id))
          if(colors.size<n&&colors.has(choice)){
            const i=[0,1,2].find(i=>!colors.has(i))
            return press('別のシロップも選ぼう',140,165+i*125)
          }
          if(colors.size<n){
            const i=colors.size
            return trace('氷の上を横になぞってね',[308+i*344/n,289],[308+(i+1)*344/n,289])
          }
          if(coverage()<.92){
            const start=syrup.findIndex(s=>!s)
            const next=syrup.findIndex((s,i)=>s&&i>start)
            return trace('まだ白いところも染めてみよう',[304+8*start,290],[304+8*(next<0?44:next),290])
          }
          return press('染まったら仕上げに進もう',820,451)
        }
        if(target()<5&&tool!==-1)return press('練乳に持ちかえよう',140,143)
        if(target()<5)return trace('５つの星をジグザグにつなごう',...droplets)
        const need=[0,1,3][level]||0
        if(toppings.length<need){
          const i=toppings.length
          return trace('氷の上に飾りをのせよう',[140,249+106*i],[388+92*i,260])
        }
        return press('仕上がったらここをタップ！',820,451)
      },
      update(){
        if(moving&&g.time-last>.44)moving=false
      },
      draw(c){
        if(g.step===0){
          const amount=clamp(radians/rev)
          machine(c,g.time,amount,turn,moving)
          return ['同じ向きにくるくる回して削ろう',amount]
        }
        const topping=g.step===2
        stamp(c,480,338,()=>{cup(c,false);decorated(c)})
        if(!topping){
          for(let j=0;j<3;j++)flavorButton(c,j,j===choice)
          note(c,'染まり '+Math.round(coverage()*100)+'％',813,205)
          note(c,'色を混ぜてOK',813,270)
          if(!coverage())arrow(c,450,264,g.time)
          action(c,'仕上げへ',coverage()>0,g.time)
        }else{
          note(c,'星 '+target()+' / 5',815,164,181)
          droplets.forEach(([x,y],j)=>{
            if(!hit[j]&&tool===-1){
              circle(c,x,y,26,'#15296099',gold,3)
              star(c,x,y,22+3*sin(5*g.time),gold,0,5)
            }
          })
          box(c,36,100,208,86,18,tool<0?'#fff7df':'#17233bed',tool<0?gold:'#e7deb0',tool<0?5:2)
          box(c,57,124,39,52,10,side(c,57,96,'#c8aa6a','#fffde5','#ffed9d','#e29f30'),navy,2)
          box(c,66,111,20,13,2,'#e53140',navy,2)
          box(c,57,141,39,20,3,ruby)
          label(c,'練乳',166,144,29,tool<0?navy:white)
          for(let i=0;i<3;i++)fruitPick(c,140,249+i*106,i,tool===i)
          box(c,724,257,192,86,20,'#122344ee','#ffd8a8',2)
          label(c,toppings.length?'１つ戻す':'練乳を消す',820,301,26,white)
          action(c,milk.length?'完成！':tool<0?'完成！':'練乳を選ぶ',milk.length>0||tool>=0,g.time)
          if(carried)fruit(c,tool,carried[0],carried[1]-28,-.23,1.1)
        }
        if(tip){
          const [x,y]=tip,col=topping?'#ffefbd':flavors[choice].color
          line(c,x,y-83,x,y,col,9)
          circle(c,x,y,10,col,white,2)
          stamp(c,x,y-78,()=>{
            box(c,-10,-31,20,32,4,col,navy,2)
            box(c,-25,-124,50,95,16,col,navy,3)
            box(c,-17,-108,8,58,4,'#ffffffbc')
          },x>480?-.9:.9)
        }
        const help=tool>=0?'氷をタップして飾ろう。最大9個まで！':target()===5?'左のトッピングを選んで飾ってみよう！':'星をつないで練乳をかけよう'
        return [topping?help:'色を選び氷をなぞろう。できたら仕上げへ',topping?target()/5:coverage()]
      },
      serve(c,eaten){
        const fill=1-eaten/3
        stamp(c,480,326,()=>{
          cup(c,eaten===3)
          if(fill)spoon(c,flavors[choice],g.time)
          else stamp(c,-70,4,()=>spoon(c,flavors[choice],g.time),.6,.7)
          if(fill){
            // Sink the player's own toppings into the cup with every bite.
            c.save();c.scale(1,fill);decorated(c,eaten);c.restore()
          }
        },0,1.1)
        if(fill)sparkles(c,g.time,480,281,259,157)
      }
    }
  }
}

// Chilled marbled soda. The label and any remaining soda move with the bottle;
// the liquid line stays level in world space even during the pour.
const soda=[{...flavors[0],name:'いちご'},{...flavors[1],name:'ラムネ'},flavors[2]]
function fizz(c,x,y,w,h,t,n){
  for(let i=0;i<n;i++){
    const f=(noise(i+33)+t*(.28+noise(i+6)*.6))%1
    const a=x+w*(noise(i+1)-.5)+5*sin(f*11+i),b=y+(1-f)*h
    const r=(2+noise(i+123)*3)*(1.32-f*.69)
    circle(c,a,b,r,'#ffffff35','#efffffda',1.4)
    circle(c,a-r*.4,b-r*.33,r*.34,white)
  }
}
function marble(c,x,y){
  circle(c,x,y,24,radial(c,x-7,y-8,36,'#e2ffff','#23abbb','#064c61','#71fffc'),white,1.4)
  circle(c,x-8,y-11,6,'#ffffffd2',null,0,4)
}
function bottle(c,f,t,open,tilt=0,volume=1,spot=false){
  const glass=side(c,-76,76,'#145570','#5ee7f5','#f2ffff','#bce9f2','#fbffff','#80d9e0','#08647b')
  path(c,[[-76,198],[-76,-2],[-77,-46,-40,-49,-44,-78],[-53,-109,-35,-141,-36,-196],[36,-196],[35,-141,53,-109,44,-78],[40,-49,77,-46,76,-2],[76,198],[0,224,-76,198]],glass,navy,6)
  c.save();c.clip()
  c.save();c.rotate(-tilt)
  const extent=194*abs(cos(tilt))+67*abs(sin(tilt))
  const level=extent*(1-1.78*volume)
  if(volume>0){
    box(c,-294,level,588,600,2,grad(c,level,extent,f.light,f.color+'c5',f.deep+'c5'))
    circle(c,0,level,253,'#efffffd9',null,0,7)
    fizz(c,0,level,390,Math.max(10,extent-level),t,150)
  }
  c.restore()
  marble(c,tilt?-18:0,-171+87*open-28*abs(sin(tilt)))
  for(const i of [-1,1]){
    circle(c,i*50,-58,27,glass,white,3,15)
    line(c,i*56,18,i*56,183,'#f8ffff91',9)
  }
  line(c,-27,-174,-27,-109,'#ffffffbc',6)
  circle(c,0,190,78,'#aeffff66','#91ffff',4,11)
  c.restore()
  box(c,-75,12,150,125,5,side(c,-75,75,f.deep,f.color,f.deep),navy,2)
  for(const y of [21,116])box(c,-75,y,150,11,1,'#ffedc1')
  for(let i=0;i<6;i++)circle(c,63*cos(i*2),76+31*sin(i*3.8),5+3*noise(i),'#ffffff67',white,1)
  label(c,'ラムネ',0,74,41,white,f.deep,5)
  for(let j=0;j<34;j++){
    const x=135*(noise(j)-.5),y=219*noise(j+26)-29,r=1+noise(2*j)*4
    circle(c,x,y,r,'#1045575d',null,0,r*1.3)
    circle(c,x-r*.34,y-r*.36,r*.51,'#ffffffaf')
  }
  box(c,-45,-210,90,43,11,side(c,-45,45,'#0d2654','#38cefc','#125fc6','#0c3160'),navy,2)
  circle(c,0,-206,41,'#58c3f3',navy,2,10);circle(c,0,-206,28,'#042a59',null,0,7)
  if(spot){
    box(c,-49,-220,98,57,10,'#d8213a',navy,2)
    label(c,'あけくち',0,-191,20)
  }
}
function float(c,x,y,t,size=1){
  stamp(c,x,y,()=>{
    shadow(c,0,22,93,22)
    circle(c,0,3,61,radial(c,-25,-26,85,'#fffdf9','#fff5c9','#ffe8a3','#e2a45d','#d2764a'),null,0,48)
    for(let j=0;j<15;j++){
      const v=j*8-56
      circle(c,v,27+8*cos(j)+.2*v,11,grad(c,22,42,'#ffedb8','#ffe5a1','#e2935a'))
    }
    for(let j=0;j<96;j++){
      const r=noise(4*j+3)**.6
      circle(c,53*cos(j*7)*r,39*sin(j*7)*r,1.1+noise(j+7)*1.8,j%4?'#fffbee77':'#a65d291e')
    }
    fruit(c,0,30,-37,.24,.9)
    star(c,-34,-28,7+sin(t*5)*3,white)
  },0,size)
}
function sodaPick(c,x,y,i,selected){
  box(c,x-116,y-43,232,86,19,selected?'#fff7db':'#112845ea',selected?gold:'#dfa877',selected?5:2)
  if(i===1)fruit(c,1,x-75,y,0,.96)
  else float(c,x-75,y+9,0,.52)
  label(c,i===1?'みかん':'フロート',x+33,y+3,28,selected?navy:white)
}
function tumbler(c,f,t,liquid,foam,guides,flow=0,add=0){
  const w=138,top=-104,low=115,h=low-top
  const glass=side(c,-w,w,'#207088','#caffff','#73d7eb','#8ce9f3','#e5ffff','#488bb1')
  shadow(c,0,147,178,32)
  circle(c,0,132,116,glass,navy,4,20)
  path(c,[[-w,top],[w,top],[114,132],[0,165,-114,132]],glass,navy,4)
  c.save();c.clip()
  const y=low-liquid*h
  if(liquid>0){
    box(c,-w,y,2*w,295,0,grad(c,y,low,f.light,f.color,f.deep))
    circle(c,0,y,135,f.light,white,2,15)
    fizz(c,0,y,268,Math.max(0,low-y),t,78)
  }
  for(let j=0;j<6;j++){
    const x=76*cos(j*2.35),y2=Math.min(87-35*Math.floor(j/3),Math.max(-84,y+34))+12*sin(j+t*.7)
    crystal(c,x,y2,59,j*.48+t*.15)
  }
  if(flow){
    const x=46-58*flow
    path(c,[[x+14,top],[x-5,top+37,x,y]],null,f.light+'c5',9+flow*14,false)
    path(c,[[x+14,top],[x-5,top+37,x,y]],null,f.color+'b9',5+flow*9,false)
    for(let i=0;i<23;i++){
      const p=(noise(i)+t*3)%1
      circle(c,x+sin(i*4)*42*p,y-49*sin(p*PI)*noise(i+3),2+3*noise(i*7),'#ffffffad')
    }
  }
  const high=y-foam*h
  if(foam>0){
    box(c,-w,high,2*w,y-high+4,0,grad(c,high,y+4,'#ffffff','#bafcffaa'))
    for(let j=0;j<45;j++)circle(c,(noise(j)-.5)*264,high+sin(j*9+t*6)*2,3+6*noise(j+1),'#ffffffba')
  }
  line(c,-116,-88,-99,99,'#ffffffbb',12);line(c,116,-74,109,3,'#ffffffcd',5)
  c.restore()
  circle(c,0,top,w,'#daffff35',white,6,17)
  circle(c,0,122,107,'#09305c44',white,2,10)
  if(guides){
    const goal=low-.90*h
    for(const s of [-1,1])path(c,[[s*144,goal],[s*166,goal-14],[s*166,goal+14]],gold,navy,3)
    for(let x=-120;x<120;x+=26)line(c,x,goal,x+13,goal,gold,5)
  }
  circle(c,0,50,49,'#fff9e5ed',f.deep,4)
  label(c,'涼',0,52,73,f.deep)
  for(let i=0;i<36;i++){
    const x=(noise(i+11)-.5)*210,y=noise(i)*187-74
    if(hypot(x,y-50)<54)continue
    const r=1+3*noise(i+22)
    circle(c,x,y,r,'#112a553d',null,0,r*1.4)
    circle(c,x-.3*r,y-.5*r,r*.58,'#ffffffb4')
  }
  if(!guides){
    line(c,66,-110,114,-170,'#651531',16)
    line(c,66,-110,114,-170,'#ffeeca',13)
    for(let j=0;j<5;j++)line(c,64+10*j,-116-12*j,76+10*j,-115-12*j,'#f13d4e',5)
    line(c,114,-170,163,-177,'#ba1641',16)
    line(c,114,-170,163,-177,'#ff6e83',7)
    line(c,66,-110,12,85,'#e974905a',10)
    if(add===2&&liquid)float(c,-26,y-7+2*sin(3*t),t,clamp(liquid*1.6))
    if(add===1){
      fruit(c,1,-108,-107,0,1.61)
      path(c,[[-110,-101],[-109,-59]],null,'#fdefbe',3)
      fruit(c,0,-67,-87,-.31,1)
    }
  }
}
function rightMeter(c,x,y,title,amount,goal=1){
  box(c,x-124,y-45,248,90,19,'#10243cef',gold,2)
  label(c,title,x,y-15,24)
  box(c,x-99,y+13,198,17,8,'#081023','#5e7186',2)
  if(amount>0)box(c,x-99,y+13,Math.max(2,198*clamp(amount)),17,8,amount>=goal?mint:gold)
}
function pourScreen(c,f,t,fill,foam,speed,spilled,tilt){
  const pouring=speed>0
  const rotation=-1.34-.34*tilt
  const X=405+65*(1-tilt),Y=149+28*tilt
  if(pouring){
    const landing=405-58*speed
    const r=10+14*speed
    path(c,[[X,Y],[X-38,Y+8,landing,Math.max(240,439-fill*219)]],null,f.light,r,false)
    path(c,[[X,Y],[X-38,Y+8,landing,Math.max(240,439-fill*219)]],null,f.color,r*.68,false)
    for(let i=0;i<19;i++){
      const phase=(noise(i)+t*3)%1
      circle(c,X-phase*(X-landing)+sin(50*i)*6,Y+phase**2*107,2+noise(i+8)*3,'#ffffffcb')
    }
  }
  stamp(c,X,Y,()=>{c.translate(0,206);bottle(c,f,t,1,rotation,1-fill/1.16)},rotation,.72)
  stamp(c,359,339,()=>tumbler(c,f,t,fill,foam,true,speed))
  if(spilled&&fill+foam>=1){
    for(let j=0;j<26;j++){
      const s=j%2?1:-1
      const p=(noise(j)+t*1.8)%1
      circle(c,359+s*(125+54*p),235+p*p*246,noise(3*j)*5+2,white)
    }
  }
  rightMeter(c,757,258,'飲み物 '+Math.floor(fill*100)+'％',fill,.82)
  box(c,591,326,332,173,24,'#113751ef',gold,3)
  const colors=grad(c,341,478,'#fa5148','#ffd275','#80f7de')
  box(c,612,341,17,138,9,colors)
  const at=470-speed*118
  circle(c,620,at,12,white,navy,2)
  label(c,'長押しで注ぐ',773,370,32)
  label(c,'上で速く　下でゆっくり',773,423,24,mint)
  label(c,spilled?'泡があふれた！':fill>=.82?'ここで離そう':'金の線が目標',773,466,26,gold)
  note(c,spilled?'泡に注意':'目標 90％',140,149,192)
}

function chilling(c,index,pull,t){
  const blue=side(c,125,835,'#173254','#6997bc','#e3fee7','#448ccb','#0b2a58')
  shadow(c,480,454,411,79)
  box(c,86,336,788,148,44,blue,navy,4)
  circle(c,480,335,394,blue,navy,5,116)
  circle(c,480,337,374,grad(c,236,395,'#084a77','#60ecfe','#09558b'),white,2,95)
  for(let j=0;j<67;j++){
    const a=j*7.16,r=Math.sqrt(noise(j))
    crystal(c,480+328*r*cos(a),326+67*r*sin(a),40+27*noise(j+10),a)
  }
  for(const [j,f] of soda.entries()){
    if(j===index)continue
    stamp(c,220+260*j,307,()=>bottle(c,f,t,0,0,1,true),0,.54)
  }
  for(let j=0;j<24;j++){
    const x=160+j*27
    crystal(c,x,421-.00042*(x-480)**2,56,noise(j)*4.8)
  }
  if(index!==-1){
    const x=220+index*260
    stamp(c,x,307-pull*90,()=>bottle(c,soda[index],t,0,0,1,true),0,.54+.034*pull)
    sparkles(c,t,x,257-pull*53,85,131)
  }
  for(const [j,f] of soda.entries()){
    note(c,f.name,220+j*260,455,174)
    if(index===-1)arrow(c,220+j*260,137,t,-PI/2)
  }
}
function capView(c,f,t,strip,pressed){
  shadow(c,480,480,180,31)
  stamp(c,480,327,()=>bottle(c,f,t,clamp((pressed-.45)*6)),0,.77)
  if(strip!==null){
    const x=480+225*strip,y=171-24*strip
    stamp(c,x,y,()=>{
      box(c,-50,-28,100,58,9,grad(c,-28,30,'#ff7451',ruby),navy,3)
      box(c,41,-19,42,37,8,gold,navy,3)
      label(c,'あけくち',0,0,21)
    },strip*.44)
    arrow(c,578+213*strip,166,t)
    note(c,'右へはがす',721,263)
    return
  }
  const plug=clamp(pressed/.48),y=119+38*plug
  box(c,466,y,28,46,4,'#00a88b',navy,3)
  box(c,416,y-18,128,32,12,grad(c,y-18,y+14,'#a6fdaf','#129c98'),navy,3)
  for(let j=0;j<8;j++)line(c,436+13*j,y-13,436+13*j,y-4,'#fff6',3)
  if(pressed<.48)arrow(c,570,151,t,PI/2)
  else if(pressed<1.5){
    for(let i=0;i<38;i++){
      const a=(t*1.53+noise(i))%1
      circle(c,480+48*(noise(i+24)-.5),247-76*a,2+noise(i)*6,'#ffffffcf')
    }
  }else sparkles(c,t,480,190,86,58)
  note(c,'玉押し',306,149,141)
  line(c,380,146,412,y,white,3)
  rightMeter(c,734,256,pressed<.48?'ぐっと押す':pressed<1.5?'泡がおさまるまで':'ここで離そう！',pressed/1.5)
}
export const drink={
  steps:['取り出し','封切り','開栓','注ぐ'],
  how:'好きなビンを引き上げて封を右へ。玉押しを長押しし、泡が引いたら金の線まで注ごう。みかんやフロートも選べるよ！',
  make(g){
    let burst=-1,index=-1,pull=0,strip=0,pressed=0,held=false,start=0,drift=0
    let speed=0,fill=0,foam=0,spilled=false,tilt=0
    let extra=0
    function reset(){
      held=false;speed=0
      if(g.step===0&&pull<1){index=-1;pull=0}
      if(g.step===1)strip=0
      if(g.step===2&&pressed<.48)pressed=0
    }
    function finish(){
      const quality=Math.round(100-abs(fill-.9)*218-(spilled?34:0))
      g.note?.({flavor:index,extra})
      g.next(quality,spilled?'次はゆっくり！':quality>94?'ぴったりの一杯！':'冷え冷えの一杯！')
    }
    function pointer(kind,x,y){
      if(kind==='cancel'){reset();return}
      if(kind==='down'){
        if((g.step===1||g.step===2)&&x>37&&x<295&&(abs(y-289)<52||abs(y-402)<52)){
          const option=y<345?1:2
          extra=extra===option?0:option
          g.sfx('tap')
          return
        }
        if(g.step===0){
          const j=clamp(Math.round((x-220)/260),0,2)
          if(abs(x-(220+j*260))>111||y<142||y>506)return
          index=j;start=y;pull=0;drift=0;g.sfx('water')
        }else if(g.step===1){
          if(abs(x-498)>117||abs(y-171)>83)return
          start=x;drift=0;g.sfx('tap')
        }else if(g.step===2){
          if(abs(x-480)>111||abs(y-159)>100)return
          g.sfx('tap')
        }else g.sfx('water',.45)
        held=true
      }
      if(!held)return
      if(g.step===0){
        pull=clamp((start-y)/134);drift=Math.max(drift,abs(x-(220+index*260)))
        if(pull>=1){
          g.next(100-clamp((drift-83)/4,0,40),'ひんやり！')
          return
        }
      }else if(g.step===1){
        strip=clamp((x-start)/203);drift=Math.max(drift,abs(y-167))
        if(strip>=1){
          g.next(100-clamp((drift-70)/3,0,40),'きれいにはがれた！')
          return
        }
      }else if(g.step===2){
        if(kind==='up'){
          if(pressed>=.48){
            if(pressed<1.5){burst=g.time;g.sfx('water')}
            g.next(pressed>=1.5?100:Math.round(42+24*pressed),pressed>=1.5?'泡が落ち着いた！':'少し吹き出した！')
          }
          else g.fx(479,193,'長押しだよ')
        }
      }else{
        speed=clamp(.52+(330-y)/272,.18,1)
        if(kind==='up'&&fill>=.82)finish()
      }
      if(kind==='up')reset()
    }
    function update(dt){
      if(g.step===2&&held){
        const before=pressed
        pressed+=dt
        if(before<.48&&pressed>=.48){g.fx(480,224,'ポン！');g.sfx('pop');g.sfx('fizz',.5)}
        if(before<1.5&&pressed>=1.5)g.sfx('bell',.45)
      }
      if(g.step!==3)return
      tilt+=((held?.63+.37*speed:0)-tilt)*(1-Math.exp(-dt*12))
      foam=Math.max(0,foam-dt*(held?.019:.19))
      if(!held)return
      const amount=(.068+.30*speed)*dt
      fill=Math.min(1,fill+amount)
      foam+=amount*(.12+.50*speed**3)
      if(fill+foam>1.055&&!spilled){g.fx(329,261,'あふれた！');spilled=true;g.sfx('miss',.4)}
      if(fill>=1){speed=0;held=false;finish()}
    }
    return {
      pointer,update,
      guide(){
        const level=g.order?.level
        if(g.step===0){
          const x=[480,220,740][level]||480
          return trace('ビンをつかんで上に引こう',[x,345],[x,174])
        }
        if(g.step<3&&level&&extra!==level)return press('注文のトッピングを選ぼう',166,level===1?289:402)
        if(g.step===1)return trace('赤い封を右に引っ張ろう',[480,165],[724,165])
        if(g.step===2)return press('長押しで泡が落ち着くまで待とう',480,165,1.63)
        return press('長押しで注いで金の線で離そう',650,364,Math.max(.12,(.90-fill)/.1865))
      },
      draw(c){
        const f=soda[index]
        if(g.step===0){
          chilling(c,index,pull,g.time)
          return ['好きな味のビンを上に引き上げよう',pull]
        }
        if(g.step<3){
          capView(c,f,g.time,g.step===1?strip:null,pressed)
          note(c,'トッピング',166,204,222)
          sodaPick(c,166,289,1,extra===1)
          sodaPick(c,166,402,2,extra===2)
          if(extra)note(c,'もう一度で外す',166,484,226)
          if(burst>=0){
            const life=clamp((g.time-burst)/.64)
            for(let i=0;i<34;i++){
              const x=480+(noise(i)-.5)*330*life
              const y=168+310*life**2-life*(90+225*noise(i+2))
              circle(c,x,y,noise(i)*8+4,'#fffdf9bd',f.light,1.4)
            }
          }
          if(g.step===1)return ['赤い封をつまんで右へ引こう',strip]
          return [pressed<.48?'緑の玉押しを長押ししよう':pressed<1.5?'まだ押して！ 泡を落ち着かせよう':'泡が消えたよ。指を離そう！',clamp(pressed/1.5)]
        }
        pourScreen(c,f,g.time,fill,foam,speed,spilled,tilt)
        return [fill>=.82?'金の線で指を離そう！':held?'下へ動かすと泡が減るよ。離すと休憩':'長押しで注ごう。上で速く、下でゆっくり',clamp(fill/.90)]
      },
      serve(c,eaten){
        const f=soda[index]
        shadow(c,350,461,127,22)
        stamp(c,340,312,()=>bottle(c,f,g.time,1,0,0),0,.772)
        const left=1-eaten/3
        stamp(c,568,311,()=>tumbler(c,f,g.time,fill*left,Math.min(.07,foam)*left,false,0,extra),0,1.13)
        if(left)sparkles(c,g.time,536,300,210,142)
      }
    }
  }
}
