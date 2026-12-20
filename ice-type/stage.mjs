import {Foes} from './foes.mjs?v=band1';
import {Vfx} from './magic.mjs?v=motion1';
import {Motion} from './motion.mjs?v=magic1';
import {Sorcery} from './sorcery.mjs?v=magic1';
import {Boss} from './boss.mjs?v=boss1';
import {Shatter} from './break.mjs?v=motion1';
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
  await Promise.all(['hero','yuki','cutins','yuki-cast','yuki-sky','spell-gems','yuki-spells-1','yuki-spells-2',stage.band[0].art,stage.bg,stage.rival.art].map(key=>loadArt(key).decode().catch(error=>{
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

// Keep a screen-independent snapshot: combat dequeues the defeated unit on
// the keypress, but its drawings live on through recoil and crystallisation.
function subject(u,i,boss){
  return {id:u.id,kind:u.kind,member:u.member,rival:u.rival,born:u.born,x:u.x??(boss?.73:.565+i*.16),y:u.y??.88,
    h:u.h??(boss?.44:.32),pose:u.pose||'walk'};
}
const actor=(c,u,pose,t,x,y,h)=>
  u.rival?Boss.actor(c,sources[u.rival.art],u,pose,t,x,y,h,calm):
  Foes.actor(c,sources[u.member.art],u,pose,t,x,y,h,calm);

export class Stage {
  constructor(canvas,target,game,charm,notify=()=>{}){
    this.c=canvas.getContext('2d',{alpha:false});
    this.target=target;
    this.header=document.querySelector('header');
    this.arena=target.parentElement;
    this.line=this.arena.querySelector('#yuki-line');
    this.game=game;
    this.notify=notify;
    this.live=new Map();
    this.casts=[];
    this.spell=null;
    this.pulse=null;
    this.won=null;
    this.hue=colors[charm]||'#82ffff';
    this.room=0;
    this.frameWidth=0;
    this.response=null;
  }
  event(type,data){
    const g=this.game,t=g.time;
    if(['cast','bomb','blizzard','wall'].includes(type)){
      const a=Motion.action(type,data,t,this.spell,calm);
      const targets=data?.unit?[data.unit]:data?.boss?[g.target]:data?.removed||[];
      a.victims=targets.map((u,i)=>subject(u,i,g.boss));
      if(data?.unit?.member)a.reply=!g.shot&&!calm&&t>=g.safeUntil;
      // Fast typists can complete a word before the opening move lands.
      // Let their final spell intercept it visually without delaying input
      // or leaving an active damage window after the winning key.
      if(a.power===2&&!calm&&(g.opening||g.shot)){
        a.counter={fresh:g.opening,progress:g.opening?0:clamp((t-g.shot.start)/g.shot.duration)};
        if(g.opening)a.cues.unshift([.086,'counter']);
      }
      a.focus=a.victims.length?a.victims.reduce((sum,u)=>sum+u.x,0)/a.victims.length:.34;
      a.source=Motion.pose(a,t+a.release+.0001,calm,-1).palms[0];
      this.spell=a;
      this.casts.push(a);
      if(this.casts.length>9)this.casts.shift();
      if(type!=='cast')this.special=a;
      if(data?.boss)this.response=a;
    }else if(type==='throw'&&data.member){
      // An airborne spell keeps the cast position even if its owner is
      // knocked out before it reaches the player.
      this.launcher=subject(data,0,false);
    }else if(['blocked','parried','hurt','rescue'].includes(type))this.pulse={type,at:t};
    else if(type==='win')this.won=t;
  }
  render(dt){
    const {c,game:g,spell:now}=this,[w,h]=resize(c);
    const hue=now?.magic&&g.time-now.at<now.impact+.28?now.magic.color:this.hue;
    if(w<2||h<2)return;
    const t=g.time,top=this.header.offsetHeight;
    const ground=h*.88,avail=Math.max(1,ground-top);
    const tall=w<h*1.1;
    const lineHeight=this.line.hidden?0:this.line.offsetHeight;
    const fullSize=Math.min(w*(tall?.37:.287),avail*.76,Math.max(avail*.52,avail-21-lineHeight));
    const heroX=w*(tall?.21:.184);
    const ultimate=this.special?t-this.special.at:99;
    const cameo=!calm&&ultimate<1.26&&this.won===null;
    const width=Math.min(w*(tall?.52:.38),avail*.862);
    const high=width*.318,gap=ground-top-fullSize;
    const y0=top+Math.max(9,(gap-high)*.42);
    const bottom=Math.max(y0+high-3,ground-fullSize-lineHeight-8);
    const sizeLimit=(ground-bottom-lineHeight-6)/1.15;
    const zoom=cameo?clamp(Math.min(ultimate*6.25,(1.26-ultimate)*4.7)):0;
    const age=now?t-now.at:99,won=this.won===null?-1:t-this.won;
    // Leave room for a jump below the speech balloon. Never move the HUD.
    const jump=now?.air&&!calm?clamp(Math.min(age*5,(.95-age)*5)):0;
    const room=fullSize*(1-.106*jump);
    const wanted=room+(Math.max(fullSize*.46,Math.min(room,sizeLimit))-room)*zoom*zoom*(3-2*zoom);
    this.room=this.room&&!calm&&this.frameWidth===w?this.room+(wanted-this.room)*(1-Math.exp(-dt*27)):wanted;
    this.frameWidth=w;
    const size=Math.min(fullSize*1.06,this.room);
    const css=this.arena.style;
    const head=Math.round(ground-fullSize)+'px';
    if(css.getPropertyValue('--hero-top')!==head)css.setProperty('--hero-top',head);
    if(cameo)css.setProperty('--portrait-end',Math.round(bottom)+'px');
    this.arena.classList.toggle('casting',cameo);
    const clock=calm?0:t;
    const cam=Motion.camera(now,t,calm,w,h,now?.focus??.55);
    c.save();
    c.translate(cam.x,cam.y);c.scale(cam.z,cam.z);
    town(c,sources[g.stage.bg],g.stage.bg,w,h,clock,g.boss);
    if(!calm)snow(c,w,h,t,Math.min(112,Math.round(w/10)));
    if(now)Motion.rays(c,w,h,w*now.focus,ground-fullSize*.37,cam);
    if(won>.73&&g.stage.rival.pattern==='prism')aurora(c,w,h,(won-.73)*1.38);
    const pose=Motion.pose(now,t,calm,won);
    const pulse=this.pulse,elapsed=pulse?t-pulse.at:99;
    const hurt=pulse?.type==='hurt'&&elapsed<.33&&!calm;
    const hx=heroX-(hurt?size*.065*Math.sin(elapsed/.33*pi):0);
    const trace=clamp(Math.max(1-age*1.29,1-ultimate*.82));
    // Reuse the exact cel on the ice rather than independently advancing it.
    reflect(c,ground,()=>Motion.hero(c,sources,pose,hx,ground,size));
    shadow(c,heroX,ground,size*(.48-.35*pose.lift));
    glow(c,hx,ground-size*.52,size*.72,hue,.24+.2*trace);
    Vfx.floor(c,heroX,ground,size*(.52+trace*.13),clock,hue,.37+.56*trace);
    if(hurt){
      c.fillStyle='#ff415c20';c.fillRect(0,0,w,h);
    }
    Motion.hero(c,sources,pose,hx,ground,size);
    if(now&&age<now.release+.24)Motion.charge(c,pose,now,age,hx,ground,size,hue,calm);
    if(won>1.16&&!calm)fragments(c,heroX,ground-size*.55,size,clamp((won-1.16)/.91),34,hue);
    const units=g.units;
    const freezeBoss=g.boss&&!g.finished&&g.safeUntil>t&&this.response&&t-this.response.at>=this.response.impact;
    for(let i=units.length-1;i>=0;i--){
      const u=units[i];
      const goal=g.boss?.724-g.threat*.039:i===0?(tall?.59:.565)-g.threat*(tall?.026:.059):(i===1?.751:.9)-g.threat*.08;
      const single=now?.breaks&&now.power===0&&!g.boss&&!now.rapid;
      const arrive=single&&u.born===now.at&&i===2;
      const prior=this.live.get(u)??(arrive?1.09:i===0?goal:Math.min(.964,goal+.12));
      // Let the outgoing runner clear the lane before the next footfall.
      // When typing quickly the letter stays actionable throughout.
      const hold=!calm&&single&&now.focus<.66&&age<now.impact+.466;
      const delta=Math.max(-.15,Math.min(.198,prior-goal));
      // Chains, springs and ribbons must stay attached to the release cel.
      const firing=!g.boss&&g.shot?.unit===u;
      const stride=firing?prior:calm?goal:hold?prior:goal+delta*Math.exp(-dt*7.8);
      const position=i===0?Math.min(.768,stride):stride;
      this.live.set(u,position);
      const x=w*position;
      const y=ground-(i===1?fullSize*(tall?.17:.082):i===2?fullSize*.018:0);
      const ratio=tall?(g.boss?.322:i?.17:.23):(g.boss?.283:i?.145:.17);
      const fh=Math.min(w*ratio,avail*(g.boss?.622:i?.45:.55));
      const shooting=g.shot?.unit===u;
      const charging=g.opening?t-u.born>.565:g.threat>.79&&!g.shot;
      const chase=(!hold&&prior-goal>.01)||(t-u.born+i*.18)%2<1.12;
      const v=now&&!now.breaks&&now.victims[0]?.id===u.id?age-now.impact:-1;
      const frozen=freezeBoss;
      const reacting=v>=0&&v<.235;
      const step=reacting?'hit':frozen?'frozen':
        g.boss?(shooting?'attack':charging?'charge':'idle'):shooting?'attack':i===0&&charging?'charge':chase?'walk':'idle';
      const recoil=reacting&&!calm?Math.sin(pi*v/.235)*fh*.086:0;
      const fx=x+recoil,fy=y-recoil*.48;
      u.x=position;u.y=y/h;u.h=fh/h;u.pose=step;
      c.save();
      if(!calm&&now?.breaks&&now.power===1)c.globalAlpha=clamp((age-now.split+.04-i*.035)*4.7);
      else if(!calm&&g.boss&&now?.breaks)c.globalAlpha=clamp((age-now.impact-.03)*3.7);
      if(g.boss){
        glow(c,fx,fy-fh*.48,fh*1.16,frozen?hue:u.rival.hue,.44);
        seal(c,fx,fy-fh*.49,fh*.718,-clock*.25,frozen?hue:u.rival.hue,.52);
      }
      reflect(c,y,()=>actor(c,u,step,clock,fx,fy,fh));
      shadow(c,x,y,fh*.52);
      if(i===0){
        glow(c,x,y-fh*.44,fh*.84,u.member?.hue||'#ffd275',.31);
        Vfx.floor(c,x,y,fh*.57,-clock,g.boss?u.rival.hue:'#ffd473',.9);
        const badge=this.target;
        const left=Math.max(badge.offsetWidth/2+6,Math.min(w-badge.offsetWidth/2-6,x*cam.z+cam.x));
        const labelY=Math.max(top+badge.offsetHeight+12,(y-fh)*cam.z+cam.y-18);
        badge.style.left=left+'px';badge.style.top=labelY+'px';
      }
      actor(c,u,step,clock,fx,fy,fh);
      if(frozen)Vfx.freeze(c,fx,fy,fh,Math.min(.22,t-this.response.at-this.response.impact),hue);
      c.restore();
    }
    for(const u of this.live.keys())if(!units.includes(u))this.live.delete(u);
    const wallX=heroX+size*(tall?.505:.58);
    const parry=pulse?.type==='parried',deflected=parry||pulse?.type==='blocked';
    const auto=g.shot?.opening;
    if(g.shield||auto||deflected&&elapsed<.26){
      const block=deflected?clamp(1-elapsed*3.2):0;
      const build=calm?1:g.shield&&this.special?.wall?ease(ultimate/.27):
        g.shield?1:auto?ease((t-g.shot.start)/.29):clamp(1-elapsed/.26);
      if(build>0)Vfx.guard(c,wallX,ground,size*build,clock,auto?2:g.shield||1,block);
    }
    if(g.shot&&g.boss){
      Boss.attack(c,g.shot,t,w,h,ground,size,g.shield||auto?wallX:heroX,calm);
    }else if(g.shot){
      const f=clamp((t-g.shot.start)/g.shot.duration);
      Foes.shot(c,this.launcher,w,h,ground,g.shield?wallX:heroX,ground-size*.53,f,calm);
    }
    if(elapsed<.72)fragments(c,deflected?wallX:heroX,ground-size*.55,size*.85,elapsed/.72,calm?5:23,pulse.type==='hurt'?'#ff9c5b':hue);
    this.casts=this.casts.filter(a=>t-a.at<(a.power===2?2.43:a.split+.89));
    // Newer hits have priority on fast runs. Finish the previous fracture
    // without stacking a crowd of opaque sprites on the next prompt.
    for(const [j,a] of this.casts.entries()){
      const d=t-a.at;
      const behind=this.casts.length-j-1;
      if(behind>3)continue;
      if(behind<2)Motion.audio(a,d,this.notify);
      const center=a.focus*w;
      const clearing=g.boss&&a.victims.length&&!a.victims[0].rival;
      const fade=(behind?clamp(1.1-behind*.27-age*1.56):1)*
        (clearing?clamp(1-(d-a.impact)*2.45):1);
      if(!fade)continue;
      c.save();c.globalAlpha=fade;
      const storm=a.kind==='storm',bomb=a.kind==='bomb';
      if(bomb&&!calm&&d>=a.release){
        Vfx.blast(c,center,ground-size*.44,Math.min(h*.37,w*.235),d-a.release,hue);
      }
      for(const [index,u] of a.victims.entries()){
        const x=u.x*w,y=u.y*h,r=Math.min(u.h*h,w*(u.kind===3?.38:.23));
        const stagger=index*.05;
        const v=d-a.impact-stagger;
        const split=a.split-a.impact;
        const broken=v-split;
        if(a.power===2){
          if(v<0)shadow(c,x,y,r*.5);
          if(a.counter&&v<0){
            const {fresh,progress}=a.counter;
            const elapsed=d-(fresh?.086:0);
            const rival=sources[u.rival.art];
            Boss.actor(c,rival,{...u,born:t-2},elapsed<0?'charge':'attack',clock,x,y,r,false);
            if(elapsed>=0){
              const pct=progress+(1-progress)*clamp(elapsed/(a.impact-(fresh?.086:0)))*.69;
              c.save();c.globalAlpha*=clamp(-v/.115);
              Boss.attack(c,{unit:{...u,h:r/h},start:t-pct,duration:1},t,w,h,ground,size,heroX,false);
              c.restore();
            }
          }else Boss.defeat(c,sources[u.rival.art],u,x,y,r,v,clock,calm);
        }else if(a.breaks&&u.member){
          const img=sources[u.member.art];
          if(v<0){
            shadow(c,x,y,r*.5);
            Foes.counter(c,img,u,clock,x,y,r,heroX+a.source[0]*size,a,d,calm);
          }else{
            const end=Foes.defeat(c,img,u,x,y,r,v,w-x,a,calm);
            if(a.power&&!calm&&broken>=0&&broken<.8)
              Shatter.draw(c,end.x,end.y,end.size,broken,u.member.hue,a.power,u.id);
          }
        }
        if(a.magic)Sorcery.cast(c,sources['spell-gems'],a,d-stagger,
          heroX+a.source[0]*size,ground+a.source[1]*size,x,y-r*.49,Math.min(size,r*1.46),ground,top,calm);
        if(!calm){
          if(v>=0&&v<.25)Motion.strike(c,x,y,r,v,a.power,a.magic?.color||hue);
          if(!a.wall&&!a.magic&&d>=a.release&&v<.13){
            Motion.lance(c,heroX+a.source[0]*size,ground+a.source[1]*size,x,y-r*.49,r,
              a,d-stagger,hue);
          }
        }
      }
      if(storm&&!calm&&d>a.release){
        for(let k=0;k<5;k++){
          const f=clamp((d-a.release-k*.04)*2.65),lift=Math.sin(f*pi);
          const x=heroX+size*a.source[0];
          glint(c,x+(center-x)*f,ground+size*(a.source[1]*(1-f)-.43*f-.23*lift),
                size*.057*lift,t*2,'#ffec87');
        }
      }
      if(!a.magic&&a.power!==2&&(a.kind==='blizzard'||storm)&&!calm&&d>a.release&&d<a.release+.81){
        const rad=a.power||storm?Math.min(w*.232,fullSize*1.07):size*.58;
        Vfx.spiral(c,center,ground-fullSize*.41,rad,d-a.release,hue,storm);
      }
      c.restore();
    }
    c.restore();
    if(!calm){
      flakes(c,w,h,t);
      if(cameo)Vfx.inset(c,sources.cutins,this.special.kind,ultimate,y0,width);
    }
  }
}
