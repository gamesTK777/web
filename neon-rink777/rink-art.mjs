import {TABLE,SIZES,normalizeSize} from './physics.mjs?v=skill-storm-1';

export const COURT = TABLE;
const {width: W, height: H, goalWidth, puckRadius, postRadius} = TABLE;
const TX = 39, TY = 47, SW = W + TX * 2, SH = H + TY * 2;
const gateLeft = (W - goalWidth) / 2, gateRight = (W + goalWidth) / 2;
const ice = {solid:'#89edff', pale:'#eafcff', rgb:'108,220,255', dark:'#124e70', base:'#2796ba'};
const fire = {solid:'#ff847b', pale:'#fff2e6', rgb:'255,105,97', dark:'#6e2936', base:'#b84e59'};
const rushGold = {solid:'#ffc96b', pale:'#fff4d8', rgb:'255,198,93'};
const skillViolet = {solid:'#e6b5ff', pale:'#f9eaff', rgb:'220,155,255'};
const skillJade = {solid:'#63f8bd', pale:'#dcfff1', rgb:'87,242,186'};
const skillAmber = {solid:'#ff834c', pale:'#fff0cf', rgb:'255,119,57'};
const splitColors = [
  skillJade,
  {solid:'#68f4f2', pale:'#dafefd', rgb:'80,235,247'},
  {solid:'#bedf76', pale:'#f2ffcb', rgb:'194,221,96'},
];
const tierColor = tier => tier === 3 ? skillAmber : tier === 2 ? skillJade : skillViolet;
const tau = Math.PI * 2;
const clamp = (x,min,max) => Math.max(min,Math.min(max,x));
const rgba = (color,alpha) => 'rgba('+color.rgb+','+clamp(alpha,0,1)+')';
const canvasFor = (width,height) => Object.assign(document.createElement('canvas'),{width,height});
const teamColor = (side,viewSide) => side === viewSide ? ice : fire;

function roundRect(context,x,y,width,height,r){
  context.beginPath();
  context.roundRect(x,y,width,height,r);
}
function line(context,x1,y1,x2,y2,stroke,width=1){
  context.beginPath();
  context.moveTo(x1,y1);
  context.lineTo(x2,y2);
  context.strokeStyle=stroke;
  context.lineWidth=width;
  context.stroke();
}
function disk(context,x,y,r,fill){
  context.fillStyle=fill;
  context.beginPath();
  context.arc(x,y,r,0,tau);
  context.fill();
}
function ring(context,x,y,r,color,width=1,start=0,end=tau){
  context.beginPath();
  context.arc(x,y,r,start,end);
  context.strokeStyle=color;
  context.lineWidth=width;
  context.stroke();
}
function ellipse(context,x,y,w,h,fill){
  context.fillStyle=fill;
  context.beginPath();
  context.ellipse(x,y,w,h,0,0,tau);
  context.fill();
}
function radial(context,x,y,r,stops){
  const g=context.createRadialGradient(x,y,0,x,y,r);
  for(const [offset,color] of stops)g.addColorStop(offset,color);
  return g;
}
function vertical(context,y1,y2,colors){
  const fill=context.createLinearGradient(0,y1,0,y2);
  for(let i=0;i<colors.length;i++)fill.addColorStop(i/(colors.length-1),colors[i]);
  return fill;
}
function polygon(context,points,fill){
  context.fillStyle=fill;
  context.beginPath();
  context.moveTo(...points[0]);
  for(let i=1;i<points.length;i++)context.lineTo(...points[i]);
  context.closePath();context.fill();
}

function paintNet(context,y,flip,color,light){
  context.save();
  context.translate(0,y);
  if(flip)context.scale(1,-1);
  const x=gateLeft-7,width=goalWidth+14;
  roundRect(context,x,-37,width,45,7);
  context.fillStyle=vertical(context,-39,9,['#6c8395','#171e29','#101923','#101a28']);
  context.fill();context.strokeStyle='#7892a6';context.lineWidth=2;context.stroke();
  roundRect(context,x+6,-32,width-12,39,5);
  context.fillStyle=vertical(context,-33,7,['#03060c','#0a111b','#182b3b']);context.fill();
  context.save();context.clip();
  for(let i=1;i<=9;i++)line(context,x+5+i*(width-10)/10,-5,x+21+i*(width-42)/10,-33,'#516981',.75);
  for(let i=1;i<=5;i++)line(context,x+8,-5-i*5,x+width-8,-5-i*5,'#344858',.7);
  if(light>0){
    const fill=vertical(context,-39,7,[rgba(color,light*.93),rgba(color,light*.44),rgba(color,0)]);
    context.fillStyle=fill;context.fillRect(x+5,-34,width-10,43);
    for(let i=0;i<6;i++){
      const value=clamp(light*7-i,0,1);
      line(context,x+13+1.5*i,-4-5*i,x+width-13-1.5*i,-4-5*i,rgba(color,value*.9),1.6);
    }
  }
  context.restore();
  line(context,x+13,-32,x+width-13,-32,color.solid,1.3);
  line(context,gateLeft+7,0,gateRight-7,0,rgba(color,.65),1.5);
  for(const post of [gateLeft,gateRight]){
    disk(context,post,0,postRadius+3,color.dark);
    disk(context,post,0,postRadius,'#d1e6ed');
    disk(context,post,0,postRadius-2,'#758d9b');
    disk(context,post-1,-1,2.3,color.pale);
  }
  context.restore();
}

function paintCourtLights(context,viewSide,quality){
  const top=teamColor(1,viewSide),bottom=teamColor(0,viewSide);
  context.save();roundRect(context,0,0,W,H,5);context.clip();
  context.fillStyle=vertical(context,0,H,['#142432','#172a39','#111f31','#162b3c','#182636']);
  context.fillRect(0,0,W,H);
  if(quality!=='low'){
    for(const [y,col] of [[45,top],[H-45,bottom]]){
      context.fillStyle=radial(context,W/2,y,380,[[0,rgba(col,.20)],[.36,rgba(col,.08)],[1,rgba(col,0)]]);
      context.fillRect(0,Math.max(0,y-380),W,440);
    }
    const glass=context.createLinearGradient(0,0,W,H);
    glass.addColorStop(.0,'rgba(225,244,255,.055)');glass.addColorStop(.34,'rgba(225,244,255,.012)');
    glass.addColorStop(.35,'rgba(225,244,255,.043)');glass.addColorStop(.64,'rgba(225,244,255,.012)');
    glass.addColorStop(.65,'rgba(225,244,255,.028)');glass.addColorStop(1,'rgba(225,244,255,0)');
    context.fillStyle=glass;context.fillRect(0,0,W,H);
  }
  context.restore();
}

function paintCourtMarkings(context,viewSide){
  // Draw the specular edge and bore as one path per layer, preserving fast title repaint.
  for(const [shift,color,r] of [[.9,'rgba(139,175,198,.19)',1.45],[0,'rgba(3,13,27,.52)',1.25]]){
    context.fillStyle=color;context.beginPath();
    for(let y=11;y<H;y+=13)for(let x=13;x<W;x+=13){
      context.moveTo(x+r,y+shift);context.arc(x,y+shift,r,0,tau);
    }
    context.fill();
  }
  for(let i=1;i<16;i++){
    const x=i*W/16;
    line(context,x,14,x,i%4===0?28:21,'#7698aa',i%4===0?1.6:1);
    line(context,x,H-14,x,H-(i%4===0?28:21),'#7698aa',i%4===0?1.6:1);
  }
  context.save();
  context.strokeStyle='rgba(188,215,231,.27)';
  context.lineWidth=1.4;
  context.strokeRect(8,8,W-16,H-16);
  context.setLineDash([6,8]);
  line(context,14,H/2,W-14,H/2,'#8fa7b9',1);
  context.setLineDash([]);
  context.beginPath();context.arc(W/2,H/2,90,0,tau);context.stroke();
  context.lineWidth=3;context.beginPath();context.arc(W/2,H/2,98,Math.PI*.17,Math.PI*.82);context.stroke();
  context.beginPath();context.arc(W/2,H/2,98,Math.PI*1.17,Math.PI*1.82);context.stroke();
  context.fillStyle='rgba(209,237,250,.23)';context.textAlign='center';context.textBaseline='middle';
  context.font='italic 900 48px Arial,sans-serif';context.fillText('777',W/2,H/2-6);
  for(const side of [0,1]){
    const y=side===0?H:0,sign=side===0?-1:1,color=teamColor(side,viewSide);
    context.strokeStyle=rgba(color,.37);context.lineWidth=1.6;
    context.beginPath();context.ellipse(W/2,y,122,113,0,side===0?Math.PI:0,side===0?tau:Math.PI);context.stroke();
    line(context,gateLeft-36,y+sign*147,gateLeft-16,y+sign*147,rgba(color,.41),1);
    line(context,gateRight+16,y+sign*147,gateRight+36,y+sign*147,rgba(color,.41),1);
    disk(context,W/2-0,y+sign*147,4,rgba(color,.46));
  }
  context.restore();
}

function paintRails(context,viewSide){
  const rail=14;
  const top=teamColor(1,viewSide),bottom=teamColor(0,viewSide);
  const zones=[[0,H*.45,top],[H*.55,H,bottom]];
  const bevel=context.createLinearGradient(-rail,0,0,0);
  bevel.addColorStop(0,'#0b1420');bevel.addColorStop(.32,'#354652');bevel.addColorStop(.50,'#17232d');
  bevel.addColorStop(.73,'#415866');bevel.addColorStop(.91,'#899ca6');bevel.addColorStop(1,'#273946');
  for(const mirror of [false,true]){
    context.save();
    if(mirror){context.translate(W,0);context.scale(-1,1);}
    context.fillStyle=bevel;context.fillRect(-rail,-7,rail,H+14);
    line(context,-15,7,-15,H-7,'#a0b0bb',.8);
    line(context,-8,0,-8,H,'#16232d',4);
    for(const [min,max,color] of zones){
      line(context,-8,min+8,-8,max-8,rgba(color,.69),1.6);
      for(let y=min+22;y<max-10;y+=22){
        line(context,-10,y,-6,y,'#213b49',2.8);
        line(context,-4,y,-2,y,rgba(color,.51),1.2);
      }
    }
    for(const y of [22,H*.25,H*.5,H*.75,H-22]){
      disk(context,-20,y,3,'#04080e');disk(context,-20,y,2.1,'#667786');
      line(context,-21,y+.6,-19,y-.6,'#283742',.7);
    }
    context.restore();
  }
  for(const [y,col] of [[0,top],[H,bottom]]){
    const offset=y===0?-1:1;
    for(const [from,to] of [[5,gateLeft-9],[gateRight+9,W-5]]){
      context.fillStyle=vertical(context,y-9,y+9,['#9caeb9','#263542','#4d646f']);
      context.fillRect(from,y+Math.min(0,offset*12),to-from,12);
      line(context,from,y+offset*9,to,y+offset*9,'#162632',3.5);
      line(context,from+3,y+offset*9,to-3,y+offset*9,rgba(col,.82),1.5);
      for(let x=from+8;x<to-7;x+=18)line(context,x,y+offset*6,x,y+offset*11,'#203643',1.7);
    }
    paintNet(context,y,y===H,col,0);
  }
  for(const [x,y,angle,col] of [[-2,-2,0,top],[W+2,-2,tau/4,top],[W+2,H+2,tau/2,bottom],[-2,H+2,tau*.75,bottom]]){
    context.save();context.translate(x,y);context.rotate(angle);
    polygon(context,[[-24,12],[-24,-7],[-7,-23],[13,-23],[13,-11],[6,-8],[-8,5],[-11,12]],'#384958');
    line(context,-20,-6,-7,-20,'#738998',1.6);
    line(context,-18,-3,-5,-17,col.solid,2.2);
    context.restore();
  }
}

function buildSurface(viewSide,quality){
  const canvas=canvasFor(SW,SH),context=canvas.getContext('2d');
  context.translate(TX,TY);
  roundRect(context,-TX+4,-TY+14,W+2*TX-8,H+2*TY-25,31);
  context.fillStyle='#040913';context.fill();
  roundRect(context,-TX+7,-TY+6,W+2*TX-14,H+2*TY-12,29);
  context.fillStyle=vertical(context,-TY,H+TY,['#415461','#101821','#243340','#0e1820','#455766']);
  context.fill();context.strokeStyle='#8395a1';context.lineWidth=1.5;context.stroke();
  roundRect(context,-27,-19,W+54,H+38,18);
  context.fillStyle='#0b1520';context.fill();context.strokeStyle='#3c4f5c';context.stroke();
  paintCourtLights(context,viewSide,quality);
  paintCourtMarkings(context,viewSide);
  paintRails(context,viewSide);
  return canvas;
}

function paintMallet(context,mallet,color,quality,tier,breathe){
  const {x,y}=mallet;
  const r=Number.isFinite(mallet.radius)&&mallet.radius>6 ? mallet.radius : SIZES[normalizeSize(mallet.size)].radius;
  if(quality!=='low'){
    const glow=r+18;
    context.fillStyle=radial(context,x,y+2,glow,[[0,rgba(color,.26)],[.7,rgba(color,.14)],[1,rgba(color,0)]]);
    context.fillRect(x-glow,y+2-glow,glow*2,glow*2);
  }
  if(tier){
    const accent=tierColor(tier),glow=r+16;
    if(quality!=='low'){
      context.fillStyle=radial(context,x,y,glow,[[0,rgba(accent,0)],[.56,rgba(accent,0)],[.8,rgba(accent,.37*breathe)],[1,rgba(accent,0)]]);
      context.fillRect(x-glow,y-glow,glow*2,glow*2);
    }
    const segments=tier+1;
    for(let i=0;i<segments;i++){
      const start=(-.25+i/segments)*tau;
      ring(context,x,y,r+5,rgba(accent,breathe),1.7+tier*.36,start+.17,start+tau/segments-.17);
    }
    if(tier===3)ring(context,x,y,r+10,rgba(accent,.4),1);
  }
  ellipse(context,x+2.6,y+6,r+3,r,'rgba(3,8,15,.72)');
  ellipse(context,x,y+2,r,r-1,'#0a1420');
  const rim=vertical(context,y-r,y+r,['#f2fbff','#435660','#1b2b35','#668194']);
  disk(context,x,y,r,rim);
  disk(context,x,y,r-2,color.solid);
  disk(context,x,y,r-4.5,vertical(context,y-r,y+r,[color.base,color.dark,'#0d1825',color.base]));
  context.strokeStyle=rgba(color,.8);context.lineWidth=1.3;context.beginPath();
  context.arc(x,y,r-6,Math.PI*.17,Math.PI*.77);context.stroke();
  context.beginPath();context.arc(x,y,r-6,Math.PI*1.17,Math.PI*1.77);context.stroke();
  ellipse(context,x+1,y+3,r*.58,r*.51,'rgba(3,12,22,.74)');
  const grip=radial(context,x-4,y-6,r*.86,[[0,'#5a6e7b'],[.42,'#2e4554'],[.74,'#152330'],[1,'#080f18']]);
  disk(context,x,y-1,r*.54,grip);
  line(context,x-5,y-3,x+5,y-3,color.pale,1.1);
  if(color===ice){
    polygon(context,[[x,y+3],[x+2.8,y+5.2],[x,y+7.2],[x-2.8,y+5.2]],color.solid);
  }else{
    line(context,x-3,y+5,x+3,y+5,color.solid,1.8);
  }
}

function paintPuck(context,puck,quality,accent){
  const {x,y}=puck,r=puckRadius;
  if(quality!=='low'){
    const glow=accent?29:24,color=accent??ice;
    context.fillStyle=radial(context,x,y,glow,[[0,rgba(color,accent?.54:.4)],[.54,rgba(color,accent?.24:.18)],[1,rgba(color,0)]]);
    context.fillRect(x-glow,y-glow,glow*2,glow*2);
  }
  ellipse(context,x+2,y+4,r+1,r,'#03080ebd');
  disk(context,x,y,r,vertical(context,y-r,y+r,['#ffffff','#f1fbff','#adc1d3','#e4f8ff']));
  disk(context,x,y,r-3,'#07111d');
  disk(context,x,y,r-5.3,radial(context,x-3,y-4,r,[[0,'#577185'],[.62,'#182a3c'],[1,'#0b151f']]));
  if(accent){
    context.strokeStyle=accent.solid;context.lineWidth=1.75;
    context.beginPath();context.arc(x,y,r-4,Math.PI*.95,Math.PI*1.75);context.stroke();
    context.beginPath();context.arc(x,y,r-4,0,Math.PI*.38);context.stroke();
  }
  line(context,x-3,y,x+3,y,accent?.pale??'#b5d5e3',1.4);
}

function paintArena(context,width,height,low){
  context.clearRect(0,0,width,height);
  const center=context.createRadialGradient(width*.52,height*.45,0,width*.52,height*.45,Math.max(width,height)*.61);
  center.addColorStop(0,'#152838');center.addColorStop(.57,'#0c1927');center.addColorStop(1,'#050912');
  context.fillStyle=center;context.fillRect(0,0,width,height);
  if(low)return;
  const color1=radial(context,width*.05,height*.93,width*.58,[[0,'#3377a52f'],[1,'#3377a500']]);
  const color2=radial(context,width*.94,height*.04,width*.65,[[0,'#bd43532c'],[1,'#bd435300']]);
  context.fillStyle=color1;context.fillRect(0,0,width,height);context.fillStyle=color2;context.fillRect(0,0,width,height);
  context.lineWidth=1;context.strokeStyle='#9ac9de0b';
  for(let y=22;y<height;y+=24){
    context.beginPath();context.moveTo(0,y);context.lineTo(width,y);context.stroke();
  }
  for(let x=-height;x<width+height;x+=29){
    context.beginPath();context.moveTo(x,0);context.lineTo(x-height*.36,height);context.stroke();
  }
}

function fadeArenaEdges(context,width,height){
  context.save();context.globalCompositeOperation='destination-in';
  const horizontal=context.createLinearGradient(0,0,width,0);
  for(const [offset,alpha] of [[0,0],[.13,1],[.9,1],[1,0]])
    horizontal.addColorStop(offset,'rgba(0,0,0,'+alpha+')');
  context.fillStyle=horizontal;context.fillRect(0,0,width,height);
  const verticalMask=context.createLinearGradient(0,0,0,height);
  for(const [offset,alpha] of [[0,0],[.23,1],[.79,1],[1,0]])
    verticalMask.addColorStop(offset,'rgba(0,0,0,'+alpha+')');
  context.fillStyle=verticalMask;context.fillRect(0,0,width,height);context.restore();
}

function paintRush(context,elapsed,reduced){
  const emergence=clamp(1-elapsed/.74,0,1);
  roundRect(context,-11,-11,W+22,H+22,11);
  context.strokeStyle=rgba(rushGold,.38+emergence*(reduced?.19:.47));
  context.lineWidth=1.5;context.stroke();
  if(emergence<=0||reduced)return;
  context.strokeStyle=rgba(rushGold,emergence*.67);context.lineWidth=2.5;
  context.beginPath();context.ellipse(W/2,H/2,83+181*(1-emergence),87+308*(1-emergence),0,0,tau);context.stroke();
}

function paintGuide(context,puck,tick,color){
  const g=puck.guide;
  if(!g||g.endTick<=tick)return;
  const progress=clamp((tick-g.startTick)/Math.max(1,g.endTick-g.startTick),0,1);
  const a=1-progress;
  const controlX=g.controlX*a+g.targetX*progress,controlY=g.controlY*a+g.targetY*progress;
  context.save();
  context.beginPath();context.rect(0,0,W,H);context.clip();
  context.beginPath();context.moveTo(puck.x,puck.y);context.quadraticCurveTo(controlX,controlY,g.targetX,g.targetY);
  context.strokeStyle=rgba(color,.62);context.lineWidth=2;
  context.setLineDash([5,8]);context.stroke();
  context.restore();
}

function paintDirection(context,puck,vx,vy,color,held){
  const speed=Math.hypot(vx,vy);
  if(!(speed>40))return;
  const dx=vx/speed,dy=vy/speed;
  const reach=held?74:45;
  const start=puckRadius+6;
  const endX=puck.x+dx*reach,endY=puck.y+dy*reach;
  context.save();
  context.beginPath();context.rect(0,0,W,H);context.clip();
  context.setLineDash(held?[6,5]:[]);
  line(context,puck.x+dx*start,puck.y+dy*start,endX,endY,rgba(color,held?.76:.46),held?2.3:1.35);
  context.setLineDash([]);
  line(context,endX,endY,endX-13*dx+6*dy,endY-13*dy-6*dx,rgba(color,.85),1.7);
  line(context,endX,endY,endX-13*dx-6*dy,endY-13*dy+6*dx,rgba(color,.85),1.7);
  context.restore();
}

function paintSkillTell(context,puck,tick,color,reduced,quality){
  const held=puck.holdUntil>tick;
  if(puck.guide?.endTick>tick)paintGuide(context,puck,tick,color);
  else if(held)paintDirection(context,puck,puck.holdVx,puck.holdVy,color,true);
  else if(puck.skillTier>=2)paintDirection(context,puck,puck.vx,puck.vy,color,false);
  if(!held)return;
  const left=puck.holdUntil-tick;
  const countdown=clamp(left/(puck.skillTier===1?50:80),.025,1);
  const strength=reduced?.75:.7+.11*Math.sin(left/3.5);
  const track=puckRadius+11;
  ring(context,puck.x,puck.y,track,rgba(color,.25),2);
  ring(context,puck.x,puck.y,track,rgba(color,strength),2.5,-tau/4,-tau/4+tau*countdown);
  if(quality!=='low'&&!reduced)ring(context,puck.x,puck.y,track+5+3*countdown,rgba(color,.28*strength),1);
  for(const angle of [Math.PI*.25,Math.PI*.75,Math.PI*1.25,Math.PI*1.75]){
    const dx=Math.cos(angle),dy=Math.sin(angle);
    line(context,puck.x+dx*(track+5),puck.y+dy*(track+5),puck.x+dx*(track+10),puck.y+dy*(track+10),rgba(color,.67),1.6);
  }
}

function paintStorm(context,event,progress,reduced,quality){
  const fade=1-progress,color=skillAmber;
  roundRect(context,-14,-14,W+28,H+28,15);
  context.strokeStyle=rgba(color,(reduced?.40:.9)*fade);
  context.lineWidth=reduced?2:3.2;context.stroke();
  if(reduced)return;
  if(quality!=='low'){
    const glow=78+106*progress;
    context.fillStyle=radial(context,event.x,event.y,glow,[[0,rgba(color,.3*fade)],[.62,rgba(color,.08*fade)],[1,rgba(color,0)]]);
    context.fillRect(event.x-glow,event.y-glow,2*glow,2*glow);
  }
  const reach=38+81*progress;
  for(const [dx,dy] of [[1,1],[1,-1],[-1,1],[-1,-1]]){
    line(context,event.x+dx*11,event.y+dy*14,event.x+dx*reach,event.y+dy*reach*1.16,rgba(color,.36*fade),7*fade+2);
    line(context,event.x+dx*15,event.y+dy*18,event.x+dx*reach,event.y+dy*reach*1.16,rgba(color,.93*fade),1.3);
  }
}

function paintSplit(context,event,pucks,progress,reduced){
  if(!Array.isArray(event.puckIds))return;
  const palette=event.tier===3?skillAmber:skillJade;
  const fade=1-progress;
  context.save();
  context.beginPath();context.rect(0,0,W,H);context.clip();
  context.setLineDash([6,7]);
  for(const puck of pucks){
    if(!event.puckIds.includes(puck.id))continue;
    line(context,event.x,event.y,puck.x,puck.y,rgba(palette,fade*(reduced?.4:.61)),2);
    if(!reduced)ring(context,puck.x,puck.y,puckRadius+6+progress*11,rgba(palette,fade*.7),1.5);
  }
  context.restore();
}

function paintCounter(context,event,progress,reduced){
  const reach=16+(reduced?0:32*progress),fade=1-progress;
  ring(context,event.x,event.y,reach,rgba(skillJade,.8*fade),2,-tau*.42,tau*.32);
  ring(context,event.x,event.y,reach*.68,rgba(skillJade,.53*fade),1.5,tau*.17,tau*.77);
  const side=event.side===0?-1:1;
  line(context,event.x-10,event.y-5*side,event.x,event.y+6*side,rgba(skillJade,.9*fade),2);
  line(context,event.x,event.y+6*side,event.x+10,event.y-5*side,rgba(skillJade,.9*fade),2);
}

function pulseEffects(context,effects,viewSide,reduced,quality,now,state){
  const goalLights=[0,0];
  if(state.phase==='rush'){
    const reveal=effects.findLast(event=>event.type==='rush');
    paintRush(context,reveal?Math.max(0,now-reveal.time)/1000:1,reduced);
  }
  for(const event of effects){
    const t=Math.max(0,(now-event.time)/1000);
    const energy=clamp(event.speed/1370,.18,1);
    if(event.type==='hit'||event.type==='skill'){
      const powered=event.type==='skill',tier=event.tier??1;
      const bright=powered?tierColor(tier):event.side===undefined?ice:teamColor(event.side,viewSide);
      const life=powered?.34+tier*.07:.18+energy*.16;
      if(t>life)continue;
      const progress=t/life;
      const radius=5+(reduced?.45:1)*progress*(powered?32+tier*23:16+22*energy);
      const alpha=(1-progress)*(.44+.34*energy)*(reduced?.63:1);
      ring(context,event.x,event.y,radius,rgba(bright,alpha),powered?2+tier*.5:1+energy*2);
      if(powered&&!reduced&&quality!=='low'){
        ring(context,event.x,event.y,radius*.63,rgba(bright,alpha*.65),1.2);
      }
      if(energy>.52 && !reduced && quality!=='low'){
        const particles=powered?7+tier*4:9;
        for(let n=0;n<particles;n++){
          const angle=n*tau/particles+event.id*.52,r=(6+n*.6)+(27+n*4)*progress;
          disk(context,event.x+r*Math.cos(angle),event.y+r*Math.sin(angle),1.2+(n%3)*.46,rgba(bright,.8*(1-progress)));
        }
      }
    }
    if(event.type==='arm'&&t<.28){
      ring(context,event.x,event.y,26+(reduced?0:t*120),rgba(tierColor(event.tier),(.28-t)*(reduced?1:2.2)),1.6);
    }
    if(event.type==='split'){
      if(t<.42)paintSplit(context,event,state.pucks??[],t/.42,reduced);
      if(event.tier===3&&t<.78)paintStorm(context,event,t/.78,reduced,quality);
    }
    if(event.type==='release'&&t<.33){
      const progress=t/.33,accent=tierColor(event.tier);
      ring(context,event.x,event.y,16+progress*(reduced?10:35),rgba(accent,.86*(1-progress)),2.2);
      if(event.tier===3&&!reduced)ring(context,event.x,event.y,20+progress*47,rgba(accent,.37*(1-progress)),1.4);
    }
    if(event.type==='counter'&&t<.46)paintCounter(context,event,t/.46,reduced);
    if(event.type==='wall'||event.type==='post'){
      if(t>.46)continue;
      const sideWall=event.x<22||event.x>W-22;
      const wall=sideWall?(event.x<W/2?-7:W+7):(event.y<H/2?-9:H+9);
      const along=sideWall?event.y:event.x;
      const cap=sideWall?H:W,head=Math.round(along/19)*19,col=teamColor(event.y<H/2?1:0,viewSide);
      for(let n=-7;n<=7;n++){
        const x=head+n*19,arc=t-Math.abs(n)*.031;
        if(arc<0||arc>.20||x<7||x>cap-7)continue;
        if(!sideWall&&x>gateLeft&&x<gateRight)continue;
        const stroke=rgba(col,(1-arc/.2)*(.46+.53*energy));
        if(sideWall)line(context,wall,x-6,wall,x+6,stroke,reduced?2:3.6);
        else line(context,x-6,wall,x+6,wall,stroke,reduced?2:3.6);
      }
      if(event.type==='post')disk(context,event.x,event.y,2+energy*4,rgba(col,.8*(1-t/.46)));
    }
    if(event.type==='goal' && t<1.1){
      const col=teamColor(event.side,viewSide);
      const atTop=event.y<H/2;
      const netIntensity=clamp(t*10,0,1)*Math.min(1,(1.1-t)*3)*(reduced?.45:1);
      goalLights[event.side]=Math.max(goalLights[event.side],netIntensity);
      const perimeter=2*(W+H),phase=t*perimeter*.95;
      for(let i=0;i<95;i++){
        const d=i*perimeter/95,delta=Math.min(Math.abs(d-phase),Math.abs(d-phase+perimeter),Math.abs(d-phase-perimeter));
        const intensity=Math.max(0,1-delta/(reduced?178:323));
        if(intensity<=0)continue;
        const p=(d+(atTop?W/2:W+H+W/2))%perimeter;
        const pos=p<W?[p,-11]:p<W+H?[W+9,p-W]:p<2*W+H?[2*W+H-p,H+11]:[-9,perimeter-p];
        const strength=state.phase==='rush'?.48:.88;
        disk(context,...pos,reduced?1.8:2.8,rgba(col,(reduced?.42:strength)*intensity));
      }
    }
  }
  for(const [side,intensity] of goalLights.entries()){
    if(intensity>0)paintNet(context,side===0?0:H,side===1,teamColor(side,viewSide),intensity);
  }
  const {winner}=state;
  if(winner===0||winner===1){
    const col=teamColor(winner,viewSide);
    context.fillStyle=rgba(col,reduced?.058:.115);context.fillRect(0,0,W,H);
    roundRect(context,-12,-12,W+24,H+24,12);
    context.strokeStyle=rgba(col,.72);context.lineWidth=3;context.stroke();
  }
}

function paintTrail(context,trail,puck,now,quality,reduced,accent,rush){
  const speed=Math.hypot(puck.vx,puck.vy);
  if(speed<345||trail.length<2)return;
  const opacity=clamp((speed-300)/850,.06,.54)*(reduced?.63:1)*(rush?.75:1);
  const lifetime=quality==='low'?70:rush?86:115;
  const color=accent??ice;
  for(let i=0;i<trail.length-1;i++){
    const a=trail[i],b=trail[i+1],f=1-(now-a.now)/lifetime;
    if(f<=0||Math.hypot(a.x-b.x,a.y-b.y)>100)continue;
    context.lineCap='round';
    line(context,a.x,a.y,b.x,b.y,rgba(color,opacity*f*f),Math.max(1,f*(quality==='low'||rush?4:7)));
  }
}

function rotated(dx,dy,orientation){
  switch(orientation){
    case 1:return [-dy,dx];
    case 2:return [-dx,-dy];
    case 3:return [dy,-dx];
    default:return [dx,dy];
  }
}

export function createRinkRenderer(canvas){
  const context=canvas.getContext('2d');
  const surface=canvasFor(SW,SH),surfaceContext=surface.getContext('2d');
  const angled=canvasFor(SW,SH),angledContext=angled.getContext('2d');
  const cache=new Map();
  const events=[],trails=new Map();
  let layout=null,previousRaf=0,intervalMean=16.7,adaptive='high',frameCounter=0,background;
  let serial=-1;

  function resize(width,height,quality,angle,orientation){
    const dpr=Math.min(window.devicePixelRatio||1,quality==='low'?1:2);
    const pw=Math.max(1,Math.round(width*dpr)),ph=Math.max(1,Math.round(height*dpr));
    if(canvas.width!==pw||canvas.height!==ph){
      canvas.width=pw;canvas.height=ph;background=null;
    }
    const vignette=angle>.86;
    if(!background || background.quality!==quality || background.vignette!==vignette){
      const image=canvasFor(pw,ph),g=image.getContext('2d');
      if(g){
        g.scale(dpr,dpr);paintArena(g,width,height,quality==='low');
        if(vignette)fadeArenaEdges(g,width,height);
      }
      background={image,quality,vignette};
    }
    const turn=orientation%2,w=turn?SH:SW,h=turn?SW:SH;
    const tilt=.175*angle,shrink=1-.29*angle,skew=.108*angle;
    const gap=Math.min(17,Math.max(4,Math.min(width,height)*.025));
    const scale=Math.max(.004,Math.min((width-gap*2)/(w*(1+tilt)+h*skew),(height-gap*2)/(h*shrink+25*angle)));
    layout={width,height,orientation,angle,w,h,cx:width/2,cy:height/2-5*angle,scale,tilt,skew,shrink,dpr};
    context.setTransform(dpr,0,0,dpr,0,0);
  }

  function drawTable(source){
    const l=layout;
    const width=l.w*l.scale,height=l.h*l.scale;
    if(l.angle<.005){
      context.save();
      context.translate(l.cx,l.cy);
      context.rotate(l.orientation*Math.PI/2);
      context.scale(l.scale,l.scale);
      context.drawImage(source,-SW/2,-SH/2);
      context.restore();
      return;
    }
    if(angled.width!==l.w||angled.height!==l.h){angled.width=l.w;angled.height=l.h;}
    angledContext.setTransform(1,0,0,1,0,0);
    angledContext.clearRect(0,0,l.w,l.h);
    angledContext.translate(l.w/2,l.h/2);
    angledContext.rotate(l.orientation*Math.PI/2);
    angledContext.drawImage(source,-SW/2,-SH/2);
    const top=l.cy-height*l.shrink*.5,bottom=l.cy+height*l.shrink*.5;
    const left=(v)=>l.cx+v*height*l.skew-width*(1+v*l.tilt*2)*.5;
    const right=(v)=>l.cx+v*height*l.skew+width*(1+v*l.tilt*2)*.5;
    const depth=24*l.scale*l.angle;
    const shadow=radial(context,l.cx,bottom+depth/2,width*.55,[[0,'#000a'],[.84,'#0005'],[1,'#0000']]);
    ellipse(context,l.cx,bottom+depth*.8,width*.55,depth*1.65+5,shadow);
    polygon(context,[[left(-.5),top],[left(.5),bottom],[left(.5)+6,bottom+depth],[left(-.5)+8,top+depth*.72]],'#0c1521');
    polygon(context,[[left(.5),bottom],[right(.5),bottom],[right(.5)-9,bottom+depth],[left(.5)+8,bottom+depth]],
      vertical(context,bottom,bottom+depth,['#4a626f','#142130','#101923']));
    line(context,left(.5)+9,bottom+depth*.75,right(.5)-9,bottom+depth*.75,'#62859c',Math.max(1,layout.scale));
    for(let y=0;y<l.h;y+=8){
      const h=Math.min(8,l.h-y),v=(y+h/2)/l.h-.5;
      const sy=top+height*l.shrink*y/l.h;
      context.drawImage(angled,0,y,l.w,h,left(v),sy,right(v)-left(v),Math.min(bottom-sy,h*height*l.shrink/l.h+.44));
    }
  }

  return {
    get layout(){return layout;},
    toWorld(clientX,clientY){
      if(!layout)return {x:NaN,y:NaN};
      const box=canvas.getBoundingClientRect(),l=layout;
      const y=(clientY-box.top-l.cy)/l.scale/l.shrink;
      const x=((clientX-box.left-l.cx)/l.scale-y*l.skew)/(1+2*y*l.tilt/l.h);
      const [dx,dy]=rotated(x,y,(4-l.orientation)%4);
      return {x:dx+W/2,y:dy+H/2};
    },
    toScreen(x,y){
      if(!layout)return {x:NaN,y:NaN};
      const box=canvas.getBoundingClientRect(),l=layout;
      const [dx,dy]=rotated(x-W/2,y-H/2,l.orientation);
      return {x:box.left+l.cx+(dx*(1+2*dy*l.tilt/l.h)+dy*l.skew)*l.scale,y:box.top+l.cy+dy*l.scale*l.shrink};
    },
    event(event){
      if(!event)return;
      if(Number.isFinite(event.id)&&event.id<=serial)return;
      if(Number.isFinite(event.id))serial=event.id;
      if(event.type==='serve'||event.type==='rush')trails.clear();
      if(!['hit','wall','post','goal','skill','rush','arm','split','release','counter'].includes(event.type))return;
      events.push({...event, time:performance.now(),speed:Number.isFinite(event.speed)?event.speed:0});
      if(events.length>20)events.shift();
    },
    resetEffects(){events.length=0;trails.clear();serial=-1;},
    draw(state,{orientation=0,title=0,quality='auto',reducedMotion=false,viewSide=0,now=performance.now()}={}){
      if(!context||!state)return;
      const box=canvas.getBoundingClientRect(),width=box.width,height=box.height;
      if(width<=0||height<=0)return;
      if(quality==='auto'&&previousRaf){
        intervalMean+=.028*(clamp(now-previousRaf,5,55)-intervalMean);
        if(++frameCounter%128===0){
          if(intervalMean>25)adaptive='low';
          else if(intervalMean<19.5)adaptive='high';
        }
      }
      previousRaf=now;
      const grade=quality==='auto'?adaptive:quality;
      resize(width,height,grade,reducedMotion&&title<.5?0:clamp(title,0,1),(orientation+4)%4);
      const {mallets}=state,g=surfaceContext;
      const pucks=Array.isArray(state.pucks)?state.pucks:state.puck?[state.puck]:[];
      if(!mallets)return;
      const key=viewSide+grade;
      if(!cache.has(key))cache.set(key,buildSurface(viewSide,grade));
      g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,SW,SH);g.drawImage(cache.get(key),0,0);
      g.translate(TX,TY);
      while(events.length&&now-events[0].time>1130)events.shift();
      const rush=state.phase==='rush',inMotion=state.phase==='play'||rush;
      const isSpecial = puck => puck.specialUntil > state.tick || puck.holdUntil > state.tick || puck.guide?.endTick > state.tick;
      const accentFor = puck => {
        if(!isSpecial(puck))return rush?rushGold:null;
        return puck.skillTier===2 ? splitColors[(puck.id??0)%splitColors.length] : tierColor(puck.skillTier);
      };
      if(!inMotion)trails.clear();
      else{
        const active=new Set();
        for(const [index,puck] of pucks.entries()){
          const id=puck.id??index;
          active.add(id);
          if(!trails.has(id))trails.set(id,[]);
          const trail=trails.get(id);
          while(trail.length&&now-trail[0].now>130)trail.shift();
          if(!trail.length||now-trail.at(-1).now>10)trail.push({x:puck.x,y:puck.y,now});
          paintTrail(g,trail,puck,now,grade,reducedMotion,accentFor(puck),rush);
        }
        for(const id of trails.keys())if(!active.has(id))trails.delete(id);
      }
      pulseEffects(g,events,viewSide,reducedMotion,grade,now,state);
      for(const puck of pucks){
        if(isSpecial(puck))paintSkillTell(g,puck,state.tick,accentFor(puck),reducedMotion,grade);
      }
      const breathe=reducedMotion?.8:.74+.22*Math.sin(now/180);
      for(let i=0;i<mallets.length;i++){
        const gauge=state.skill?.[i];
        const tier=gauge?.armedUntil>state.tick ? gauge.tier||1 : 0;
        paintMallet(g,mallets[i],teamColor(i,viewSide),grade,tier,breathe);
      }
      for(const puck of pucks)paintPuck(g,puck,grade,accentFor(puck));
      if(background.vignette)context.clearRect(0,0,width,height);
      context.drawImage(background.image,0,0,width,height);
      drawTable(surface);
    }
  };
}
