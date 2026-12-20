import {Vfx} from './magic.mjs?v=motion1';
const {glow,glint,arc,seal,crystal}=Vfx;
const pi=Math.PI,tau=2*pi,{sin,cos}=Math;
const sat=v=>Math.max(0,Math.min(1,v));
const mix=(a,b,u)=>a+(b-a)*u;
const ease=v=>1-(1-sat(v))**3;
const rainbow=['#ff83cb','#ffe485','#93ffc0','#68f3ff','#9ab4ff'];
// Each row stores the emblem, two poses and measured [pivot,sole,...palms].
// Coordinates are source pixels. The casting hand is also the spell origin.
const cels={
  wing:{sheet:1,icon:[14,21,508,490],rects:[[18,52,435,486],[10,508,481,1018]],points:[[270,474,196,321],[268,1006,445,613,136,661]]},
  ring:{sheet:1,icon:[533,27,1003,475],rects:[[529,60,973,489],[502,556,1024,1010]],points:[[770,477,667,232],[752,998,975,686]]},
  clock:{sheet:1,icon:[1045,41,1500,486],rects:[[1041,4,1396,494],[1040,506,1480,1017]],points:[[1284,482,1325,155],[1284,1006,1457,638]]},
  shower:{sheet:2,icon:[9,553,477,984],rects:[[37,2,408,506],[13,506,457,1021]],points:[[285,494,357,110],[269,1010,444,521]]},
  rose:{sheet:2,icon:[522,548,983,984],rects:[[521,4,967,505],[498,546,944,1013]],points:[[784,493,824,267,884,260],[757,992,764,973,808,973]]},
  dragon:{sheet:2,icon:[989,537,1536,981],rects:[[1043,7,1446,456],[976,523,1536,919]],points:[[1304,444,1229,239],[1238,908,1491,651,1443,649]]}
};
function stamp(c,img,id,x,y,r,a=0,aspect=1){
  if(!(r>0))return;
  const [l,t,b,d]=cels[id].icon,w=b-l,h=d-t,k=r*2/Math.max(w,h);
  c.save();c.translate(x,y);c.rotate(a);c.scale(1,aspect);
  c.drawImage(img,l,t,w,h,-w*k/2,-h*k/2,w*k,h*k);c.restore();
}
function icon(canvas,img,id){
  const c=canvas.getContext('2d'),r=canvas.width/2;
  c.clearRect(0,0,canvas.width,canvas.height);
  stamp(c,img,id,r,r,r*.98);
}
function pose(a,d,calm){
  const {id}=a.magic;
  const entry=cels[id];
  const i=d<a.release?0:1;
  const [pivot,sole,...hands]=entry.points[i];
  const [x,y,x2,y2]=entry.rects[i];
  const scale=1/(id==='rose'?520:504);
  const pull=sin(pi*sat(d/a.release));
  const burst=sin(pi*sat((d-a.release+.045)/(.12+a.impact-a.release)));
  const jump=sin(pi*sat((d-a.release*.4)/(a.impact-a.release*.4+.165)));
  const tilt=calm?0:.04*burst-.042*pull;
  const ox=calm?0:(id==='dragon'?.108:.06)*burst-.043*pull;
  const lift=calm?0:jump*({wing:.105,ring:.032,clock:.018,shower:.062,rose:0,dragon:.148}[id]);
  const palms=[];
  for(let j=0;j<hands.length;j+=2){
    const dx=(hands[j]-pivot)*scale,dy=(hands[j+1]-sole)*scale;
    palms.push([ox+dx*cos(tilt)-dy*sin(tilt),-lift+dx*sin(tilt)+dy*cos(tilt)]);
  }
  return {key:'yuki-spells-'+entry.sheet,i,ox,lift,tilt,pivot,sole,scale,rect:[x,y,x2-x,y2-y],palms};
}
function ribbon(c,path,start,end,width,color){
  if(start>=end)return;
  c.beginPath();
  for(let i=0;i<=18;i++){
    const p=path(mix(start,end,i/18));
    c.lineTo(p[0],p[1]);
  }
  c.lineWidth=width;c.strokeStyle=color;c.lineJoin='round';c.lineCap='round';c.stroke();
}
function flight(c,img,m,path,k,r,angle){
  const [x,y]=path(k);
  const tail=sat(k-.62);
  ribbon(c,path,tail,k,r*.76,m.color+'65');
  ribbon(c,path,tail,k,r*.23,m.light);
  for(let j=1;j<=7;j++){
    const u=k-j*.066;
    if(u<=0)continue;
    const [bx,by]=path(u);
    glint(c,bx,by+sin(j*4+k*6)*r*.52,r*(.31-.025*j),j+u*4,j%2?m.light:'white');
  }
  glow(c,x,y,r*2.02,m.color,.74);
  stamp(c,img,m.id,x,y,r,angle);
}
function orbit(c,x,y,r,a,col){
  c.save();c.translate(x,y);c.rotate(a);c.scale(1,.33);
  arc(c,0,0,r,col,r*.059);
  arc(c,0,0,r*.944,'#fffef6',r*.024,0,pi*1.49);c.restore();
}
function wings(c,img,m,k,v,sx,sy,x,y,r){
  const path=u=>[mix(sx,x,u),mix(sy,y,u)-r*.246*sin(pi*u)];
  const [bx,by]=path(k);
  for(let i=0;i<3;i++){
    ribbon(c,u=>{const p=path(u);return [p[0],p[1]+r*(i-1)*.122*sin(pi*u)];},sat(k-.91),k,r*.016,i===1?'#ecfffa':m.color);
  }
  flight(c,img,m,path,k,r*.233,-.24*cos(pi*k));
  for(let j=0;j<8;j++){
    const f=sat((k-.38+j*.03)*.61+v*1.2);
    const a=j*2.4-f*1.31;
    const rad=r*.64*f;
    const px=bx+rad*cos(a),py=by+rad*.77*sin(a);
    crystal(c,px,py,a-f*4,r*.166*sin(pi*f),r*.023,m.light);
  }
}
function rings(c,img,m,k,v,sx,sy,x,y,r){
  const path=u=>[mix(sx,x,u),mix(sy,y,u)-r*.15*sin(pi*u)];
  const [bx,by]=path(k);
  ribbon(c,path,sat(k-.72),k,r*.09,m.color+'aa');
  for(let j=0;j<3;j++){
    const u=k-.126*j;
    if(u<0)continue;
    const [px,py]=path(u);
    orbit(c,px,py,r*(.231-j*.039),k*1.78-j*.54,m.light);
  }
  glow(c,bx,by,r*.46,m.color,.63);
  const radius=r*(.207+ease(v*3)*.34);
  stamp(c,img,'ring',bx,by,radius,k*4.73+v*5,.84+.16*sin(k*9));
  for(let j=0;j<10;j++){
    const a=j*tau/10+k*2+v*3;
    glint(c,bx+radius*cos(a),by+radius*sin(a),r*.046,a,m.light);
  }
}
function timepiece(c,img,m,k,v,sx,sy,x,y,r){
  const path=u=>[mix(sx,x,u),mix(sy,y,u)-r*.14*sin(pi*u)];
  const [bx,by]=path(k);
  ribbon(c,path,0,k,r*.041,m.light);
  glow(c,bx,by,r*.54,m.color,.69);
  const rad=r*(.27+.205*ease(k));
  arc(c,bx,by,rad,m.color,r*.024);
  arc(c,bx,by,rad*.96,'#fffad2',r*.009);
  for(let j=0;j<24;j++){
    const a=j*tau/24;
    arc(c,bx,by,rad*.87,j%2?'white':m.light,rad*(j%2?.067:.156),a,a+.034);
  }
  const tick=Math.round(k*8)*pi/6;
  for(const a of [tick,pi*1.25]){
    ribbon(c,u=>[bx+sin(a)*rad*.77*u,by-cos(a)*rad*.77*u],0,1,r*.018,m.light);
  }
  stamp(c,img,'clock',bx,by,r*(.236-.134*ease(v*6)),0);
  if(v>0)for(let j=0;j<4;j++){
    const a=j*pi/2+pi*.25;
    glint(c,bx+rad*cos(a),by+rad*sin(a),r*.084,0,'#fffde3');
  }
}
function stars(c,img,m,k,v,sx,sy,x,y,r,top){
  const sky=Math.max(top+r*.09,Math.min(sy,y-r*.71));
  seal(c,x-r*.19,sky,r*.255,k*2,m.color,sat(k*5)*.86,false);
  for(let j=-1;j<=1;j++){
    const path=u=>{
      const u1=sat(u/.31),fall=sat((u-.31)/.69);
      return [mix(sx,x-r*.19,u1)+r*.19*fall+j*r*.297*sin(pi*u),
        mix(sy,sky,u1)+(y-sky)*fall*fall+j*r*.11*sin(pi*u)];
    };
    flight(c,img,m,path,k,r*(j?.129:.205),0);
  }
}
function roses(c,img,m,k,v,sx,sy,x,y,r,floor){
  const path=u=>[mix(sx,x,u),mix(sy,floor,u)-r*.041*sin(pi*u)];
  ribbon(c,path,0,k,r*.043,m.color);
  for(let j=0;j<5;j++){
    const u=j/5,open=sat((k-u)*4+v*.75);
    if(!open)continue;
    const [px,py]=path(u);
    const ht=r*(.09+u*.27)*ease(open);
    crystal(c,px,py,-.24,ht,r*.07,m.color);
    stamp(c,img,'rose',px,py-ht,r*(.071+.065*u)*ease(open),open*.67+j);
  }
  const dz=ease((k-.6)*2.5);
  const by=mix(floor,y,dz);
  if(dz>0){
    glow(c,x,by,r*.53,m.color,.65);
    for(let j=-2;j<=2;j++)crystal(c,x,floor,j*.34,(floor-by)*1.09,r*.079,j%2?m.color:m.light);
    stamp(c,img,'rose',x,by,r*.293*dz,1-dz+v);
  }
}
function dragon(c,img,m,k,v,sx,sy,x,y,r){
  const path=u=>[mix(sx,x,u),mix(sy,y,u)-r*.226*sin(pi*u)+r*.108*sin(tau*u)];
  for(let i=-2;i<=2;i++){
    const strand=u=>{
      const [px,py]=path(u);return [px,py+r*i*.064*sin(pi*u)];
    };
    ribbon(c,strand,sat(k-.86),k,r*.053,rainbow[i+2]);
  }
  const [px,py]=path(k);
  glow(c,px,py,r*.54,m.color,.82);
  stamp(c,img,m.id,px-r*.106,py,r*.362,-.19*cos(tau*k));
  const span=r*(.16+.526*ease(v*5));
  ribbon(c,u=>[px+span*u,py+r*.067*u*sin(u*9+k*7)],0,1,r*.081,'#bffeff');
  glint(c,px+span,py,r*.123,k*2);
}
// Each spell reaches the stored enemy location on the impact cue.
// Overlay only a few frames past contact so the defeat stays readable.
function cast(c,img,a,d,sx,sy,x,y,r,floor,top,calm){
  if(d<a.release||d>=a.impact+.49)return;
  const m=a.magic,k=sat((d-a.release)/(a.impact-a.release)),v=Math.max(0,d-a.impact);
  const boost=a.kind==='storm';
  c.save();c.globalAlpha*=sat(1-v/(calm?.233:.37));
  if(calm){
    glow(c,x,y,r*.41,m.color,.63);
    stamp(c,img,m.id,x,y,r*.19);
  }else{
    const effect={wing:wings,ring:rings,clock:timepiece,shower:stars,rose:roses,dragon};
    const size=r*(boost?1.22:1);
    effect[m.id](c,img,m,k,v,sx,sy,x,y,size,m.id==='rose'?floor:top);
    if(boost){
      seal(c,x,y,size*.57,k+v,m.color,k*.62);
      for(let i=0;i<5;i++){
        const b=i*tau/5+k*2;
        glint(c,x+cos(b)*size*.57,y+sin(b)*size*.57,size*.079,b,m.light);
      }
    }
  }
  c.restore();
}
export const Sorcery={icon,pose,cast};
