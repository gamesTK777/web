import {TAU,clamp,mix,p,ease,rnd,pose,fill,stroke,shape,box,ring,line,poly,vert,horiz,bulb,steel,light,shadow,label,shine,stars,steam,background,hand,stick,dispenser,griddle,paper,dropPieces,drizzle,vegetable,pork,spatula,noodle,vat,bananaPath,peel,iceBlock,shaver,PI,sin,cos} from './kitchen/tools.mjs?v=8'
// 屋台の手仕事　|　960 × 600, time in seconds. No asynchronous timers.
// Each timeline has its own cues so pausing the festival also pauses cooking.
// Deadlines use the recipe clock, so the gesture always matches the utensil on screen.
const trace=(until,hint,...points)=>({until,hint,points,action:'trace'})
const tap=(until,hint,...points)=>({until,hint,points,action:'tap'})
const press=(until,hint,point,seconds)=>({until,hint,points:[point],action:'press',seconds})
function recipe(duration,tenths,how,...tasks){
  return {duration,tenths,how,tasks,minDuration:(duration*10-tenths*tasks.length)/10}
}
export const foods = {
  tako:recipe(10,8,'生地を流し、丸をタップして返し、マヨをかけよう。お手伝いで時短！',
    trace(2.55,'右へなぞって生地を流そう',[224,235],[734,235]),
    tap(5.05,'丸を２つタップして返そう',[394,235],[564,387]),
    trace(7.65,'左へなぞってマヨをかけよう',[734,375],[224,375])),
  yaki:recipe(9,7,'上になぞって炒め、ソースをかけて、仕上げに２回タップ。お手伝いで時短！',
    trace(2.45,'上へなぞって具を炒めよう',[470,420],[470,171]),
    trace(4.92,'右へなぞってソースを絡めよう',[259,285],[710,285]),
    tap(6.82,'丸を２つタップして青のりをふろう',[352,326],[607,258])),
  cotton:recipe(6,7,'長押しでザラメを注ぎ、弧をなぞってふわふわに巻こう。お手伝いで時短！',
    press(1.94,'真ん中を長押ししてザラメを注ごう',[480,270],.42),
    trace(4.15,'弧をなぞって巻き取ろう',[246,302],[304,217],[480,176],[653,217],[714,302])),
  banana:recipe(7,8,'下になぞってチョコにひたし、粒チョコをタップで飾ろう。お手伝いで時短！',
    trace(3.32,'下へなぞってチョコにひたそう',[475,171],[475,395]),
    tap(5.18,'丸を２つタップして粒チョコを飾ろう',[496,183],[461,368])),
  ice:recipe(8,9,'ハンドルの弧をなぞって氷を削り、シロップをかけよう。お手伝いで時短！',
    trace(3.48,'弧をなぞってハンドルを回そう',[840,208],[808,298],[736,338],[665,298],[632,208]),
    trace(5.95,'山をなぞってシロップをかけよう',[338,277],[480,174],[622,277])),
  drink:recipe(5,5,'上になぞってビンを取り出し、ふたを長押しして開けよう。お手伝いで時短！',
    trace(1.54,'上へなぞってビンを取り出そう',[475,414],[475,194]),
    press(3.17,'ふたを長押しして開けよう',[475,141],.33))
}

const timeline = {
  tako:[
    [0,'鉄板に油をひく','cook'],
    [.78,'だしの効いた生地を流す','water'],
    [1.92,'タコ・揚げ玉・紅しょうが・ねぎを入れる','pop'],
    [3.22,'竹串で返しながら丸く焼く','cook'],
    [5.0,'舟皿に盛りつける','tap'],
    [5.74,'ソースとマヨネーズをかける','water'],
    [6.87,'青のりと踊るかつお節','bell'],
    [7.83,'熱々をひと口ずつ！','eat']
  ],
  yaki:[
    [0,'熱い鉄板で豚肉を炒める','cook'],
    [1.08,'キャベツ・にんじん・もやしを加える','cook'],
    [2.04,'蒸し麺に水を振り、ほぐす','water'],
    [3.28,'ソースを絡めて炒める','cook'],
    [4.98,'ヘラでたっぷり盛りつける','tap'],
    [5.93,'青のりと紅しょうがをのせる','bell'],
    [6.97,'ソースの香りごと、つるつるっ！','eat']
  ],
  cotton:[
    [0,'回転釜の中心にザラメを注ぐ','tap'],
    [1.02,'熱で溶けた砂糖が細い糸に','pop'],
    [1.84,'割り箸を回して巻き取る','tap'],
    [3.66,'ふわっと大きく、形を整える','bell'],
    [4.52,'ほおばると、口の中でふわり','eat']
  ],
  banana:[
    [0,'冷やしたバナナの皮をむく','tap'],
    [1.06,'芯に沿って竹串を刺す','tap'],
    [1.93,'湯せんで溶かしたチョコにくぐらせる','water'],
    [3.25,'余分なチョコを切る','pop'],
    [4.00,'粒チョコを散らし、冷やし固める','bell'],
    [5.37,'パリッとしたチョコをいただきます！','eat']
  ],
  ice:[
    [0,'氷のかたまりをかき氷機に固定する','tap'],
    [1.04,'ハンドルを回して薄く削る','cook'],
    [3.35,'こんもり盛ってカップを取り出す','tap'],
    [4.19,'いちごシロップをたっぷり','water'],
    [5.19,'とろりと練乳をかける','bell'],
    [6.19,'しゃりしゃり、ひんやり！','eat']
  ],
  drink:[
    [0,'氷水から冷えたラムネを取り出す','water'],
    [1.05,'封を外し、玉押しをのせる','tap'],
    [1.78,'ビー玉を押し込んで開栓','pop'],
    [2.08,'泡がおさまるまで押さえる','water'],
    [3.14,'よく冷えたラムネをぐいっと！','eat']
  ]
}
const endLine={
  tako:'外はこんがり、中はとろとろ！', yaki:'鉄板ソースの香りがたまらない！',
  cotton:'ふわっと甘い雲が溶けた！', banana:'パリパリチョコと甘いバナナ！',
  ice:'いちごミルクでひんやり！', drink:'しゅわっと爽快！'
}
function caption(c,id,t,index){
  const steps=timeline[id]
  const text=steps[index][1]
  const y=522,w=700
  box(c,130,y-2,w,64,'#100d1d78',32)
  box(c,130,y-6,w,64,vert(c,y,54,'#2a2435fd','#141a2af5'),32)
  stroke(c,'#fed092',2)
  box(c,139,y+2,99,48,'#ca402d',24)
  label(c,index===steps.length-1?'実食！':id==='drink'?'準備中':'調理中',188,y+27,24)
  label(c,text,528,y+27,Math.min(29,555/text.length))
  const done=clamp(t/foods[id].duration)
  line(c,234,586,726,586,'#321825a6',7)
  line(c,234,586,234+492*done,586,'#ffcd69',5)
}
function takoyaki(c,t){
  const plate=t>=5
  if(plate)paper(c,true)
  else griddle(c,t)
  let tool
  // Zig-zag along the iron, row by row.
  for(let i=0;i<8;i++){
    const j=i<4?i:7-i, x=224+170*j,y=i<4?235:387
    const a=t-i*.127,flip=p(a,3.16,3.67)
    const lift=p(t,7.84+(7-i)*.24,8.11+(7-i)*.24)
    if(lift>=1)continue
    const land=plate?ease(t,4.92+i*.061,5.25+i*.061):1
    if(!plate) {
      ring(c,x,y,77,63,'#090611')
      ring(c,x,y+3,73,59,vert(c,y-55,127,'#080912','#2f2224','#815f3c'))
      ring(c,x,y,77,63,'#edc79866',3)
      if(t>i*.092)ring(c,x,y,65,52,bulb(c,x-15,y,73,'#9f6e2d7e','#ffff937d','#ffdb9968'))
    }
    if(a<.75)continue
    const scale=.24+.76*ease(a,.75,1.05),pan=sin(flip*PI)
    const X=x+pan*20+(518-x)*lift
    const Y=y-8-pan*44-(1-land)*315+lift*(720-y)-sin(lift*PI)*144
    const radius=67*scale*(1+lift*.6)
    if(plate)shadow(c,x+5,y+28,108,59)
    pose(c,X,Y,sin(flip*PI)*1.18,radius/67)
    const height=46+18*flip, curve=ease(a,3.04,3.43)
    ring(c,0,0,68,height,bulb(c,-24,-29,94,'#fff8c3','#f5db87','#b5792f'))
    if(curve<1){
      const oct=ease(a,1.9,2.22)
      c.save();c.globalAlpha=1-curve
      if(oct>0){
        pose(c,0,-450*(1-oct),rnd(i)*PI)
        box(c,-23,-14,47,34,vert(c,-14,34,'#fff5da','#ffdad9','#ab184c','#73153e'),7)
        for(let k=0;k<3;k++)ring(c,k*11-11,10,4,3,'#fff1df',2)
        c.restore()
      }
      dropPieces(c,ease(a,2.03,2.44),0,0,55,38,22,k=>{
        if(k%3===0)ring(c,0,0,5,4,'#439440',3)
        else box(c,-6,-3,12,6,k%3===1?'#ee4051':'#ffcc55',2)
      })
      c.restore()
    }
    if(curve>0){
      c.save();c.globalAlpha=curve
      ring(c,0,0,68,height,bulb(c,-23,-25,88,'#fff493','#ffc23e','#e2851b','#ac4616','#512115'))
      for(let j=0;j<97;j++){
        const a=j*2.3999,r=Math.sqrt(rnd(i*99+j))*61
        ring(c,r*cos(a),r*sin(a)*.91,1+rnd(j+9)*4,1+rnd(j+82)*3,j%3===1?'#ffec8c70':'#8630046c',0,a)
      }
      ring(c,-25,-32,24,9,'#fff3bc6a',0,-.58)
      ring(c,-31,-36,9,4,'#fffcca',0,-.58)
      c.restore()
    }
    if(plate){
      const sauce=ease(t,5.72+i*.066,5.94+i*.066)
      if(sauce>0) {
        ring(c,2,-14,63*sauce,45*sauce,bulb(c,-19,-36,75,'#b85423','#842516','#5e1e10','#2d1012'))
        for(const b of [-32,9,31]) ring(c,b,12,8*sauce,10+16*rnd(i+b),'#531814')
        ring(c,-23,-41,24*sauce,5*sauce,'#fff4c891',0,-.27)
        ring(c,-48,-23,8*sauce,4*sauce,'#ffebbc88',0,-.49)
      }
      drizzle(c,0,-13,61,'#fff4ca',9,p(t,6.27+i*.062,6.48+i*.062))
      dropPieces(c,p(t,6.83+i*.033,7.36+i*.033),0,-13,52,37,39,k=>{
        if(k%5===0){
          pose(c,0,0,.23*sin(7*t+k),1,.66+.25*sin(8*t+k))
          poly(c,k%2?'#ffd094ed':'#c77c43ec',-19,1,-10,-7,3,-3,19,-6,9,6,-8,7)
          line(c,-15,1,9,0,'#fff5be86',2);c.restore()
        }else box(c,-4,-2,7,4,k%2?'#285136':'#527018',1)
      })
    }
    c.restore()
    if(flip>0&&flip<1&&!plate)tool=[X+18,Y+27]
    if(lift>0) {
      stick(c,X+18,Y-14,X+254,Y+153,7)
      hand(c,X+198,Y+105,.56,.72)
    }
  }
  if(!plate){
    if(t<.78) {
      const u=t/.78
      const x=212+525*sin(u*PI),y=230+150*ease(u,.4,.6)
      stick(c,x,y,x+150,y-222,34);hand(c,x+99,y-158,-.92,.97)
      pose(c,x,y,-.2);box(c,-41,-39,82,67,vert(c,-39,67,'#fedf9b','#dc9738','#a55331'),16)
      for(let i=-4;i<=4;i++)line(c,i*8,-20,i*8,25,'#79441a80',2)
      c.restore()
    }else if(t<1.99){
      const u=p(t,.78,1.99)
      const x=220+510*(u<.5?ease(u,0,.45):1-ease(u,.54,.97)), y=222+158*ease(u,.4,.62)
      line(c,x,y,x,y-154,'#fff0af',21)
      pose(c,x,y-150,-.3)
      poly(c,steel(c,0,169),0,0,42,-133,171,-118,143,19)
      ring(c,84,-59,87,54,steel(c,-4,181))
      ring(c,84,-59,78,49,'#ffeca7')
      hand(c,154,-70,-.14,.9)
      c.restore()
    }else if(tool) {
      const [x,y]=tool
      stick(c,x,y,x+161,y-193,7);hand(c,x+120,y-141,-.67,.88)
    }
    if(t>1.5)steam(c,480,337,t,10)
  }else {
    if(t>=5.72&&t<6.92){
      const u=t<6.29?p(t,5.72,6.29):p(t,6.29,6.92)
      let x=214+538*sin(u*PI),y=214+167*ease(u,.41,.59)
      const col=t<6.29?'#68210d':'#fff6c0'
      line(c,x,y,x,y-55,col,10);dispenser(c,x,y-47,col)
    }
    stars(c,t,6.54)
    if(t<9.3)steam(c,465,324,t,6)
  }
}

function yakisoba(c,t){
  const pan=t<4.98
  if(pan)griddle(c,t)
  else paper(c)
  const finishing=ease(t,4.94,5.68),toss=pan?sin(t*8):0
  const eating=clamp((t-6.98)/1.93),left=1-eating
  const rise=pan?0:-303*(1-finishing)
  pose(c,480,315+rise,toss*.095,pan?1:.95,.89)
  if(left>0){
    shadow(c,0,49,310*left+14,170*left+10)
    for(let i=0;i<96;i++){
      if(eating>rnd(i+421))continue
      const a=i*2.39,r=Math.sqrt(rnd(115+i))*(1-.54*eating)
      const arc=pan?Math.max(0,cos(t*7+i*21))*52:0
      const land=p(t,.035*(i%11),.46+.035*(i%11))
      const throwN=ease(t,2+i*.009,2.37+i*.009)
      if(i<18&&land>0){
        pose(c,cos(a)*246*r,sin(a)*140*r-arc-305*(1-land),a+toss)
        pork(c,p(t,.32,.94),i);c.restore()
      }
      if(throwN>0){
        pose(c,cos(a)*185*r,sin(a)*99*r-arc-515*(1-throwN),sin(a)*.54+toss*.29)
        noodle(c,0,0,i,t>3.27+.014*i)
        c.restore()
      }
      if(i%2===0){
        const v=ease(t,1.02+i*.006,1.44+i*.006)
        if(v>0){
          pose(c,cos(a)*266*r,sin(a)*138*r-arc-543*(1-v),a+toss)
          vegetable(c,i)
          c.restore()
        }
      }
      if(i>68&&pan===false&&i%4===1){
        pose(c,cos(a)*212*r,sin(a)*114*r,a,.69)
        pork(c,1,i);c.restore()
      }
    }
    if(t>5.89){
      dropPieces(c,p(t,5.89,6.52),0,0,208*(1-eating*.77),97*(1-eating*.76),132,i=>{
        if(rnd(i+150)>eating)box(c,-4,-2,8,4,'#486514',2)
      })
      dropPieces(c,p(t,6.12,6.78),0,-11,47*left,39*left,26,i=>{
        if(rnd(i+180)>eating)box(c,-29,-4,57,9,i%2?'#ff5171':'#d61841',4)
      })
    }
  }
  c.restore()
  if(t>3.25&&t<4.02){
    const x=244+p(t,3.25,4.02)*476
    line(c,x,277+sin(31*t)*79,x,170,'#73230e',13);dispenser(c,x,170,'#622119')
  }else if(t>2.5&&t<2.87){
    const x=232+p(t,2.5,2.87)*480
    line(c,x,279,x,122,'#c7fbffb8',17)
    dispenser(c,x,122,'#93c8cc')
  }else if(t<5.65){
    const w=248+62*sin(t*8)
    spatula(c,480+w,326+47*toss,true,-.34+.24*toss)
    spatula(c,480-w,319-41*toss,false,.25+.13*toss)
  }
  if(t<8.46)steam(c,480,327,t,t>2.54&&t<3.37?19:9)
  stars(c,t,5.63)
  if(t>=6.98&&t<8.9){
    const u=(t-6.98)*3/1.92%1
    const px=464+sin(t*10)*41,py=306-262*ease(u,.06,.65)
    const travel=760*ease(u,.68,1)
    pose(c,px+travel,py,-.24)
    for(let i=0;i<15;i++){
      c.beginPath();c.moveTo(0,0)
      const h=51+Math.max(0,300-py)*(.4+rnd(i)*.6)
      c.bezierCurveTo(57*sin(i),h*.3,89*cos(i),h*.8,74*sin(i*23)-47,h)
      stroke(c,'#99370a',8);stroke(c,'#ffa72e',5)
    }
    for(const j of [-1,1])stick(c,-29,j*7,490,j*30,11)
    hand(c,314,9,.21,.95);c.restore()
  }
}


function cotton(c,t){
  const lifted=ease(t,3.52,4.26)
  const vatY=267+lifted*460
  if(lifted<1){
    pose(c,480,vatY)
    box(c,-213,69,426,167,horiz(c,-210,420,'#922136','#fd99a2','#f34f5f','#831438'),31)
    ring(c,144,199,21,21,steel(c,124,42));ring(c,144,199,14,14,'#e22e26')
    light(c,144,199,24,'#ff3228',.6)
    vat(c,0,0,374,142,80,vert(c,-121,234,'#554353','#cfbabc','#dcccca','#a3606f'))
    for(let j=0;j<8;j++)ring(c,0,8,346-18*j,112-6*j,j%2?'#ffe1eca6':'#4f222550',1.5)
    box(c,-76,2,152,55,steel(c,-76,152),15)
    ring(c,0,4,77,35,bulb(c,-24,2,95,'#a1bbc3','#363343','#24192b'))
    ring(c,0,2,53,23,'#b95853')
    for(let i=0;i<20;i++){
      const a=i*TAU/20+14*t
      ring(c,cos(a)*63,sin(a)*29,6,2,'#fff7e199')
    }
    if(t>.8)light(c,0,3,75,'#f53834',.46)
    if(t<1.13) {
      for(let j=0;j<82;j++){
        const u=t*2+rnd(j)-1.1
        if(u>0&&u<1)ring(c,60*(1-u)+(rnd(j+8)-.5)*48,-125*(1-u*u),3,4,j%2?'#ffeec5':'#ff98b0')
      }
      pose(c,51,-138-255*ease(t,.91,1.15),-.52)
      stick(c,30,0,326,0,34)
      box(c,-20,-53,146,92,steel(c,-20,146),23)
      ring(c,-13,-8,13,45,'#e78899')
      hand(c,190,0,.13,.91);c.restore()
    }else{
      const thick=ease(t,1.04,2.06)*(1-ease(t,3.12,3.84))
      c.save();c.globalAlpha=thick
      for(let i=0;i<127;i++){
        const a=t*6+i*2.37
        const w=265+66*rnd(i)
        c.beginPath();c.ellipse(0,0,w,w*.32,0,a-.71,a+.75);stroke(c,'#ffe5f699',1+rnd(i+1)*2)
      }
      c.restore()
    }
    c.restore()
  }
  if(t<1.52)return
  const n=ease(t,1.82,3.8)
  const a=t*6
  const x=480+cos(a)*197*(1-lifted)
  const y=mix(242+68*sin(a)-39*n,228,lifted)
  const bite=t<4.56?0:Math.min(4,1+Math.floor((t-4.56)/.39))
  const flick=bite?sin(PI*p((t-4.56)%.39,0,.39)):0
  pose(c,x,y+flick*58,mix(.18*cos(a)-.28,-.21,lifted))
  stick(c,0,bite*23-49,0,341,14)
  hand(c,0,231,.89,.87)
  if(bite<4&&n>.001) {
    const r=n*(1-.175*bite)
    pose(c,0,bite*23,0,r,r)
    const shades=['#fff4f5','#ffdded','#ffadcc','#ee6c90']
    ring(c,0,0,140,163,bulb(c,-61,-64,225,...shades))
    for(let i=0;i<41;i++){
      const a=i*2.4+(1-lifted)*t*6
      const w=56+23*rnd(i+10),dx=97*sin(a),dy=121*cos(a)
      ring(c,dx,dy,w,w,bulb(c,dx-18,dy-18,w*1.4,'#fff5f8a4','#ffdaee85','#ff9ac682','#df599424'))
    }
    for(let i=0;i<144;i++){
      const angle=rnd(i)*6+t*5
      const b=77+rnd(i)*91
      c.beginPath();c.ellipse(cos(i)*29,sin(i*37)*28,b*.92,b*(.02+.5*rnd(37+i)),angle,i,i+2.6)
      stroke(c,i%2?'#ffd8f145':'#fcf6ff46',1+rnd(i))
    }
    for(let i=0;i<285;i++){
      const angle=i*5.4
      const b=158*Math.sqrt(rnd(i))
      ring(c,b*sin(angle),1.12*b*cos(angle),1.2,1.2,'#ffffff88')
    }
    c.restore()
  }
  c.restore()
  stars(c,t,3.18)
}
function banana(c,t){
  const dip=ease(t,1.77,2.51)-ease(t,2.69,3.41)
  const temper=ease(t,1.39,1.91)-ease(t,3.39,3.87)
  const tub=428+332*(1-temper)
  if(temper>0) {
    vat(c,480,tub-67,288,90,93,bulb(c,419,tub-92,317,'#a04d2c','#712e1f','#3b1720'))
    ring(c,480,tub-67,229,54,'#ffcbad4a',5)
    ring(c,421,tub-104,119,9,'#ffcc9266',0,-.034)
  }
  const count=t<5.51?0:Math.min(4,1+Math.floor((t-5.51)/.411))
  const skin=clamp((1.01-t)/.94)
  const open=ease(t,.1,.99)
  const travel=count?sin(PI*p((t-5.51)%.411,0,.411)):0
  const height=mix(262+49*travel,128+233*dip,temper)
  const rotation=mix(-.31+sin(t*2)*.056,-PI-.03,temper)
  c.save()
  if(temper>0){
    shape(c,0,0,960,tub-66)
    c.clip()
  }
  pose(c,468,height,rotation)
  if(t>.98){
    const off=153*(1-ease(t,1.05,1.73))
    stick(c,19,153+off,19,306+off,19)
    hand(c,19,251+off,1.1,.86)
  }
  if(t<1.07)peel(c,-open*1.96,1-.54*open)
  if(count<4){
    c.save()
    if(count){
      c.beginPath()
      const edge=-158+81*count
      c.moveTo(-110,edge)
      for(let j=-110;j<110;j+=30)c.quadraticCurveTo(j+15,edge+24,j+30,edge)
      c.lineTo(130,200);c.lineTo(-111,201);c.closePath();c.clip()
    }
    bananaPath(c)
    fill(c,horiz(c,-62,136,'#b86d2c','#ffe28c','#fff9c5','#ffe590','#e99f3b'))
    stroke(c,'#bc7f3a',2);c.clip()
    c.beginPath();c.moveTo(30,171);c.quadraticCurveTo(-36,-24,68,-131);stroke(c,'#fffce7be',13)
    if(t<.77){
      c.save();c.globalAlpha=skin
      bananaPath(c);fill(c,horiz(c,-56,157,'#be671e','#ffbe08','#ffed4b','#c6751e'))
      for(let j=0;j<36;j++)ring(c,-66+165*rnd(j),-135+303*rnd(j+37),3,2,'#68360a65')
      c.restore()
    }
    if(t>2.14){
      const coated=ease(t,2.14,2.56)
      box(c,-72,-161,189,361*coated,horiz(c,-61,150,'#31131a','#712b1a','#89381f','#481519','#250a12'))
      if(coated>.75){
        c.beginPath();c.moveTo(-14,120);c.quadraticCurveTo(-56,-18,51,-133)
        stroke(c,'#f9a16e58',17);stroke(c,'#ffdcac6b',5)
        ring(c,34,-98,31,7,'#fffec775',0,-.91)
      }
      if(t>=4) {
        for(let i=0;i<175;i++){
          const y=-164+358*rnd(i+12)
          if(y>-159+347*p(t,4,4.99))continue
          const x=rnd(i)*173-72
          const col=['#ffe828','#fc4e74','#f7ffff','#36decf','#ff9922','#aa80ff'][i%6]
          pose(c,x,y,i*2.42)
          box(c,-6,-1,14,7,'#290e1c95',4)
          box(c,-6,-3,14,6,col,3)
          box(c,-5,-2,11,1.6,'#fffcee73',1);c.restore()
        }
      }
    }
    c.restore()
  }
  if(t<1.03){
    peel(c,open*1.82,1-.43*open)
    hand(c,47+127*open,-118+280*open,.14,.85)
  }
  c.restore();c.restore()
  if(t>2.02&&t<3.45){
    const col=vert(c,tub-66,80,'#722b15','#4c1917','#27121b')
    c.beginPath();c.ellipse(480,tub-66,271,74,0,0,PI)
    fill(c,col)
    const ripple=sin(t*12)*5
    if(dip>.3)ring(c,478,tub-62,103+ripple,16,'#c97e51',4)
    else for(let i=0;i<3;i++){
      const v=(t*5+i*.32)%1
      ring(c,438+i*23,242+85*v,5,10,'#6b2713')
    }
    c.beginPath();c.ellipse(480,tub-66,281,84,0,0,PI);stroke(c,'#ffefce',4)
  }
  if(t>4&&t<5){
    for(let i=0;i<60;i++){
      const u=(i*.618+t*3)%1
      ring(c,419+165*rnd(i),u*(132+(t-4)*286),4,3,i%2?'#7effbc':'#ffd949')
    }
  }
  stars(c,t,4.35)
}


function shave(c,t){
  const out=ease(t,3.32,4.04), size=.57+.43*out
  const scoops=t<6.27?0:Math.min(4,1+Math.floor((t-6.27)/.452))
  const u=(t-6.27)%.452/.452
  if(out<1)shaver(c,t,out)
  const x=mix(457+16*sin(t*11),480,out),y=mix(354,298,out)
  if(t>1.02&&t<3.4){
    for(let i=0;i<168;i++){
      const v=((i*.673+t*3.5)%1)
      ring(c,x+139*(rnd(i)-.5),259+v*v*96,2+rnd(i)*3,2+rnd(i+75)*3,i%2?'#fff':'#c5edff')
    }
  }
  pose(c,x,y,0,size)
  shadow(c,0,166,222,52)
  const vase=horiz(c,-163,326,'#59829a','#aee4ed','#fffde9','#f3f7ee','#8ed9f6','#376383')
  c.beginPath();c.moveTo(-166,-5);c.lineTo(-116,160)
  c.quadraticCurveTo(0,215,116,160);c.lineTo(166,-5);c.closePath()
  fill(c,vase)
  ring(c,0,0,169,48,vase)
  ring(c,0,0,154,38,'#6e9aa7')
  const height=Math.max(0,ease(t,1.22,3.36)-scoops*.25)
  const ly=33-height*230
  if(height>0){
    c.save()
    c.beginPath();c.moveTo(-155,-1)
    c.bezierCurveTo(-126,ly, -48,ly-14,0,ly)
    c.bezierCurveTo(87,ly-6,129,ly+16,155,0);c.quadraticCurveTo(0,78,-155,-1)
    fill(c,bulb(c,-56,ly+33,252,'#ffffff','#dcfbff','#90b8e6'))
    c.clip()
    for(let j=0;j<34;j++){
      const h=ease(t,4.2+j*.016,4.43+j*.016)
      if(!h)continue
      const dx=-153+9.5*j
      line(c,dx,ly-17,dx+.6,ly-17+h*(42-ly)*(1-.66*rnd(j)),'#f7114fbf',14)
    }
    for(let i=0;i<1054;i++){
      const dx=-157+310*rnd(i+36),dy=ly+(49-ly)*rnd(i*2)
      ring(c,dx,dy,1+rnd(i)*5,1+rnd(i*10)*4,i%3?'#ffffff7c':'#5a80952d',0,i)
    }
    if(t>5.14){
      c.beginPath()
      const n=144*p(t,5.14,5.89)
      for(let i=0;i<=n;i++){
        const dx=-126+i*1.8,dy=ly+(25-ly)*.42+41*cos(i*.24)
        c.lineTo(dx,dy+.004*dx*dx)
      }
      stroke(c,'#f9ddaf',13);stroke(c,'#fff5d8',8)
    }
    c.restore()
    for(let j=0;j<114;j++){
      const dx=(rnd(j)-.5)*300
      ring(c,dx,ly+((dx/152)**2.0)*(0-ly)*.66+sin(j*31)*6,2.5+rnd(j)*4,5,(t>4.3+dx/468+.32&&j%3)?'#ff6d97':'#fcffff')
    }
  }
  for(let j=-2;j<=2;j++){
    c.beginPath();c.arc(38*j,151,27,PI,TAU);stroke(c,'#1479b1',8)
    c.beginPath();c.arc(38*j,151,14,PI,TAU);stroke(c,'#395f9d',4)
  }
  c.beginPath();c.ellipse(0,0,164,44,0,0,PI);stroke(c,'#fdfbff',10)
  label(c,'氷',0,100,78,'#d91e39')
  c.restore()
  if(t>=4.16&&t<5.14){
    const v=p(t,4.17,4.97),X=x-136+268*v
    line(c,X,2,X,121+.004*(X-x)**2,'#ed0c3c',14)
    dispenser(c,X,37,'#b40f41',-1.26)
  }
  if(t>=5.14&&t<5.96){
    const v=p(t,5.14,5.89),dx=-126+259*v
    const Y=y+ly+(25-ly)*.42+41*cos(v*144*.24)+.004*dx*dx
    line(c,x+dx,Y-96,x+dx,Y,'#fff3cf',9);dispenser(c,x+dx,Y-92,'#fff1af',-1.02)
  }
  if(t>=6.27){
    const travel=ease(u,.41,1)
    pose(c,473+travel*451,201+scoops*29-144*ease(u,.04,.65)-134*travel,-.14)
    box(c,5,-11,320,21,'#dd2146',10);box(c,12,-8,300,6,'#ff9fb0',3)
    ring(c,0,0,52,20,'#ec2050')
    ring(c,-4,-11,43,20,'#ffebeb');ring(c,-6,-21,32,16,'#f74b70')
    hand(c,209,2,.16,.84)
    c.restore()
  }
  stars(c,t,5.25)
}

function ramune(c,t){
  const out=ease(t,.4,1.21)
  if(out<1){
    const y=425+382*out
    vat(c,480,y,385,120,91,'#4287a7')
    for(let i=0;i<43;i++){
      const a=i*2.4,r=Math.sqrt(rnd(i+13))
      pose(c,480+290*cos(a)*r,y+64*sin(a)*r,a)
      iceBlock(c,-31,-24,62,49);c.restore()
    }
  }
  const move=p(t,3.05,4.94)
  pose(c,475+move*126,272+128*(1-out)+54*out*(1-ease(t,2.74,3.17))-move*172,-1.96*ease(move,0,.72))
  const glass=horiz(c,-85,170,'#0c5f75','#8deafa','#d0fffc','#8ddfdf','#51afb6','#085066')
  c.save()
  c.beginPath();c.moveTo(-75,198);c.lineTo(-75,21)
  c.bezierCurveTo(-75,-55,-43,-31,-46,-85);c.bezierCurveTo(-68,-143,-34,-117,-34,-189)
  c.lineTo(34,-189);c.bezierCurveTo(34,-117,68,-143,46,-85)
  c.bezierCurveTo(43,-31,75,-55,75,21);c.lineTo(75,198)
  c.quadraticCurveTo(0,227,-75,198)
  fill(c,glass);stroke(c,'#b8ffff',5);c.clip()
  const opened=ease(t,1.76,1.95)
  c.save()
  c.rotate(1.96*ease(move,0,.72))
  const depth=mix(-147,212,ease(move,.12,.97))
  box(c,-280,depth,560,429,vert(c,depth,370,'#54ddffa8','#00769bb8','#1198c7aa'))
  ring(c,0,depth,145,7,'#d4ffff')
  for(let i=0;i<120;i++){
    const a=(rnd(i+6)+t*(.38+rnd(i)*.52))%1
    const x=126*(rnd(i)-.5)
    ring(c,x,depth+a*(236-depth),2+rnd(i)*3,2+rnd(i)*3,'#efffffda',1.7)
  }
  c.restore()
  const marbleX=-16*sin(move*PI),marbleY=-169+111*opened+15*sin(move*PI*2)
  ring(c,marbleX,marbleY,24,24,bulb(c,marbleX-7,marbleY-8,34,'#d5ffff','#49aeae','#138284','#074954','#79f1e9'))
  ring(c,marbleX-8,marbleY-12,6,4,'#fff')
  for(const i of [-1,1]){
    ring(c,i*53,-58,29,17,glass)
    ring(c,i*53,-60,27,11,'#fff9',3)
  }
  line(c,-56,41,-56,184,'#f1ffffaf',8);line(c,-26,-170,-26,-90,'#f3ffffbd',5)
  ring(c,0,190,78,12,'#91ffff',4)
  c.restore()
  box(c,-76,17,152,127,horiz(c,-76,152,'#06428e','#137cc8','#22c7eb','#107fc1','#113469'),3)
  box(c,-76,25,152,13,'#ffedcd')
  box(c,-76,112,152,12,'#ffe3a0')
  label(c,'ラムネ',0,79,43,'#fffdf3')
  for(let j=0;j<43;j++){
    const x=126*(rnd(j)-.5),y=218*rnd(j+24)-28,r=1+rnd(2*j)*4
    ring(c,x,y,r,r*1.3,'#3172836e')
    ring(c,x-r*.34,y-r*.36,r*.52,r*.43,'#ffffffb0')
  }
  box(c,-46,-207,92,47,horiz(c,-47,92,'#0d2654','#38cefc','#125fc6','#0c3160'),13)
  ring(c,0,-203,42,11,'#58c3f3')
  ring(c,0,-205,31,8,'#0a426c')
  if(t<1.4){
    const a=ease(t,1.03,1.29)
    pose(c,-a*217,-213-a*122,-a)
    box(c,-49,-15,98,57,'#fa4f3a',10)
    label(c,'あけくち',0,12,20);c.restore()
  }
  if(t>1.08&&t<3.05){
    const y=-265+57*ease(t,1.57,1.86)-157*ease(t,2.58,2.98)
    box(c,-14,y,28,47,'#3eaa86',5)
    box(c,-39,y-12,78,22,'#6ae9a7',9)
    hand(c,8,y-38,-.05,1.01)
  }
  hand(c,55,157,.66,1.12)
  if(t<3.31&&t>1.83){
    for(let i=0;i<31;i++){
      const a=(t*1.7+rnd(i))%1
      const x=66*(rnd(i+11)-.5)
      ring(c,x,-165+a*118,2+rnd(i)*5,3+rnd(i)*5,'#edffffe0')
    }
  }
  c.restore()
  stars(c,t,1.82)
}
const kitchen={tako:takoyaki,yaki:yakisoba,cotton,banana,ice:shave,drink:ramune}
const biteSound={tako:'はふっ',yaki:'ずずっ',cotton:'ふわっ',banana:'パリッ',ice:'しゃりっ',drink:'ごくっ'}
function munch(c,id,t){
  const start=timeline[id].at(-1)[0]
  const steps=id==='tako'?4:id==='drink'?2:3
  const v=(t-start)/(foods[id].duration-start)*steps
  const a=v%1,s=Math.sin(PI*a)
  if(s<=0)return
  pose(c,170+24*Math.cos(v*PI),200-a*69,-.19,.87+s*.13)
  c.globalAlpha=clamp(3*s)
  c.font='bold 41px "Yu Gothic UI","Meiryo",sans-serif'
  c.textAlign='center';c.textBaseline='middle'
  c.lineWidth=8;c.strokeStyle='#471929'
  c.strokeText(biteSound[id],0,0)
  c.fillStyle='#ffefae';c.fillText(biteSound[id],0,0)
  shine(c,95,-28,15)
  c.restore()
}
// Insert checkpoints on long strokes. Input is sampled across the pointer's
// actual travel, so a fast flick works too, but jumping across a bend does not.
function checkpoints(points){
  const out=[points[0]]
  for(let i=1;i<points.length;i++){
    const [x,y]=points[i-1], [u,v]=points[i]
    const n=Math.ceil(Math.hypot(u-x,v-y)/20)
    for(let j=1;j<=n;j++)out.push([mix(x,u,j/n),mix(y,v,j/n)])
  }
  return out
}
function badge(c,x,y,passed,active){
  c.beginPath()
  for(let j=0;j<10;j++){
    const a=TAU*j/10,r=j%2?10:21
    c.lineTo(x+r*sin(a),y-r*cos(a))
  }
  c.closePath()
  fill(c,passed?'#ffd869':active?'#ac4327':'#383348')
  stroke(c,passed?'#fff6ca':active?'#fbb761':'#817384',2)
}
function marker(c,x,y,t,active){
  const r=44+3*sin(t*7)
  ring(c,x,y,r+8,r+8,'#161128a6',6)
  ring(c,x,y,r+8,r+8,active?'#76ffcd':'#ffe38a',4)
  ring(c,x,y,r,r,active?'#227f70af':'#9d3117b8')
  ring(c,x,y,r,r,'#fff7d8',3)
}
function pathGuide(c,task,t){
  const {route,cursor}=task
  const [x,y]=route[cursor],[ex,ey]=route.at(-1)
  const [nx,ny]=route[Math.min(route.length-1,cursor+2)]
  c.beginPath()
  for(const [u,v] of route)c.lineTo(u,v)
  stroke(c,'#1c1627b8',23)
  stroke(c,'#8a522cbe',16)
  c.save();c.setLineDash([14,17]);c.lineDashOffset=-t*70
  stroke(c,'#ffe38a',8);c.restore()
  c.beginPath()
  for(let i=0;i<=cursor;i++)c.lineTo(...route[i])
  stroke(c,'#67ffcc',12)
  ring(c,ex,ey,32,32,'#28192adf')
  ring(c,ex,ey,31,31,'#ffdf90',4)
  badge(c,ex,ey,true,false)
  marker(c,x,y,t,!!task.prev)
  pose(c,x,y,Math.atan2(ny-y,nx-x))
  line(c,-21,0,19,0,'#fff9db',9)
  line(c,7,-17,24,0,'#fff9db',9)
  line(c,7,17,24,0,'#fff9db',9)
  c.restore()
}
function gestureGuide(c,task,t,held){
  if(task.action==='trace')return pathGuide(c,task,t)
  for(let i=0;i<task.points.length;i++){
    const [x,y]=task.points[i]
    if(task.hits[i]){
      ring(c,x,y,27,27,'#127466df')
      label(c,'✓',x,y+2,32)
    } else {
      marker(c,x,y,t,held>0)
      if(task.action==='press'){
        c.beginPath();c.arc(x,y,51,-PI/2,-PI/2+TAU*held)
        stroke(c,'#6bffcc',12)
        label(c,'長押し',x,y+2,24)
      }else{
        label(c,'タップ',x,y+1,24)
      }
    }
  }
}
const reactions={
  tako:['生地が均一に入った！','くるんと返せた！','マヨがきれいにかかった！'],
  yaki:['鉄板さばき、おみごと！','香ばしいソースの香り！','青のりで彩りばっちり！'],
  cotton:['ザラメの量はばっちり！','ふんわり巻けた！'],
  banana:['チョコがつやつや！','カラフルに飾れた！'],
  ice:['ふわふわに削れた！','いちご色に染まった！'],
  drink:['キンキンに冷えてる！','ポンッと開いた！']
}
function assistMeter(c,id,tasks,index,t,seconds,count){
  const current=tasks[index],previous=index?tasks[index-1].until:0
  const tint=current?.won?'#91ffdc':'#fff4d5'
  const prompt=!current?(count===tasks.length?'お手伝い大成功！':'できあがり！'):
    current.won?reactions[id][index]:current.hint
  box(c,22,10,916,75,'#141229eb',28)
  stroke(c,'#ffdb90aa',2)
  for(let j=0;j<tasks.length;j++){
    badge(c,110+(j-(tasks.length-1)/2)*48,44,tasks[j].won,j===index)
  }
  line(c,194,25,194,62,'#ffdb9077',2)
  label(c,prompt,470,45,Math.min(32,506/prompt.length),tint)
  box(c,745,22,177,45,'#8c2c21',22)
  label(c,'短縮 '+(seconds*count).toFixed(1)+'秒',833,45,25,'#fff3be')
  if(current&&!current.won){
    const left=1-p(t,previous,current.until)
    line(c,215,77,720,77,'#675564',6)
    line(c,215,77,215+505*left,77,left<.24?'#ff965e':'#ffe28d',6)
  }
  return prompt
}
function sparks(c,id,hit,now){
  const u=clamp((now-hit.time)/.68)
  if(u>=1)return
  c.save()
  c.globalAlpha=1-u*u
  if(hit.garnish){
    const colors=id==='banana'?['#ffe828','#fc4e74','#fff','#36decf','#ff9922','#aa80ff']:
      ['#9bc651','#557f2e','#365828']
    for(let i=0;i<30;i++){
      const angle=i*2.4,r=12+46*rnd(i)
      const fall=ease(u,0,.34+.35*rnd(52+i))
      pose(c,hit.x+sin(angle)*r,hit.y+cos(angle)*r-112*(1-fall),angle+fall*3)
      box(c,-6,-1,13,7,'#2c142666',2)
      box(c,-6,-3,13,6,colors[i%colors.length],2)
      c.restore()
    }
  }
  for(let i=0;i<13;i++){
    const a=i*2.4, r=32+130*Math.sqrt(u)*rnd(i+5)
    shine(c,hit.x+r*sin(a),hit.y+r*cos(a)-u*27,(5+rnd(i+27)*12)*(1-u))
  }
  if(hit.seconds){
    const y=Math.max(118,hit.y-32-u*94)
    box(c,hit.x-90,y-26,180,52,'#16383eed',26)
    stroke(c,'#9dffd4',2)
    label(c,'−'+hit.seconds.toFixed(1)+' 秒',hit.x,y+2,32,'#afffef')
  }
  c.restore()
}
export function makeAssists(id,sfx){
  const recipe=foods[id]
  const tasks=recipe.tasks.map(task=>({...task,hits:[],cursor:0,
    route:task.action==='trace'?checkpoints(task.points):null}))
  const seconds=recipe.tenths/10
  let index=0,won=0,wall=0,boost=0,holdUntil=null
  let effects=[]
  function burst(x,y,seconds){
    const garnish=tasks[index].action==='tap'&&(id==='banana'||id==='yaki')
    effects.push({x,y,time:wall,seconds,garnish})
  }
  function tick(time){
    // Pay out saved time gradually (at most 1.8x), preserving every animation,
    // caption and sound. The last gesture leaves enough runway for its reward.
    const dt=Math.max(0,time-wall)
    wall+=dt
    boost=Math.min(won*seconds,boost+.8*dt)
    while(index<tasks.length && wall+boost>=tasks[index].until){
      holdUntil=null
      index++
    }
  }
  function complete(x,y){
    tasks[index].won=true
    won++
    holdUntil=null
    sfx('bell')
    burst(x,y,seconds)
  }
  function advance(time){
    if(holdUntil!==null&&time>=holdUntil){
      tick(holdUntil)
      if(holdUntil!==null)complete(...tasks[index].points[0])
    }
    tick(time)
    return Math.min(recipe.duration,wall+boost)
  }
  function pointer(kind,x,y,time){
    if(kind==='cancel'){
      holdUntil=null
      if(tasks[index])tasks[index].prev=null
      return
    }
    if(!Number.isFinite(x+y+time))return
    advance(time)
    const task=tasks[index]
    if(!task||task.won)return
    const near=([u,v],r=78)=>Math.hypot(x-u,y-v)<=r
    if(task.action==='tap'){
      if(kind!=='down')return
      const i=task.points.findIndex((point,j)=>!task.hits[j]&&near(point))
      if(i<0)return
      task.hits[i]=true
      const [u,v]=task.points[i]
      if(task.points.every((_,j)=>task.hits[j]))complete(u,v)
      else {sfx('pop');burst(u,v,0)}
    }else if(task.action==='press'){
      if(kind==='down'&&near(task.points[0])){
        holdUntil=wall+task.seconds
        sfx('tap')
      }else if(kind==='up'||!near(task.points[0],100))holdUntil=null
    }else{
      const route=task.route
      if(kind==='down'){
        if(near(route[0]))task.cursor=0
        if(near(route[task.cursor])){task.prev=[x,y];sfx('tap')}
        return
      }
      if(!task.prev)return
      const [u,v]=task.prev
      const n=Math.min(80,Math.ceil(Math.hypot(x-u,y-v)/14))
      for(let j=1;j<=n;j++){
        const px=mix(u,x,j/n),py=mix(v,y,j/n)
        while(task.cursor+1<route.length){
          const [a,b]=route[task.cursor+1]
          if(Math.hypot(a-px,b-py)>54)break
          task.cursor++
        }
        if(task.cursor===route.length-1){complete(...route.at(-1));break}
      }
      task.prev=kind==='up'?null:[x,y]
    }
  }
  function draw(c,t){
    const current=tasks[index]
    if(current&&!current.won){
      const held=holdUntil===null?0:clamp(1-(holdUntil-wall)/current.seconds)
      gestureGuide(c,current,t,held)
    }
    effects=effects.filter(hit=>wall-hit.time<.68)
    for(const hit of effects)sparks(c,id,hit,wall)
    return assistMeter(c,id,tasks,index,t,seconds,won)
  }
  function result(){
    return 'お手伝い '+won+' / '+tasks.length+'<br>'+(recipe.duration-boost).toFixed(1)+'秒で完食（'+boost.toFixed(1)+'秒短縮）'
  }
  return {advance,pointer,draw,result,get successes(){return won}}
}
let back
export function createFood(id,{sfx,finish,hint}){
  const {duration}=foods[id]
  const steps=timeline[id]
  const assist=makeAssists(id,sfx)
  let current=-1,done=false,lastBite=0
  return {pointer(...args){if(!done)assist.pointer(...args)},draw(c,elapsed) {
    if(done)return
    const t=assist.advance(elapsed)
    while(current+1<steps.length&&steps[current+1][0]<=t){
      current++
      sfx(steps[current][2])
    }
    if(current===steps.length-1){
      const interval=(duration-steps[current][0])/(id==='tako'?4:id==='drink'?2:3)
      const bite=Math.floor((t-steps[current][0])/interval)
      if(bite>lastBite&&t<duration-.18){sfx(id==='drink'?'water':'eat');lastBite=bite}
    }
    c.save()
    c.lineCap='round';c.lineJoin='round'
    if(!back)back=background()
    c.drawImage(back,0,0)
    kitchen[id](c,t)
    if(current===steps.length-1)munch(c,id,t)
    caption(c,id,t,current)
    const tip=assist.draw(c,t)
    hint?.(tip,'お手伝い '+assist.successes+' / '+foods[id].tasks.length)
    c.restore()
    if(t>=duration) {
      done=true;finish(0,endLine[id]+'　'+assist.result(),assist.successes)
    }
  }}
}
