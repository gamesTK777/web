import { sentinel } from './sentinel.mjs';
import { star } from './star.mjs';

const art = ['roof','glass','spire'].map(name=>{
  const img = new Image();
  img.src = new URL('./art/'+name+'.webp',import.meta.url);
  return img;
});
const portrait = new Image();
portrait.src=new URL('./art/cover.webp',import.meta.url);
const rim = ['#ff7357','#91efff','#ffcf52'];
const white = '#fffadf', ink = '#111016';
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = n => Math.max(0,Math.min(1,n));
const frac = x => x-Math.floor(x);
function line(c, x, y, endX, endY, color, width){
  c.strokeStyle=color;
  c.lineWidth=width;
  c.beginPath(); c.moveTo(x,y); c.lineTo(endX,endY); c.stroke();
}
function burst(c,x,y,size,spin) {
  c.save();
  c.translate(x,y); c.rotate(spin);
  const glow = c.createRadialGradient(0,0,1,0,0,Math.max(2,size));
  glow.addColorStop(0,'#fffbd5'); glow.addColorStop(.2,'#ffc542c9'); glow.addColorStop(1,'#ff483600');
  c.fillStyle=glow;
  c.fillRect(-size,-size,size*2,size*2);
  c.scale(size,size);
  for(let i=0;i<10;i++) {
    c.rotate(.62832);
    c.beginPath(); c.moveTo(0,-.11); c.lineTo(i%3===0 ? 1.7 : .52,0); c.lineTo(0,.11);
    c.fillStyle=i%2 ? '#ffeb6a' : white;
    c.fill();
  }
  c.restore();
}

// A diagonal comic panel cuts through the action without covering the typing line.
function closeUp(c,w,h,age) {
  if (!portrait.naturalWidth || age>.64) return;
  const amount = Math.min(clamp(age/.095),clamp((.64-age)/.2));
  const span = Math.min(.64*w,h*2.2);
  const top = .05*h, bottom = top + Math.min(.39*h,span*.34);
  const edge = amount*(span+30);
  c.save();
  c.translate(edge-span-30,0);
  c.beginPath(); c.moveTo(-20,top+22); c.lineTo(span,top-20);
  c.lineTo(span*.83,bottom-6); c.lineTo(-20,bottom+36); c.closePath();
  c.lineWidth=13; c.strokeStyle=ink; c.stroke();
  c.lineWidth=5; c.strokeStyle=white; c.stroke();
  c.clip();
  c.fillStyle='#da1828'; c.fillRect(-20,0,span+30,h);
  const width = span*3.04;
  c.drawImage(portrait, (.46-.11*age)*span-width*.758, (top+bottom)/2-width*.123, width,width/2);
  for(let i=0;i<18;i++){
    const x=span*frac(i*.622+age*.89), y=top+frac(i*.27)*(bottom-top);
    if (x<span*.26 || x>span*.56) line(c,x,y,x+span*.29,y-14,i%3===0?ink:white,i%3+1);
  }
  c.restore();
}

export class Action {
  constructor(canvas) {
    this.canvas=canvas;
    this.c=canvas.getContext('2d',{alpha:false});
    this.frame = now => {
      const dt=Math.min(.05,Math.max(0,(now-this.last)/1000));
      this.last=now;
      this.tick(dt);
      this.raf=requestAnimationFrame(this.frame);
    };
  }
  resize() {
    const {clientWidth:w,clientHeight:h}=this.canvas;
    const ratio=Math.min(2,devicePixelRatio||1,2400/Math.max(1,w));
    this.w=Math.max(1,w); this.h=Math.max(1,h);
    this.s=Math.min(this.w/600,this.h/356);
    this.canvas.width=Math.round(this.w*ratio);
    this.canvas.height=Math.round(this.h*ratio);
    this.c.setTransform(ratio,0,0,ratio,0,0);
  }
  pause() { cancelAnimationFrame(this.raf); }
  resume() {
    this.pause();
    this.last=performance.now();
    this.raf=requestAnimationFrame(this.frame);
  }
  start() {
    this.t=0; this.stage=0; this.distance=0; this.phase=0; this.recoil=0;
    this.moves=[]; this.pieces=[]; this.flashes=[]; this.cuts=[]; this.shake=0;
    this.run=0; this.dash=0; this.foe=null; this.cutAge=1;
    this.resize();
    this.resume();
  }
  target(stage,index,boss) {
    if (stage!==this.stage && !reduce.matches) this.cuts.push({from:this.stage,age:0});
    this.stage=stage;
    this.foe={stage,index,boss,age:this.t===0 ? 1 : 0,damage:0,recoil:0};
    this.pose=index;
  }
  coords() {
    const {w,h,s,foe}=this;
    const y=h*.89;
    const narrow = w<h*1.33;
    const x=w*(narrow ? .185 : .225) + s*this.dash*14;
    const size = s * (this.foe?.boss ? 1.33 : .94);
    const time=reduce.matches ? 0 : this.t;
    const dx = foe && !reduce.matches ? (1-clamp(foe.age/.32))**2 * .10*w : 0;
    const tx = Math.min(w-102*size-6,w*(narrow ? .74 : .75)+dx+s*(12*Math.cos(time*1.56)+(foe?.recoil || 0)*10));
    const altitude = [169,211,130,192,146,177][foe?.index||0];
    const ty = Math.max(size*86, Math.min(y-s*altitude, h*.51) + s*(10*Math.sin(time*2.8)));
    return {x,y,tx,ty,size};
  }
  shoot(damage, final, chain) {
    if (!this.foe) return;
    const {tx,ty}=this.coords(), {t,foe}=this;
    const boss=foe.boss && final;
    this.recoil=1;
    this.shake=reduce.matches ? 0 : boss ? 13 : final ? 7 : 1.4;
    this.dash=final ? 1 : this.dash;
    foe.recoil=1;
    foe.damage=damage;
    const heavy = chain>0 && chain%10===0;
    this.flashes.push({tx,ty,age:0,final,boss,heavy,seed:t*13});
    if (this.flashes.length>6) this.flashes.shift();
    if(!reduce.matches){
      const count=boss ? 90 : final ? 46 : heavy ? 23 : 12;
      for(let i=0;i<count;i++){
        const angle=Math.random()*Math.PI*2, speed=(final?230:120)+Math.random()*(boss?830:390);
        this.pieces.push({x:tx,y:ty,dx:speed*Math.cos(angle),dy:speed*Math.sin(angle)-80,
          color:[ink,white,rim[this.stage],white,'#ffbe45','#ed2738'][i%6],age:0,
          life:.17+Math.random()*(final?.58:.25),spin:angle,chunk:final && i%2===0});
      }
      if (this.pieces.length>250) this.pieces.splice(0,this.pieces.length-250);
      if (final) this.moves.push({age:0,length:boss ? 1.1 : .72,leap:foe.index===1 || foe.index===3});
      if (boss) this.cutAge=0;
    }
    if (final) this.foe=null;
  }
  tick(dt) {
    this.t+=dt;
    const reduced=reduce.matches;
    const c=this.c,{w,h,s}=this;
    const time=reduced?0:this.t;
    const {x,y,tx,ty,size}=this.coords();
    this.run=0;
    let leap=0;
    this.moves=this.moves.filter(move=>{
      move.age+=dt;
      if(move.age>move.length) return false;
      const travel=Math.sin(Math.PI*move.age/move.length);
      this.run=Math.max(this.run,travel);
      if (move.leap && !reduced) leap=Math.max(leap,travel**1.5);
      return true;
    });
    const run=reduced ? 0 : this.run;
    this.distance+=dt*run*585;
    this.phase+=dt*run*18;
    c.save();
    c.translate(this.shake*Math.sin(time*163),this.shake*Math.cos(time*120));
    this.backdrop(c,this.stage,w,h,time);
    this.cuts=this.cuts.filter(cut=>{
      cut.age+=dt;
      if(cut.age>.55) return false;
      const sx = w*(1.12-1.24*(cut.age/.55));
      c.save(); c.beginPath(); c.moveTo(-20,-20); c.lineTo(sx+h*.2,-20);
      c.lineTo(sx,h+20); c.lineTo(-20,h+20); c.clip();
      this.backdrop(c,cut.from,w,h,time);
      c.restore();
      line(c,sx+h*.2,-20,sx,h+20,white,5);
      return true;
    });
    this.roof(c,w,h,y,s,time);
    if(this.foe) {
      const f=this.foe;
      f.age+=dt;
      c.save(); c.translate(tx,ty); c.scale(size,size);
      c.globalAlpha=f.damage || reduced ? 1 : clamp((f.age-.08)/.18);
      sentinel(c,time,f.stage,f.index,f.boss,f.damage,reduced?0:f.recoil);
      c.restore();
      f.recoil*=Math.exp(-dt*16);
    }
    c.fillStyle='#07070b';
    c.beginPath(); c.ellipse(x-10*s,y,(97-40*leap)*s,6*s,0,0,Math.PI*2); c.fill();
    const starY=y-57*s*leap;
    if (run>.5) {
      c.save();
      for (let i=2;i>0;i--) {
        c.globalAlpha=(run-.5)*(.6-i*.19);
        star(c,x-i*37*s,starY+leap*13*s*i,s,time,this.phase-.37*i,run,this.pose,0,tx,ty);
      }
      c.restore();
    }
    const [mx,my]=star(c,x,starY,s,time,this.phase,run,this.pose,reduced?0:this.recoil,tx,ty);
    this.flashes=this.flashes.filter(shot=>{
      const {tx,ty,age,boss,final,heavy,seed}=shot;
      const r = s*(boss?1.8:final?1.25:heavy?1:.78);
      if(age<.135){
        c.save();
        c.globalAlpha=1-age/.135;
        const bounce=heavy || boss;
        const bx=bounce?(tx+mx)/2:mx, by=bounce?y-4*s:my;
        for(const [color,width] of [['#ff602a80',9],[white,2.3]]){
          if(bounce) line(c,mx,my,bx,by,color,width*r);
          line(c,bx,by,tx,ty,color,width*r);
        }
        if(bounce) burst(c,bx,by,r*25,seed);
        if (!reduced) burst(c,mx,my,r*39,seed);
        c.restore();
      }
      const duration=final?.52:.21;
      if(age<duration){
        c.save(); c.globalAlpha=1-age/duration;
        burst(c,tx,ty,(1-age/duration)*r*(reduced ? 27 : final?108:52),seed+age);
        if(final && !reduced) {
          const radius = (1-(1-age/duration)**3)*135*r;
          c.lineWidth=8*(1-age/duration)*s; c.strokeStyle=white;
          c.beginPath(); c.arc(tx,ty,radius,0,Math.PI*2); c.stroke();
          if (boss) {
            for(let i=0;i<30;i++){
              const angle=i*2.4, spread=(.08+age)*s*500;
              const a=Math.cos(angle), b=Math.sin(angle);
              line(c,tx+a*spread,ty+b*spread,tx+1100*a,ty+1100*b,i%2?white:ink,s*(i%6));
            }
          }
        }
        c.restore();
      }
      shot.age+=dt;
      return shot.age<duration;
    });
    this.pieces=this.pieces.filter(p=>{
      p.age+=dt;
      if(p.age>p.life) return false;
      p.x+=p.dx*s*dt; p.y+=p.dy*s*dt; p.dy+=dt*880;
      c.save(); c.globalAlpha=1-(p.age/p.life)**2;
      if(p.chunk){
        c.translate(p.x,p.y); c.rotate(p.spin+p.age*13); c.scale(s,s);
        c.beginPath(); c.moveTo(-12,-4); c.lineTo(8,-8); c.lineTo(18,12); c.lineTo(-7,2);
        c.fillStyle=p.color; c.fill();
      } else line(c,p.x,p.y,p.x-p.dx*s*.04,p.y-p.dy*s*.04,p.color,2.2*s);
      c.restore();
      return true;
    });
    if(!reduced && this.cutAge<.64) closeUp(c,w,h,this.cutAge);
    this.cutAge+=dt;
    this.shake*=Math.exp(-dt*17);
    this.recoil*=Math.exp(-dt*17);
    this.dash*=Math.exp(-dt*6);
    c.restore();
  }
  backdrop(c,stage,w,h,time) {
    const img=art[stage];
    c.fillStyle=rim[stage]; c.fillRect(-16,-16,w+32,h+32);
    if(!img.naturalWidth) return;
    const ratio=img.naturalWidth/img.naturalHeight;
    const width=Math.max(w*1.13+36,(h+40)*ratio), height=width/ratio;
    const travel=clamp(this.distance/4650);
    c.drawImage(img,-(width-w)*(.36+.24*travel),-(height-h)*.49,width,height);
    if (stage===1) {
      for(let i=0;i<75;i++) {
        const x=frac(i*.618-time*.08)*w,y=frac(i*1.71+time*(.67+i*.002))*h;
        line(c,x,y,x-3,y+16,'#ffffff4d',1.2);
      }
    }
  }
  roof(c,w,h,y,s,time) {
    const light=rim[this.stage];
    const speed=this.distance*s;
    // Parallax railings, roof joints and foreground debris.
    if(this.stage!==1) {
      c.fillStyle=ink;
      c.fillRect(-20,y-42*s,w+40,3*s);
      c.fillRect(-20,y-22*s,w+40,1.5*s);
      for(let i=-1;i<Math.min(90,2+w/(146*s));i++) {
        const xx=i*146*s-speed*.72%(146*s);
        c.fillRect(xx,y-46*s,5*s,47*s);
        c.fillStyle=light; c.fillRect(xx,y-46*s,5*s,2*s); c.fillStyle=ink;
      }
    }
    c.fillStyle=ink; c.fillRect(-20,y,w+40,h-y+20);
    c.fillStyle=light; c.fillRect(-20,y-3*s,w+40,3*s);
    c.fillStyle='#3c3947'; c.fillRect(-20,y+6*s,w+40,2*s);
    for(let i=-1;i<Math.min(95,2+w/(167*s));i++) {
      const x=i*167*s-speed%(167*s);
      line(c,x,y+9*s,x-37*s,y+51*s,'#33313c',4*s);
      line(c,x+19*s,y+14*s,x+62*s,y+14*s,light,2*s);
    }
    for(let i=0;i<42;i++){
      const x=frac(i*.87-time*.066-speed*.00023)*w,yy=frac(i*.361-time*(.048+.01*(i%3)))*h;
      c.save(); c.translate(x,yy); c.rotate(i+time*1.6);
      c.fillStyle=i%3===0?white:light; c.globalAlpha=.77; c.fillRect(-2*s,0,(2+i%8)*s,1.6*s); c.restore();
    }
  }
}
