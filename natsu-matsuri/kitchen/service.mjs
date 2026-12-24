// The three kitchens share the clock, input ownership, tasting and scoring.
// Recipes own the food itself, including all placement, doneness and decoration.
import {box,stroke,ring,line,label,shine,pose,stars,background,clamp,vert,bulb,PI} from './tools.mjs?v=8'

import {demo} from './coach.mjs?v=11'
import {trays} from './orders.mjs?v=9'

let guests
function customer(c,face,x,y,r){
  if(!guests?.naturalWidth)return
  const w=guests.naturalWidth/3,h=guests.naturalHeight/2
  c.save()
  ring(c,x,y,r+6,r+6,'#531f28')
  ring(c,x,y,r+4,r+4,'#ffdf86')
  ring(c,x,y,r,r,cream);c.clip()
  c.drawImage(guests,w*(face%3),h*Math.floor(face/3),w,h,x-r,y-r,2*r,2*r)
  c.restore()
}
const taste={tako:'はふっ',yaki:'つるっ',ice:'しゃりっ',cotton:'ふわっ',banana:'パリッ',drink:'ごくっ'}
const ink='#201628',cream='#fff5d9',gold='#ffcf70'
let counter,placemat
let trayDesign
function table(index){
  const palette=trays[index]||trays[0]
  trayDesign=index
  if(!counter)counter=background()
  const canvas=document.createElement('canvas')
  canvas.width=960;canvas.height=600
  const mat=canvas.getContext('2d')
  mat.drawImage(counter,0,0)
  mat.save()
  mat.translate(480,300);mat.rotate(-.055)
  box(mat,-442,-239,894,498,'#39142059',14)
  box(mat,-447,-251,894,498,vert(mat,-251,498,palette.base,palette.light,palette.dark),12)
  mat.clip()
  for(let r=0;r<16;r++)for(let i=-1;i<14;i++){
    const x=-477+76*i+(r%2)*38,y=261-r*35
    if(index===0){
      for(let j=0;j<4;j++){
        mat.beginPath();mat.arc(x,y,15+j*7,PI,2*PI);stroke(mat,palette.pattern,1.6)
      }
    }else{
      const n=[0,16,5,6,15][index]
      for(let j=0;j<n;j++){
        const a=2*PI*j/n-.25*r*(index===3?0:1),u=Math.cos(a),v=Math.sin(a)
        if(index===1)line(mat,x+u*4,y+v*4,x+u*(j%2?13:18),y+v*(j%2?13:18),palette.pattern,1.5)
        else if(index===3){
          line(mat,x,y,x+u*22,y+v*22,palette.pattern,1.5)
          line(mat,x+u*22,y+v*22,x+22*Math.cos(a+PI/3),y+22*Math.sin(a+PI/3),palette.pattern,1.5)
        }else ring(mat,x+u*10,y+v*10,8,index===2?5:1.5,palette.pattern,0,a)
      }
      ring(mat,x,y,2,2,gold)
    }
  }
  box(mat,-421,-228,842,453,'#eeb464',15)
  box(mat,-417,-224,834,445,bulb(mat,-25,-88,615,'#fffde5',palette.paper,palette.paper),12)
  mat.restore()
  placemat=canvas

}
const colorOf=mark=>mark>=80?gold:'#9deacb'
function header(c,steps,step,grades,progress){
  const n=steps.length,width=912/n
  box(c,12,10,936,68,vert(c,10,68,'#342338','#130f21'),19)
  stroke(c,'#ffda95c9',2)
  for(let i=0;i<n;i++){
    const x=24+width*i,current=step===i,passed=i<grades.length
    const shine=passed&&grades[i].score>=80
    if(current) {
      box(c,x,18,width-4,52,vert(c,18,52,'#f2612f','#bb3022'),13)
      stroke(c,'#ffc673',1.5)
      if(progress>0)line(c,x+10,70,x+10+(width-24)*clamp(progress),70,'#ffe88f',5)
    }else if(i>0&&step!==i-1)line(c,x-3,29,x-3,58,'#e3ad633f',1.5)
    if(passed){
      const mark=grades[i].score
      const swatch=shine?'#602427':'#193337'
      box(c,x+4,19,width-12,49,swatch,13)
      const band=Math.min((width-22)/2,95)
      label(c,steps[i],x+band*.55+9,45,Math.min(24,(band-7)/steps[i].length),cream)
      label(c,mark+'点',x+width-band*.5-13,45,Math.min(25,(band-6)/3.54),colorOf(mark))
      continue
    }
    const font=Math.min(29,Math.floor((width-62)/steps[i].length))
    const start=x+(width-steps[i].length*font-45)*.5
    const color=current?cream:'#c7bac8'
    ring(c,start+18,44,16,16,current?cream:'#665465')
    label(c,i+1,start+18,45,22,current?'#9b2b22':cream)
    label(c,steps[i],start+42,45,font,color,'left')
  }
}
function message(c,tag,action,active){
  box(c,19,521,922,67,'#181329f7',28)
  stroke(c,active?'#8af7da':'#ffc979',2)
  box(c,28,530,143,49,active?'#147565':'#b43027',23)
  label(c,tag,99,555,Math.min(26,125/tag.length))
  label(c,action,552,556,Math.min(32,728/Math.max(1,action.length)),active?'#aeffe0':cream)
}
function burst(c,x,y,text,age){
  const u=age/.7
  c.save()
  c.globalAlpha=clamp((1-u)*2.4)
  for(let i=0;i<8;i++){
    const a=i*2.4,r=(34+i*12)*Math.sqrt(u)
    shine(c,x+r*Math.cos(a),y+r*Math.sin(a)-43*u,11*(1-u))
  }
  if(text){
    const w=Math.min(400,42+text.length*28)
    const px=Math.max(w/2+8,Math.min(952-w/2,x)),py=Math.max(111,y-47-60*u)
    box(c,px-w/2,py-24,w,48,'#27182aee',24)
    stroke(c,gold,2);label(c,text,px,py+1,Math.min(27,356/text.length),gold)
  }
  c.restore()
}
// One enamel medal per dish, with a scalloped metal edge. Its colour follows
// the same thresholds as the result, independently of order fulfilment.
function medal(c,x,y,score,size=1){
  pose(c,x,y,-.115,size)
  const paper=score>=80?'#fff6c6':'#f3fffa'
  const trim=score>=80?'#fac261':'#81dccc'
  const accent=score>=80?'#ac2621':'#126356'
  ring(c,0,6,63,63,'#52203577')
  for(let i=0;i<18;i++)ring(c,54*Math.cos(i*PI/9),54*Math.sin(i*PI/9),10,10,trim)
  ring(c,0,0,58,58,accent);ring(c,0,0,52,52,trim,2)
  ring(c,0,0,48,48,paper)
  for(let i=-1;i<=1;i++)ring(c,13*i,-30+4*i*i,3,3,accent)
  label(c,score+'点',0,-4,24,accent);label(c,score===100?'満点！':score>=80?'名 人':'手作り',0,21,18,accent)
  c.restore()
}
function flourish(c,t,score){
  const v=clamp(t/1.58)
  if(v===1)return
  c.save()
  c.globalAlpha=.96*clamp(3-3*v)
  for(let k=0;k<26;k++){
    const side=k%2?1:-1,m=k*.681%1
    const x=480+side*(426-200*m*Math.sqrt(v)),y=463-(432+k%7*70)*v+495*v*v-170*m
    if(y<85||y>502)continue
    pose(c,x,y,v*(8+m*6)+k)
    box(c,-6,-10,12,15,[gold,cream,score>=80?'#ff473e':'#82ebc5'][k%3],2)
    c.restore()
  }
  c.restore()
}
function snap(c,recipe,score,order){
  const photo=document.createElement('canvas')
  photo.width=960;photo.height=600
  const p=photo.getContext('2d')
  p.drawImage(c.canvas,0,0,960,600)
  const thumb=document.createElement('canvas')
  thumb.width=384;thumb.height=240
  const m=thumb.getContext('2d')
  m.imageSmoothingQuality='high'
  m.drawImage(photo,0,0,384,240)
  // The downloadable postcard is never written to browser storage.
  for(const [border,pigment] of [[8,'#602632'],[12,gold],[17,'#fff7cb']]){
    p.strokeStyle=pigment;p.lineWidth=border===8?16:2
    p.strokeRect(border,border,960-2*border,600-2*border)
  }
  box(p,192,20,576,60,'#211326ef',28);stroke(p,gold,2)
  label(p,'宵まつり　✦　'+recipe,480,52,32,cream)
  const caption=order?order.guest+'からの注文':'手作りの一皿'
  box(p,212,517,536,59,'#211326eb',26);stroke(p,gold,2)
  label(p,caption+'　／　'+(trays[trayDesign]||trays[0]).name,480,548,26,cream)
  if(order)customer(p,order.face,94,93,56)
  medal(p,858,497,score)
  for(const x of [42,918])for(const y of [42,558])shine(p,x,y,14)
  return {card:photo.toDataURL('image/jpeg',.94),thumb:thumb.toDataURL('image/jpeg',.82)}
}

export function createCooking(id,recipe,{sfx,hint,finish,name,order=null,tray=0}){
  if(order&&!guests&&typeof Image!=='undefined'){
    guests=new Image()
    guests.src=new URL('../art/kitchen/guests.webp',import.meta.url).href
  }
  let detail={},lastInput=0
  const score=()=>Math.round(grades.reduce((sum,row)=>sum+row.score,0)/grades.length)
  const steps=recipe.steps,grades=[],effects=[]
  let then=0,pending=null,held=false,changing=false,eaten=0,lastBite=-1,done=false,shot=null
  const g={
    step:0,time:0,age:0,sfx,order,
    note(fields){if(!pending&&!done)detail={...detail,...fields}},
    fx(x,y,text=''){
      if(effects.length>=10)effects.shift()
      if(Number.isFinite(x+y))effects.push({x,y,text,at:g.time})
    },
    next(score,comment){
      if(done||pending||changing||g.step>=steps.length)return
      const points=Number.isFinite(score)?Math.round(clamp(score/100)*100):0
      pending={score:points,comment,at:g.time}
      grades.push({label:steps[g.step],score:points,comment})
      sfx('bell',.64)
    }
  }
  const dish=recipe.make(g)
  const serving=()=>g.step===steps.length
  function cancel(){
    if(held&&!serving()&&!done&&!pending)dish.pointer('cancel',0,0)
    held=false
  }
  function tick(t){
    if(done||!Number.isFinite(t)||t<=then)return
    let remaining=Math.min(1,t-then)
    then=t
    // Integrate holds up to the timestamp of the actual release, even when
    // the next animation frame has not arrived yet.
    while(remaining>1e-7&&!done){
      const dt=Math.min(.05,remaining)
      remaining-=dt
      g.time+=dt;g.age+=dt
      if(pending){
        if(g.time-pending.at>=.65){
          changing=true
          dish.pointer('cancel',0,0)
          held=false;g.step++;g.age=0;lastInput=g.time
          pending=null;changing=false
          if(serving())sfx('win',.55)
        }
      }else if(!serving())dish.update(dt)
      else if(eaten===3&&g.time-lastBite>=.72){
        done=true
        finish({score:score(),grades,shot,detail})
      }
    }
  }
  function pointer(kind,x,y,t){
    if(kind==='cancel'){cancel();return}
    if(done||!Number.isFinite(x+y+t))return
    tick(t)
    if(done||pending)return
    if(kind!=='move'||held)lastInput=g.time
    if(serving()){
      if(kind==='down'&&shot&&eaten<3&&g.time-lastBite>.26&&y>=80&&y<=600&&x>=0&&x<=960){
        lastBite=g.time
        if(order){eaten=3;g.fx(x,y,'どうぞ！');sfx('bell')}
        else{eaten++;g.fx(x,y,taste[id]);sfx(id==='drink'?'water':'eat')}
      }
      return
    }
    if(kind==='down'){
      if(held||x<0||x>960||y<80||y>518)return
      held=true
    }else if(!held)return
    dish.pointer(kind,x,y)
    if(kind==='up')held=false
  }
  function draw(c,t){
    tick(t)
    if(done)return
    if(!counter||tray!==trayDesign)table(tray)
    c.save()
    c.lineCap='round';c.lineJoin='round'
    let action,stat,progress,tag
    if(serving()){
      c.drawImage(placemat,0,0)
      c.save()
      const give=order&&eaten?clamp((g.time-lastBite)/.7):0
      const bounce=.03*Math.sin(PI*clamp((g.time-lastBite)/.25))
      pose(c,480,300-64*give,0,1-bounce-.35*give);c.translate(-480,-300)
      dish.serve(c,order?0:eaten)
      c.restore();c.restore()
      if(!shot)shot=snap(c,name,score(),order)
      flourish(c,g.age,score())
      if(!eaten)medal(c,856,135,score(),.92+.07*Math.sin(PI*clamp(g.age/.6)))
      if(order)customer(c,order.face,106+374*give,140+295*give,58+21*give)
      stars(c,g.time,g.time-g.age)
      const title=order&&eaten?'お待たせしました！':eaten===3?'ごちそうさま！':eaten?'あと '+(3-eaten)+' 口':'できあがり！'
      box(c,276,14,408,64,'#25182af2',32);stroke(c,gold,2)
      label(c,title,480,48,35,gold)
      stat=title
      action=eaten===3?'おいしく完食！':id==='drink'?'グラスをタップして飲もう':'できた料理をタップして食べよう'
      tag='実食'
      if(order){
        tag='お届け'
        action=eaten?'ご注文の品をお届け中':order.guest+'にタップで手渡そう'
      }
    }else{
      c.drawImage(counter,0,0)
      c.save()
      const [line,ratio]=dish.draw(c)
      c.restore()
      action=line;progress=ratio||0
      tag=steps[g.step]
      stat=(g.step+1)+' / '+steps.length+'　'+tag
      header(c,steps,g.step,grades,progress)
      const idle=g.time-lastInput-(id==='tako'&&g.step===2?1.38:2.65)
      if(!held&&!pending&&idle>0){
        const guide=dish.guide?.()
        if(guide){
          demo(c,guide,idle)
          action=guide.action
        }
      }
      if(pending){
        const u=(g.time-pending.at)/.65
        action=pending.comment;tag=pending.score+'点'
        stat+='　'+tag
        c.save()
        c.globalAlpha=Math.sin(PI*u)*.7
        for(let j=0;j<22;j++){
          const a=j*2.4,size=10+(j%4)*4
          shine(c,480+(268+u*160)*Math.cos(a),304+(106+u*113)*Math.sin(a),size)
        }
        c.restore()
      }
    }
    message(c,tag,action,!!pending||serving())
    hint?.(action,stat)
    for(let i=effects.length-1;i>=0;i--){
      const {x,y,text,at}=effects[i],age=g.time-at
      if(age>=.7)effects.splice(i,1)
      else burst(c,x,y,text,age)
    }
    c.restore()
  }
  return {draw,pointer,dispose(){cancel();done=true},
    get instruction(){return serving()?'おいしく食べよう':steps[g.step]},
    get step(){return g.step}}
}
