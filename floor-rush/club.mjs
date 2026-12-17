import { SparkShow } from './spark.mjs';
import { drawCrowd } from './crowd.mjs';
import { grades, gradeColors } from './rhythm.mjs?v=duo1';

const pi=Math.PI;
const tau=pi*2;
const clamp=n=>Math.min(1,Math.max(0,n));
const keys=['D','F','J','K'];
const palettes={
  club:['#ff3185','#ff85ed','#65eaff','#459aff'],
  switch:['#baff13','#ffca30','#1dffc2','#13caff'],
  bloom:['#ff458a','#ff9464','#c078ff','#67ddff']
};
const lime='#daff20';

function picture(file) {
  const image=new Image();
  image.src=new URL('./art/'+file+'.webp',import.meta.url);
  return image;
}

const venue=picture('stage');
const hands=picture('hands');

function poly(c,points,fill) {
  c.beginPath();
  c.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2) c.lineTo(points[i],points[i+1]);
  c.closePath();
  c.fillStyle=fill;
  c.fill();
}

function segment(c,x,y,x2,y2,color,width) {
  c.beginPath();
  c.moveTo(x,y);
  c.lineTo(x2,y2);
  c.strokeStyle=color;
  c.lineWidth=width;
  c.stroke();
}

function glow(c,x,y,r,color,amount) {
  const light=c.createRadialGradient(x,y,0,x,y,r);
  light.addColorStop(0,color);
  light.addColorStop(1,color+'00');
  c.save();
  c.globalAlpha*=amount;
  c.fillStyle=light;
  c.fillRect(x-r,y-r,2*r,2*r);
  c.restore();
}

function label(c,word,x,y,size,color) {
  c.save();
  c.translate(x,y);
  c.textAlign='center';
  c.textBaseline='middle';
  c.font='italic 700 '+Math.round(size)+'px Barlow, sans-serif';
  c.lineJoin='round';
  c.strokeStyle='#100523';
  c.lineWidth=Math.max(3,size*.14);
  c.strokeText(word,0,0);
  c.fillStyle=color;
  c.fillText(word,0,0);
  c.restore();
}

function lasers(c,w,h,beat,pulse,energy,colors,rush) {
  c.save();
  c.globalCompositeOperation='lighter';
  for (const sign of [-1,1]) {
    const x=w*.5+sign*Math.min(h*.22,w*.24);
    const y=h*.39;
    const sweep=.59+.56*Math.sin(beat*.66+sign*.35);
    const color=colors[sign===1?1:0];
    const length=w+h;
    const count=rush?8:5;
    c.save();
    c.translate(x,y);
    c.scale(sign,1);
    for(let j=0;j<count;j++){
      const a=sweep+.105*j*(.75+energy*.8);
      const dx=length*Math.cos(a),dy=-length*Math.sin(a);
      const thick=(j===0?.032:.0033)*length;
      c.globalAlpha=(.16+.15*energy+.36*pulse)*(j%3===0?.3:.8);
      poly(c,[0,0,dx-thick,dy-thick,dx+thick,dy+thick],color);
    }
    c.restore();
    glow(c,x,y,h*(.125+pulse*.10),color,.22+.38*pulse);
  }
  glow(c,w/2,h*.235,h*(.15+.13*energy),rush?lime:colors[2],.09+pulse*.29);
  c.restore();
}

// Each forearm is drawn from a separate pose, with the elbow outside the
// viewport. Spring forces come from the beat, input and sustained gestures.
function player(c,w,h,side,arm,beat,calm) {
  if(!hands.naturalWidth) return;
  const sign=side?1:-1;
  const swing=calm?0:Math.sin(beat*pi/2+side*pi);
  const portrait=w<h;
  const size=portrait ? w*.53 : Math.min(h*.79,w*.46);
  const lift=clamp(arm.lift);
  const lean=portrait ? .56 : .15;
  const x=portrait ? w*(.5+sign*.612) : w*.5+sign*Math.min(.427*w,h*.81);
  const y=portrait ? h*.68 : h+size*.08;
  const angle=-sign*(lean+.125*swing+.14*lift);
  const reach=.57+.41*lift+.048*swing;
  const crop=arm.pose*512;
  const anchor=[214,720,1252][arm.pose]-crop;
  c.save();
  c.translate(x,y);
  c.rotate(angle);
  c.scale(-sign*size/1024,size/1024);
  c.drawImage(hands,crop,0,512,1024,-anchor,-1024*reach,512,1024);
  if(lift>.24 && !calm) {
    c.globalCompositeOperation='lighter';
    glow(c,0,570-1024*reach,172,lime,.31*lift);
  }
  c.restore();
}

function beam(c,x,y,width,height,color,long) {
  c.save();
  c.translate(x,y);
  const r=Math.min(height*.45,8);
  c.fillStyle=color;
  c.shadowBlur=12;
  c.shadowColor=color;
  c.beginPath();
  c.roundRect(-width/2,-height/2,width,height,r);
  c.fill();
  c.shadowBlur=0;
  c.fillStyle='white';
  c.globalAlpha=.85;
  c.beginPath();
  c.roundRect(-width*.47,-height*.32,width*.94,height*.3,r);
  c.fill();
  if(long) {
    c.globalAlpha=1;
    c.fillStyle='#170f29';
    c.beginPath();
    c.roundRect(-width*.15,-height*.17,width*.30,height*.42,height*.2);
    c.fill();
  }
  c.restore();
}

export class Club {
  constructor(canvas,pads,options) {
    this.canvas=canvas;
    this.c=canvas.getContext('2d',{alpha:false});
    this.options=options;
    this.pads=pads;
    this.down=Array(4).fill(false);
  }

  resize() {
    const w=this.w=Math.max(1,this.canvas.clientWidth);
    const h=this.h=Math.max(1,this.canvas.clientHeight);
    const ratio=Math.min(window.devicePixelRatio||1,1.6,2160/w,1750/h);
    this.canvas.width=Math.round(w*ratio);
    this.canvas.height=Math.round(h*ratio);
    this.c.setTransform(ratio,0,0,ratio,0,0);
    this.unit=Math.min(w/750,h/720);
    this.trackWidth=Math.min(w*.96,Math.max(w*.57,Math.min(h*1.04,w*.83)));
    this.trackWidth=Math.min(this.trackWidth,h*1.49);
    if(w<h*.94) this.trackWidth=w*.98;
    this.padY=h-Math.max(48,Math.min(h*.128,94));
    this.line=this.padY-Math.min(39,h*.056);
    this.horizon=h*(w<h?.305:.346);
    this.pads.style.width=this.trackWidth+'px';
    this.cache=null;
  }

  begin(round,song) {
    this.round=round;
    this.song=song;
    this.lanes=palettes[song.id]||palettes.club;
    this.last=-1;
    this.charge=0;
    this.lane=0;
    this.feedback=null;
    this.rushStart=-100;
    this.show=new SparkShow();
    this.foil=null;
    this.pulses=[0,0,0,0];
    this.arms=[0,1].map(pose=>({pose,lift:.3,velocity:0,thrust:0}));
    this.clear();
    this.resize();
  }

  clear() { this.down.fill(false); }

  gesture(lane) {
    const side = lane<2 ? 0 : 1;
    if(this.round.held[side*2] || this.round.held[side*2+1]) return;
    const arm = this.arms[side];
    arm.pose = lane===1 || lane===2 ? 1 : 0;
    arm.thrust = .58;
    arm.velocity = 4.5;
  }

  respond(type,note,grade,time) {
    if(type==='rush') {
      this.rushStart=time;
      if (!this.options.calm) this.confetti();
      return;
    }
    if(type==='judge') {
      this.feedback={time,grade};
      if(grade===3) this.show.peak=null;
      else if(note.length) {
        this.pulses[note.lane]=1;
        this.show.strike(note.lane,time,1.13,this.round.combo,true);
      }
      return;
    }
    const lane=this.lane=note.lane;
    const hand=this.arms[lane<2?0:1];
    hand.pose=note.length?2:(lane===1||lane===2 ? 1:0);
    hand.thrust=1;
    hand.velocity=8.5;
    this.charge=1;
    this.pulses[lane]=1;
    const power=[1.05,.9,.76][grade]*(note.accent==null ? 1 : .87+note.accent*.26);
    this.show.strike(lane,time,power,this.round.combo);
  }

  confetti() {
    this.foil=[];
    for (let i=0;i<140;i++) {
      this.foil.push({
        offset:Math.random()*.5,
        side:i%2,
        dx:.05+Math.random()*.38,
        dy:.66+Math.random()*.58,
        angle:Math.random()*tau,
        color:[lime,'#fff',...this.song.colors][i%5]
      });
    }
  }

  shower(c,time) {
    if(!this.foil || this.options.calm) return;
    const elapsed=time-this.rushStart;
    if(elapsed>4.5) {this.foil=null;return;}
    for(const shard of this.foil){
      const t=elapsed-shard.offset;
      if(t<0) continue;
      const travel=1-Math.exp(-t*1.4);
      const direction=shard.side?-1:1;
      const x=(shard.side+direction*shard.dx*travel+.016*Math.sin(t*6+shard.angle))*this.w;
      const y=(.54-shard.dy*travel+t*t*.106)*this.h;
      if(y>this.h) continue;
      const tilt=t*9+shard.angle;
      segment(c,x,y,x+Math.cos(tilt)*10*this.unit,y+Math.sin(tilt)*14*this.unit,
        shard.color,Math.max(1,Math.abs(Math.cos(t*11)*5*this.unit)));
    }
  }

  milestone(combo,time) {
    this.show.peak={combo,start:time};
  }

  // Stable projection: camera motion affects the floor and audience, never the targets.
  width(p) { return this.trackWidth*(.245+.755*p); }
  x(lane,p) { return this.w*.5 + (lane-1.5)*this.width(p)/4; }
  y(p) { return this.horizon+(this.line-this.horizon)*p; }

  background(c,beat,energy,rush,pulse,calm) {
    const {w,h}=this;
    const angle=calm ? 0 : .014*Math.sin(beat*pi/2)+.012*this.charge*(this.lane-1.5);
    const bob=calm ? 0 : .009*h*Math.sin(beat*tau)+pulse*.006*h;
    c.save();
    c.translate(w*.5,h*.5+bob);
    c.rotate(angle);
    const zoom=1.056+(calm ? 0 : .019*pulse+.016*this.charge);
    c.scale(zoom,zoom);
    c.translate(-w/2,-h/2);
    if(venue.naturalWidth) {
      if(!this.cache) {
        const image=this.cache=document.createElement('canvas');
        image.width=venue.naturalWidth;
        image.height=venue.naturalHeight;
        const brush=image.getContext('2d');
        brush.filter='hue-rotate('+this.song.hue+'deg)';
        brush.drawImage(venue,0,0);
      }
      const height=Math.max(h*1.075,w*.562);
      const width=height*1.778;
      c.drawImage(this.cache,(w-width)/2,h*.32-.501*height,width,height);
    }
    c.fillStyle='#060415';
    c.fillRect(-w*.1,h*.76,w*1.2,h*.34);
    if(!calm) lasers(c,w,h,beat,pulse,energy,this.song.colors,rush);
    drawCrowd(c,w,h,beat,energy,this.charge,this.lane,this.song.colors,calm);
    c.restore();
    const shade=c.createLinearGradient(0,0,0,h);
    shade.addColorStop(0,'#060214d9');
    shade.addColorStop(.22,'#06021400');
    shade.addColorStop(.61,'#06021400');
    shade.addColorStop(1,'#040213de');
    c.fillStyle=shade;
    c.fillRect(0,0,w,h);
  }

  // Keep the track's jacket motif on the pads, away from incoming notes.
  insignia(c,lane,width,height,lit,pressure) {
    if(this.lanes===palettes.club) return;
    const side=lane<2 ? -1 : 1;
    const r=Math.min(width*.079,height*.29);
    const push=this.options.calm ? 0 : pressure;
    c.save();
    c.translate(side*width*(.314+.034*push),0);
    c.scale(side,1);
    const hue=lit ? '#190d34' : this.lanes[lane];
    if(this.song.id==='switch') {
      c.lineJoin='round';
      c.lineCap='round';
      c.lineWidth=Math.max(1.6,r*.27);
      c.strokeStyle=hue;
      for(const x of [-.89,-.12,.65]){
        c.globalAlpha=lit ? .85 : .67+x*.33;
        c.beginPath();
        c.moveTo(x*r,-r*.67);
        c.lineTo((x+.55)*r,0);
        c.lineTo(x*r,r*.67);
        c.stroke();
      }
    } else {
      c.rotate(push*.52);
      for(let i=0;i<6;i++){
        c.rotate(pi/3);
        c.globalAlpha=i%2 ? .64 : 1;
        poly(c,[0,-r*1.08,r*.21,-r*.5,0,-r*.14,-r*.21,-r*.5],hue);
      }
    }
    c.restore();
  }

  road(c,time,approach,pulse) {
    const {horizon,line,w,h,round,lanes}=this;
    const bottom=1+(h-line)/(line-horizon);
    const span=this.width(bottom)/2;
    const top=this.width(0)/2;
    const dark=c.createLinearGradient(0,horizon,0,h);
    dark.addColorStop(0,'#10071ad4');
    dark.addColorStop(.73,'#0a041bec');
    dark.addColorStop(1,'#080414e0');
    poly(c,[w/2-top,horizon,w/2+top,horizon,w/2+span,h,w/2-span,h],dark);
    for(let i=0;i<=4;i++){
      const edge=i===0||i===4;
      segment(c,this.x(i-.5,0),horizon,this.x(i-.5,bottom),h,
        edge ? (i===0?lanes[0]:lanes[3]) : '#af99eb77',edge ? 2.5:1.2);
    }
    const from=Math.max(0,Math.floor(round.beat));
    for(let i=from;i<round.chart.beats.length;i++){
      const p=1-(round.chart.beats[i]-time)/approach;
      if(p<0) break;
      segment(c,this.x(-.5,p),this.y(p),this.x(3.5,p),this.y(p),i%4?'#ddbdff25':'#f8d9ff59',1.5);
    }
    for (let i=0;i<4;i++){
      const glowLevel=Math.max(this.pulses[i],round.held[i] ? .76 : 0,this.down[i] ? .28 : 0);
      if(glowLevel>0) {
        const shaft=c.createLinearGradient(0,line,0,horizon);
        shaft.addColorStop(0,lanes[i]);
        shaft.addColorStop(1,lanes[i]+'00');
        c.save();
        c.globalAlpha=glowLevel*(this.options.calm?.24:.61);
        poly(c,[this.x(i-.5,0),horizon,this.x(i+.5,0),horizon,this.x(i+.5,1),line,this.x(i-.5,1),line],shaft);
        c.restore();
      }
    }
    c.save();
    c.shadowColor='#ffdcba';c.shadowBlur=11;
    segment(c,this.x(-.5,1),line,this.x(3.5,1),line,'#fff',3+pulse*1.8);
    c.restore();
    if(!this.options.calm) this.show.draw(c,this,time,lanes);
    for(let i=0;i<4;i++){
      const keyWidth=this.trackWidth/4;
      const x=this.x(i,1);
      const pressed=this.down[i] || round.held[i];
      const r=Math.max(8,Math.min(26,h*.036));
      const thick=clamp(this.pulses[i]+(pressed?.4:0));
      const padY=this.padY+thick*3;
      const padH=Math.min(r*1.78,keyWidth*.68);
      c.save();
      c.translate(x,padY);
      const size=keyWidth*.9;
      const lit=this.show.key(c,i,time,size,padH,lanes[i],pressed,this.options.calm);
      this.insignia(c,i,size,padH,lit,thick);
      c.font='italic 700 '+Math.max(14,Math.floor(padH*.77))+'px Barlow,sans-serif';
      c.textAlign='center';c.textBaseline='middle';
      c.fillStyle=lit?'#13091c':'white';
      c.fillText(keys[i],0,-1);
      c.restore();
    }
  }

  notes(c,time,approach) {
    const {round,lanes}=this;
    for(let i=round.first;i<round.notes.length;i++){
      const note=round.notes[i];
      const {lane,state}=note;
      if(note.time-time>approach) break;
      if(state==='done'||state==='miss') continue;
      const p=state==='holding'?1:1-(note.time-time)/approach;
      const fill=lanes[lane];
      const width=this.width(p)*.215;
      if(note.length) {
        const tail=clamp(1-(note.end-time)/approach);
        const size=this.width(tail)*.073;
        const x=this.x(lane,tail);
        const end=this.x(lane,p);
        poly(c,[x-size,this.y(tail),x+size,this.y(tail),end+width*.36,this.y(p),end-width*.36,this.y(p)],fill+'9a');
        segment(c,x,this.y(tail),end,this.y(p),'#ffffffbd',3);
        segment(c,x-size,this.y(tail),x+size,this.y(tail),'#fff',4);
      }
      beam(c,this.x(lane,p),this.y(p),width,Math.min(30,Math.max(8,this.h*.025*(.6+p*.72))),fill,note.length);
    }
  }

  effects(c,time) {
    const {w,h}=this;
    const age=time-this.feedback?.time;
    if(age>=0 && age<.41) {
      const {grade}=this.feedback;
      const jump=this.options.calm?0:Math.exp(-age*19);
      c.globalAlpha=clamp((.41-age)*8);
      label(c,grades[grade],w/2,h*(w<h ? .239:.221),Math.max(20,Math.min(59,h*.061,w*.095))*(1+.23*jump),gradeColors[grade]);
      c.globalAlpha=1;
    }
    if(time-this.rushStart<1) {
      label(c,'RUSH!',w/2,h*(w<h?.30:.292),Math.min(w*.115,h*.071),lime);
    }
  }

  draw(time) {
    const {round,c,w,h,options}=this;
    const dt=Math.max(0,Math.min(.067,time-this.last));
    this.last=time;
    const {beat,rush,energy}=round;
    const calm=options.calm;
    const pulse=calm?0:(1-(beat-Math.floor(beat)))**4;
    this.charge*=Math.exp(-dt*7);
    this.pulses=this.pulses.map(x=>x*Math.exp(-dt*8));
    c.fillStyle='#080416';
    c.fillRect(0,0,w,h);
    this.background(c,beat,energy,rush,pulse,calm);
    if(!calm) this.show.stage(c,w,h,time);
    this.shower(c,time);
    const approach=({easy:1.95,normal:1.48,hard:1.24})[this.song.level]/options.speed;
    for(let side=0;side<2;side++){
      const arm=this.arms[side];
      const hold=round.held[side*2] || round.held[side*2+1];
      arm.thrust*=Math.exp(-dt*3.8);
      const groove=calm ? .06 : .16+.14*Math.sin(beat*pi+pi*side);
      const target=hold ? .95 : arm.thrust*1.12+groove;
      arm.velocity+=(target-arm.lift)*dt*178;
      arm.velocity*=Math.exp(-dt*12);
      arm.lift=clamp(arm.lift+arm.velocity*dt);
      player(c,w,h,side,arm,beat,calm);
    }
    this.road(c,time,approach,pulse);
    this.notes(c,time,approach);
    this.effects(c,time);
  }
}
