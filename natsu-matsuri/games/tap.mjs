import {ink,gold,white,red,mint,tau,rand,pick,clamp,ease,stamp,grad,side,radial,circle,box,path,line,star,ball,shadow,cache,label,wood,booth,badge,toy} from './art.mjs'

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
