// A single pausable clock drives the cels, projectile, recoil and sound.
// Never queue keystrokes behind animations. Every hit keeps its own anchors.
import {Sorcery} from './sorcery.mjs?v=magic1';
import {Vfx} from './magic.mjs?v=motion1';
const clamp=x=>Math.min(1,Math.max(0,x));
const smooth=x=>clamp(x)**2*(3-2*clamp(x));
const rise=x=>1-(1-clamp(x))**3;
const pi=Math.PI;
function action(type,data,t,previous,calm){
  const kind=data?.spell||type;
  const finisher=data?.unit?.kind===3&&data.defeat;
  const power=finisher?2:type==='cast'?0:1;
  const magic=type==='cast'&&!finisher?data.magic:null;
  const air=magic?['wing','shower','dragon'].includes(magic.id):type==='blizzard'||kind==='storm'||kind==='bomb';
  const wall=type==='wall';
  const rapid=!power&&!!previous&&t-previous.at<.4;
  const release=calm?.07:magic?(rapid?.107:.223):wall?.185:air?(rapid?.18:.32):rapid?.085:.166;
  const impact=release+(wall?.058:calm?.085:magic?(rapid?.152:air?.336:.283):air?.194:rapid?.101:.144);
  const split=impact+(calm?.19:finisher?.56:rapid?.29:.413);
  const breaks=!!(data?.defeat||data?.removed?.length);
  const cues=[[release,'release'],[impact,'impact']];
  if(breaks)cues.push([split+.048,'break']);
  return {at:t,kind,power,air,wall,magic,rapid,release,impact,split,breaks,cues,played:0};
}
function audio(a,d,notify){
  while(a.played<a.cues.length&&d>=a.cues[a.played][0]){
    const [at,name]=a.cues[a.played++];
    if(d-at<.11)notify(name,a.kind,a.power,a.magic);
  }
}
// Coordinates in the two 1448 × 1086 hand-registered sheets. Each record
// is [stance origin X, sole Y, casting palm X/Y, optional second palm X/Y].
// Keep the front boot planted during the lunge; the back boot slides out.
const thrust=[
  [193,353,254,145],[555,353,624,125],[916,351,957,144],[1276,350,1334,192],
  [190,711,287,488],[549,711,669,471],[910,711,1051,476],[1272,711,1421,484],
  [188,1075,311,858],[550,1075,647,847],[917,1077,982,876],[1279,1077,1345,877]
];
const aerial=[
  [193,349,249,187,194,193],[555,349,581,163,608,158],[914,348,934,208,962,195],[1278,348,1382,110,1205,129],
  [185,712,302,400,121,431],[546,704,647,388,461,399],[914,695,1029,390,977,386],[1270,647,1411,461,1373,472],
  [189,1073,311,884,101,893],[551,1073,566,1051],[912,1073,993,934,842,944],[1277,1073,1340,883]
];
function frame(times,age){
  let k=0;
  while(k<times.length-1&&age>=times[k+1])k++;
  return k;
}
const thrustTimes=[0,.029,.066,.109,.138,.166,.211,.276,.34,.425,.516];
const flightTimes=[0,.055,.107,.19,.225,.275,.32,.41,.555,.692,.806,.908];
function pose(a,t,calm,won){
  let key='yuki-cast',i=0,ox=0,lift=0,tilt=0;
  const d=a?t-a.at:100;
  if(!calm){
    // Breathing and an occasional blink, with both boots at ground level.
    tilt=.009*Math.sin(t*2.9);
    if((t+1.2)%3.93<.085)i=11;
  }
  if(a?.magic&&d>=0){
    // Bracket the spell-specific cels with anticipation and landing frames
    // from the same grounded or airborne movement as Yuki's base cast.
    const lead=calm||a.rapid?0:.076,land=a.impact+.089;
    if(d>=lead&&d<land)return Sorcery.pose(a,d,calm);
    if(!calm&&(d<lead||d<land+.143)){
      const phase=d<lead?Math.floor(d/.038):Math.min(2,Math.floor((d-land)/.047));
      if(a.air){
        key='yuki-sky';i=d<lead?[1,2][phase]:[9,10,11][phase];
      }else i=d<lead?[1,2][phase]:[9,10,0][phase];
    }
  }else if(a&&d<1){
    if(calm){
      i=d<.08?3:d<.32?6:0;
    }else if(a.air){
      key='yuki-sky';
      const u=d<a.release?d*.32/a.release:.32+(d-a.release)*(a.rapid?1.33:1);
      i=frame(flightTimes,u);
      const jump=clamp((u-.215)/.477);
      lift=.147*4*jump*(1-jump);
      ox=.068*Math.sin(jump*pi)-.022*Math.sin(pi*clamp(u/.21));
      tilt=.024*Math.sin(jump*2*pi);
    }else if(a.wall){
      key='yuki-sky';
      const u=frame([0,.052,.115,.185,.24,.315,.52,.638,.771,.875],d);
      i=[0,1,2,3,4,5,4,3,0,11][u];
      lift=.042*Math.sin(pi*clamp((d-.19)/.46));
      tilt=-.032*Math.sin(pi*clamp(d/.52));
    }else if(d<.605){
      const u=d<a.release?d*.166/a.release:.166+(d-a.release);
      i=frame(thrustTimes,u);
      ox=-.034*Math.sin(pi*clamp(u/.14))+.096*rise((u-.113)/.104)*(1-smooth((u-.308)/.249));
      tilt=-.024*Math.sin(pi*clamp(u/.14))+.038*Math.sin(pi*clamp((u-.126)/.28));
    }
  }
  // A little anticipation and a separate cheering jump after the final break.
  if(won>=1.06){
    if(!calm&&won<1.19){key='yuki-sky';i=won<1.13?1:2;tilt=0;}
    else{
      key='yuki';i=5;tilt=0;
      if(!calm)lift=.055+.221*Math.sin(pi*clamp((won-1.19)/.68));
    }
  }
  const sky=key==='yuki-sky',victory=key==='yuki';
  const [pivot,sole,...gloves]=victory?[1297,940]:(sky?aerial:thrust)[i];
  const scale=1/(victory?485:sky?334:344);
  const x=362*(i%4),y=362*Math.floor(i/4);
  const rect=victory?[1020,514,396,430]:[x-(i===6&&!sky?5:0),y,362+(i===6&&!sky?5:i===5&&!sky?-5:0),362];
  const palms=[];
  for(let j=0;j<gloves.length;j+=2){
    const px=(gloves[j]-pivot)*scale,py=(gloves[j+1]-sole)*scale;
    palms.push([ox+px*Math.cos(tilt)-py*Math.sin(tilt),-lift+px*Math.sin(tilt)+py*Math.cos(tilt)]);
  }
  return {key,i,ox,lift,tilt,pivot,sole,scale,rect,palms};
}
function hero(c,images,p,x,y,h){
  const [sx,sy,w,b]=p.rect;
  c.save();c.translate(x+p.ox*h,y-h*p.lift);c.rotate(p.tilt);
  const k=p.scale*h;
  c.drawImage(images[p.key],sx,sy,w,b,(sx-p.pivot)*k,(sy-p.sole)*k,w*k,b*k);
  c.restore();
}
function charge(c,p,a,d,x,y,h,hue,calm){
  const power=clamp(d/a.release)*(1-smooth((d-a.release)/.24));
  if(!power)return;
  const size=(.056+.104*power)*(a.power?1.12:1)*h;
  for(const [dx,dy] of p.palms){
    const px=x+dx*h,py=y+dy*h;
    c.save();c.globalAlpha=power;
    Vfx.glow(c,px,py,size*1.72,hue,.63);
    Vfx.glow(c,px,py,size*.6,'#ffffff',.95);
    Vfx.seal(c,px,py,size,calm?0:d*5,hue);
    Vfx.glint(c,px,py,size*.7,calm?0:d*2);
    if(!calm&&d<a.release){
      for(let j=0;j<9;j++){
        const angle=j*2.4+power*1.5;
        const dist=h*(.045+(1-power)*(.16+j*.021));
        Vfx.glint(c,px+Math.cos(angle)*dist,py+Math.sin(angle)*dist,h*.023,angle,hue);
      }
    }
    c.restore();
  }
}
// Accelerating ice lance. Its leading edge meets the remembered target
// exactly on the impact cue. The two ribbons lag, then snap into the hit.
function lance(c,sx,sy,x,y,h,a,d,hue){
  const u=(d-a.release)/(a.impact-a.release);
  if(u<0||u>=1.52)return;
  const f=clamp(u)**1.42,tail=clamp(u-.52)**1.56;
  const len=Math.hypot(x-sx,y-sy);
  if(len<2)return;
  c.save();c.translate(sx,sy);c.rotate(Math.atan2(y-sy,x-sx));
  const tip=len*f,span=tip-len*tail;
  c.globalAlpha*=1-smooth((u-1)/.52);
  const wave=Math.sin(pi*f),bend=-h*(a.air?.19:.061)*wave;
  const arc=t=>-h*(a.air?.19:.061)*Math.sin(pi*t);
  const g=c.createLinearGradient(tip-span,0,tip+.1,0);
  g.addColorStop(0,'#67c4ff00');g.addColorStop(.57,hue+'9a');g.addColorStop(1,'#eeffff');
  for(const s of [-1,1]){
    c.beginPath();c.moveTo(tip-span,arc(tail));
    c.quadraticCurveTo(tip-span*.4,bend+s*h*.18,tip,bend);
    c.quadraticCurveTo(tip-span*.44,bend+s*h*.068,tip-span,arc(tail));
    c.fillStyle=g;c.fill();
    c.strokeStyle=g;c.lineWidth=h*.009;c.stroke();
  }
  Vfx.glow(c,tip,bend,h*.31,hue,.9);
  c.translate(tip,bend);
  c.rotate(Math.atan(-h*(a.air?.19:.061)*pi*Math.cos(f*pi)/len));
  const blade=Math.min(.68*h,span+.045*h);
  Vfx.crystal(c,-blade,0,pi/2,blade,blade*.112,hue);
  Vfx.glint(c,0,0,.12*h,d*3);
  c.restore();
}

// Only the world camera is affected. Keep the keyboard, lettering and HUD
// outside this transform. Stagger the beats: wind-up, strike, then rupture.
function camera(a,t,calm,w,h,focus){
  if(!a||calm)return {z:1,x:0,y:0,shade:0,lines:0};
  const d=t-a.at,scale=a.power===2?1:a.power?.59:.23;
  const kick=(start,duration)=>Math.sin(pi*clamp((d-start)/duration));
  const charge=kick(0,a.impact+.03);
  const hit=kick(a.impact,.187);
  const pop=a.breaks?kick(a.split,.296):0;
  const z=1+scale*(.063*charge+.05*hit+.047*pop);
  const x=-(z-1)*w*(focus+(.32-focus)*charge);
  const shake=(hit+pop)*scale*Math.sin((d-a.impact)*55);
  return {z,x:x+shake*h*.01,y:-(z-1)*h*.62+shake*h*.006,
    shade:scale*(charge*.34+pop*.135),lines:scale*(hit*.63+pop*.77+kick(a.release,a.impact-a.release+.07)*.52)};
}
function rays(c,w,h,x,y,cam){
  if(cam.shade>0){
    c.fillStyle='rgba(14,13,77,'+cam.shade+')';c.fillRect(0,0,w,h);
  }
  if(cam.lines<.025)return;
  c.save();c.translate(x,y);
  for(let j=0;j<49;j++){
    const a=2.4*j;
    c.save();c.rotate(a);
    const far=Math.hypot(w,h);
    const end=(.24+.09*Math.sin(j*3.13))*(1-.54*cam.lines)*far;
    c.globalAlpha=cam.lines*(.38+.23*Math.cos(j));
    c.beginPath();c.moveTo(end,0);c.lineTo(far,-h*.014);c.lineTo(far,h*.009);
    c.fillStyle=j%3?'#c4fbff':'#ffe7ad';c.fill();
    c.restore();
  }
  c.restore();
}
// In local coordinates the impulse points away from Yuki, then gravity
// pulls the character back until the frost locks it in mid-air.
function recoil(age,r,room,power,calm){
  if(calm||age<0)return {dx:0,dy:0};
  const f=clamp((age-.038)/.297);
  const lift=power===2?.27:power?.184:.19;
  return {dx:Math.min(r*(power===2?.29:.20),Math.max(0,room))*rise(f),
    dy:-r*lift*(1.18*4*f*(1-f)+.34*f)};
}
function strike(c,x,y,r,v,power,hue){
  if(v<0||v>.186)return;
  const f=clamp(v/.186);
  c.save();c.translate(x,y-r*.49);
  c.globalAlpha*=.86*(1-f)**2;
  Vfx.glow(c,0,0,r*.91,hue,.78);
  Vfx.glow(c,0,0,r*.49,'#f5ffff');
  for(let j=0;j<11;j++){
    const span=r*(.31+.58*rise(f))*(1+.27*Math.cos(j*7));
    c.rotate(2.399);
    c.beginPath();c.moveTo(r*.06,0);c.lineTo(.35*span,-.043*r);
    c.lineTo(span,0);c.lineTo(.28*span,.025*r);
    c.fillStyle=j%3?'#f3ffff':power===2?'#ffd074':hue;c.fill();
  }
  c.restore();
}
export const Motion={action,audio,pose,hero,charge,lance,camera,rays,recoil,strike};
