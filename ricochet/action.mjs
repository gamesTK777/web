import { actor } from './cast.mjs?v=agent3';
import { picture } from './assets.mjs';
import { Duel } from './duel.mjs?v=agent1';

const art = ['roof','glass','spire'].map(name=>picture('print-'+name));
const portrait = picture('cover');
const rim = ['#ed1425','#465f7c','#c47713'];
const white = '#fff5df', ink = '#171416', red = '#ee1325';
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = n => Math.max(0,Math.min(1,n));
const frac = x => x-Math.floor(x);
const counterTime = .24;
function line(c, x, y, endX, endY, color, width){
  c.strokeStyle=color;
  c.lineWidth=width;
  c.beginPath(); c.moveTo(x,y); c.lineTo(endX,endY); c.stroke();
}
// Three offset ink impressions with jagged rays, like the cover illustration.
function burst(c,x,y,size,spin) {
  if(size<.1) return;
  c.save();
  c.translate(x,y); c.rotate(spin); c.scale(size,size);
  for(const [color,radius] of [[ink,1.34],[red,1.12],[white,.9]]) {
    c.fillStyle=color; c.beginPath();
    for(let i=0;i<36;i++){
      const a=i*Math.PI/18;
      const r=radius*(i%2 ? .18+frac(i*.62)*.13 : i%6 ? .32+frac(i*.36)*.5 : 1.37);
      c.lineTo(Math.cos(a)*r,Math.sin(a)*r);
    }
    c.closePath(); c.fill(); c.rotate(.035);
  }
  c.restore();
}

function dashMark(c,x,y,dx,dy,thickness,color) {
  c.beginPath();
  c.moveTo(x,y-thickness); c.lineTo(x+dx,y+dy); c.lineTo(x,y+thickness);
  c.fillStyle=color; c.fill();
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
    this.s=Math.min(this.w/654,this.h/356);
    const width=Math.round(this.w*ratio), height=Math.round(this.h*ratio);
    if(this.canvas.width!==width) this.canvas.width=width;
    if(this.canvas.height!==height) this.canvas.height=height;
    this.c.setTransform(ratio,0,0,ratio,0,0);
  }
  pause() { cancelAnimationFrame(this.raf); }
  resume() {
    this.pause();
    this.last=performance.now();
    this.raf=requestAnimationFrame(this.frame);
  }
  start() {
    this.t=0; this.stage=0; this.distance=0;
    this.pieces=[]; this.flashes=[]; this.cuts=[]; this.shake=0;
    this.duel=new Duel(); this.cutAge=1; this.enterAge=1;
    this.wounds=0; this.hurt=0; this.defeated=false;
    this.kick=0; this.enemyKick=0; this.enemyHurt=0; this.counterAge=1;
    this.style=0; this.spark=0; this.dashAge=1; this.jump=false;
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
        color:[ink,white,red,ink,rim[this.stage],white][i%6],age:0,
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
      dashMark(c,x+dx,y,-dir*(this.w*.23+s*56*span),dir*12*s*(i%3-1),
        s*(1+i%5),i%3===0?white:color);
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
      this.enemyKick=this.enemyHurt=0;
      this.counterAge=1;
      this.style=boss ? 0 : (index+stage)%2;
    }
    const {move,side}=m;
    const miss=!!move?.wounds;
    if (m.first) {
      // Hold the silhouette through a fast run of letters. Retrigger the
      // mirrored part of the arc at the same screen position, never at zero.
      if(!boss) {
        if(!miss && this.counterAge>=counterTime) this.style=(index+stage+move.turn)%3;
        this.counterAge=Math.max(0,Math.min(this.counterAge,counterTime-this.counterAge));
      }
      if (boss && !miss) {
        this.style=1;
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
          if (boss && !reduced) this.cutAge=0;
          if (!boss) { this.dashAge=0; this.jump=index===1 || index===3; }
        }
      }
    }
    this.counterAge+=dt;
    const age=this.duel.knockout;
    const fallAt=reduced ? 0 : boss ? .11 : .075;
    const down=age!==null && age>=fallAt;
    const landed=down ? age-fallAt : 0;
    const reply=!boss && !down && this.counterAge<counterTime;
    const drive=reply && !reduced ? Math.sin(Math.PI*this.counterAge/counterTime) : 0;
    this.enterAge+=dt;
    this.dashAge+=dt;
    const dash=reduced || boss || this.hurt>.18 || this.defeated ? 0 : Math.sin(Math.PI*clamp(this.dashAge/.58));
    const run=Math.max(dash,m.run);
    this.distance+=dt*(dash*585+m.run*105);
    // Lock feet to a common baseline. Keep both silhouettes inside narrow screens.
    const base=h-Math.min(.085*h,33*s);
    const gap=Math.min(w*.269, (boss ? .227 : .257)*w + (boss ? 12*s : 0));
    const offset=gap*(1-2*m.shift);
    const enter=reduced ? 0 : (1-clamp(this.enterAge/.27))**2;
    const x=w/2-offset+side*s*(dash*14-this.hurt*18-(reduced?0:this.kick*6));
    const lunge=Math.min(gap*.17,32*s)*drive;
    const rx=w/2+offset+(down ? 0 : side*(s*(enter*32+this.enemyHurt*14+(reduced?0:this.enemyKick*6))-lunge));
    const lift=m.heroAir || (this.jump ? dash*.66 : 0);
    const y=base-55*s*lift;
    const ry=down ? base : base-55*s*m.foeAir;
    const worn=this.wounds>=3;
    const heroPose=this.defeated ? 3 : m.heroLow>.2 || this.wounds===4 && this.kick<.26 ? 2 :
      lift>.24 && !worn ? 3 : run>.35 ? 1 : this.style;
    const hero=actor(worn?'worn':'lead',heroPose,x,y,s,side,this.wounds);
    const regular=(index+stage*2)%4;
    let foe;
    if(down) {
      foe=actor(boss?'chief-down':'duel-down',boss?stage:regular,rx,base,s,-side);
    } else if(!boss) {
      const jump=regular===1 ? drive*26*s : 0;
      foe=actor(reply?'duel-strike':'duel-ready',regular,rx,ry-jump,s,-side);
    } else if(move || this.enemyKick>.2) {
      const pose=m.foeLow>.22 ? 2 : m.foeAir>.22 ? 3 : 1;
      foe=actor(stage,pose,rx,ry,s,-side);
    } else {
      foe=actor('chief-ready',stage,rx,ry,s,-side);
    }
    const [hitX,hitY]=foe.center;
    const [bodyX,bodyY]=hero.center;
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
    if (!reduced && (this.enemyHurt>.26 || this.hurt>.31)) {
      // A few tapering strokes rush in from the panel edges. Behind the cast
      // so the drawing and silhouettes remain legible even on fast rolls.
      const hit=Math.max(this.enemyHurt,this.hurt);
      const cx=this.hurt>this.enemyHurt ? bodyX : hitX;
      const cy=this.hurt>this.enemyHurt ? bodyY : hitY;
      c.save();
      c.globalAlpha=.66*(hit-.24);
      for(let i=1; i<=42; i++) {
        const u=frac(i*.618), v=frac(i*.37);
        const x=i%2 ? u*w : (i%4 ? w : 0), y=i%2 ? (i%4===1 ? 0 : h) : u*h;
        const k=(.17+.53*v)*hit;
        dashMark(c,x,y,(cx-x)*k,(cy-y)*k,s*(2+4*v),i%6 ? ink : red);
      }
      c.restore();
    }
    for (const [px,alt] of [[x,lift],[rx,down ? -.55 : m.foeAir]]) {
      c.fillStyle='#130e0dc9'; c.beginPath();
      c.ellipse(px,base,(112-50*alt)*s,6*s,0,0,Math.PI*2); c.fill();
    }
    const direction=m.shift>.5 ? -side : side;
    this.rails(c,time,x,base,lift,m.heroLow,direction,run,red);
    if(!down) this.rails(c,time,rx,base,m.foeAir,m.foeLow,-direction,Math.max(m.run,drive*.79),ink);
    if (run>.35) {
      c.save();
      for(let i=2;i>0;i--) {
        c.globalAlpha=(run-.35)*(.53-i*.17);
        hero.draw(c,-direction*i*44*s,lift*8*s*i);
        if(boss && !down) foe.draw(c,direction*i*44*s,m.foeAir*8*s*i);
      }
      c.restore();
    }
    c.save();
    c.globalAlpha=1-enter*.85;
    foe.draw(c);
    if(down && !reduced && landed<.34) {
      // The ink strike travels along the floor, behind the typing panel.
      const p=landed/.34;
      c.globalAlpha=1-p;
      for(const sign of [-1,1]) for(let i=0;i<9;i++) {
        const z=frac(.618*i+stage*.17);
        const dx=sign*s*(77+z*55+p*88);
        const dy=s*(1+Math.sin(Math.PI*p)*(11+z*27));
        dashMark(c,rx+dx,base-dy,sign*s*(12+27*z)*(1-p),-dy*.4,3.5*s*(1-p),[white,ink,red][i%3]);
      }
    }
    c.restore();
    hero.draw(c);
    if (m.first && boss && !miss) {
      const high=(move.turn+stage)%2!==0;
      this.flash(foe.tip,x-118*s*side,base-(high?256:72)*s,{enemy:true,dodge:true});
    }
    if(m.impact) {
      if(miss) this.flash(foe.tip,bodyX,bodyY,{enemy:true});
      else this.flash(hero.tip,hitX,hitY,{final:move.final,boss:boss && move.final,heavy:move.chain%10===0});
    }
    if(this.spark>.025 && !reduced){
      const mid=base-155*s;
      c.save(); c.globalAlpha=this.spark;
      for(const sign of [-1,1]){
        const radius=(1.2-this.spark)*gap*1.8;
        const dx=radius,dy=sign*radius*.45;
        line(c,w/2-dx,mid-dy,w/2+dx,mid+dy,sign>0?red:ink,10*s);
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
        for(const [color,width] of [[ink,11],[enemy?ink:red,8],[white,2.8]]){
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
          for(let i=0;i<17;i++){
            const angle=seed+i*2.4;
            const a=Math.cos(angle), b=Math.sin(angle);
            dashMark(c,tx+a*radius*.31,ty+b*radius*.31,a*radius*(.7+i%3),b*radius*(.7+i%3),
              (3+i%6)*s,[ink,white,red][i%3]);
          }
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
    if(!reduced && this.cutAge<.64 && h<w*.82) closeUp(c,w,h,this.cutAge);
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
    c.fillStyle='#f1e2cb'; c.fillRect(-16,-16,w+32,h+32);
    if(!img.naturalWidth) return;
    const ratio=img.naturalWidth/img.naturalHeight;
    const foot=h-Math.min(.085*h,33*this.s);
    // Preserve the horizon and centre of each panorama. On portrait screens
    // the upper, diagonal panel brings the original cover art into the scene.
    const windowHeight=Math.min(foot+6,w*.79);
    const width=Math.max(w+28,windowHeight*ratio);
    const height=Math.max(windowHeight+6,Math.min(width/ratio,windowHeight*1.26));
    const travel=Math.sin(this.distance/1350)*.045;
    c.drawImage(img,-(width-w)*(.5+travel),foot-height+4,width,height);
    if(foot>windowHeight+8 && portrait.naturalWidth) {
      const bottom=foot-windowHeight+8;
      const span=Math.max(w*1.62,bottom*2.76);
      c.save();
      c.beginPath(); c.moveTo(-20,-20); c.lineTo(w+20,-20);
      c.lineTo(w+20,bottom); c.lineTo(-20,bottom+.11*w); c.closePath();
      c.lineWidth=14; c.strokeStyle=ink; c.stroke();
      c.lineWidth=5; c.strokeStyle=white; c.stroke();
      c.clip();
      c.drawImage(portrait,w*.63-span*.753,Math.min(-2,bottom*.49-span*.134),span,span*.5);
      c.restore();
    }
    if (stage===1) {
      for(let i=0;i<86;i++) {
        const x=frac(i*.618-time*.08)*w,y=frac(i*1.71+time*(.67+i*.002))*h;
        line(c,x,y,x-6,y+24,'#ffffff82',1.2);
      }
    }
  }
  roof(c,w,h,y,s,time) {
    const speed=this.distance*s;
    c.fillStyle=ink; c.fillRect(-20,y,w+40,h-y+20);
    // Broken dry-brush edge and fine horizontal streaks in the foreground.
    for(let i=0;i<70;i++) {
      const x=frac(i*.646-speed*.00031)*(w+70)-35;
      const len=s*(36+i%5*19);
      dashMark(c,x,y+(1-i%4)*s,len,-(2+i%5)*s,(1+i%3)*s,ink);
      dashMark(c,x,y+(6+i%7*3)*s,-len*1.3,-3*s,s*.85,i%5?'#564942':rim[this.stage]);
    }
    for(let i=0;i<32;i++){
      const x=frac(i*.87-time*.066-speed*.00023)*w,yy=frac(i*.361-time*(.048+.01*(i%3)))*h;
      c.save(); c.translate(x,yy); c.rotate(i+time*1.6);
      c.globalAlpha=.76;
      dashMark(c,0,0,(4+i%9)*s,-s*3,(1+i%3)*s,[red,ink,white][i%3]); c.restore();
    }
  }
}
