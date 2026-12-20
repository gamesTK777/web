import {Vfx} from './magic.mjs?v=motion1';

// A fracture map in units of enemy height, measured up from the feet.
// The long seams start on the two cracks already visible in Vfx.freeze.
const A=[.13,.94], B=[.31,.72], C=[.19,.48], D=[.26,.28],
  E=[.035,.37], F=[-.12,.46], G=[-.31,.39], H=[-.34,.64],
  I=[-.245,.834], J=[-.21,.985], O=[-.071,.677], N=[-.194,.51];
const cells=[
  [A,[.067,1.17],[.31,1.17],B],
  [B,[.31,1.17],[.6,1.17],[.6,.85]],
  [B,[.6,.85],[.6,.62],C],
  [C,[.6,.62],[.6,.3],D],
  [D,[.6,.3],[.6,-.04],[.25,-.04]],
  [D,[.25,-.04],[-.08,-.04],E],
  [E,[-.08,-.04],[-.4,-.04],F],
  [F,[-.4,-.04],[-.6,-.04],[-.6,.24],G],
  [G,[-.6,.24],[-.6,.54],H],
  [H,[-.6,.54],[-.6,.82],I],
  [I,[-.6,.82],[-.6,1.17],[-.17,1.17],J],
  [J,[-.17,1.17],[.067,1.17],A],
  [A,B,O], [O,B,C], [C,D,E,F,N,O], [F,G,H,N], [N,H,I,O], [I,J,A,O]
];
const sat=a=>Math.max(0,Math.min(1,a));
const noise=i=>{const v=Math.sin(i*91.732+3.5)*4357.13;return v-Math.floor(v);};
const res=320;
let cache;

// Only the ice, never the character or the background, becomes debris.
// Cut the original painting once, including the small crystals on its flanks.
function split(hue){
  const shell=document.createElement('canvas');
  shell.width=shell.height=res*1.25;
  const ox=res*.625,oy=res*1.1875;
  Vfx.freeze(shell.getContext('2d'),ox,oy,res,.38,hue);
  const pieces=cells.map((points,i)=>{
    const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
    const l=Math.floor(res*Math.min(...xs))-2,top=Math.floor(-res*Math.max(...ys))-2;
    const tile=document.createElement('canvas');
    tile.width=Math.ceil(res*Math.max(...xs))-l+2;
    tile.height=Math.ceil(-res*Math.min(...ys))-top+2;
    const c=tile.getContext('2d');
    c.translate(-l,-top);
    c.beginPath();
    for(const [x,y] of points)c.lineTo(x*res,-y*res);
    c.closePath();c.clip();c.drawImage(shell,-ox,-oy);
    // Two bevels and one small specular facet per piece. Source-atop
    // preserves the shell's transparent outline at the outer edges.
    c.globalCompositeOperation='source-atop';
    c.lineWidth=11;c.strokeStyle='#186bc983';c.stroke();
    c.lineWidth=4;c.strokeStyle='#efffff';c.stroke();
    c.beginPath();
    for(let j=0;j<2;j++)c.lineTo(xs[j]*res,-ys[j]*res);
    c.lineTo(l+tile.width*.47,top+tile.height*.63);
    c.fillStyle=i%2?'#f0ffffbf':'#4892ef9e';c.fill();
    const w=tile.width/res,h=tile.height/res;
    return {tile,w,h,x:l/res+w/2,y:top/res+h/2};
  });
  return {hue,pieces};
}

function pieces(c,r,u,hue,power,variant){
  if(u>=.69)return;
  if(cache?.hue!==hue)cache=split(hue);
  // Start at the existing impact point and let the fault lines race
  // outwards before the first shards separate.
  c.save();
  if(u<.047){
    c.beginPath();c.arc(O[0]*r,-O[1]*r,r*u*20,0,Math.PI*2);c.clip();
  }
  const spread=[1,.74,1.15][power];
  for(const [i,p] of cache.pieces.entries()){
    const k=i+variant*53;
    const q=noise(k),spin=noise(k+19),depth=noise(k+37);
    const age=Math.max(0,u-.043-q*.026),life=.39+depth*.23;
    if(age>=life)continue;
    const a=Math.atan2(p.y+.56,p.x+.04)+(q-.5)*.68;
    const speed=spread*(1.25+spin*1.28);
    const vx=Math.cos(a)*speed+.18,vy=Math.sin(a)*speed*.78-1.13;
    const gravity=4.5+depth*1.5;
    const landing=(Math.sqrt(vy*vy-4*gravity*Math.min(0,p.y+.037))-vy)/(2*gravity);
    const bounce=Math.max(0,age-landing);
    const px=p.x+vx*(age-.37*age*age);
    // A single low bounce, then slide on the ice instead of falling through it.
    const py=bounce>0?Math.min(0,bounce*(gravity*bounce-.31*(vy+2*gravity*landing)))-.037
      :p.y+age*(vy+gravity*age);
    const fade=sat((life-age)*4.7);
    const size=(1-.58*sat(age*3.35))*fade;
    const roll=age*(5+spin*10)*(i%2?1:-1);
    const face=.14+.86*Math.abs(Math.cos(age*(4+18*q)));
    c.save();
    c.globalAlpha*=fade;
    c.translate(px*r,py*r);
    if(age<.29&&bounce===0&&i%2===0){
      const tail=r*age*sat(1-age/.29)*.71;
      const dx=tail*vx,dy=tail*(vy+2*gravity*age);
      c.fillStyle=power===2?'#ffefb385':'#d7ffff98';
      c.beginPath();c.moveTo(-dx,-dy);
      c.lineTo(dy*.1,-dx*.1);c.lineTo(-dy*.1,dx*.1);c.fill();
    }
    c.rotate(roll);
    c.scale(size*face,size);
    c.drawImage(p.tile,-p.w*r/2,-p.h*r/2,p.w*r,p.h*r);
    c.restore();
    if(i%3===0&&age>.035){
      const flash=Math.sin(roll*2)**8;
      Vfx.glint(c,px*r,py*r,r*.086*flash*fade,roll*.4);
    }
  }
  c.restore();
}

function dust(c,r,t,hue,power,variant){
  const count=[20,10,34][power],base=c.globalAlpha;
  const boost=power===2?1.16:power===1?.76:1;
  for(let i=0;i<count;i++){
    const k=i+variant*43;
    const a=2.4*i+variant*.91;
    const f=sat(t/(.39+.34*noise(k)));
    const trail=(1-f)**2;
    const distance=boost*(.61+.65*noise(k+81));
    const x=Math.cos(a)*r*distance*(1-trail);
    const y=r*(Math.sin(a)*.68*distance*(1-trail)-.64*f+.83*f*f);
    c.globalAlpha=base*sat((1-f)*3);
    if(f<.37){
      // Taper the brightest lines toward the point of impact.
      c.save();c.translate(x,y);c.rotate(Math.atan2(y,x));
      const w=r*.009*(1-f/.37);
      c.fillStyle=i%3?'#dfffff':hue;
      c.beginPath();c.moveTo(-w*18,0);c.lineTo(0,-w);c.lineTo(w*3,0);c.lineTo(0,w);c.fill();
      c.restore();
    }
    const s=r*(.024+.039*noise(k+12))*(.45+.55*Math.sin(15*f+i)**2);
    if(i%7===0)Vfx.seal(c,x,y,s*1.59,a+f*4,hue,.9,false);
    else Vfx.glint(c,x,y,s,a+f*2,i%4?'#ffffff':'#fff4aa');
  }
  c.globalAlpha=base;
}

// u is the elapsed battle time in seconds. Everything, including gravity
// and rotation, is sampled directly so pausing and low frame rates are safe.
function draw(c,x,y,r,u,hue,power=0,variant=0){
  if(u<0||u>=.80||r<=0)return;
  c.save();c.translate(x,y);
  const cy=-.56*r;
  const t=Math.max(0,u-.046),pulse=sat(1-t*4.3)*sat(u*22);
  const large=power===2;
  if(u<.31){
    Vfx.glow(c,0,cy,r*(.74+t),hue,pulse*.88);
    Vfx.glow(c,0,cy,r*.56,'#efffff',pulse);
  }
  if(u<.047)Vfx.freeze(c,0,0,r,.38,hue);
  pieces(c,r,u,hue,power,variant);
  c.translate(0,cy);
  if(pulse>0){
    c.save();c.globalAlpha*=pulse;
    Vfx.glow(c,0,0,r*.42,'#ffffff',pulse);
    Vfx.glint(c,0,0,r*.43*pulse,-.31);
    c.scale(1,.12);
    Vfx.glint(c,0,0,r*(large?1.9:1.13)*pulse,Math.PI/2,large?'#ffe89c':'#eeffff');
    c.restore();
  }
  if(t>0&&t<.39){
    const f=t/.39,rad=r*(large?1.06:power===1?.72:.86)*(1-(1-f)**3);
    c.save();c.globalAlpha*=(1-f)**2;
    Vfx.arc(c,0,0,rad,'#e5ffff',r*.019*(1-f));
    Vfx.arc(c,0,0,rad*.93,large?'#ffe588':hue,r*.009);
    c.restore();
  }
  if(t>0)dust(c,r,t,hue,power,variant);
  c.restore();
}

export const Shatter={draw};
