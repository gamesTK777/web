import {Tricks} from './foe-magic.mjs?v=band1';
import {Vfx} from './magic.mjs?v=motion1';
const pi=Math.PI,{sin,cos}=Math;
const sat=k=>Math.max(0,Math.min(1,k));

// Atlas rows match battle.bands. Every row has two strides, a release,
// a startled pose and a tumble. Origins are measured on the release cel.
const sheets={
  'band-1':[
    {frames:[[59,5,338,294],[421,13,678,295],[733,6,1038,289],[1099,5,1383,288],[1440,25,1742,263]],origin:[0.085,0.438]},
    {frames:[[63,295,320,582],[417,301,658,587],[731,299,1004,585],[1098,296,1365,584],[1452,302,1723,554]],origin:[0.099,0.406]},
    {frames:[[49,591,325,885],[385,593,665,883],[720,592,1040,885],[1090,588,1387,883],[1441,607,1762,839]],origin:[0.113,0.372]}
  ],
  'band-2':[
    {frames:[[56,9,316,295],[412,13,659,293],[728,12,1033,292],[1097,9,1356,290],[1435,18,1732,254]],origin:[0.108,0.468]},
    {frames:[[42,310,320,583],[383,313,651,582],[698,316,1029,582],[1097,314,1391,581],[1445,323,1756,564]],origin:[0.106,0.432]},
    {frames:[[41,596,328,880],[377,603,650,879],[674,597,1046,880],[1086,605,1394,880],[1424,600,1771,876]],origin:[0.099,0.452]}
  ],
  'band-3':[
    {frames:[[25,7,313,317],[359,8,619,318],[651,10,961,315],[988,3,1281,317],[1319,13,1609,318]],origin:[0.068,0.59]},
    {frames:[[23,327,301,618],[357,327,605,629],[626,339,956,619],[989,327,1280,623],[1308,335,1585,616]],origin:[0.121,0.529]},
    {frames:[[14,652,314,958],[351,648,618,963],[637,661,965,961],[982,653,1278,962],[1302,651,1595,961]],origin:[0.043,0.497]}
  ],
  'band-4':[
    {frames:[[10,8,314,313],[367,11,639,314],[655,14,963,314],[998,8,1275,315],[1315,14,1614,302]],origin:[0.101,0.51]},
    {frames:[[8,330,302,625],[333,330,614,636],[622,330,960,630],[1005,323,1286,628],[1330,335,1616,631]],origin:[0.098,0.47]},
    {frames:[[14,653,315,950],[365,653,616,959],[628,654,951,957],[1004,649,1255,962],[1317,649,1614,942]],origin:[0.043,0.455]}
  ],
  'band-5':[
    {frames:[[34,20,315,300],[365,12,626,304],[655,67,966,299],[1013,10,1271,303],[1350,85,1615,296]],origin:[0.046,0.85]},
    {frames:[[10,345,314,610],[354,340,610,610],[629,368,983,607],[1023,336,1266,612],[1325,362,1615,601]],origin:[0.014,0.604]},
    {frames:[[12,656,309,939],[346,649,619,944],[633,665,978,934],[1002,650,1273,942],[1330,671,1616,909]],origin:[0.054,0.437]}
  ],
  'band-6':[
    {frames:[[14,21,339,280],[352,17,656,283],[656,52,993,282],[1019,7,1279,289],[1292,38,1618,278]],origin:[0.115,0.789]},
    {frames:[[37,312,321,607],[369,310,615,613],[639,318,964,605],[1021,308,1266,602],[1330,308,1607,601]],origin:[0.066,0.504]},
    {frames:[[16,643,309,942],[364,642,628,950],[654,654,943,950],[984,642,1263,943],[1330,643,1610,947]],origin:[0.074,0.142]}
  ]
};
const flying=new Set(['pollen','hoop','chime','card','meteor']);
function measure(m,i,r){
  const sheet=sheets[m.art][m.row],rect=sheet.frames[i];
  const [left,top,right,bottom]=rect;
  const h=bottom-top,w=right-left;
  // The low penguin lunge and the rolling boar keep their head sizes.
  const stance=sheet.frames[0];
  const native=stance[3]-stance[1];
  const scale=Math.min(r/(i<2?h:native),r*(i===2?1.16:1.06)/w,r/h);
  return {rect,width:w*scale,height:h*scale};
}
function muzzle(m,x,y,r){
  const {width,height}=measure(m,2,r),[ox,oy]=sheets[m.art][m.row].origin;
  return [x+(ox-.5)*width,y+(oy-1)*height];
}
function draw(c,img,m,i,x,y,r,lean=0,kx=1,ky=1){
  const {rect,width,height}=measure(m,i,r);
  const [l,t,right,bottom]=rect;
  c.save();c.translate(x,y-height*.5*ky);c.rotate(lean);c.scale(kx,ky);
  c.drawImage(img,l,t,right-l,bottom-t,-width*.5,-height*.5,width,height);c.restore();
}
function actor(c,img,u,pose,t,x,y,r,calm){
  const m=u.member;
  const phase=calm?0:(t-u.born)*(1.84+.15*m.row)*2*pi;
  if(pose==='attack'||pose==='charge'){
    draw(c,img,m,2,x,y,r);
    const [px,py]=muzzle(m,x,y,r);
    Vfx.glow(c,px,py,r*(.219+.019*sin(t*17)),m.hue,.81);
    if(pose==='charge')Tricks.mote(c,m,px,py,r*.108,t);
    else Vfx.glint(c,px,py,r*.102,t*3,m.accent);
    return;
  }
  const running=pose==='walk',fly=flying.has(m.pattern);
  const lift=calm?0:fly?.069+.041*sin(phase*.56):running?.051*sin(phase)**2:.01*(1-cos(phase*.63));
  const stride=!calm&&(running||fly)&&sin(phase)<0?1:0;
  const tilt=calm?0:(running?.036:.014)*sin(phase);
  draw(c,img,m,stride,x,y-lift*r,r,tilt);
}

function shot(c,u,w,h,ground,tx,ty,f,calm){
  const r=(u.h??.32)*h;
  const [px,py]=muzzle(u.member,(u.x??.52)*w,(u.y??.88)*h,r);
  Tricks.attack(c,u.member,px,py,tx,ty,ground,r,f,calm);
}

// This short counterspell never changes combat state. An actual projectile
// already on the field keeps its own clock, origin and single impact.
function counter(c,img,u,t,x,y,r,from,a,d,calm){
  if(calm||!a.reply){
    actor(c,img,u,u.pose,t,x,y,r,calm);
    return;
  }
  actor(c,img,u,'attack',t,x,y,r,false);
  const [px,py]=muzzle(u.member,x,y,r);
  // Travel to the intersection of the two spells. Let Yuki's continue.
  const peak=a.release+(a.impact-a.release)*.71;
  const f=sat(d/peak),tx=from+(x-from)*.61;
  c.save();c.globalAlpha*=sat((a.impact-d)/.059);
  Tricks.attack(c,u.member,px,py,tx,y-r*(a.air?.67:.53),y,r,f,false,true);
  if(f>.81)Vfx.glint(c,tx,y-r*(a.air?.67:.53),r*.19*sat((f-.81)*6),t*4);
  c.restore();
}

function defeat(c,img,u,x,y,r,age,room,a,calm){
  const m=u.member,p=m.pattern;
  if(calm){
    c.save();c.globalAlpha*=sat(1-age/.39);
    draw(c,img,m,3,x,y,r);Tricks.mote(c,m,x,y-r*.8,r*.16);
    c.restore();return;
  }
  // Large multi-target spells keep their ice casing. Stagger the individual
  // reactions and let each emblem escape after the shell splits.
  const duration=a.power?a.split-a.impact:a.rapid?.383:.575;
  const k=sat(age/duration);
  const [dx,lift,tilt,scale]=Tricks.tumble(p,k);
  const size=r*scale;
  const bx=x+r*Math.min(dx,Math.max(0,room/r-.5)),by=y-lift*r;
  if(k<1){
    const sx=p==='card'?Math.max(.046,Math.abs(cos(k*pi*2))):p==='candy'?1-.32*sin(k*pi*3)**2:1;
    const sy=p==='spring'?1-.42*sin(sat(k*2.6)*pi):1;
    c.save();
    if(!a.power)c.globalAlpha*=sat((1-k)*4.7);
    Vfx.glow(c,bx,by-size*.47,size*.53,m.hue,.35);
    if(p==='bolt'&&k>.15){
      c.save();c.globalAlpha*=.24;
      draw(c,img,m,4,bx-.155*r,by+.118*r,size,tilt);
      c.restore();
    }
    draw(c,img,m,k<.235?3:4,bx,by,size,tilt,sx,sy);
    if(p==='bubble')Tricks.mote(c,m,bx,by-size*.46,size*.737);
    if(p==='snowball')Tricks.mote(c,m,bx,by-size*.422,size*.59*sat((k-.24)*1.88),k*5);
    if(p==='hoop')Tricks.mote(c,m,bx,by-size*.5,r*.72*sin(pi*k),k*6);
    if(p==='spring'&&k>.19)Vfx.floor(c,x,y,size*.5,k,m.accent,.72);
    if(p==='card'&&sx<.43)Tricks.mote(c,m,bx,by-r*.4,r*.403,tilt);
    if(a.power&&k>.49)Vfx.freeze(c,bx,by,size,.38*(k-.49)*1.96,m.hue);
    c.restore();
  }
  Tricks.burst(c,m,x,y,r,(age-duration*.31)/.8);
  if(!a.power)Vfx.fragments(c,bx,by-size*.44,r*.565,(age-duration*.61)/.54,12,m.accent);
  return {x:bx,y:by,size};
}
export const Foes={actor,shot,counter,defeat};
