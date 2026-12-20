import {drawFoe} from './foes.mjs';

import {Vfx} from './magic.mjs?v=crystal1';
const {glow,glint,arc,fragments,seal}=Vfx;
const pi=Math.PI, tau=pi*2;
const clamp=v=>Math.min(1,Math.max(0,v));
const ease=v=>1-(1-clamp(v))**3;
const seed=n=>{const a=Math.sin(n*2.217+8)*2544.23;return a-Math.floor(a);};
export const colors=['#79ffe0','#ffad73','#84c6ff','#bba3ff','#ff98d6','#ffe071'];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const sources={};
export function loadArt(key){
  if(!sources[key]) {
    const img=new Image();
    img.src=new URL('./art/'+key+'.webp',import.meta.url).href;
    sources[key]=img;
  }
  return sources[key];
}
export async function ready(stage) {
  await Promise.all(['hero','foes','yuki','cutins',stage.bg].map(key=>loadArt(key).decode().catch(error=>{
    delete sources[key];
    throw error;
  })));
}
function resize(c){
  const el=c.canvas;
  const w=el.clientWidth,h=el.clientHeight;
  const r=Math.min(2,devicePixelRatio,Math.sqrt(3800000/Math.max(1,w*h)));
  if(el.width!==Math.round(w*r)||el.height!==Math.round(h*r)){
    el.width=Math.round(w*r);el.height=Math.round(h*r);
    c.setTransform(r,0,0,r,0,0);
  }
  return [w,h];
}
function snow(c,w,h,t,n){
  c.save();
  for(let i=0;i<n;i++){
    const k=seed(i+2),a=seed(i+6);
    const x=seed(i+80)*w+Math.sin(t*.82+12*k)*w*.038;
    const y=(seed(i+30)*h+t*(7+30*a))%(h+30)-15;
    c.globalAlpha=clamp(.53+.36*Math.sin(t*1.45+i));
    if(i%9===0) glint(c,x,y,3+6*a,t*.28);
    else{c.fillStyle='#f3ffff';c.beginPath();c.arc(x,y,.4+a*a*2.1,0,tau);c.fill();}
  }
  c.restore();
}
export function titleSnow(canvas,t){
  const c=canvas.getContext('2d'),[w,h]=resize(c);
  c.clearRect(0,0,w,h);
  if(calm||!w||!h)return;
  const ratio=w/h;
  const portrait=ratio<=.8,phone=portrait&&w<=680;
  const width=Math.max(w,h*(phone?.78:1)*16/9);
  const x=(w-width)*(phone?.77:portrait?.78:.65),y=portrait?0:(h-width*9/16)/2;
  const palmX=x+.495*width,palmY=y+.54*width*9/16;
  const r=width*(.074+.005*Math.sin(t*1.8));
  glow(c,palmX,palmY,r,'#78ffff',.3);
  seal(c,palmX,palmY,r,-t*.31,'#69f5ff',.57);
  for(let i=0;i<19;i++){
    const u=(i/19+t*.22)%1;
    const py=palmY+width*(u*.20-u*(1-u)*.3+Math.sin(u*7+i)*.043);
    glint(c,palmX-width*u*.52,py,r*.18*Math.sin(u*pi)**2,t+i,'#e9ffff');
  }
  glint(c,x+width*.77,y+width*.073,r*(.11+.09*Math.sin(t*2.5)),t*.4,'#fff6d1');
  snow(c,w,h,t,Math.round(Math.min(w/8,178)));
  flakes(c,w,h,t);
}
function flakes(c,w,h,t){
  c.save();
  for(let i=0;i<9;i++){
    const x=w*(seed(i+640)+Math.sin(t*.48+i)*.042);
    const y=(seed(i+33)*h+t*(15+seed(i+11)*21))%(h+42)-20;
    const r=Math.min(20,w*.017)*(1+seed(i+2)*.56);
    if(i%3===0)seal(c,x,y,r,i+t*.33,'#b8ffff',.36,false);
    else glow(c,x,y,r*.62,'#e5ffff',.36);
  }
  c.restore();
}
function shadow(c,x,y,r){
  c.save();c.translate(x,y);c.scale(1,.175);
  glow(c,0,0,r*1.2,'#05173f',.9);glow(c,0,0,r*.74,'#060f33',.74);c.restore();
}
function reflect(c,y,paint){
  c.save();c.translate(0,y);c.scale(1,-.32);c.translate(0,-y);
  c.globalAlpha*=.21;paint();c.restore();
}
// Lights are registered in art coordinates, so they follow the town as it
// pans or changes crop. Each entry pairs the lamps and a landmark.
const lights={
  canal:[[.025,.51],[.262,.51],[.452,.51],[.773,.51],[.976,.51],[.569,.322]],
  bridge:[[.05,.5],[.947,.5],[.415,.329]],
  village:[[.025,.52],[.263,.53],[.46,.53],[.765,.53],[.916,.53],[.336,.24]],
  market:[[.267,.512],[.728,.512],[.045,.18],[.953,.165],[.262,.236]],
  castle:[[.023,.527],[.258,.544],[.452,.54],[.679,.54],[.926,.54],[.565,.592]],
  aurora:[[.104,.317],[.896,.317],[.274,.224]]
};
function town(c,img,area,w,h,t,boss){
  const scale=Math.max(w/img.width,h/img.height)*1.035;
  const bw=img.width*scale,bh=img.height*scale;
  const pan=({canal:.31,bridge:.44,village:.37,market:.34,castle:.57,aurora:.47})[area];
  const left=(w-bw)*(pan+.045*Math.sin(.18*t)),top=(h-bh)*.78;
  c.drawImage(img,left,top,bw,bh);
  const dusk=c.createLinearGradient(0,0,0,h);
  dusk.addColorStop(0,'#07103423');dusk.addColorStop(.56,'#131f535d');dusk.addColorStop(.86,'#0e226522');dusk.addColorStop(1,'#04143b9a');
  c.fillStyle=dusk;c.fillRect(0,0,w,h);
  c.save();c.translate(left,top);
  c.globalCompositeOperation='screen';
  for(const [i,[u,v]] of lights[area].entries()){
    const f=.68+.2*Math.sin(2.6*t+i)+.11*Math.sin(4*t+i*2.4);
    const lamp=u*bw,lift=v*bh;
    glow(c,lamp,lift,bh*(.07+.028*f),'#ffad35',f*.77);
    if(v>.42)glow(c,lamp,bh*.762,bh*.078,'#ffa533',f*.47);
    glint(c,lamp,lift,bh*.026*f,0,'#fff2b3');
  }
  if(area==='bridge'||area==='market'||area==='canal'){
    const sunset=area==='bridge',river=area==='canal';
    c.fillStyle='#ffedc6';
    for(let i=0;i<34;i++){
      const f=Math.sin(i+t*2.6)**6;
      c.globalAlpha=.57*f;
      const x=(sunset?.415:river?.58:.50)+(seed(118+i)-.5)*(river?.21:.36);
      const y=(river?.58:sunset?.554:.595)+seed(i+90)*.082;
      c.fillRect(x*bw,y*bh,bh*(.01+.028*f),1.5);
    }
    if(area==='market'){
      c.globalAlpha=1;
      for(let i=0;i<12;i++){
        const a=i*pi/6,x=.262*bw+Math.sin(a)*.193*bh,y=(.236+Math.cos(a)*.193)*bh;
        glow(c,x,y,bh*.04,'#ffba49',.47+.43*Math.sin(t*3+i));
      }
    }
  } else {
    for(let j=0;j<3;j++){
      const f=(t/7+j*.37)%1;
      c.globalAlpha=Math.sin(pi*f)**6*.76;
      const x=bw*(.38+j*.26-f*.21),y=bh*(.03+f*.24);
      c.beginPath();c.moveTo(x,y);c.lineTo(x+bh*.13,y-bh*.06);
      c.strokeStyle='#dfffff';c.lineWidth=1.35;c.stroke();
      glint(c,x,y,bh*.018);
    }
  }
  c.restore();
  const vignette=c.createRadialGradient(w*.49,h*.58,h*.24,w*.49,h*.58,Math.hypot(w,h)*.58);
  vignette.addColorStop(0,boss?'#28104e40':'#0a124000');
  vignette.addColorStop(1,boss?'#1c0534bf':'#080e3b89');
  c.fillStyle=vignette;c.fillRect(0,0,w,h);
}

// Aurora Burst. Unfurl the three ribbons over the rooftops on the last letter.
function aurora(c,w,h,age){
  const fade=clamp(Math.min(age*3.6,(1.73-age)*2.5));
  c.save();
  c.globalCompositeOperation='screen';
  for(const [i,color] of ['#40ffda','#5fcaff','#e38bff'].entries()){
    const ribbon=c.createLinearGradient(0,0,0,h*.52);
    ribbon.addColorStop(0,color+'00');ribbon.addColorStop(1,color);
    const drift=calm?0:Math.sin(age*3+i)*h*.045;
    c.save();c.translate(0,i*h*.056+drift);
    c.beginPath();c.moveTo(0,h*.27);
    c.bezierCurveTo(w*.32,h*.04,w*.53,h*.83,w,h*.21);
    c.lineTo(w,0);c.lineTo(0,0);c.closePath();
    c.globalAlpha=fade*(calm?.17:.46);c.fillStyle=ribbon;c.fill();
    c.globalAlpha*=.82;c.strokeStyle=color;c.lineWidth=h*.004;c.stroke();
    c.restore();
  }
  if(!calm)for(let i=0;i<32;i++){
    const size=h*(.008+seed(i+26)*.032);
    c.globalAlpha=fade*(.52+.48*Math.sin(age*8+i));
    glint(c,seed(i+44)*w,h*(.09+seed(i+62)*.54+age*.06),size,age+i);
  }
  c.restore();
}

// Bounds and pelvis anchors of the six hand-drawn poses. The raised glove
// in frame 4 and bent knees in frame 1 deliberately change character height.
const heroine=[[14,0,403,494,302,488],[536,32,951,492,810,482],[1026,35,1525,486,1265,479],
  [18,535,469,1015,266,1011],[502,514,928,1017,797,1012],[1020,514,1416,944,1297,940]];
function drawHero(c,x,y,h,t,pose){
  const [l,top,r,b,pivot,sole]=heroine[pose];
  const scale=h/485;
  c.save();c.translate(x,y);
  if(pose===0&&!calm)c.scale(1,1+Math.sin(t*3)*.009);
  c.drawImage(sources.yuki,l,top,r-l,b-top,(l-pivot)*scale,(top-sole)*scale,(r-l)*scale,(b-top)*scale);
  c.restore();
}

export class Stage {
  constructor(canvas,target,game,charm) {
    this.c=canvas.getContext('2d',{alpha:false});
    this.target=target;
    this.header=document.querySelector('header');
    this.arena=target.parentElement;
    this.line=this.arena.querySelector('#yuki-line');
    this.game=game;
    this.live=new Map();
    this.casts=[];
    this.spell=null;
    this.pulse=null;
    this.won=null;
    this.hue=colors[charm]||'#82ffff';
  }
  event(type,data){
    const t=this.game.time;
    if(type==='cast'||type==='bomb'||type==='blizzard'||type==='wall'){
      const cast={type,at:t,...data};
      this.spell=cast;
      this.casts.push(cast);
      if(this.casts.length>15)this.casts.shift();
      if(type!=='cast')this.special=cast;
    } else if(['blocked','hurt','rescue'].includes(type)) this.pulse={type,at:t};
    else if(type==='win')this.won=t;
  }
  render(dt){
    const {c,game:g,hue}=this,[w,h]=resize(c);
    if(w<2||h<2)return;
    const t=g.time,top=this.header.offsetHeight;
    const ground=h*.88,avail=Math.max(1,ground-top);
    const tall=w<h*1.1;
    const lineHeight=this.line.hidden?0:this.line.offsetHeight;
    const fullSize=Math.min(w*(tall?.37:.287),avail*.76,Math.max(avail*.52,avail-21-lineHeight));
    const heroX=w*(tall?.21:.184);
    const ultimate=this.special?t-this.special.at:99;
    const cameo=!calm&&ultimate<1.26&&this.won===null;
    // Reserve the space for the dialogue and the painted skill portrait.
    // Pull the view back during the spell so the caster remains whole.
    const width=Math.min(w*(tall?.52:.38),avail*.862);
    const high=width*.318;
    const gap=ground-top-fullSize;
    const y0=top+Math.max(9,(gap-high)*.42);
    const bottom=Math.max(y0+high-3,ground-fullSize-lineHeight-8);
    const fit=Math.max(fullSize*.51,ground-bottom-lineHeight-8);
    const zoom=cameo?clamp(Math.min(ultimate*10,(1.26-ultimate)*6)):0;
    const size=fullSize-Math.max(0,fullSize-fit)*zoom;
    const css=this.arena.style;
    const head=Math.round(ground-fullSize)+'px';
    if(css.getPropertyValue('--hero-top')!==head)css.setProperty('--hero-top',head);
    if(cameo)css.setProperty('--portrait-end',Math.round(bottom)+'px');
    this.arena.classList.toggle('casting',cameo);
    const clock=calm?0:t;
    town(c,sources[g.stage.bg],g.stage.bg,w,h,clock,g.boss);
    if(!calm)snow(c,w,h,t,Math.min(112,Math.round(w/10)));
    const now=this.spell,age=now?t-now.at:99;
    const won=this.won===null?-1:t-this.won;
    if(won>=0)aurora(c,w,h,won);
    let pose=0;
    if(ultimate<.79&&now===this.special)pose=4;
    else if(age<.06)pose=1;
    else if(age<.40)pose=now.spell==='icicle'?2:3;
    else if(age<.50)pose=1;
    if(won>.51)pose=5;
    const rise=pose===5?size*(.1+.22*Math.sin(clamp((won-.51)/.90)*pi)):0;
    const reach=pose===2||pose===3;
    const hx=heroX+(reach?size*.056:pose===1&&!calm?-size*.025:0);
    const hy=ground-(calm?0:rise);
    const trace=clamp(Math.max(1-age*1.6,1-ultimate*.83));
    reflect(c,ground,()=>drawHero(c,hx,hy,size,clock,pose));
    shadow(c,heroX,ground,size*.48);
    glow(c,hx,hy-size*.52,size*.72,hue,.26+.18*trace);
    Vfx.floor(c,heroX,ground,size*(.52+trace*.13),clock,hue,.37+.56*trace);
    const fx=this.pulse;
    if(fx&&fx.type==='hurt'&&t-fx.at<.31&&!calm) {
      c.fillStyle='#ff415c27';c.fillRect(0,0,w,h);
    }
    drawHero(c,hx,hy,size,clock,pose);
    if(won>.51&&!calm)fragments(c,heroX,hy-size*.55,size,clamp((won-.51)/1.2),37,hue);
    if(reach||pose===4){
      const hands=pose===4?[[-.29,.95],[.2,.94]]:pose===2?[[.485,.624]]:[[.33,.895]];
      for(const [dx,dy] of hands){
        const x=hx+dx*size,y=hy-dy*size;
        glow(c,x,y,size*.274,hue,.89);
        seal(c,x,y,size*.152,clock*2.5,hue);
        glint(c,x,y,size*.092,clock*3);
      }
    }

    // Derive each runner's screen position from its position in the queue.
    // The front marker follows the very same anchor, also after a resize.
    const freezeBoss=g.boss && !g.finished && g.safeUntil>t && g.safeUntil>g.target.born+1;
    const units=g.units;
    for(let i=units.length-1;i>=0;i--){
      const u=units[i];
      const goal=i===0?(g.boss?.73:tall?.59:.565)-g.threat*(tall?.088:.14):(i===1?.751:.9)-g.threat*.08;
      const prior=this.live.get(u)??(i===0?goal:Math.min(.94,goal+.12));
      const position=calm?goal:goal+Math.max(0,Math.min(.16,prior-goal))*Math.exp(-dt*7.6);
      this.live.set(u,position);
      const x=w*position;
      const y=ground-(i===1?fullSize*(tall?.17:.082):i===2?fullSize*.018:0);
      const ratio=tall?(g.boss?.373:i?.17:.23):(g.boss?.295:i?.145:.17);
      const fh=Math.min(w*ratio,avail*(g.boss?.64:i?.45:.55));
      u.x=position;u.y=y/h;u.h=fh/h;
      const shooting=g.shot?.unit===u&&t-g.shot.start<.32;
      const pace=(t-u.born+i*.18)%2;
      const chase=prior-goal>.01||pace<1.12;
      const pose=freezeBoss?'frozen':shooting||g.threat>.78?'attack':chase?'walk':'idle';
      // Let the previous wave shatter before revealing the new sprites.
      // The next input marker stays live; another keystroke cancels the fade.
      c.save();
      if(!calm&&now?.removed?.length&&age<.76){
        c.globalAlpha=clamp((age-.43-i*.026)*4.2);
      }
      if(g.boss){
        glow(c,x,y-fh*.48,fh*1.16,freezeBoss?hue:'#ff498d',.44);
        seal(c,x,y-fh*.49,fh*.718,-clock*.25,freezeBoss?hue:'#ff85c1',.52);
      }
      reflect(c,y,()=>drawFoe(c,sources.foes,u.kind,pose,clock,x,y,fh));
      shadow(c,x,y,fh*.52);
      if(i===0){
        glow(c,x,y-fh*.44,fh*.84,'#ffd275',.31);
        Vfx.floor(c,x,y,fh*.57,-clock,g.boss?'#ff8db9':'#ffd473',.9);
        const badge=this.target;
        const center=Math.max(badge.offsetWidth/2+6,Math.min(w-badge.offsetWidth/2-6,x));
        badge.style.left=center+'px';
        badge.style.top=Math.max(top+badge.offsetHeight+12,y-fh-18)+'px';
      }
      drawFoe(c,sources.foes,u.kind,pose,clock,x,y,fh);
      if(freezeBoss)Vfx.freeze(c,x,y,fh,.22,hue);
      c.restore();
    }
    for(const u of this.live.keys()) if(!units.includes(u))this.live.delete(u);
    const wallX=heroX+size*(tall?.505:.58);
    if(g.shield){
      const block=fx?.type==='blocked'?clamp(1-(t-fx.at)*3.2):0;
      Vfx.guard(c,wallX,ground,size,clock,g.shield,block);
    }
    if(g.shot){
      const f=clamp((t-g.shot.start)/1.05),unit=g.shot.unit;
      const x0=(unit.x??.52)*w-(unit.h??.3)*h*.39;
      const y0=(unit.y??.85)*h-(unit.h??.3)*h*.62;
      const x=x0+((g.shield?wallX:heroX)-x0)*f;
      const y=y0+(ground-size*.55-y0)*f-size*.29*Math.sin(f*pi);
      glow(c,x,y,size*.28,'#ff6033');
      for(let i=0;i<8;i++)glow(c,x+i*size*.026,y+Math.sin(i+t*12)*size*.035,size*.09,'#71134e',1-i*.09);
      glow(c,x,y,size*.11,'#ffb938');glint(c,x,y,size*.107,t*6,'#fff3a7');
    }
    if(fx&&t-fx.at<.72)fragments(c,fx.type==='blocked'?wallX:heroX,ground-size*.55,size*.85,(t-fx.at)/.72,23,fx.type==='hurt'?'#ff9c5b':hue);
    // The model has already advanced. Use captured enemy anchors for the
    // impact, never the next letter's target or a recycled screen position.
    this.casts=this.casts.filter(a=>t-a.at<1.26);
    for(const a of this.casts){
      const d=t-a.at;
      const victims=a.removed||(a.unit?[a.unit]:[]);
      const spell=a.spell||a.type;
      const center=(a.unit?.x??(a.removed?.length?a.removed.reduce((s,u)=>s+(u.x??.71),0)/a.removed.length:.71))*w;
      const active=a===now;
      const reduced=calm||!active;
      const force=spell==='bomb'||spell==='storm';
      if(spell==='bomb'&&!calm)Vfx.blast(c,center,ground-size*.44,Math.min(h*.37,w*.235),d,hue);
      for(const [index,u] of victims.entries()){
        const x=(u.x??.56)*w,y=(u.y??.88)*h,r=(u.h??.35)*h;
        const v=d-.19-index*.042,defeated=a.defeat||a.removed;
        if(defeated&&v<.45&&(active||age<.15)){
          c.save();c.globalAlpha=clamp((.45-v)*6)*(active?1:clamp(1-age/.15));
          if(!calm&&v>0){
            const shift=a.removed?.17:.45;
            c.translate(-ease(v*4)*r*shift,-r*.095*Math.sin(v*7));
          }
          drawFoe(c,sources.foes,u.kind,v<0?'idle':'frozen',t,x,y,r);
          if(v>0)Vfx.freeze(c,x,y,r,v,hue);
          c.restore();
        }
        if(v>0&&v<.84){
          glow(c,x,y-r*.51,r*.74,hue,.81-v*3);
          if(!reduced||v<.54)fragments(c,x,y-r*.54,r*.82,(v-.048)/.76,reduced?8:force?29:19,hue);
          if(v<.39&&!calm){
            c.save();c.globalAlpha=clamp(1-v*2.6);
            arc(c,x,y-r*.48,r*.71*ease(v*2.6),'#ccffff',2);
            for(let j=0;j<6;j++){
              const a=j*pi/3+v;
              const rad=r*ease(v*4)*.58;
              glint(c,x+Math.sin(a)*rad,y-r*.51+Math.cos(a)*rad,r*.085,a);
            }
            c.restore();
          }
        }
        if(a.spell&&d<.31&&!calm){
          const high=a.spell!=='icicle';
          Vfx.bolt(c,heroX+size*(high?.38:.54),ground-size*(high?.89:.624),x,y-r*.52,r,d,hue);
        }
      }
      if(spell==='storm'&&!calm&&d<.72){
        for(let j=0;j<5;j++){
          const f=clamp((d-j*.052)*2.1),lift=Math.sin(f*pi);
          const x=heroX+size*.38;
          glint(c,x+(center-x)*f,ground-size*(.89-.43*f+.31*lift),
                size*.057*lift,t*2,'#ffec87');
        }
      }
      if((spell==='blizzard'||spell==='storm')&&!calm&&d<.81){
        const rad=a.removed||spell==='storm'?Math.min(w*.232,size*1.07):size*.58;
        Vfx.spiral(c,center,ground-size*.41,rad,d,hue,spell==='storm');
      }
    }
    if(!calm){
      flakes(c,w,h,t);
      if(cameo)Vfx.inset(c,sources.cutins,this.special.type,ultimate,y0,width);
    }
  }
}
