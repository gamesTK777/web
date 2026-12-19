import {drawFoe} from './foes.mjs';

const pi=Math.PI, tau=pi*2;
const clamp=v=>Math.min(1,Math.max(0,v));
const ease=v=>1-(1-clamp(v))**3;
const seed=n=>{const a=Math.sin(n*2.217+8)*2544.23;return a-Math.floor(a);};
export const colors=['#79ffe0','#ffad73','#84c6ff','#bba3ff','#ff98d6','#ffe071'];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const compactScreen=matchMedia('(max-aspect-ratio:6/5)');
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
  await Promise.all(['hero','foes','yuki',stage.bg].map(key=>loadArt(key).decode().catch(error=>{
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
function poly(c,pts,color){
  c.beginPath();c.moveTo(pts[0],pts[1]);
  for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
  c.closePath();c.fillStyle=color;c.fill();
}
function glow(c,x,y,r,color,fade=1){
  if(r<=0 || fade<=0)return;
  c.save();c.globalAlpha*=clamp(fade);
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,color+'00');
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore();
}
function glint(c,x,y,r,a=0,hue='white'){
  c.save();c.translate(x,y);c.rotate(a);
  poly(c,[0,-r,r*.14,-r*.14,r*.74,0,r*.12,r*.16,0,r,-r*.12,r*.16,-r*.74,0,-r*.14,-r*.14],hue);
  c.restore();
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
  if(calm)return;
  snow(c,w,h,t,Math.round(Math.min(w/7,200)));
  for(let i=0;i<12;i++){
    const u=(i/12+t*.16)%1;
    const x=w*(.1+u*.49),y=h*(.73-.19*u+Math.sin(u*5+i)*.054);
    glint(c,x,y,12*Math.sin(u*pi)**4,pi*u,'#dcffff');
  }
}
function shadow(c,x,y,r){
  c.save();c.translate(x,y);c.scale(1,.17);glow(c,0,0,r,'#061747');c.restore();
}
function arc(c,x,y,r,color,l,start=0,end=tau){
  c.strokeStyle=color;c.lineWidth=l;c.beginPath();c.arc(x,y,r,start,end);c.stroke();
}
function rune(c,x,y,r,spin,hue){
  c.save();c.translate(x,y);c.rotate(spin);
  arc(c,0,0,r,'#ffffffbd',1.4);arc(c,0,0,r*.89,hue,2.6);
  for(let i=0;i<6;i++){
    c.rotate(pi/3);
    c.beginPath();c.moveTo(0,-r);c.lineTo(.866*r,r/2);c.strokeStyle=hue;c.lineWidth=1;c.stroke();
    glint(c,0,-r,r*.17,0);
  }
  c.restore();
}
// A faceted shard, from its base along its local negative Y axis.
function crystal(c,x,y,angle,len,wide,hue='#a6faff'){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(wide,len);
  poly(c,[0,-1,.89,-.35,.6,-.08,0,0,-.85,-.12,-1,-.34],'#165ce7');
  poly(c,[0,-1,-1,-.34,-.14,-.24,.08,-.51],hue);
  poly(c,[0,-1,.89,-.35,.08,-.51],'#f7ffff');
  poly(c,[.08,-.51,.89,-.35,-.14,-.24],'#3ea7ff');
  poly(c,[-1,-.34,-.14,-.24,0,0,-.85,-.12],'#b2edff');
  poly(c,[.89,-.35,.6,-.08,0,0],hue);
  poly(c,[-.25,-.42,0,-1,-.05,-.48],'#fff');
  c.restore();
}
function fragments(c,x,y,r,u,count,hue){
  if(u<=0||u>=1)return;
  c.save();c.globalAlpha*=clamp((1-u)*2.3);
  for(let i=0;i<count;i++){
    const a=2.4*i,v=seed(i+3);
    const px=x+Math.cos(a)*r*(.4+v)*ease(u);
    const py=y+r*((Math.sin(a)*.61-.3)*(v+.39)*ease(u)+u*u*.67);
    const size=r*(1-u)*(.03+v*.14);
    if(i%3)glint(c,px,py,size,u*6+a,i%2?hue:'#fff');
    else crystal(c,px,py,a+u*9,size*1.8,size*.24,hue);
  }
  c.restore();
}
function swirl(c,x,y,r,age,power,hue){
  c.save();c.translate(x,y);c.globalAlpha*=power;
  c.scale(1,.25);
  for(let k=0;k<6;k++){
    const a=age*(6+k)+k*2.4;
    const s=r*(.58+.48*Math.sin(k*3+age*3)**2);
    const lift=r*(1.7-k*.61);
    arc(c,0,lift,s,k%2?hue:'#fff',r*(.02+k*.015),a,a+pi*1.32);
    arc(c,0,lift,s*.96,'#70cbff',r*.019,a-1,a+1);
  }
  c.restore();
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
    const t=g.time,top=document.querySelector('header').offsetHeight;
    const ground=h*.88,avail=Math.max(1,ground-top);
    const size=Math.min(w*.287,avail*.76),heroX=w*.184;
    const img=sources[g.stage.bg];
    const cover=Math.max(w/img.width,h/img.height)*1.04;
    const room=img.width*cover-w;
    const pan=(g.stage.index%2===0?.28:.7)+(calm?0:.055*Math.sin(.19*t));
    const bh=img.height*cover;
    c.drawImage(img,-room*pan,(h-bh)*.78,img.width*cover,bh);
    const dusk=c.createLinearGradient(0,0,0,h);
    dusk.addColorStop(0,'#0710343a');dusk.addColorStop(.56,'#1b2c655a');dusk.addColorStop(.9,'#14347330');dusk.addColorStop(1,'#0518458f');
    c.fillStyle=dusk;c.fillRect(0,0,w,h);
    if(g.boss){
      c.fillStyle='#24115d4a';c.fillRect(0,0,w,h);
      glow(c,w*.73,ground-size*.51,size*1.5,'#ff6992',.37);
    }
    if(!calm)snow(c,w,h,t,98);
    const now=this.spell,age=now?t-now.at:99;
    const ultimate=this.special?t-this.special.at:99;
    const won=this.won===null?-1:t-this.won;
    if(won>=0)aurora(c,w,h,won);
    let pose=0;
    if(ultimate<.79)pose=4;
    else if(age<.06)pose=1;
    else if(age<.40)pose=now.spell==='icicle'?2:3;
    else if(age<.50)pose=1;
    if(won>.51)pose=5;
    const rise=pose===5?size*(.1+.22*Math.sin(clamp((won-.51)/.90)*pi)):0;
    const hx=heroX+(pose===2||pose===3?size*.056:0);
    const hy=ground-rise;
    const handX=heroX+size*.49,handY=ground-size*.615;
    shadow(c,heroX,ground,size*.47);
    glow(c,hx,hy-size*.52,size*.72,hue,.38);
    if(age<.5||ultimate<.9){
      c.save();c.translate(heroX,ground);c.scale(1,.21);
      rune(c,0,0,size*.54,t*1.5,hue);c.restore();
    }
    const fx=this.pulse;
    if(fx&&fx.type==='hurt'&&t-fx.at<.31&&!calm) {
      c.fillStyle='#ff415c27';c.fillRect(0,0,w,h);
    }
    drawHero(c,hx,hy,size,t,pose);
    if(won>.51)fragments(c,heroX,hy-size*.55,size,clamp((won-.51)/1.2),45,hue);
    if(age<.4) {
      const ax=pose===2?handX:hx+size*.34,ay=pose===2?handY:hy-size*.89;
      glow(c,ax,ay,size*.36,hue);rune(c,ax,ay,size*.17,t*5,hue);glint(c,ax,ay,size*.17,t*6);
    }

    // Derive each runner's screen position from its position in the queue.
    // The front marker follows the very same anchor, also after a resize.
    const freezeBoss=g.boss && !g.finished && g.safeUntil>t && g.safeUntil>g.target.born+1;
    const units=g.units;
    for(let i=units.length-1;i>=0;i--){
      const u=units[i];
      const goal=i===0?(g.boss?.73:.565)-g.threat*.14:(i===1?.738:.892)-g.threat*.08;
      const prior=this.live.get(u)??(i===0?goal:Math.min(.94,goal+.12));
      const position=calm?goal:goal+Math.max(0,Math.min(.16,prior-goal))*Math.exp(-dt*7.6);
      this.live.set(u,position);
      const x=w*position;
      const y=ground-(i===1?size*.082:i===2?size*.018:0);
      const fh=Math.min(w*(g.boss?.295:i?.145:.17),avail*(g.boss?.64:i?.45:.55));
      u.x=position;u.y=y/h;u.h=fh/h;
      const shooting=g.shot?.unit===u&&t-g.shot.start<.32;
      const pace=(t-u.born+i*.18)%2;
      const chase=prior-goal>.01||pace<1.12;
      const pose=freezeBoss?'frozen':shooting||g.threat>.78?'attack':chase?'walk':'idle';
      shadow(c,x,y,fh*.52);
      if(i===0){
        glow(c,x,y-fh*.44,fh*.84,'#ffd275',.4);
        c.save();c.translate(x,y);c.scale(1,.2);
        arc(c,0,0,fh*.44,'#fffaaf',3);c.restore();
        const badge=this.target;
        const center=Math.max(badge.offsetWidth/2+6,Math.min(w-badge.offsetWidth/2-6,x));
        badge.style.left=center+'px';
        badge.style.top=Math.max(top+badge.offsetHeight+12,y-fh-18)+'px';
      }
      c.save();
      if(i)c.globalAlpha=.9;
      drawFoe(c,sources.foes,u.kind,pose,calm?0:t,x,y,fh);
      c.restore();
      if(freezeBoss)glow(c,x,y-fh*.45,fh*.74,hue,.63);
    }
    for(const u of this.live.keys()) if(!units.includes(u))this.live.delete(u);
    const wallX=heroX+size*.58;
    if(g.shield){
      for(let i=-2;i<3;i++){
        const len=size*(1.07-Math.abs(i)*.165);
        c.save();c.globalAlpha=.83;
        crystal(c,wallX+i*size*.033,ground,-.14+i*.105,len,size*.063);
        c.restore();
      }
      glow(c,wallX,ground-size*.55,size*.3,'#63f5ff',.52);
      for(let i=0;i<g.shield;i++)glint(c,wallX+i*15,ground-size*1.08,10);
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
    this.casts=this.casts.filter(a=>t-a.at<1.52);
    for(const a of this.casts){
      const d=t-a.at;
      const victims=a.removed||(a.unit?[a.unit]:[]);
      for(const u of victims) {
        const x=(u.x??.56)*w,y=(u.y??.88)*h,r=(u.h??.35)*h;
        const v=d-.17;
        if((a.defeat||a.removed)&&v<.43){
          c.save();c.globalAlpha=clamp((.42-v)*5);
          // Keep the frozen enemy clear of the next runner.
          if(!calm&&v>0)c.translate(-ease(v*3)*r*.43,-r*.13*Math.sin(v*7));
          drawFoe(c,sources.foes,u.kind,v<0?'idle':'frozen',t,x,y,r);
          if(v>0) {
            c.globalAlpha*=.75;
            for(let j=-2;j<=2;j++)crystal(c,x+j*r*.096,y,j*.19,r*(1.14-.18*Math.abs(j))*ease(v*8),r*.19,hue);
          }
          c.restore();
        }
        if(v>0){
          glow(c,x,y-r*.5,r*.9,'#c9ffff',1-v*3);
          fragments(c,x,y-r*.54,r*.83,(v-.06)/.67,calm?6:26,hue);
          if(v<.47) {
            c.save();c.globalAlpha=clamp(1-v*2.2);
            arc(c,x,y-r*.48,r*.83*ease(v*2.1),'#e4ffff',4);c.restore();
          }
        }
        if(a.spell==='icicle'&&d<.29){
          const dx=x-handX,dy=y-r*.52-handY;
          const f=clamp((d-.025)*6.2);
          c.save();c.globalAlpha=clamp((.29-d)*10);c.translate(handX,handY);c.rotate(Math.atan2(dy,dx));
          const ray=Math.hypot(dx,dy)*f;
          const b=c.createLinearGradient(0,0,Math.max(ray,1),0);b.addColorStop(0,'#3bddff00');b.addColorStop(1,'#c5ffff');
          poly(c,[0,0,ray,-r*.07,ray,r*.07],b);
          crystal(c,ray-r*.37,-r*.01,pi/2,r*.54,r*.072,hue);
          for(let k=0;k<6;k++)glint(c,ray*seed(k),(seed(k+15)-.5)*r*.28,r*.065,t*3);
          c.restore();
        }
      }
      const spell=a.spell||a.type;
      const x=(a.unit?.x??.71)*w;
      if(spell==='storm'&&d<1&&!calm){
        // A chain of five sparkling stars arcs from Yuki to the frozen target.
        for(let i=0;i<5;i++){
          const u=clamp((d-.055*i)*1.6);
          const lift=Math.sin(u*pi);
          glint(c,handX+(x-handX)*u,handY+size*(.22*u-.32*lift),
            size*.103*lift,u*pi,i%2?hue:'#ffef84');
        }
      }
      if((spell==='blizzard'||spell==='storm')&&d<.72) {
        const rad=a.removed||spell==='storm'?Math.min(w*.28,size*1.36):size*.63;
        const value=clamp(Math.sin(d/.72*pi)*1.4);
        swirl(c,x,ground-size*.43,rad,d,value,hue);
        if(!calm)for(let j=0;j<14;j++){
          const f=(j*.28+d*2)%1;
          glint(c,x+Math.cos(j*12+d*14)*rad,ground-size*f*1.28,rad*.056*value,d*5);
        }
        if(spell==='storm') for(let k=-2;k<3;k++)crystal(c,x+k*rad*.32,ground-size*(1-clamp((d-.055*Math.abs(k))*4)),2.86,size*.49*value,size*.062,hue);
      }
      if(spell==='bomb'&&d<1.1){
        const u=.5* (1-Math.cos(pi*d/1.1*2));
        const rad=Math.min(h*.41,w*.23);
        glow(c,x,h*.59,w*.53,'#80eeff',u);
        c.save();c.globalAlpha*=clamp((1.1-d)*3);
        rune(c,x,h*.59,rad*ease(3*d),d*2,'#fff');c.restore();
        fragments(c,x,h*.59,w*.47,d/1.1,calm?12:92,'#e7ffff');
      }
    }
    if(ultimate<1.3&&!calm&&won<0) {
      // Diagonal anime cut-in on the caster's side, clear of the next prompt.
      const f=clamp(Math.min(ultimate*9,(1.3-ultimate)*6));
      const aw=w*.43,ah=Math.min(h*.32,w*.19);
      const underLine=compactScreen.matches&&ground-size-top<ah+Math.max(68,w*.15);
      c.save();c.translate((f-1)*aw,underLine?ground-size:top+9);c.globalAlpha=f;
      poly(c,[0,ah*.13,aw,0,aw*.81,ah*.79,0,ah],hue);
      c.clip();c.drawImage(sources.hero,898,95,637,306,0,-ah*.2,aw,ah*1.25);
      c.restore();
    }
  }
}
