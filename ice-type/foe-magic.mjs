import {Vfx} from './magic.mjs?v=motion1';
const {glow,glint,arc}=Vfx;
const {sin,cos,PI:pi}=Math,tau=2*pi;
const sat=u=>Math.min(1,Math.max(0,u));
const ease=u=>1-(1-sat(u))**3;
const mix=(a,b,k)=>a+(b-a)*k;
const icons=new Map();

// Tiny emblems are shared by the actual spell, Yuki's counter and the
// particles that fall when a gang member tumbles. Only 18 fixed keys.
function stamp(m){
  if(icons.has(m.pattern))return icons.get(m.pattern);
  const {pattern,hue,accent}=m;
  const el=document.createElement('canvas');el.width=el.height=160;
  const b=el.getContext('2d');b.translate(80,80);b.scale(62,62);
  b.lineCap='round';b.lineJoin='round';
  const white='#fffcf1',ink='#292056';
  function path(points,fill,stroke=white,width=.071){
    b.beginPath();
    for(let j=0;j<points.length;j+=2)b.lineTo(points[j],points[j+1]);
    if(fill){b.closePath();b.fillStyle=fill;b.fill();}
    if(stroke){b.lineWidth=width;b.strokeStyle=stroke;b.stroke();}
  }
  function round(x,y,r,fill,stroke=white,width=.065){
    b.beginPath();b.arc(x,y,r,0,tau);b.fillStyle=fill;b.fill();
    if(stroke){b.lineWidth=width;b.strokeStyle=stroke;b.stroke();}
  }
  function gem(x,y,r,n=4){
    const pts=[];
    for(let j=0;j<n*2;j++){
      const a=j*pi/n,k=j%2?r*.41:r;
      pts.push(x+k*sin(a),y-k*cos(a));
    }
    path(pts,accent,white,.046);
  }
  switch(pattern){
    case 'leaf':
      for(let j=0;j<4;j++){
        b.rotate(pi/2);path([0,0,-.18,-.62,.33,-1.02,.36,-.38,.16,-.16],hue);
        path([0,0,.33,-1.02,.36,-.38], '#1b9972',null);
      }
      round(0,0,.239,accent);round(0,0,.11,ink,null);break;
    case 'pollen':
      for(let j=0;j<6;j++){b.rotate(pi/3);round(0,-.6,.39,accent,white,.04);}
      round(0,0,.49,hue,'#ed740c');gem(0,0,.35);break;
    case 'acorn':
      path([-.73,-.25,-.51,.59,0,1,.57,.56,.74,-.25],'#bf602d');
      path([-.44,-.18,-.25,.46,-.04,.55,-.21,-.24],accent,null);
      path([0,-.62,.11,-1.1,.3,-1.06,.22,-.63],'#bc5c29');
      path([-.86,-.21,-.73,-.62,0,-.79,.67,-.63,.86,-.22,.12,-.08],'#884221',accent);
      for(let j=-1;j<=1;j++)path([-.17+.38*j,-.49,.38*j,-.31,.15+.38*j,-.49],null,hue);break;
    case 'bubble':
      round(0,0,.89,'#3edcff58',accent);
      arc(b,0,0,.75,'#47ecff',.18,.36,2.8);arc(b,0,0,.73,'#ffcaff',.106,3.6,4.74);
      round(-.42,-.39,.16,white,null);glint(b,.52,.38,.43,.22);break;
    case 'anchor':
      round(0,-.68,.26,ink,accent,.11);
      for(const [w,color] of [[.26,'#01255b'],[.16,'#b4f5ff']]){
        path([0,-.41,0,.82],null,color,w);path([-.52,-.21,.52,-.21],null,color,w);
        path([-.8,.27,-.59,.65,0,.88,.59,.65,.8,.27],null,color,w);
      }
      for(const s of [-1,1])path([s*.49,.32,s*.9,.04,s*1.05,.52],accent);
      break;
    case 'hoop':
      for(let j=0;j<9;j++){
        b.rotate(tau/9);path([-.33,-.61,-.18,-1.18,.11,-.61],hue,accent,.044);
      }
      arc(b,0,0,.71,hue,.31);arc(b,0,0,.67,accent,.14);arc(b,0,0,.59,white,.05);break;
    case 'needle':
      path([-1.19,0,-.42,-.23,-.26,-.09,.78,-.09,.78,.09,-.26,.09,-.42,.23],hue);
      round(.55,0,.224,ink,accent);gem(.55,0,.124);
      path([-.96,0,-.28,0],null,white,.05);break;
    case 'spring':
      path([.3,-.53,.91,-.51,1,.5,.3,.57],hue);
      round(-.18,0,.75,'#ec432b');
      round(-.07,.5,.34,accent);
      arc(b,-.18,0,.57,accent,.14,3.42,4.9);gem(.15,-.23,.21);break;
    case 'chime':
      for(const side of [-1,1]){
        round(.49*side,.28-.12*side,.33,accent);
        path([.49*side+.22,.26-.12*side,.49*side+.22,-.8-side*.12],null,white,.17);
      }
      path([-.29,-.74,.7,-.99,.7,-.71,-.29,-.46],hue);break;
    case 'moon':
      b.beginPath();b.moveTo(.51,-.88);b.bezierCurveTo(-1.42,-1.07,-1.39,1.09,.54,.86);
      b.bezierCurveTo(-.36,.49,-.39,-.56,.51,-.88);b.fillStyle=accent;b.fill();
      b.strokeStyle=white;b.lineWidth=.078;b.stroke();gem(.48,.02,.424);break;
    case 'candy':
      for(const j of [-1,1])path([.36*j,0,1.05*j,-.45,1.01*j,.49],accent);
      round(0,0,.671,hue);
      for(let j=0;j<5;j++){b.rotate(tau/5);arc(b,0,-.29,.31,white,.125,.06,1.65);}
      break;
    case 'card':
      path([-.59,-.91,.6,-.91,.6,.91,-.59,.91],white,ink,.07);
      path([0,-.58,.406,0,0,.58,-.406,0],'#f63d73',accent);
      for(const j of [-1,1])round(j*.4,j*.68,.11,ink,null);break;
    case 'snowball':
      round(0,0,.956,'#95d6ff');round(-.12,-.11,.79,accent,null);
      for(let i=0;i<6;i++){b.rotate(pi/3);path([0,0,0,-.681],null,hue,.077);path([-.17,-.418,0,-.291,.17,-.418],null,hue,.057);}
      break;
    case 'rose':
      for(let i=0;i<8;i++){b.rotate(2.4);round(0,-.49+i*.04,.45-i*.019,i%2?'#d32b77':hue,accent,.049);}
      gem(0,0,.21);break;
    case 'shield':
      path([-.83,-.67,0,-.99,.83,-.67,.64,.36,0,1.02,-.66,.36],'#184baa',accent,.11);
      path([0,-.87,.73,-.58,.53,.36,0,.87],hue,null);
      gem(0,-.1,.61,6);break;
    case 'bolt':
      path([.23,-1.11,-.72,.12,-.13,.08,-.32,1.09,.76,-.28,.16,-.24,.58,-1.11],accent,white,.093);break;
    case 'ribbon':
      for(let i=0;i<2;i++){
        b.rotate(pi);path([0,0,.63,-.64,.98,-.41,1,.37,.61,.45],i?accent:hue);
        path([0,0,.58,.77,.2,.66,.07,.94],accent);
      }
      gem(0,0,.38);break;
    case 'meteor':
      path([-.82,.07,-.31,-.71,.16,-.57,.87,-.83,.55,-.21,1.06,.17,.04,.79,-.63,.65],hue,accent);
      round(-.24,.17,.61,'#61264a',accent);path([-.67,.01,-.33,-.21,-.21,.2,.25,.02],null,hue,.089);
      glint(b,-.29,.32,.31,-.41);break;
  }
  icons.set(pattern,el);
  return el;
}
function mote(c,m,x,y,r,a=0){
  if(r<.1)return;
  c.save();c.translate(x,y);c.rotate(a);
  c.drawImage(stamp(m),-1.29*r,-1.29*r,2.58*r,2.58*r);c.restore();
}
function streak(c,points,width,color){
  c.strokeStyle=color;c.lineWidth=width;c.lineJoin='round';c.lineCap='round';
  c.beginPath();for(const [x,y] of points)c.lineTo(x,y);c.stroke();
}

// The warning, projectile and hit all read the battle clock. The shorter
// reply to a correct letter is purely visual and meets Yuki's lance.
function attack(c,m,x,y,tx,ty,ground,r,f,calm,reply=false){
  const {pattern:p,hue,accent}=m;
  f=sat(f);
  c.save();
  if(calm){
    glow(c,mix(x,tx,f),mix(y,ty,f),r*.31,hue,.58);
    mote(c,m,mix(x,tx,f),mix(y,ty,f),r*.14);
    c.restore();return;
  }
  const span=reply?.58:1,crest=sin(pi*f);
  const floor=ground-r*.137;
  const multi=['pollen','bubble','candy','card','meteor'].includes(p);
  for(const lane of multi?[-1,1,0]:[0]){
    const lag=lane===1?.13:lane===-1?.063:0;
    const u=sat((f-lag)/(1-lag));
    if(!u)continue;
    // All three lanes meet at the same impact, including when a wall
    // intercepts the spell. The ground rollers finish near the boots.
    function path(k){
      let q=k;
      const s=sin(pi*k);
      let dy=0,dx=0;
      switch(p){
        case 'leaf':dy=.193*sin(tau*k);break;
        case 'pollen':dy=.25*s+.232*s*lane+.045*sin(tau*2*k);break;
        case 'acorn':
          return [mix(x,tx,k),mix(y,floor,ease(k*2.2))-r*.25*span*Math.abs(sin(3*pi*k))*(1-.8*k)];
        case 'bubble':dy=.26*s+.131*sin(2*tau*k)*s+.215*lane*s;dx=.1*lane*s;break;
        case 'anchor':q=ease(k)*.55+.45*k*k;dy=-.31*s;break;
        case 'hoop':dy=.084*sin(k*tau*1.5);break;
        case 'needle':q=.21*ease(k/.32)+.79*sat((k-.47)/.53)**1.5;dy=.105*sin(q*pi);break;
        case 'spring':q=.097*k+.903*sat((k-.35)/.65)**2;break;
        case 'chime':dy=.091*sin(tau*2*k);break;
        case 'moon':dy=.51*s;dx=.108*sin(tau*k);break;
        case 'candy':dy=(.23+.134*lane)*Math.abs(sin(pi*k*2))+.15*lane*s;break;
        case 'card':dy=.284*lane*s;dx=.063*sin(2*tau*k)*lane;break;
        case 'snowball':
          return [mix(x,tx,k**1.5),mix(y,ground-r*(.11+.148*k),ease(k*3))];
        case 'rose':dy=.244*s*sin(tau*k);break;
        case 'shield':dy=-.2*sin(pi*k)+.22*Math.abs(sin(tau*k));break;
        case 'bolt':q=.12*k+.88*sat((k-.32)/.68);dy=.098*s*sin(5*tau*k);break;
        case 'ribbon':dy=.204*sin(tau*k);break;
        case 'meteor':q=ease(k*.98);dy=(.718+.12*lane)*s;dx=.18*lane*s;break;
      }
      return [mix(x,tx,q)+dx*r*span,mix(y,ty,q)-dy*r*span];
    }
    const [px,py]=path(u);
    const rope=['anchor','spring','bolt'].includes(p);
    if(rope){
      const length=Math.hypot(px-x,py-y);
      const points=[];
      for(let j=0;j<=22;j++){
        const k=j/22;
        const bend=p==='bolt'?.09*sin(j*12.2+Math.floor(f*13)*3):
          p==='spring'?.077*(j%2?1:-1):.094;
        points.push([mix(x,px,k),mix(y,py,k)+r*bend*sin(pi*k)]);
      }
      if(p==='anchor'){
        streak(c,points,r*.034,'#144887');
        for(let j=1;j<22;j+=2){
          const [bx,by]=points[j];
          arc(c,bx,by,Math.min(r*.033,length/22),'#ffda90',r*.012);
        }
      }else{
        streak(c,points,r*.061,hue+'87');
        streak(c,points,r*.023,p==='bolt'?'#fff7b0':'#edfeff');
      }
    }else if(p==='ribbon'){
      for(const [j,col] of [hue,accent,'#fcabff'].entries()){
        const pts=[];
        for(let i=0;i<=21;i++){
          const k=u*i/21,[bx,by]=path(k);
          pts.push([bx,by+r*.061*(j-1)*sin(i*pi/21)]);
        }
        streak(c,pts,.049*r,col);
      }
    }else if(p==='chime'){
      for(let j=0;j<4;j++){
        const k=u-.092*j;
        if(k>0){
          const [bx,by]=path(k);
          arc(c,bx,by,r*(.13+.045*j+.13*k),j%2?hue:accent,r*.017,.59*pi,1.41*pi);
        }
      }
    }else{
      for(let j=8;j>0;j--){
        const k=u-j*(p==='snowball'?.013:.024);
        if(k<=0)continue;
        const [bx,by]=path(k),a=1-j/10;
        if(p==='bubble')arc(c,bx,by+r*.08*sin(j*2+u*5),r*.051*a,accent,r*.011);
        else if(p==='rose'&&j%2)mote(c,m,bx,by+r*.116*cos(j+u*tau),r*.083*a,j+u*5);
        else if(p==='snowball'||p==='acorn')glow(c,bx,ground-r*.073,r*.14*a,accent,.68);
        else glow(c,bx,by,r*(multi?.132:.201)*a,j<3?accent:hue,.68);
      }
    }
    if(p==='needle'){
      arc(c,px,py,r*.243*crest,accent,r*.016,0,tau*sat(f*2));
    }
    const angle=p==='moon'?-.61+u*1.38:p==='anchor'?.57*sin(tau*f):
      p==='card'?lane*.662*crest+tau*u:p==='needle'?tau*sat(f/.44):
      p==='meteor'?.92-pi*u:['spring','bolt','bubble','chime','ribbon'].includes(p)?0:-tau*u;
    const radius=p==='snowball'?.11+.148*u:p==='hoop'?.236:
      multi?(lane?.103:.145):p==='needle'?.206:.178;
    glow(c,px,py,r*radius*2.1,hue,.67);
    mote(c,m,px,py,r*radius,angle);
    glint(c,px+r*radius*.5,py-r*radius*.53,r*.068*(.6+.4*crest),tau*u);
  }
  c.restore();
}

// Normalised body paths finish before the next runner takes the lane.
// Return horizontal offset, lift, rotation and apparent scale.
function tumble(p,k){
  const u=sat(k),a=u*pi,b=sin(a),s=ease(u);
  switch(p){
    case 'leaf':    return [.18*sin(a*2),.59*u,.95*tau*u,1-.61*u*u];
    case 'pollen':  return [.1*sin(a*5),.49*s+.092*sin(a*3),.35*sin(a*5),1-.38*u];
    case 'acorn':   return [.33*s,.35*Math.abs(sin(2.5*a))*(1-.72*u),tau*u,1-.27*u];
    case 'bubble':  return [.085*sin(2*a),.52*u*u+.09*b,-.26*b,1-.26*u];
    case 'anchor':  return [.28*b,.39*b-.21*u*u,1.35*u,1-.17*u];
    case 'hoop':    return [.26*s,.54*b,-tau*u,1-.55*u*u];
    case 'needle':  return [.21*sin(2*a),.25*(1-cos(2*a)),1.41*sin(2*a),1-.41*u*u];
    case 'spring':  return [.099*s,.63*ease((u-.32)/.68)-.105*sin(3*a),.41*u,1-.21*b];
    case 'chime':   return [.235*sin(3*a),.38*s,pi*s+.41*sin(3*a),1-.36*u];
    case 'moon':    return [.54*b-.19*u,.54*sin(a*.84),-.82*pi*u,1-.51*u];
    case 'candy':   return [.089*s,.21*b,.48*sin(4*a),1-.54*u*u];
    case 'card':    return [.23*s,.44*u,.78*u,1-.19*s];
    case 'snowball':return [.416*s,.048*sin(a*3),tau*s,1-.41*s];
    case 'rose':    return [.142*s,.34*b,.59*b-.32*u,1-.34*u];
    case 'shield':  return [.39*b-.08*u,.31*Math.abs(sin(a*2)),.41*sin(a*2),1-.24*u];
    case 'bolt':    return [.192*sin(a*5),.515*u,.28*Math.sign(sin(a*5)),1-.32*u];
    case 'ribbon':  return [.155*sin(a*2),.53*u,-.41*sin(2*a),1-.6*u*u];
    case 'meteor':  return [.34*s,.65*b-.11*u,pi*u,1-.2*u];
  }
}
function burst(c,m,x,y,r,u){
  if(u<=0||u>=1)return;
  const {pattern:p,hue,accent}=m;
  const e=ease(u),b=sin(pi*u),a=tau*u;
  const cy=y-r*.47;
  c.save();c.globalAlpha*=sat((1-u)*2.9);
  c.lineCap='round';c.lineJoin='round';
  const disk=(dx,dy,rad,angle=0)=>mote(c,m,x+r*dx,cy-r*dy,r*rad,angle);
  const ring=(dx,dy,rad,w,col,start=0,end=tau)=>arc(c,x+dx*r,cy-dy*r,r*rad,col,w*r,start,end);
  const shard=(dx,dy,size,angle,color)=>glint(c,x+dx*r,cy-dy*r,r*size,angle,color);
  switch(p){
    case 'leaf':
      for(let i=0;i<14;i++){
        const t=(u+i/14)%1,v=a*1.31+i*2.4;
        disk(cos(v)*(.31+.41*t),t*1.34-.29,.104*sin(t*pi),v);
      }
      break;
    case 'pollen':
      for(let i=0;i<6;i++){
        const v=i*pi/3+.61*u;
        disk(.59*e*cos(v),.28+.53*e*sin(v),.148*b,v);
      }
      for(let i=0;i<15;i++)shard(.68*e*sin(i*4),.66*e*cos(i*4)+u*.39,.058*b,a,accent);
      break;
    case 'acorn':
      for(let i=-2;i<=2;i++)disk(i*.36*e,.51*(1-.12*Math.abs(i))*Math.abs(sin(pi*u*(2+i*.14)))-.21,.116*b,i*a);
      break;
    case 'bubble':
      for(let j=0;j<11;j++){
        const v=j*2.4;
        disk(cos(v)*e*.67,.27+sin(v)*e*.54+u*.32,.105*b*(1+.33*cos(j)),0);
      }
      ring(0,.47,.74*e,.021*b,accent);break;
    case 'anchor':
      for(let j=-5;j<=5;j++){
        const dx=j*.157*e,dy=b*(.82-.1*Math.abs(j))-.36;
        streak(c,[[x+r*.31*dx,y],[x+r*dx,cy-r*dy]],r*b*.035,j%2?hue:accent);
        shard(dx,dy,.079*b,a,'#eaffff');
      }
      disk(.21,-.64*u+.17,.16*b,.39);break;
    case 'hoop':
      for(let j=0;j<3;j++){
        const v=a+j*tau/3;
        ring(.15,.18,.7*e,.061*b,hue,v,v+1.75);
        ring(.15,.18,.611*e,.024*b,accent,v+.2,v+1.78);
        shard(.15+.7*e*cos(v),.18-.7*e*sin(v),.146*b,v,accent);
      }
      break;
    case 'needle':
      ring(0,.11,.68*e,.019,accent);
      for(let j=0;j<12;j++){
        const v=j*pi/6;
        ring(0,.11,.61*e,.092,accent,v,v+.031);
      }
      for(let j=0;j<3;j++){
        const v=-a*1.7+j*tau/3;
        disk(.4*cos(v),.11-.4*sin(v),.31*b,v+pi);
      }
      break;
    case 'spring':
      for(let j=0;j<8;j++){
        c.save();c.translate(x+r*.11,y-j*r*.13*b);c.scale(1,.22);
        arc(c,0,0,r*(.31-.016*j),j%2?accent:hue,r*.043);c.restore();
      }
      disk(.11,b*.97-.28,.21*b,a);break;
    case 'chime':
      for(let i=1;i<=3;i++){
        const k=(u*1.35+i/3)%1;
        ring(0,.16,.79*k,.031*(1-k),accent);
        disk(cos(i*3)*.5*e,i*.194-.16+u*.31,.115*b,.23*cos(a+i));
      }
      break;
    case 'moon':
      disk(-.068,.28,.6*e,a*.44);
      for(let j=0;j<12;j++)shard(.68*e*cos(j*.29),.15+.61*e*sin(j*.29),.083*b,a+j,accent);
      break;
    case 'candy':
      for(let j=-3;j<=3;j++){
        disk(j*e*.222,.56*b+.17-.053*j*j*b,.117*b,a+j*4);
        shard(.206*j,.8*cos(j*4)*b+.12,.058*b,j,hue);
      }
      break;
    case 'card':
      for(let j=-2;j<=2;j++)disk(j*.28*e,.78*e-.088*j*j-u*u*.51,.23*b,j*.38+a);
      break;
    case 'snowball':
      for(let j=0;j<12;j++){
        const v=j*2.4;
        disk(.28+cos(v)*.71*e,.57*sin(v)*e+.24-u*u*.5,.137*b,0);
      }
      break;
    case 'rose':
      for(let j=0;j<18;j++){
        const v=j*2.4+u,d=.23+.51*((j*19)%17)/17;
        disk(cos(v)*d*e,sin(v)*d*e+.47-u*u*.54,.107*b,v-a);
      }
      break;
    case 'shield':
      for(let j=-3;j<=3;j++){
        const v=j*.48;
        Vfx.crystal(c,x,y,.53*v,r*b*(.95-.049*Math.abs(j)),r*.103,hue);
        shard(.75*sin(v)*e,.73*cos(v)*e,.116*b,a,accent);
      }
      break;
    case 'bolt':
      for(let j=0;j<7;j++){
        const v=j*tau/7,points=[];
        for(let i=0;i<=6;i++){
          const d=e*i*.137,k=v+.18*sin(i*13+j+Math.floor(u*12));
          points.push([x+r*d*cos(k),cy+r*(d*sin(k)-.28)]);
        }
        streak(c,points,r*.058*b,hue);streak(c,points,r*.021*b,accent);
      }
      break;
    case 'ribbon':
      for(let j=0;j<3;j++){
        const points=[];
        for(let i=0;i<30;i++)points.push([x+r*.412*sin(i*.29+a+j*.43),y-r*i*.053*e]);
        streak(c,points,r*.049*b,[hue,accent,'#ffacf4'][j]);
      }
      disk(0,e*1.04,.225*b,-a);break;
    case 'meteor':
      for(let j=0;j<12;j++){
        const v=pi*j/11,dx=.25+e*.71*cos(v),dy=.81*sin(v)*b-.31;
        streak(c,[[x+r*.25,y],[x+r*dx,cy-r*dy]],r*b*.032,hue);
        shard(dx,dy,.098*b,a+j,accent);
      }
      break;
  }
  c.restore();
}
export const Tricks={attack,burst,tumble,mote};
