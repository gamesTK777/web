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
function limb(c,x,y,x1,y1,r,r1,highlight) {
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
  c.restore();
}
function leg(c,hip,foot,front) {
  const {x,y,tilt} = foot;
  const dist = Math.hypot(x,y-hip);
  const lift = Math.sqrt(Math.max(0,70*70 - dist*dist/4));
  const kx = x/2 + lift*(y-hip)/dist, ky = (hip+y)/2 - lift*x/dist;
  limb(c,0,hip,kx,ky,17,11,front);
  limb(c,kx,ky,x,y,12,7,front);
  c.save();
  c.translate(x,y); c.rotate(tilt);
  fill(c,'M-9 -11L7 -9 10 -2 23 4 25 9 0 9 -3 5 -4 10 -12 10Z');
  fill(c,'M-11 9L-1 8 25 8 26 10 -11 11Z',red);
  fill(c,'M3 -3L18 3 10 2Z',shade);
  c.restore();
}

function face(c,t) {
  c.save();
  c.translate(30,-92);
  c.rotate(.05+.026*Math.sin(t*3));
  fill(c,'M-18 20L-8 1 6 7 4 27Z',shade,ink);
  fill(c,'M-18 -5L-8 -20 10 -20 17 -13 17 -4 21 3 17 4 16 12 12 16 1 13 -12 6Z',white,ink,1.9);
  fill(c,'M-10 3L12 -16 6 -1 2 4 6 9 15 12 12 15 1 12Z',shade);
  fill(c,'M6 -6L17 -3 7 -4Z M7 -2L16 -1 15 0 14 3 11 2Z M12 7L17 7 16 8Z');
  fill(c,'M-10 -1L-13 7 -5 9 -4 5Z',white,ink);
  fill(c,'M-8 7L-5 9 -7 15 -10 10Z',red);
  // Bob cut and individually fluttering locks
  fill(c,'M-18 16Q-34 -17 -8 -25Q9 -32 21 -15L25 -7 16 -11 14 -16Q10 -3 -5 5L-1 -4 -17 16Z',white,ink,2.1);
  c.save(); c.translate(-9,-13); c.rotate(.09*Math.sin(t*8));
  fill(c,'M7 -9Q-2 7 -13 19L-13 14 -21 23 -18 16 -33 20 -22 11 -36 12Q-28 10 -20 0L-29 2Q-15 -12 7 -11Z',white,ink);
  fill(c,'M-21 17L-7 5 -13 14 -8 11 -11 16 -19 20Z M-26 10L-13 3 -22 10Z',shade);
  c.restore();
  fill(c,'M-25 -7Q-6 -32 14 -20Q-5 -24 -25 -7Z M-18 7L6 -19 -6 -1Z M-2 2L11 -15 6 -5Z',shade);
  fill(c,'M-28 -9Q-20 -20 -7 -22Q-15 -22 -28 -9Z M-12 8L1 -10 -7 5Z');
  c.restore();
}

function sleeve(c,x,y,angle,hit) {
  c.save();
  c.translate(x,y); c.rotate(angle);
  const l=86-hit*9;
  const elbow = 5+hit*12;
  limb(c,0,0,39,elbow,13,10,true);
  limb(c,39,elbow,l,2,10,7,true);
  c.translate(l,0);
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

// The returned point is the actual animated flash origin, including recoil.
export function star(c,x,y,scale,t,phase,run,pose,hit,tx,ty) {
  c.save();
  c.translate(x,y); c.scale(scale,scale);
  c.lineJoin='round';
  const step = Math.cos(phase), footLift = Math.sin(phase);
  const low = pose===1 || pose===4;
  const crouch = (low ? 26 : 0)*(1-run);
  const hip = -126 + 2*Math.sin(3.5*t) + run*(9-7*Math.cos(2*phase)) + crouch+hit*3;
  const lean = .16*run + crouch*.003 - hit*.075;
  const armY = hip - 65 + 22*lean;
  const armX = 22+65*lean;
  const angle = Math.atan2((ty-y)/scale-armY+10,Math.max(24,(tx-x)/scale-armX));
  leg(c,hip,{x:-75+run*(66*step+71),y:-11-run*54*Math.max(0,footLift),tilt:-.26-.85*run*Math.max(0,footLift)},false);
  leg(c,hip,{x:42+crouch-run*(66*step+38),y:-11-run*54*Math.max(0,-footLift),tilt:-run*Math.max(0,-footLift)},true);
  c.translate(0,hip);
  c.rotate(lean);
  // Off arm
  if(pose===0 || pose===3) {
    limb(c,26,-64,50,-42,12,8,false);
    limb(c,50,-42,100-hit*9,-64+76*angle-72*lean,9,6,true);
  } else {
    const swing=Math.sin(phase)*run;
    limb(c,16,-60,-30,-39+12*swing,13,10,true);
    limb(c,-30,-39+12*swing,-53+22*swing,-7,10,7,true);
    c.save(); c.translate(22*swing,0);
    fill(c,'M-52 -9L-59 -10 -65 0 -58 4 -49 2 -44 -7Z');
    c.restore();
  }
  c.save(); c.rotate(.065*Math.sin(t*7)+.25*run);
  fill(c,'M9 -31Q-25 -1 -93 2L-76 7 -103 13Q-54 32 -14 16L7 15Z',ink);
  fill(c,'M-9 -9L-42 4 -81 6 -63 11 -92 14Q-29 25 -9 6Z',red);
  fill(c,'M-6 -7L-50 8 -19 6 -58 16 -40 15Z M-25 13L-4 0 -11 10Z');
  c.restore();
  fill(c,'M-21 14L-11 -10 -6 -45 8 -73 23 -79 37 -72 40 -49 26 -19 25 11 11 3 -2 11Z',ink,ink,2);
  fill(c,'M10 -74L24 -84 36 -73 30 -36Z',white);
  fill(c,'M23 -77L31 -72 27 -65 22 -70Z',red);
  fill(c,'M-14 1L0 -64 15 -72 8 -54 16 -56 2 -12 5 -18 16 -24Z M8 0L28 -35 20 -9Z',grey);
  fill(c,'M-5 -45L6 -71 16 -75 6 -67Z M32 -40L40 -57 38 -48Z',white);
  face(c,t);
  c.save(); c.translate(26,-69); c.rotate(.1*Math.sin(t*8)+.14*run);
  fill(c,'M0 -4Q-39 -26 -80 -7L-121 -2 -98 2 -114 8Q-44 -16 -20 1L0 3Z',red,ink,1.1);
  fill(c,'M-96 -1L-46 -15 -36 -13Z',white);
  c.restore();
  c.rotate(-lean);
  sleeve(c,armX,armY-hip,angle,hit);
  const tipX = (86-9*hit)*Math.cos(angle)+43*Math.cos(angle-hit*.13)+11*Math.sin(angle-hit*.13);
  const tipY = (86-9*hit)*Math.sin(angle)+43*Math.sin(angle-hit*.13)-11*Math.cos(angle-hit*.13);
  c.restore();
  return [x+(armX+tipX)*scale,y+(armY+tipY)*scale];
}
