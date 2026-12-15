import { rival } from './rivals.mjs';
import { star, blendPose } from './star.mjs?v=duel1';
import { Duel } from './duel.mjs';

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
  constructor(canvas, cue) {
    this.canvas=canvas;
    this.cue=cue;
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
    this.t=0; this.stage=0; this.distance=0; this.phase=0;
    this.pieces=[]; this.flashes=[]; this.cuts=[]; this.shake=0;
    this.duel=new Duel(); this.cutAge=1; this.enterAge=1;
    this.wounds=0; this.hurt=0; this.fall=0; this.defeated=false;
    this.kick=0; this.enemyKick=0; this.enemyHurt=0; this.down=0;
    this.style=0; this.stance=null; this.spark=0; this.dashAge=1; this.jump=false;
    this.resize();
    this.resume();
  }
  target(stage,index,boss) { this.duel.target(stage,index,boss); }
  shoot(final,chain) { this.duel.strike(final,chain); }
  struck(wounds,failed) { this.duel.miss(wounds,failed); }

  // Each flash keeps its screen origin, even if the fighters change sides.
  flash(origin,tx,ty,{enemy=false,dodge=false,final=false,boss=false,heavy=false}={}) {
    const [mx,my]=origin;
    this.flashes.push({mx,my,tx,ty,age:0,enemy,dodge,final,boss,heavy,seed:this.t*13});
    if (this.flashes.length>10) this.flashes.shift();
    if(reduce.matches || dodge) return;
    this.shake=boss ? 12 : final || enemy ? 6 : 1.6;
    const count=boss ? 84 : final ? 42 : heavy || enemy ? 21 : 11;
    for(let i=0;i<count;i++) {
      const angle=Math.random()*Math.PI*2, speed=(final ? 230 : 120)+Math.random()*(boss ? 830 : 390);
      this.pieces.push({x:tx,y:ty,dx:speed*Math.cos(angle),dy:speed*Math.sin(angle)-80,
        color:[ink,white,rim[this.stage],white,'#ffbe45','#fff3ba'][i%6],age:0,
        life:.17+Math.random()*(final ? .58 : .25),spin:angle,chunk:final && i%2===0});
    }
    if (this.pieces.length>250) this.pieces.splice(0,this.pieces.length-250);
  }
  rails(c,time,x,base,air,low,dir,amount,color) {
    if(amount<.01) return;
    const s=this.s;
    c.save();
    c.globalAlpha=.69*amount;
    for(let i=0;i<13;i++) {
      const span=frac(i*.637+time*2.6), dx=s*(50+135*span)*-dir;
      const y=base-s*(70+air*68-low*38+frac(i*.357)*114);
      line(c,x+dx,y,x+dx-dir*(this.w*.1+s*56*span),y+dir*8*s*(i%3-1),
        i%3===0?white:color, s*(1+i%4));
    }
    c.restore();
  }
  tick(dt) {
    this.t+=dt;
    const reduced=reduce.matches;
    const c=this.c,{w,h,s}=this;
    const time=reduced?0:this.t;
    const m=this.duel.step(dt,reduced);
    const enemy=this.duel.rival;
    if (!enemy) return;
    const {stage,index,boss}=enemy;
    if(m.enter) {
      if(stage!==this.stage && !reduced) this.cuts.push({from:this.stage,age:0});
      this.stage=stage;
      this.enterAge=this.t===dt ? 1 : 0;
      this.enemyKick=this.enemyHurt=this.down=0;
      this.style=(index+stage)%4;
    }
    const {move,side}=m;
    const miss=!!move?.wounds;
    if (m.first) {
      if(!miss) this.style=(index+stage+(boss ? move.turn : Math.floor(move.turn/2)))%4;
      if (boss && !miss) {
        this.enemyKick=1;
        this.cue('counter');
      }
    }
    if(m.pass) {
      this.spark=1;
      if(!miss) this.cue('dodge');
    }
    if(m.impact) {
      if(miss) {
        this.cue('counter');
        this.cue('miss');
        this.wounds=move.wounds;
        this.hurt=this.enemyKick=1;
        this.defeated=move.failed;
      } else {
        this.cue('hit',move.chain);
        this.kick=this.enemyHurt=1;
        if(move.final) {
          this.cue(boss ? 'boss' : 'break');
          this.down=.001;
          if (boss && !reduced) this.cutAge=0;
          if (!boss) { this.dashAge=0; this.jump=index===1 || index===3; }
        }
      }
    }
    if (this.down) this.down=clamp(this.down+dt*4.7);
    this.enterAge+=dt;
    this.dashAge+=dt;
    if(this.defeated) this.fall=reduced ? 1 : clamp(this.fall+dt*1.8);
    const dash=reduced || boss || this.hurt>.18 || this.defeated ? 0 : Math.sin(Math.PI*clamp(this.dashAge/.58));
    const run=Math.max(dash,m.run);
    this.distance+=dt*(dash*585+m.run*105);
    this.phase+=dt*run*19;
    const base=h*.89;
    const gap=Math.min(w*.30, (boss ? .23 : .272)*w + (boss ? 13*s : 0));
    const offset=gap*(1-2*m.shift);
    const enter=reduced || move ? 0 : (1-clamp(this.enterAge/.27))**2;
    const x=w/2-offset+side*s*(dash*14-this.hurt*18);
    const rx=w/2+offset+side*s*(enter*32+this.enemyHurt*14);
    const lift=m.heroAir || (this.jump ? dash*.66 : 0);
    const y=base-78*s*lift, ry=base-78*s*m.foeAir;
    const ty=ry-s*(174-60*m.foeLow-95*this.down);
    this.stance=blendPose(this.stance,this.style,dt);
    const chest=52-this.stance.hip-4*this.wounds;
    const bodyY=y-s*((1-m.heroLow)*chest+94*m.heroLow-46*this.fall);
    c.save();
    c.translate(this.shake*Math.sin(time*163),this.shake*Math.cos(time*120));
    this.backdrop(c,stage,w,h,time);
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
    this.roof(c,w,h,base,s,time);
    const heroOptions={facing:side,wounds:this.wounds,hurt:this.hurt,dodge:m.heroLow,fall:this.fall,style:this.style,stance:this.stance};
    const foeOptions={...enemy,facing:-side,phase:this.phase+Math.PI,run:m.run,recoil:reduced?0:this.enemyKick,
      dodge:m.foeLow,hurt:this.enemyHurt,fall:this.down,aimX:x,aimY:bodyY};
    for (const [px,alt] of [[x,lift],[rx,m.foeAir]]) {
      c.fillStyle='#08080dcc'; c.beginPath();
      c.ellipse(px,base,(92-50*alt)*s,5*s,0,0,Math.PI*2); c.fill();
    }
    const direction=m.shift>.5 ? -side : side;
    this.rails(c,time,x,base,lift,m.heroLow,direction,m.run,'#ff2544');
    this.rails(c,time,rx,base,m.foeAir,m.foeLow,-direction,m.run,'#6bf7ff');
    if (run>.35) {
      c.save();
      for(let i=2;i>0;i--) {
        c.globalAlpha=(run-.35)*(.52-i*.17);
        star(c,x-direction*i*37*s,y+lift*8*s*i,s,time,this.phase-.37*i,run,index,0,rx,ty,heroOptions);
        if(boss) rival(c,rx+direction*i*37*s,ry+8*s*i,s,time,foeOptions);
      }
      c.restore();
    }
    c.save();
    c.globalAlpha=1-enter*.85;
    const foeTip=rival(c,rx,ry,s,time,foeOptions);
    c.restore();
    const heroTip=star(c,x,y,s,time,this.phase,run,index,reduced?0:this.kick,rx,ty,heroOptions);
    if (m.first && boss && !miss) {
      const high=(move.turn+stage)%2!==0;
      this.flash(foeTip,x-118*s*side,base-(high?256:72)*s,{enemy:true,dodge:true});
    }
    if(m.impact) {
      if(miss) this.flash(foeTip,x,bodyY,{enemy:true});
      else this.flash(heroTip,rx,ty,{final:move.final,boss:boss && move.final,heavy:move.chain%10===0});
    }
    if(this.spark>.025 && !reduced){
      const mid=base-155*s;
      c.save(); c.globalAlpha=this.spark;
      for(const sign of [-1,1]){
        const radius=(1.2-this.spark)*gap*1.8;
        const dx=radius,dy=sign*radius*.45;
        line(c,w/2-dx,mid-dy,w/2+dx,mid+dy,sign>0?'#ff3643':'#65ddff',10*s);
        line(c,w/2-dx,mid-dy,w/2+dx,mid+dy,white,2.6*s);
      }
      burst(c,w/2,mid,67*s*this.spark,time);
      c.restore();
    }
    this.flashes=this.flashes.filter(shot=>{
      const {mx,my,tx,ty,age,boss,final,heavy,seed,enemy,dodge}=shot;
      const r = s*(boss?1.65:final?1.1:heavy?1:.78);
      if(age<.126){
        c.save();
        c.globalAlpha=1-age/.126;
        const bounce=heavy || boss;
        const bx=bounce?(tx+mx)/2:mx, by=bounce?base-4*s:my;
        for(const [color,width] of [[enemy?'#75dfffaa':'#ff602a99',9],[white,2.3]]){
          if(bounce) line(c,mx,my,bx,by,color,width*r);
          line(c,bx,by,tx,ty,color,width*r);
        }
        if(bounce) burst(c,bx,by,r*25,seed);
        if (!reduced) burst(c,mx,my,r*39,seed);
        c.restore();
      }
      const duration=final ? .49 : .21;
      if(age<duration && !dodge){
        c.save(); c.globalAlpha=1-age/duration;
        burst(c,tx,ty,(1-age/duration)*r*(reduced ? 27 : final?82:42),seed+age);
        if(final && !reduced) {
          const radius = (1-(1-age/duration)**3)*131*r;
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
    if (this.hurt>.1 && !reduced) {
      const edge=c.createRadialGradient(w/2,h/2,0,w/2,h/2,Math.hypot(w,h)/2);
      edge.addColorStop(.36,'#d20b1900'); edge.addColorStop(1,'#ed1023de');
      c.globalAlpha=this.hurt; c.fillStyle=edge; c.fillRect(-10,-10,w+20,h+20);
    }
    this.kick*=Math.exp(-dt*17);
    this.enemyKick*=Math.exp(-dt*17);
    this.enemyHurt*=Math.exp(-dt*12);
    this.hurt*=Math.exp(-dt*8);
    this.spark*=Math.exp(-dt*15);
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
