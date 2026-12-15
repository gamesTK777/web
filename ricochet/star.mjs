// A paper-cut figure drawn in joint-local coordinates. +x is the direction of travel.
const ink = '#100f15', grey = '#373341', white = '#fff8e6', shade = '#c2af9d', red = '#f3192e';
const cache = new Map();
function fill(c,d,color=ink,line,width=1.6) {
  if(!cache.has(d)) cache.set(d,new Path2D(d));
  const path = cache.get(d);
  c.fillStyle=color;
  c.fill(path);
  if(line) { c.strokeStyle=line; c.lineWidth=width; c.stroke(path); }
}
const mix = (a,b,t) => a + (b-a)*t;
const clamp = x => Math.min(1, Math.max(0,x));

function limb(c,x,y,x1,y1,r,r1,highlight,tear=0) {
  c.save();
  c.translate(x,y);
  c.rotate(Math.atan2(y1-y,x1-x));
  const l = Math.hypot(x1-x,y1-y);
  c.scale(l/80,r/14);
  c.beginPath();
  c.moveTo(0,-14);
  c.lineTo(36,-13);
  c.lineTo(80,-14*r1/r);
  c.quadraticCurveTo(94,0,80,14*r1/r);
  c.lineTo(52,12); c.lineTo(45,14); c.lineTo(0,14);
  c.bezierCurveTo(-15,12,-17,-12,0,-14);
  c.fillStyle=ink; c.fill();
  if(highlight) {
    fill(c,'M0 -12L24 -12 64 -9 37 -7 52 -5 17 -6Z M56 9L77 4 70 7Z',grey);
    fill(c,'M10 -13L39 -12 48 -11Z',white);
  }
  // Shredded fabric with a dark fold and a pale lining. Keep the torn
  // edges attached to their own joint through the entire stride.
  if(tear) {
    fill(c,'M16 -12L42 -4 34 -4 62 9 40 4 46 10 13 -5 27 -3Z',grey);
    fill(c,'M14 -13L48 -4 37 -3 61 9 24 -2 31 -3Z M24 4L41 11 30 4Z',white);
    fill(c,'M14 -12L42 -4 32 -4 49 4 22 -6 27 -6Z',shade);
    if(tear>1) {
      fill(c,'M44 -12L72 -5 56 -5 72 2 49 -4 55 -5Z M6 -2L22 4 17 5 31 12 7 5Z',white);
      fill(c,'M48 -12L61 -9 58 -8Z M9 2L20 7 13 6Z',red);
    }
  }
  c.restore();
}
function leg(c,hip,foot,front,wounds) {
  const {x,y,tilt} = foot;
  const dist = Math.max(1,Math.hypot(x,y-hip));
  const lift = Math.sqrt(Math.max(0,70*70 - dist*dist/4));
  const kx = x/2 + lift*(y-hip)/dist;
  const ky = Math.min(-11,(hip+y)/2 - lift*x/dist);
  limb(c,0,hip,kx,ky,17,11,front,front && wounds>=2 ? (wounds>=4 ? 2 : 1) : 0);
  limb(c,kx,ky,x,y,12,7,front,wounds>=4 && !front);
  c.save();
  c.translate(x,y); c.rotate(tilt);
  fill(c,'M-9 -11L7 -9 10 -2 23 4 25 9 0 9 -3 5 -4 10 -12 10Z');
  fill(c,'M-11 9L-1 8 25 8 26 10 -11 11Z',red);
  fill(c,'M3 -3L18 3 10 2Z',shade);
  c.restore();
}

function face(c,t,wounds,bow,hurt,fall) {
  c.save();
  c.translate(30,-76);
  c.rotate(bow+.026*Math.sin(t*3));
  c.translate(0,-16);
  fill(c,'M-18 20L-8 1 6 7 4 27Z',shade,ink);
  fill(c,'M-18 -5L-8 -20 10 -20 17 -13 17 -4 21 3 17 4 16 12 12 16 1 13 -12 6Z',white,ink,1.9);
  fill(c,'M-10 3L12 -16 6 -1 2 4 6 9 15 12 12 15 1 12Z',shade);
  fill(c,'M6 -6L17 -3 7 -4Z M12 7L17 7 16 8Z');
  if(hurt>.42 || fall>.38) {
    fill(c,'M7 1L16 -1 10 3Z');
  } else {
    fill(c,'M6 -3L16 -1 15 0 14 3 11 2Z');
    fill(c,'M11 -1L13 0 12 1Z',white);
  }
  if(wounds>=3) fill(c,'M5 3L11 5 9 6 11 8 4 5Z M2 5L7 10 3 8Z',shade);
  fill(c,'M-10 -1L-13 7 -5 9 -4 5Z',white,ink);
  fill(c,'M-8 7L-5 9 -7 15 -10 10Z',red);
  // Bob cut and individually fluttering locks
  fill(c,'M-18 16Q-34 -17 -8 -25Q9 -32 21 -15L25 -7 16 -11 14 -16Q10 -3 -5 5L-1 -4 -17 16Z',white,ink,2.1);
  c.save(); c.translate(-9,-13); c.rotate(.09*Math.sin(t*8)-wounds*.047-fall*.35);
  fill(c,'M7 -9Q-2 7 -13 19L-13 14 -21 23 -18 16 -33 20 -22 11 -36 12Q-28 10 -20 0L-29 2Q-15 -12 7 -11Z',white,ink);
  fill(c,'M-21 17L-7 5 -13 14 -8 11 -11 16 -19 20Z M-26 10L-13 3 -22 10Z',shade);
  c.restore();
  fill(c,'M-25 -7Q-6 -32 14 -20Q-5 -24 -25 -7Z M-18 7L6 -19 -6 -1Z M-2 2L11 -15 6 -5Z',shade);
  fill(c,'M-28 -9Q-20 -20 -7 -22Q-15 -22 -28 -9Z M-12 8L1 -10 -7 5Z');
  if(wounds>=3) {
    fill(c,'M-6 -16Q11 -19 8 5L5 0 1 7 1 1 -8 11Q0 -1 -6 -16Z',white,ink,1);
    fill(c,'M-5 -14Q6 -13 3 0Z',shade);
  }
  c.restore();
}

function sleeve(c,x,y,angle,hit,length,elbow,wounds) {
  c.save();
  c.translate(x,y); c.rotate(angle);
  limb(c,0,0,length/2,elbow,13,10,true,wounds>=4 ? 2 : Number(wounds>0));
  limb(c,length/2,elbow,length,2,10,7,true,wounds>=3);
  c.translate(length,0);
  fill(c,'M-6 -6L0 -6 0 8 -7 8Z',white);
  c.rotate(-hit*.13);
  fill(c,'M-2 -6L6 -10 13 -7 13 5 3 10 -2 6Z',ink,grey);
  fill(c,'M5 -12L11 -17 43 -17 43 -5 28 -5 25 2 18 4 14 13 5 12 9 -5Z',ink,white,1.1);
  fill(c,'M9 -14L41 -14 41 -10 16 -10Z',grey);
  fill(c,'M22 -17L42 -17 42 -15 31 -15Z',white);
  fill(c,'M36 -9L41 -9 41 -6 36 -6Z',red);
  fill(c,'M0 -5L6 -9 15 -7 14 -4 8 -4 13 0 9 7 3 7 -1 4Z',ink,grey);
  c.restore();
}

// Hip height and foot offsets are in the actor's ground-relative coordinates.
const stances = [
  {hip:-125, lean: .02, back:-77, lead: 44, fold: 7},
  {hip: -59, lean:-.19, back:-93, lead:123, fold:16},
  {hip:-109, lean:-.46, back:-66, lead: 72, fold:24},
  {hip: -93, lean: .42, back:-97, lead: 62, fold:10},
];

// Blend the skeleton between action poses, even when the next keystroke
// arrives before the previous transition settles.
export function blendPose(current, style, dt) {
  const goal=stances[style];
  if (!current) return {...goal};
  const weight=1-Math.exp(-dt*24);
  for (const key in goal) current[key]=mix(current[key],goal[key],weight);
  return current;
}
function coat(c,t,run,lean,wounds,fall) {
  c.save();
  c.rotate(.06*Math.sin(t*7)+.28*run-.72*lean-.25*fall);
  if(wounds<2) {
    fill(c,'M9 -31Q-25 -1 -93 2L-76 7 -103 13Q-54 32 -14 16L7 15Z');
    fill(c,'M-9 -9L-42 4 -81 6 -63 11 -92 14Q-29 25 -9 6Z',red);
  } else {
    fill(c,'M9 -31Q-25 -1 -86 1L-66 10 -84 16 -56 14 -63 22 -35 17 -50 27 -21 22 -29 27 -8 16 7 15Z');
    fill(c,'M-8 -8L-41 4 -72 5 -57 11 -72 14 -44 13 -56 19 -23 13 -40 23 -15 17Z',red);
    fill(c,'M-87 1L-58 5 -69 6Z M-39 20L-49 25 -24 15Z',white);
  }
  fill(c,'M-6 -7L-50 8 -19 6 -58 16 -40 15Z M-25 13L-4 0 -11 10Z');
  c.restore();
  fill(c,'M-21 14L-11 -10 -6 -45 8 -73 23 -79 37 -72 40 -49 26 -19 25 11 11 3 -2 11Z',ink,ink,2);
  fill(c,'M10 -74L24 -84 36 -73 30 -36Z',white);
  fill(c,'M23 -77L31 -72 27 -65 22 -70Z',red);
  fill(c,'M-14 1L0 -64 15 -72 8 -54 16 -56 2 -12 5 -18 16 -24Z M8 0L28 -35 20 -9Z',grey);
  fill(c,'M-5 -45L6 -71 16 -75 6 -67Z M32 -40L40 -57 38 -48Z',white);
  if(wounds>=3) {
    fill(c,'M-8 -42L14 -35 7 -35 26 -26 4 -31 9 -26 -8 -31 -2 -34Z M3 -21L23 -12 10 -14Z',white);
    fill(c,'M-6 -39L17 -31 9 -32 18 -28 -3 -35Z',shade);
  }
  if(wounds>=4) {
    fill(c,'M-18 7L-12 -8 -15 -5 -7 -24 1 -14 11 -13 5 -11 19 -5 4 -6 -4 -9Z',white);
    fill(c,'M-12 -6L-7 -18 -3 -9Z M1 -6L9 -4 6 -2Z',shade);
    fill(c,'M-23 2L-12 -2 -17 11 -21 6 -28 11Z',red);
  }
}

function ribbon(c,t,run,lean,wounds,fall) {
  c.save();
  c.translate(26,-69);
  c.rotate(.1*Math.sin(t*8)+.15*run-lean-.04*wounds-.91*fall);
  if(wounds<3) {
    fill(c,'M0 -4Q-39 -26 -80 -7L-121 -2 -98 2 -114 8Q-44 -16 -20 1L0 3Z',red,ink,1.1);
    fill(c,'M-96 -1L-46 -15 -36 -13Z',white);
  } else if(wounds<5) {
    fill(c,'M0 -5Q-36 -22 -62 -7L-75 -9 -67 -3 -92 4 -71 3 -80 12 -53 4 -61 11 -33 0 -44 7 -17 1 0 4Z',red,ink,1.5);
    fill(c,'M-74 3L-54 -5 -42 -5Z M-37 -10L-14 -7 -27 -7Z',white);
  } else {
    fill(c,'M0 -5Q-31 -18 -52 -8L-64 -10 -59 -5 -69 4 -56 1 -61 9 -44 3 -51 9 -28 1 -34 8 -15 1 0 4Z',red,ink,1.5);
    fill(c,'M-60 2L-50 -5 -39 -6Z',white);
  }
  c.restore();
}

function offArm(c,sx,sy,wx,wy,style,phase,run,wounds,hurt,fall) {
  const swing=Math.sin(phase)*run;
  let ex,ey,fx,fy;
  if(wounds>=4) {
    ex=sx-35; ey=sy+36; fx=sx+1; fy=sy+44;
  } else if(style===0) {
    ex=sx+23; ey=sy+26; fx=wx-4; fy=wy+3;
  } else if(style===1) {
    ex=sx-35; ey=sy+25; fx=sx-59; fy=sy+62;
  } else if(style===2) {
    ex=sx-37; ey=sy+20; fx=sx-82; fy=sy+18;
  } else {
    ex=sx-43; ey=sy+13; fx=sx-79; fy=sy+41;
  }
  const stumble = Math.max(hurt,fall);
  ex=mix(ex,sx-41,stumble);
  ey=mix(ey+11*swing,sy+20,stumble);
  fx=mix(fx+18*swing,sx-63,stumble);
  fy=Math.min(-10,mix(fy,sy+61,stumble));
  limb(c,sx,sy,ex,ey,12,9,true);
  limb(c,ex,ey,fx,fy,10,7,true,wounds>3);
  c.save();
  c.translate(fx,fy); c.rotate(Math.atan2(fy-ey,fx-ex));
  fill(c,'M-7 -6L-3 -6 -3 7 -7 7Z',white);
  fill(c,'M-4 -6L4 -8 11 -4 11 3 5 7 -3 5Z',ink,grey);
  c.restore();
}

// Return the exact animated flash origin in canvas space.
export function star(c,x,y,scale,t,phase,run,pose,hit,tx,ty,options={}) {
  const {facing=1,wounds=0,hurt=0,dodge=0,fall=wounds>=5 ? 1 : 0,style=pose%4}=options;
  const stance=options.stance || stances[style] || stances[0];
  const fatigue=Math.min(wounds,4)/4;
  const low=Math.max(dodge,fall);
  const stride=run*(1-low)*(1-hurt);
  const breath=Math.sin(t*(3.5+fatigue*2));
  const hip=mix(
    mix(stance.hip,-116-7*Math.cos(phase*2),stride)
      + fatigue*16 + (2+fatigue*3)*breath + 2*hit + 8*hurt,
    -51+fall*8,low);
  const lean=mix(
    mix(stance.lean,.19,stride*.7) + fatigue*(.23+.07*breath)-hit*.07-hurt*.52,
    .59+.30*fall,low);
  const step=Math.cos(phase),footLift=Math.sin(phase);
  c.save();
  c.translate(x,y); c.scale(facing*scale,scale);
  c.lineJoin='round';
  leg(c,hip,{
    x:mix(mix(stance.back,66*step-4,stride),-83,low),
    y:-11-stride*54*Math.max(0,footLift),
    tilt:-.19-.85*stride*Math.max(0,footLift)-low*.03
  },false,wounds);
  leg(c,hip,{
    x:mix(mix(stance.lead,4-66*step,stride),64,low),
    y:-11-stride*54*Math.max(0,-footLift),
    tilt:-(style===1 ? .35 : 0)*(1-stride)*(1-low)-stride*Math.max(0,-footLift)
  },true,wounds);

  const sx=21*Math.cos(lean)+65*Math.sin(lean);
  const sy=hip-65*Math.cos(lean)+21*Math.sin(lean);
  const angleToTarget=Math.atan2((ty-y)/scale-sy+10,Math.max(24,(tx-x)*facing/scale-sx));
  const elbow=mix(Math.min(36,stance.fold+hit*11+hurt*15),13,fall);
  const length=2*Math.sqrt(45*45-elbow*elbow);
  const angle=Math.min(
    Math.asin(clamp(-sy/(length+43))),
    mix(Math.max(-.87,Math.min(.74,angleToTarget))+hurt*.72,.96,fall));
  const wx=sx+length*Math.cos(angle),wy=sy+length*Math.sin(angle);
  const hug=wounds>=4 && fall<.3 && hurt<.5;
  if(!hug) offArm(c,sx,sy,wx,wy,style,phase,stride,wounds,hurt,fall);
  c.save();
  c.translate(0,hip); c.rotate(lean);
  coat(c,t,stride,lean,wounds,fall);
  const bow=.04-.78*lean + fatigue*.28 - hurt*.35 + fall*.68;
  face(c,t,wounds,bow,hurt,fall);
  ribbon(c,t,stride,lean,wounds,fall);
  c.restore();
  if(hug) offArm(c,sx,sy,wx,wy,style,phase,stride,wounds,hurt,fall);
  sleeve(c,sx,sy,angle,hit,length,elbow,wounds);
  c.restore();
  const flashAngle=angle-hit*.13;
  const mx=wx+43*Math.cos(flashAngle)+11*Math.sin(flashAngle);
  const my=wy+43*Math.sin(flashAngle)-11*Math.cos(flashAngle);
  return [x+facing*mx*scale,y+my*scale];
}
