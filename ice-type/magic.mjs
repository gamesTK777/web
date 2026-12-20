// All distances in CSS pixels, all ages in seconds on the pausable battle clock.
// Cache the detailed seals and soft lights, never whole frames or game state.
const tau=Math.PI*2, pi=Math.PI;
const sat=x=>Math.min(1,Math.max(x,0));
const out=x=>1-(1-sat(x))**3;
const rand=n=>{const a=Math.sin(n*2.217+8)*2544.23;return a-Math.floor(a);};
const atlas=new Map();
function sprite(name,size,paint){
  if(!atlas.has(name)){
    const page=document.createElement('canvas');
    page.width=page.height=size;
    const c=page.getContext('2d');
    c.translate(size/2,size/2);
    paint(c);
    atlas.set(name,page);
  }
  return atlas.get(name);
}
function glow(c,x,y,r,color,fade=1){
  if(!(r>0&&fade>0))return;
  const lamp=sprite('light'+color,128,b=>{
    const g=b.createRadialGradient(0,0,0,0,0,64);
    g.addColorStop(0,color);g.addColorStop(.45,color+'80');g.addColorStop(1,color+'00');
    b.fillStyle=g;b.fillRect(-64,-64,128,128);
  });
  const alpha=c.globalAlpha;
  c.globalAlpha*=sat(fade);
  c.drawImage(lamp,x-r,y-r,2*r,2*r);
  c.globalAlpha=alpha;
}
function poly(c,pts,color,stroke,width=1){
  c.beginPath();c.moveTo(pts[0],pts[1]);
  for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
  c.closePath();
  if(color){c.fillStyle=color;c.fill();}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
}
function arc(c,x,y,r,color,l,start=0,end=tau){
  c.strokeStyle=color;c.lineWidth=l;c.beginPath();c.arc(x,y,r,start,end);c.stroke();
}
function glint(c,x,y,r,a=0,hue='white'){
  c.save();c.translate(x,y);c.rotate(a);
  poly(c,[0,-r,r*.14,-r*.14,r*.74,0,r*.12,r*.16,0,r,-r*.12,r*.16,-r*.74,0,-r*.14,-r*.14],hue);
  c.restore();
}
function seal(c,x,y,r,angle,hue,opacity=1,full=true){
  if(r<=0||opacity<=0)return;
  const img=sprite('seal'+hue+full,512,b=>{
    b.lineJoin='round';b.lineCap='round';
    if(full){
      arc(b,0,0,221,'#ffffff',3);arc(b,0,0,211,hue,5);
      arc(b,0,0,180,'#fbffffce',2);
      b.setLineDash([3,16]);arc(b,0,0,196,'#fff',7);b.setLineDash([]);
      for(let j=0;j<12;j++){
        b.rotate(pi/6);
        poly(b,[0,-249,15,-218,0,-188,-15,-218],hue,'#fff',3);
        poly(b,[0,-244,0,-190,-11,-218],'#fff');
        arc(b,0,0,152,hue,3,.07,.46);
      }
      b.scale(.78,.78);
    }
    for(let j=0;j<6;j++){
      b.rotate(pi/3);
      poly(b,[0,-218,12,-169,6,-72,40,-82,0,-26,-40,-82,-6,-72,-12,-169],hue,'#fff',3);
      for(const side of [-1,1])for(const y of [118,159]){
        poly(b,[0,-y,side*46,-y-40,side*34,-y-12,0,-y+17],hue,'#fff',3);
      }
      poly(b,[0,-210,0,-60,-9,-173],'#fff');
      glint(b,71,-120,20,pi/6);
    }
    glint(b,0,0,65,0);
  });
  c.save();c.globalAlpha*=sat(opacity);c.translate(x,y);c.rotate(angle);
  c.drawImage(img,-r,-r,r*2,r*2);c.restore();
}
// A single shard has a bright bevel, a transparent core and a cool underside.
function crystal(c,x,y,a,len,wide,hue){
  if(len<1)return;
  c.save();c.translate(x,y);c.rotate(a);c.scale(wide,len);
  poly(c,[0,-1,1,-.38,.6,-.12,0,0,-.85,-.12,-1,-.34],'#155edbd6');
  poly(c,[0,-1,-1,-.34,-.14,-.24,.08,-.51],hue);
  poly(c,[0,-1,1,-.38,.08,-.51],'#f7ffff');
  poly(c,[.08,-.51,1,-.38,-.14,-.24],'#45acff');
  poly(c,[-1,-.34,-.14,-.24,0,0,-.85,-.12],'#b2edff');
  poly(c,[1,-.38,.6,-.12,0,0],hue);
  poly(c,[-.26,-.42,0,-1,-.05,-.48],'#fff');
  c.restore();
}
function fragments(c,x,y,r,u,count,hue){
  if(u<=0||u>=1)return;
  c.save();c.globalAlpha*=sat((1-u)*2.6);
  for(let i=0;i<count;i++){
    const a=2.4*i,v=rand(i+3);
    const px=x+Math.cos(a)*r*(.29+v)*out(u);
    const py=y+r*((Math.sin(a)*.7-.28)*(v+.38)*out(u)+u*u*.78);
    const size=r*(1-u)*(.022+v*.064);
    if(i%4<2)glint(c,px,py,size,u*6+a,i%2?hue:'#fff');
    else crystal(c,px,py,a+u*9,size*2.2,size*.35,hue);
  }
  c.restore();
}
function floor(c,x,y,r,t,hue,opacity){
  c.save();c.translate(x,y);c.scale(1,.215);
  glow(c,0,0,1.23*r,hue,opacity*.66);
  seal(c,0,0,r,t*.54,hue,opacity);
  c.restore();
}
function guard(c,x,y,size,t,durability,hit){
  const hue=durability===2?'#67ffff':'#bae0ff';
  c.save();c.translate(x,y-.51*size);c.scale(size*.32,size*.54);
  glow(c,0,0,1.1,hue,.35+hit*.62);
  const g=c.createLinearGradient(-.5,.7,.46,-.45);
  g.addColorStop(0,'#bfffffb8');g.addColorStop(.21,'#0a8ef998');
  g.addColorStop(.6,'#137cff6a');g.addColorStop(.62,'#cfffff9a');g.addColorStop(1,'#67f1ffad');
  const edge=[0,-1,.57,-.61,.62,.15,.42,.61,0,1,-.42,.61,-.62,.15,-.57,-.61];
  poly(c,edge,g,'#dfffff',.024);
  for(let i=0;i<edge.length;i+=2){
    poly(c,[edge[i],edge[i+1],edge[(i+2)%16],edge[(i+3)%16],.1,.15],i%4?'#13bfff21':'#d0ffff37');
  }
  c.scale(.87,.9);poly(c,edge,null,hue,.018);
  c.scale(1,.69);seal(c,0,0,.55,t*.43,hue,.97,false);
  if(durability===1)poly(c,[0,-1.47,.07,-.83,-.13,-.6,-.06,-.46],null,'#fff',.014);
  c.restore();
  for(let i=0;i<durability;i++)glint(c,x+size*.075*(i-(durability-1)/2),y-1.09*size,size*.047,0,'#fffbc3');
}
// Draw the ice over, not in place of, the recoil sprite.
function freeze(c,x,y,r,v,hue){
  const h=r*1.11,level=out(v*8);
  if(h<1||level<=0)return;
  c.save();c.translate(x,y);c.scale(r*.51,h);
  if(level<1){
    c.beginPath();c.rect(-1.1,-level,2.2,1.01);c.clip();
  }
  const ice=c.createLinearGradient(0,0,0,-1);
  ice.addColorStop(0,'#0092ffed');ice.addColorStop(.46,'#12cdff66');ice.addColorStop(1,'#e3ffff9b');
  poly(c,[-.57,0,-.95,-.27,-.81,-.79,-.37,-.98,.32,-1,.85,-.81,1,-.26,.53,0],ice,'#cdffff',.016);
  poly(c,[-.37,-.98,-.51,-.71,-.95,-.27,-.81,-.79],'#f9ffff9f');
  poly(c,[-.37,-.98,-.51,-.71,.35,-.85,.85,-.81,.32,-1],'#bcfffaa8');
  poly(c,[.85,-.81,.45,-.21,.53,0,1,-.26],'#70ecffc4');
  poly(c,[-.95,-.27,-.65,-.16,.37,-.86,.04,-.79],'#fff5');
  poly(c,[-.57,0,-.65,-.16,.45,-.21,.53,0],'#a4f0ff81');
  if(v>.25){
    c.strokeStyle='#e7ffff';c.lineWidth=.011;
    c.beginPath();
    c.moveTo(-.62,-.09);c.lineTo(-.24,-.41);c.lineTo(-.38,-.46);
    c.lineTo(.26,-.85);c.lineTo(.15,-1);
    c.moveTo(-.14,-.61);c.lineTo(.38,-.43);c.lineTo(.51,-.25);c.lineTo(.96,-.27);
    c.stroke();
  }
  c.restore();
  for(const side of [-1,1]){
    crystal(c,x+side*.23*r,y,side*.69,h*.45*level,r*.084,hue);
    glint(c,x+side*.4*r,y-(side>0?.8:.29)*h*level,r*.095,v*5);
  }
}
function bolt(c,sx,sy,x,y,r,d,hue){
  const end=sat((d-.045)/.15),start=sat((d-.13)/.18);
  if(end<=start)return;
  const len=Math.hypot(y-sy,x-sx),span=len*(end-start),s=Math.sin(pi*end);
  c.save();c.translate(sx,sy);c.rotate(Math.atan2(y-sy,x-sx));c.translate(start*len,0);
  const beam=c.createLinearGradient(0,0,span,0);
  beam.addColorStop(0,'#1a89ff00');beam.addColorStop(.8,hue);beam.addColorStop(1,'#faffff');
  c.globalAlpha*=sat((.31-d)*13);
  for(const side of [-1,1]){
    c.beginPath();c.moveTo(0,0);
    c.quadraticCurveTo(span*.47,side*r*(.13+s*.1),span,0);
    c.quadraticCurveTo(span*.6,side*r*.12,0,0);
    c.fillStyle=beam;c.fill();
  }
  poly(c,[0,0,span,-r*.036,span,r*.036],beam);
  glow(c,span,0,r*.4,hue,.85);
  const blade=Math.min(.62*r,span);
  crystal(c,span-blade,0,pi/2,blade,blade*.136,hue);
  glint(c,span,0,r*.131,pi/2);
  for(let k=0;k<9;k++)glint(c,span*rand(k),(rand(k+15)-.5)*r*.32,r*.045,d*6);
  c.restore();
}

// Sweep tapered ribbons through a spiral. A thin leading edge stays legible
// even on the palace's pale ice floor.
function spiral(c,x,y,r,d,hue,storm){
  if(d>=.81)return;
  const power=sat(Math.sin(pi*d/.81)*1.6);
  c.save();c.translate(x,y);c.globalAlpha*=power;
  const g=c.createLinearGradient(-r,0,r,0);
  g.addColorStop(0,'#afffff');g.addColorStop(.32,hue+'70');
  g.addColorStop(.57,'#a1ccff23');g.addColorStop(.75,'#8cefff9e');g.addColorStop(1,'#fff');
  for(let j=0;j<4;j++){
    const radius=(.52+.14*j)*r*out(d*7);
    const a=d*(7+j)+j*2.5;
    c.beginPath();
    for(let i=0;i<=48;i++){
      const u=i>24?(48-i)/24:i/24,theta=a-u*4.7;
      const lift=(i>24?.068:0)*Math.sin(pi*u);
      c.lineTo(radius*Math.cos(theta),r*(.17*Math.sin(theta)-.23*j+.36*u+.15+lift));
    }
    c.fillStyle=g;c.fill();
    arcHead(c,radius*Math.cos(a),r*(.17*Math.sin(a)-.23*j+.15),r*.06,a,hue);
  }
  for(let j=0;j<16;j++){
    const a=j*7.26+d*9,f=(j*.31+d*1.75)%1;
    glint(c,Math.cos(a)*r*(.43+f*.65),r*(.53-f*1.33),r*.037,d*4);
  }
  if(storm)for(let j=-2;j<3;j++){
    const f=sat((d-.056*Math.abs(j))*3.6);
    const bx=(j*.33+.28*(f-1))*r,by=(f*1.47-1.1)*r;
    c.save();c.globalAlpha*=sat(4*(1-f));
    crystal(c,bx,by,2.96,r*.62,r*.065,hue);
    glint(c,bx+.11*r,by+.6*r,r*.082,d*6);c.restore();
  }
  c.restore();
}
function arcHead(c,x,y,r,a,hue){
  glow(c,x,y,r*1.8,hue,.75);glint(c,x,y,r,a);
}
function blast(c,x,y,r,d,hue){
  if(d>=1.18)return;
  const open=out(d*3),fade=sat((1.18-d)*1.65),shock=out((d-.14)*1.35);
  c.save();c.globalAlpha*=fade;
  glow(c,x,y,r*1.58,hue,.48*open);
  seal(c,x,y,r*(.34+.58*open),d*1.27,'#ffcb62',.87);
  seal(c,x,y,r*open*.62,-d*.48,hue,.83,false);
  if(shock>0){
    c.translate(x,y);
    for(let i=0;i<18;i++){
      c.rotate(tau/18);
      const h=r*shock*(1.15+rand(i)*.54);
      poly(c,[0,-h,-r*.03,-h*.67,0,-h*.52,r*.028,-h*.7],i%3?'#bafcffbd':'#fff4ad');
      glint(c,0,-h,r*(i%3?.036:.09),d*4);
    }
    arc(c,0,0,r*shock*1.15,'#ffefbcdc',r*.012);
  }
  c.restore();
}
function inset(c,img,type,d,y,ww){
  const f=sat(Math.min(d*8,(1.26-d)*5));
  if(f<=0)return;
  const row=type==='wall'?0:type==='blizzard'?1:2;
  const ink=['#69faff','#dea1ff','#ffcc64'][row];
  const hh=ww*.318;
  const edge=[-2,hh*.08,ww,0,ww*.91,hh*.92,-2,hh];
  c.save();c.globalAlpha=f;
  c.translate((out(f)-1)*ww,y);
  poly(c,edge,'#0d1756',ink,5);
  c.save();c.clip();
  const sh=img.height/3;
  c.drawImage(img,0,sh*row+2,img.width,sh-4,-ww*(.042-.03*d),-.05*hh,ww*1.07,hh*1.11);
  const shine=c.createLinearGradient(ww*(d*1.6-.6),0,ww*(d*1.6-.18),hh);
  shine.addColorStop(0,'#fff0');shine.addColorStop(.6,'#fff5');shine.addColorStop(1,'#fff0');
  c.fillStyle=shine;c.fillRect(0,0,ww,hh);
  c.restore();
  poly(c,edge,null,'white',1.6);
  arcHead(c,ww*.92,hh*.92,hh*.155,d*2,ink);
  c.restore();
}
export const Vfx={seal,glow,glint,arc,fragments,floor,guard,freeze,bolt,spiral,blast,inset};
