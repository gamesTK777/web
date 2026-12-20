import {Vfx} from './magic.mjs?v=motion1';
const {glow,glint,arc,crystal,fragments,seal}=Vfx;
const pi=Math.PI,tau=2*pi,{sin,cos}=Math;
const sat=u=>Math.max(0,Math.min(1,u));
const ease=u=>1-(1-sat(u))**3;
const mix=(a,b,u)=>a+(b-a)*u;
const spectrum=['#ff6baf','#ffb34e','#fff680','#5dffbd','#51efff','#929eff','#cf84ff'];

// Six independently registered cels per sheet. The charge and release
// anchors are fractions of the drawn cel, not the grid or viewport.
const sheets={
  wind:{
    frames:[[30,58,488,492],[553,5,927,491],[928,116,1535,493],[25,564,497,1009],[505,539,987,996],[994,657,1536,1011]],
    charge:[.72,.25],origin:[.18,.411]
  },
  cannon:{
    frames:[[11,5,470,497],[545,29,988,491],[1018,13,1530,494],[9,526,489,1015],[536,521,1043,1007],[1054,561,1522,1019]],
    charge:[.72,.29],origin:[.076,.49]
  },
  clock:{
    frames:[[45,16,459,478],[524,28,958,475],[963,13,1517,477],[17,544,509,985],[539,526,998,966],[1019,602,1527,987]],
    charge:[.46,.75],origin:[.045,.56]
  },
  stars:{
    frames:[[64,6,437,496],[543,26,966,496],[999,40,1524,496],[33,519,446,1007],[539,530,1008,990],[1065,595,1513,1008]],
    charge:[.142,.115],origin:[.122,.478]
  },
  quake:{
    frames:[[16,14,472,469],[556,17,979,469],[1004,137,1521,469],[64,527,464,982],[541,518,979,934],[1036,597,1536,980]],
    charge:[.78,.18],origin:[.144,.98]
  },
  prism:{
    frames:[[52,16,482,468],[553,46,966,464],[1011,64,1520,464],[56,534,463,961],[528,522,973,929],[1033,710,1502,939]],
    charge:[.24,.12],origin:[.09,.55]
  }
};
function dimensions(sheet,i,r){
  const [l,t,right,bottom]=sheet.frames[i],scale=r/(sheet.frames[0][3]-sheet.frames[0][1]);
  return [(right-l)*scale,(bottom-t)*scale];
}
function cel(c,img,sheet,i,x,y,r,angle=0){
  if(!(r>0))return;
  const [l,t,right,bottom]=sheet.frames[i],[w,h]=dimensions(sheet,i,r);
  c.save();c.translate(x,y-h*.5);c.rotate(angle);
  c.drawImage(img,l,t,right-l,bottom-t,-w*.5,-h*.5,w,h);c.restore();
}
function preview(canvas,img,rival){
  const c=canvas.getContext('2d'),r=canvas.width;
  c.clearRect(0,0,r,r);
  glow(c,r*.5,r*.5,r*.5,rival.hue,.85);
  cel(c,img,sheets[rival.pattern],0,r*.5,r*.97,r*.92);
}
function anchor(sheet,i,x,y,r){
  const [u,v]=i===1?sheet.charge:sheet.origin;
  const [w,h]=dimensions(sheet,i,r);
  return [x+(u-.5)*w,y+(v-1)*h];
}
function actor(c,img,u,pose,t,x,y,r,calm){
  const {pattern,hue,accent}=u.rival,sheet=sheets[pattern];
  const i={charge:1,attack:2,hit:3,frozen:3}[pose]||0;
  const age=calm?10:t-u.born;
  const enter=1-ease((age-.23)/.55);
  const hover=pattern==='stars'||pattern==='prism'||pattern==='clock';
  const lift=calm||i?0:hover?.032+.026*sin(t*3):.004*(1+sin(t*5));
  const lean=calm?0:i===3?.09:!i?.017*sin(3*t):0;
  const size=r*(1-enter*.39+(!calm&&!i?.011*sin(4*t):0));
  const ax=x+r*enter*.29,ay=y-r*(lift+.088*sin(enter*pi));
  cel(c,img,sheet,i,ax,ay,size,lean);
  if(i===1){
    const [px,py]=anchor(sheet,i,ax,ay,size);
    glow(c,px,py,r*(.29+.05*sin(14*t)),hue,.84);
    seal(c,px,py,r*.153,t*1.9,accent,.85,false);
    glint(c,px,py,r*.106,-t*4);
  }
}
function sigil(c,x,y,r,points,angle,fill,outline){
  c.beginPath();
  for(let j=0;j<points*2;j++){
    const a=angle+j*pi/points,b=j%2?r*.47:r;
    c.lineTo(x+b*cos(a),y+b*sin(a));
  }
  c.closePath();c.fillStyle=fill;c.fill();
  c.strokeStyle=outline;c.lineWidth=r*.075;c.stroke();
}
function leaf(c,x,y,r,a,color){
  c.save();c.translate(x,y);c.rotate(a);
  c.beginPath();c.moveTo(-r,0);c.quadraticCurveTo(0,-r,r,0);c.quadraticCurveTo(0,r,-r,0);
  c.fillStyle=color;c.fill();
  c.beginPath();c.moveTo(-r,0);c.lineTo(r,0);c.strokeStyle='#ffffc2';c.lineWidth=r*.13;c.stroke();
  c.restore();
}
function gear(c,x,y,r,a,hue){
  c.save();c.translate(x,y);c.rotate(a);
  for(let j=0;j<10;j++){
    c.rotate(tau/10);
    c.fillStyle='#b06522';c.fillRect(-r*.105,-r,r*.21,r*.43);
    c.fillStyle='#fff094';c.fillRect(-r*.105,-r,r*.21,r*.12);
  }
  arc(c,0,0,r*.66,hue,r*.29);
  arc(c,0,0,r*.69,'#fff7b3',r*.056);
  arc(c,0,0,r*.39,'#362659',r*.17);
  glint(c,0,0,r*.4,-a);c.restore();
}
function dial(c,x,y,r,angle,hand){
  glow(c,x,y,r*1.25,'#ffb848',.55);
  arc(c,x,y,r,'#ffe478',r*.031);
  arc(c,x,y,r*.79,'#fff6c7',r*.012);
  for(let j=0;j<12;j++)arc(c,x,y,r*.89,'#fffde9',r*.115,j*pi/6-.023,j*pi/6+.023);
  for(const [a,l] of [[angle,.77],[hand,.55]]){
    c.beginPath();c.moveTo(x,y);c.lineTo(x+sin(a)*r*l,y-cos(a)*r*l);
    c.lineWidth=r*.051;c.strokeStyle='#fffdd0';c.stroke();
  }
  glint(c,x,y,r*.17);
}
function gust(c,x,y,r,t,hue,accent){
  glow(c,x,y,r*.67,hue,.66);
  c.save();c.translate(x,y);
  for(let j=0;j<17;j++){
    const u=j/16,a=t*8-j*.66;
    const px=r*(.085*sin(t*7+u*4)),py=r*(.39-u*.78);
    const w=r*(.082+.28*u*u);
    c.save();c.translate(px,py);c.scale(1,.29);
    arc(c,0,0,w,j%3?hue:accent,r*.052,a,a+4.5);
    arc(c,0,0,w*.9,'#ffffff',r*.021,a-1,a+1.5);c.restore();
    leaf(c,px+cos(a)*w*1.23,py+sin(a)*r*.084,r*(.04+.018*sin(a)),a,j%2?accent:'#2fd38b');
  }
  c.restore();
}
function bloom(c,x,y,r,t,hue){
  c.save();c.translate(x,y);c.rotate(t);
  for(let j=0;j<6;j++){
    c.rotate(pi/3);
    crystal(c,0,0,0,r,r*.3,hue);
  }
  glint(c,0,0,r*.53,-t,'#fff2ad');c.restore();
}
function beam(c,x,y,ex,ey,r,t){
  const dx=ex-x,dy=ey-y,len=Math.hypot(dx,dy);
  c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx));c.lineCap='round';
  for(let i=-3;i<=3;i++){
    const k=r*i*.039;
    c.beginPath();c.moveTo(0,0);
    c.bezierCurveTo(len*.28,k*1.8+sin(t*12+i)*r*.042,len*.72,k*.48, len,k*.82);
    c.strokeStyle=spectrum[i+3];c.lineWidth=.061*r;c.stroke();
  }
  c.beginPath();c.moveTo(0,0);c.lineTo(len,0);c.strokeStyle='#ffffff';c.lineWidth=.048*r;c.stroke();
  for(let i=0;i<8;i++){
    const u=(i/8+t*1.44)%1;
    c.save();c.translate(len*u,0);c.scale(.43,1);
    arc(c,0,0,r*(.134+u*.043),'#e7ffff',r*.016,u*tau,u*tau+4.25);c.restore();
  }
  c.restore();
  glow(c,x,y,r*.32,'#94ffff');glint(c,x,y,r*.165,t);
  glow(c,ex,ey,r*.35,'#ffffff');glint(c,ex,ey,r*.206,-t);
}

// One damage window per technique. All component trajectories converge on
// the same defender at f=1, including when a wall is cast in mid-flight.
function attack(c,shot,t,w,h,ground,size,tx,calm){
  const unit=shot.unit,{pattern,hue,accent}=unit.rival;
  const r=unit.h*h;
  const [x,y]=anchor(sheets[pattern],2,unit.x*w,ground,r);
  const f=sat((t-shot.start)/shot.duration),ty=ground-size*.52;
  const px=mix(x,tx,f),py=mix(y,ty,f),clock=calm?0:t;
  c.save();c.lineCap='round';c.lineJoin='round';
  if(calm){
    glow(c,px,py,r*.22,hue);
    if(pattern==='clock')gear(c,px,py,r*.137,0,hue);
    else if(pattern==='wind')gust(c,px,py,r*.52,0,hue,accent);
    else if(pattern==='quake')crystal(c,px,ground,-.1,r*.58,r*.087,accent);
    else if(pattern==='prism')beam(c,x,y,px,py,r*.54,0);
    else sigil(c,px,py,r*.1,pattern==='stars'?5:10,0,accent,'white');
    c.restore();return;
  }
  const flare=1-sat(f*4);
  if(pattern==='quake'&&f<.26)fragments(c,x,y,r*.54,f/.26,22,accent);
  glow(c,x,y,r*.41,hue,flare);
  glint(c,x,y,r*.23*flare,t*2);
  if(pattern==='wind'){
    const cy=py+r*.083*sin(f*tau);
    for(let i=1;i<5;i++)glow(c,px+r*.074*i,cy,r*.33,hue,.26/i);
    gust(c,px,cy,r*(.46+.54*ease(f*3)),clock,hue,accent);
  }else if(pattern==='cannon'){
    const bounce=u=>{
      const floor=ground-r*.103;
      if(u<.45)return mix(y,floor,u/.45)-r*.45*sin(pi*u/.45);
      if(u<.79)return floor-r*.54*sin(pi*(u-.45)/.34);
      return mix(floor,ty,(u-.79)/.21)-r*.128*sin(pi*(u-.79)/.21);
    };
    for(const k of [.45,.79])if(f>=k){
      const bx=mix(x,tx,k),u=sat((f-k)*4.75);
      fragments(c,bx,ground,r*.36,u,17,accent);
      Vfx.floor(c,bx,ground,r*.34*ease(u),clock,accent,1-u);
    }
    for(let j=14;j>=0;j--){
      const u=Math.max(0,f-.009*j),s=1-j/15;
      const bx=mix(x,tx,u),by=bounce(u);
      glow(c,bx,by,r*.23*s,j>5?hue:accent,.78);
      if(j%2)glint(c,bx+r*.05*sin(j),by+r*.106*cos(j*4+t*11),r*.045*s,t,accent);
    }
    const by=bounce(f);
    sigil(c,px,by,r*.127,10,t*5,'#ff7025','#fff3a5');
    c.fillStyle='#42174b';c.beginPath();c.arc(px,by,r*.088,0,tau);c.fill();
    arc(c,px,by,r*.079,accent,r*.018,3.15,5.1);
    sigil(c,px,by,r*.052,5,t*8,accent,'#fff8b5');
  }else if(pattern==='clock'){
    const u=.44*ease(f/.39)+.56*sat((f-.64)/.36)**2;
    const bx=mix(x,tx,u),by=mix(y,ty,u)-r*.08*sin(pi*u);
    const spread=sin(pi*u),tick=Math.floor(f*10)*pi/6;
    if(spread>.04)dial(c,bx,by,r*.434*spread,tick,pi*.74);
    for(const j of [-1,1]){
      const a=t*4+j*pi/2;
      gear(c,bx+cos(a)*r*.283*spread,by+sin(a)*r*.283*spread,r*.104,-t*4,accent);
    }
    gear(c,bx,by,r*.19,tick+u*tau,hue);
  }else if(pattern==='stars'){
    for(const j of [-1,1,0]){
      const u=sat((f-Math.abs(j)*.075)/(1-Math.abs(j)*.075));
      const path=v=>{
        const lift=sin(v*pi);
        return [mix(x,tx,v)+j*r*.22*lift,mix(y,ty,v)-r*(.37+j*.218)*lift];
      };
      const [sx,sy]=path(u);
      for(let i=13;i>0;i--){
        const [qx,qy]=path(sat(u-i*.013));
        glow(c,qx,qy,r*.11*(1-i/15),j?accent:hue,.74);
        if(i%3===0)glint(c,qx,qy+r*.059*sin(i+t*7),r*.033,t);
      }
      glow(c,sx,sy,r*.24,hue);
      sigil(c,sx,sy,r*(j?.099:.15),5,u*5+j,j?accent:'#ffde64','#ffffff');
      glint(c,sx,sy,r*.054,t);
    }
  }else if(pattern==='quake'){
    const count=9;
    for(let j=0;j<=count;j++){
      const u=(f-j/count*.91)/.34;
      if(u<0||u>=1)continue;
      const bx=mix(x,tx,j/count);
      const ht=(.42+.38*j/count+.07*sin(j*7))*Math.min(ease(u*3),1-sat((u-.46)/.54));
      glow(c,bx,ground-r*.12,r*.29,hue,1-u);
      crystal(c,bx,ground,-.21,r*ht,r*.104,'#81e7ff');
      glint(c,bx-sin(.21)*r*ht,ground-r*.98*ht,r*.081*(1-u),t);
      fragments(c,bx,ground-r*.13,r*.24,u,7,accent);
    }
  }else{
    const u=sat(f/.78);
    beam(c,x,y,mix(x,tx,u),mix(y,ty,u),r*(.56+.44*ease(f*3)),clock);
    for(let j=0;j<9;j++){
      const k=(f*1.85+j/9)%1;
      glint(c,mix(x,tx,k*u),mix(y,ty,k*u)+r*.209*sin(j*2+t*9),r*.068*sin(k*pi),t+j,spectrum[j%7]);
    }
  }
  c.restore();
}

// The fatal letter is accepted immediately. Choreography uses only the
// snapshot of that opponent and the paused battle clock, never timers.
function defeat(c,img,u,x,y,r,v,t,calm){
  const {pattern,hue,accent}=u.rival,sheet=sheets[pattern];
  if(v<0){
    actor(c,img,u,u.pose,t,x,y,r,calm);
    return;
  }
  const anim=(i,dx,dy,k=1,angle=0,opacity=1)=>{
    c.save();c.globalAlpha*=sat(opacity);
    cel(c,img,sheet,i,x+dx*r,y-dy*r,k*r,angle);c.restore();
  };
  const cy=y-r*.45;
  const fade=sat((1.82-v)*3.6),end=sat((v-.92)/.77);
  c.save();c.globalAlpha*=fade;
  if(calm){
    glow(c,x,cy,r*.62,hue,.63);
    anim(v<.32?3:5,0,0);
    glint(c,x,cy-r*.34,r*.106,0,accent);
    c.restore();return;
  }
  const recoil=ease(v/.24);
  glow(c,x,cy,r*.87,hue,.44+.38*sin(pi*sat(v/.67)));
  if(v<.21)anim(3,.081*recoil,.086*recoil,1,.125*recoil);
  const z=Math.max(0,v-.21);
  const rise=sin(pi*sat(z/.73));
  const fall=sat((z-.69)/.58);
  const tumble=(i,delay,offset,paint)=>{
    const k=sat((v-delay)/1.09);
    if(!k||k>=1)return;
    const a=i*2.4,len=.42+.34*(.5+.5*cos(i*9));
    const bx=x+r*(cos(a)*len*ease(k)+offset),by=cy+r*((.56*sin(a)-.5)*ease(k)+.88*k*k);
    c.save();c.globalAlpha*=sat(3.2*(1-k));paint(bx,by,k,a);c.restore();
  };
  if(pattern==='wind'){
    const lift=sat(z/1.17);
    for(let j=0;j<8;j++){
      c.save();c.translate(x,cy+r*(j*.105-.39-lift*.33));c.scale(1,.24);
      const a=v*12+j*.86;
      arc(c,0,0,r*(.69-j*.047)*ease(v*4),j%2?hue:accent,r*.033,a,a+pi*1.36);c.restore();
    }
    if(z>0)anim(z<.49?4:5,.074*cos(z*9),.081+lift*.85,1-.88*lift*lift,lift*5.1,sat((1-lift)*5));
    for(let j=0;j<36;j++){
      const q=(j/36+v*.67)%1,a=j+v*8;
      leaf(c,x+r*(.28+q*.42)*cos(a),y-r*(1.33*q+.08*sin(a)),r*.068*sin(q*pi),a,j%2?accent:hue);
    }
  }else if(pattern==='cannon'){
    for(let i=0;i<4;i++){
      const k=sat((z-i*.175)/.73),bx=x+r*(i%2?-.34:.27),by=y-r*(.23+i*.164);
      if(!k||k>=1)continue;
      c.save();c.globalAlpha*=1-k;
      glow(c,bx,by,r*.65,hue);
      sigil(c,bx,by,r*.55*ease(k*2),11,i,hue,accent);
      arc(c,bx,by,r*.61*ease(k),'#fff9bc',r*.027);
      c.restore();fragments(c,bx,by,r*.55,k,19,accent);
    }
    const hop=sin(pi*sat((z-.73)/.37));
    if(z>0)anim(z<.72?4:5,.08+.174*rise-.08*fall,.086*(1-sat(z/.73))+.365*rise+.116*hop,1-.09*rise,1.09*rise-.19*hop);
    for(let j=0;j<24;j++)tumble(j,.85,0,(bx,by,k,a)=>{
      glow(c,bx,by,r*.18,'#fff2d2',.78);
      glint(c,bx,by,r*.062,a+k*4,accent);
    });
  }else if(pattern==='clock'){
    // The hand races backwards, then the escapement comes apart.
    dial(c,x,cy,r*.69*ease(v*4),-Math.floor(v*16)*pi/6,-tau*v*.3);
    const tick=Math.floor(z*11)/11;
    if(z>0)anim(z<.66?4:5,.08*(1-ease(z*2)),.086*(1-ease(z))+.18*rise-.08*fall,1-.28*fall,-tick*1.5*(1-ease(fall)),1-fall);
    for(let j=0;j<15;j++)tumble(j,.53+j*.011,0,(bx,by,k,a)=>{
      gear(c,bx,by,r*(.052+.067*sin(a)**2),a-k*7,j%3?hue:accent);
    });
    if(end)glint(c,x,cy,r*.42*sin(pi*end),end*pi,accent);
  }else if(pattern==='stars'){
    const k=sat(z/1.04);
    c.save();c.globalAlpha*=.52;
    sigil(c,x,cy,r*.68*ease(v*3),5,-v*2,'#5928bf',accent);
    sigil(c,x,cy,r*.49*ease(v*3),5,v*2,hue,'#ffffff');c.restore();
    if(z>0)anim(z<.52?4:5,.11*sin(k*tau),.08+.4*k,1-k*k,-k*4.7);
    for(let j=0;j<30;j++){
      const q=sat((v-.59-(j%5)*.068)/.82),a=j*2.4;
      if(!q||q>=1)continue;
      const rr=r*(.64+.25*cos(j))*ease(q),bx=x+cos(a)*rr,by=cy+sin(a)*rr;
      glow(c,bx,by,r*.15,accent,1-q);
      sigil(c,bx,by,r*.091*sin(pi*q),5,q*5+a,j%2?accent:'#fff282','white');
    }
    glint(c,x,cy,r*.54*sin(end*pi)**4,v);
  }else if(pattern==='quake'){
    const land=sat((z-.5)/.29);
    if(z>0)anim(z<.51?4:5,.067*(1-land),.083*(1-sat(z/.5))+.31*sin(pi*sat(z/.5)),1, .31*sin(pi*sat(z/.5)));
    if(land)Vfx.floor(c,x,y,r*.81*ease(land),t,hue,1-end);
    for(let j=-3;j<=3;j++){
      const k=sat((z-.49-.081*Math.abs(j))/.86);
      if(k<=0||k>=1)continue;
      const bx=x+r*.2*j,ht=r*(.42+.13*Math.abs(j))*Math.min(ease(k*3),1-sat(k*2-1));
      crystal(c,bx,y,j*.07,ht,r*.124,'#85deff');
      bloom(c,bx+sin(j*.07)*ht,y-ht,r*.148*sin(k*pi),v+j,accent);
    }
    fragments(c,x,cy,r*.97,end,48,accent);
  }else{
    const k=sat(z/1.29);
    // Wing-shaped strands unfurl from the sleeping dragon and climb away.
    c.lineCap='round';
    for(let side of [-1,1])for(let j=0;j<7;j++){
      const s=ease((v-j*.055)*1.38);
      if(!s)continue;
      const ex=x+side*r*(1.18-j*.09)*s,ey=cy-r*(.95-.128*j+.066*sin(v*5+j*.35));
      c.beginPath();c.moveTo(x,cy+r*.19);
      c.bezierCurveTo(x+side*r*.36*s,cy-r*.51*s,x+side*r*.58*s,cy+.13*r,ex,ey);
      c.lineWidth=r*.073;c.strokeStyle=spectrum[j]+'65';c.stroke();
      c.lineWidth=r*.027;c.strokeStyle=spectrum[j];c.stroke();
      glint(c,ex,ey,r*.064,t+j,spectrum[j]);
    }
    if(z>0){
      if(z<.42)anim(4,.075,.084+.18*sin(z*pi/.42),1,-.17*sin(z*pi/.42));
      else anim(5,.047,0,1,0,1-sat((z-.84)*2.8));
    }
    for(let i=0;i<51;i++){
      const q=(i/51+k*1.17)%1,dx=r*sin(i*2.4)*(.42+q*.51);
      glint(c,x+dx,y-q*r*1.46,r*.067*sin(q*pi),t+i,spectrum[i%7]);
    }
    if(end)beam(c,x,y-.16*r,x+r*.08*sin(4*end),y-r*1.8*ease(end),r*sin(pi*end),t);
  }
  c.restore();
}
export const Boss={actor,preview,attack,defeat};
