// Render short-lived light and debris directly from song time. A dropped
// frame can't leave a burst on screen or change when it finishes.
const pi=Math.PI;
const tau=pi*2;
const clamp=x=>Math.max(0,Math.min(1,x));
const white='#ffffff';

function shard(c,x,y,dx,dy,width,color) {
  const k=width/Math.max(1,Math.hypot(dx,dy));
  const ox=k*dy,oy=-k*dx;
  c.fillStyle=color;
  c.beginPath();
  c.moveTo(x,y);
  c.lineTo(x+dx*.78+ox,y+dy*.78+oy);
  c.lineTo(x+dx,y+dy);
  c.lineTo(x+dx*.71-ox,y+dy*.71-oy);
  c.fill();
}

function spark(c,x,y,size,color,tilt) {
  c.save();
  c.translate(x,y);
  c.rotate(tilt);
  c.scale(size,size);
  c.fillStyle=color;
  c.beginPath();
  c.moveTo(0,-1.35);
  c.quadraticCurveTo(.09,-.1,1,0);
  c.quadraticCurveTo(.09,.08,0,1.35);
  c.quadraticCurveTo(-.09,.08,-1,0);
  c.quadraticCurveTo(-.09,-.1,0,-1.35);
  c.fill();
  c.restore();
}

function flare(c,x,y,w,h,color,power) {
  if(power<.01) return;
  c.save();
  c.translate(x,y);
  c.scale(w,h);
  const g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,white);
  g.addColorStop(.14,color);
  g.addColorStop(.44,color+'72');
  g.addColorStop(1,color+'00');
  c.globalAlpha=power;
  c.fillStyle=g;
  c.fillRect(-1,-1,2,2);
  c.restore();
}

// Shared particle trajectories. Draw only the subset needed by a particular
// hit. No allocations for individual sparks during dense passages.
const spray=Array.from({length:96},(_,i)=>{
  const a=((i*.618034)%1-.5)*2.88;
  const v=.42+Math.random()*.59;
  return {dx:v*Math.sin(a),dy:v*Math.cos(a),size:1+Math.random()*2.7,
    spin:Math.random()*tau,life:.235+Math.random()*.275,offset:Math.random()};
});

export function comboTier(n) {
  return n>=100 ? 4 : n>=50 ? 3 : n>=25 ? 2 : n>=10 ? 1 : 0;
}
const accents=['#ffffff','#5af5ff','#d6ff23','#ffc142','#ff60d1'];

export class SparkShow {
  constructor() {
    this.hits=[];
    this.peak=null;
    this.last=[-10,-10,-10,-10];
  }

  strike(lane,time,power,combo,release=false) {
    this.last[lane]=time;
    if(this.hits.length>=12) this.hits.shift();
    this.hits.push({lane,time,power,release,tier:comboTier(combo)});
  }

  // Behind the hands and the lanes, fan out spark fountains. The bright
  // part stays at the edges of the venue, away from incoming notes.
  stage(c,w,h,time) {
    if(!this.peak) return;
    const {start,combo}=this.peak;
    const age=time-start;
    if(age<0 || age>1.56) return;
    const tier=comboTier(combo);
    const color=accents[tier];
    const size=Math.min(h,w*.98);
    const width=Math.min(w*.34,h*.63);
    const power=clamp(1.18-age);
    c.save();
    c.globalCompositeOperation='lighter';
    for(const sign of [-1,1]){
      const x=w*.5+sign*width;
      const y=h*.52;
      const sprays=tier>=3?3:tier>=2?2:1;
      for(let j=0;j<sprays;j++) {
        const t=age-j*.083;
        if(t<0 || t>1.24) continue;
        const base=x-sign*size*.102*j;
        const angle=sign*(.23-.24*j);
        const strength=clamp(1-t*1.4);
        flare(c,base,y,size*.125,size*.135,color,strength*.66);
        // A tapered column of sparks grows from the emitter, following
        // the same direction as the individual trails.
        const length=size*.28*Math.min(1,t*9)*strength;
        if(length>1) {
          c.save();
          c.translate(base,y);
          c.rotate(angle*.83);
          const cone=c.createLinearGradient(0,0,0,-length);
          cone.addColorStop(0,white);
          cone.addColorStop(.32,color+'a0');
          cone.addColorStop(1,color+'00');
          c.globalAlpha=strength*.87;
          c.fillStyle=cone;
          c.beginPath();
          c.moveTo(-size*.007,0);
          c.lineTo(-size*.047,-length);
          c.lineTo(size*.047,-length);
          c.lineTo(size*.007,0);
          c.fill();
          c.restore();
        }
        for(let i=0;i<61;i++) {
          const s=spray[(i+19*j+(sign>0?12:0))%spray.length];
          const f=(t-.25*s.offset)*1.45;
          if(f<0||f>1) continue;
          const height=.87+s.dy*.79;
          const ox=(s.dx*.19+angle)*size;
          const py=y-size*(height*f-1.37*f*f);
          if(py>y)continue;
          const px=base+f*ox;
          c.globalAlpha=(1-f)*(.62+s.offset*.37);
          shard(c,px,py,ox*.022,size*(2.74*f-height)*.022,Math.max(.72,s.size*size/1380),i%3===0?white:color);
        }
      }
      if(tier>=3) {
        // Second bloom above the crowd for 50 and 100+.
        const f=clamp((age-.24)/1.12);
        if(f>0 && f<1) {
          const radius=(1-(1-f)**3)*size*(tier===4?.255:.195);
          const cy=h*.255+size*.075*f*f;
          flare(c,x,cy,radius,radius,color,.38*(1-f)**2);
          for(let i=0;i<55;i++) {
            const a=i*2.4;
            const r=radius*(.48+.52*spray[i].offset);
            const dx=Math.cos(a)*r,dy=Math.sin(a)*r;
            c.globalAlpha=clamp(1-f)*.96;
            shard(c,x+dx*.68,cy+dy*.68,dx*.34,dy*.34,1.8,i%2===0?white:color);
            if(i%4===0) spark(c,x+dx,cy+dy,r*.076,white,a+age*3);
          }
        }
      }
      flare(c,w*.5+sign*w*.047,h*.085,size*.17,size*.069,color,power*.53);
    }
    c.restore();
  }

  // Key surface: an LED edge stays lit for a hold. A travelling reflection
  // follows short taps even if a key is already up on the next frame.
  key(c,lane,time,width,height,color,down,calm) {
    const age=time-this.last[lane];
    const punch=age>=0?clamp(1-age/.21):0;
    const light=Math.max(down?.79:0,punch);
    c.save();
    c.beginPath();
    c.roundRect(-width/2,-height/2,width,height,Math.min(8,height*.2));
    const paint=c.createLinearGradient(0,-height/2,0,height/2);
    paint.addColorStop(0,light>.28?white:color+'7e');
    paint.addColorStop(.12,light>.28?color:color+'42');
    paint.addColorStop(1,light>.28?color+'c9':color+'18');
    c.fillStyle=paint;
    c.fill();
    c.strokeStyle=light>.44 ? white:color;
    c.lineWidth=light>.44?2.6:1.7;
    c.stroke();
    c.clip();
    if(!calm && punch>0) {
      const pos=width*(.83-punch*1.66);
      c.globalAlpha=punch*.77;
      c.fillStyle=white;
      c.transform(1,0,-.43,1,0,0);
      c.fillRect(pos,-height/2,width*.14,height);
      c.fillRect(pos+width*.175,-height/2,width*.034,height);
    }
    c.restore();
    return light>.28;
  }

  // Draw behind the moving notes so the next target remains readable.
  draw(c,club,time,lanes) {
    const {trackWidth,line,h,round}=club;
    const size=Math.min(trackWidth/4,h*.28);
    c.save();
    c.globalCompositeOperation='lighter';
    for(let lane=0;lane<4;lane++) {
      if(!round.held[lane])continue;
      const x=club.x(lane,1);
      const glow=(1+Math.cos(round.beat*tau*2))*.5;
      flare(c,x,line,size*.64,size*.54,lanes[lane],.54+.34*glow);
      for(let j=0;j<16;j++) {
        const s=spray[j];
        const f=(time*2.4+s.offset)%1;
        const dx=(s.dx*.6+(j%2?1:-1)*.31)*size;
        c.globalAlpha=1-f;
        spark(c,x+dx*(.47+f),line-size*f*.87,(1-f)*size*.069,white,time*5+s.spin);
      }
    }
    while(this.hits.length && time-this.hits[0].time>.6) this.hits.shift();
    for(const hit of this.hits) {
      const age=time-hit.time;
      if(age<0 || age>.56) continue;
      const {lane,tier,power,release}=hit;
      const x=club.x(lane,1);
      const color=lanes[lane],accent=accents[tier];
      const r=size*power*(release?1.16:1);
      const flash=clamp(1-age/.215)**1.65;
      const wave=clamp(age/.32);
      c.save();
      c.translate(x,line);
      flare(c,0,-r*.08,r*.86,r*.64,color,.9*flash);
      flare(c,0,0,r*1.13,r*.085,white,flash);
      flare(c,0,-r*.18,r*.19,r*.74,color,flash*.7);
      if(wave<1) {
        const span=.14+.73*(1-(1-wave)**3);
        c.lineCap='round';
        for(let k=0;k<2;k++) {
          c.globalAlpha=(1-wave)**1.6;
          c.lineWidth=Math.max(.6,(1-wave)*r*(k?.015:.027));
          c.strokeStyle=k ? white : color;
          const right=k?0:pi;
          c.beginPath();
          c.ellipse(0,0,span*r,span*r*.239,-.124+lane*.069,right+.32+wave,right+pi+wave);
          c.stroke();
        }
      }
      const count=26+4*tier+(release?8:0);
      for(let i=0;i<count;i++){
        const s=spray[(i+lane*15)%spray.length];
        const f=age/s.life;
        if(f>1)continue;
        const lift=1-(1-f)**3;
        const px=r*(s.dx*.79*lift+.12*Math.cos(s.spin));
        const py=r*(-s.dy*lift+.29*f*f);
        const hue=i%4===0?accent:i%3===0?white:color;
        c.globalAlpha=clamp((1-f)*1.7);
        if(i%5===0) {
          spark(c,px,py,r*(.018+.019*s.size)*(1-f*f),i%2?white:hue,s.spin+f);
        } else if(i%4===0) {
          // Broken, spinning chips of the bar, with a white reflective edge.
          c.save();
          c.translate(px,py);
          c.rotate(s.spin+f*7);
          const a=size*.024*s.size*(1-f);
          c.fillStyle=hue;
          c.fillRect(-a,-.28*a,2*a,.56*a);
          c.fillStyle=white;
          c.fillRect(-a,-.28*a,a*1.35,a*.16);
          c.restore();
        } else {
          const len=(1-f)**2*r*(.12+s.size*.062);
          shard(c,px-s.dx*len,py+s.dy*len,s.dx*len,-s.dy*len,r*s.size*.004,hue);
        }
      }
      c.globalAlpha=flash;
      spark(c,0,-r*.04,r*(.16+.14*flash),white,.12);
      c.restore();
    }
    c.restore();
  }
}
