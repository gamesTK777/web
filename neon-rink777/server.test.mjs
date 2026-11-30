import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {setTimeout as pause} from 'node:timers/promises';
import {WebSocket as Ws} from 'ws';
import {createRinkServer} from './server.mjs';
import {createOnlineClient, normalizeOnlineUrl} from './online.mjs';
import {SIZES, createMatch} from './physics.mjs';

const timeout = 5500;
async function until(predicate,message,limit = timeout) {
  const deadline = performance.now()+limit;
  do {
    const value = predicate();
    if(value) return value;
    await pause(18);
  } while(performance.now()<deadline);
  assert.fail(message);
}
async function network(t,options){
  const server = createRinkServer(options).listen(0,'127.0.0.1');
  await once(server,'listening');
  const host = '127.0.0.1:'+server.address().port, origin = 'http://'+host;
  const clients = [];
  t.after(()=>{
    for(const client of clients) client.ws.terminate();
    server.close();
  });
  async function open(){
    const ws = new Ws('ws://'+host+'/rink',{origin});
    const wire = {ws,messages:[],events:[],state:null,room:null};
    clients.push(wire);
    ws.on('message',data=>{
      const m = JSON.parse(data);
      wire.messages.push(m);
      if(m.type==='room') wire.room = m;
      if(m.type==='frame') {
        wire.state = m.snapshot;wire.match = m.match;
        wire.events.push(...m.snapshot.events.map(e=>({...e,match:m.match})));
      }
    });
    await once(ws,'open');
    wire.send = (type,detail)=>ws.send(JSON.stringify({type,...detail}));
    wire.move = (x,y)=>wire.send('input',{match:wire.match,x,y});
    return wire;
  }
  return {open,origin};
}
async function start(net,{host,guest,beforeReady}={}){
  const [a,b] = await Promise.all([net.open(),net.open()]);
  a.send('create',host);
  await until(()=>a.room?.code,'host room');
  const code = a.room.code;
  b.send('join',{code,...guest});
  await until(()=>a.room?.players[1]?.connected && b.room?.you===1,'guest room');
  await beforeReady?.(a,b);
  a.send('ready');
  await until(()=>a.room.players[0].ready && b.room.players[0].ready,'host ready');
  assert.equal(a.room.phase,'lobby');
  b.send('ready');
  await until(()=>a.state?.phase==='serve' && b.state?.phase==='serve','start from two ready messages');
  return [a,b,code];
}
const near = (a,b)=>Math.abs(a-b)<.025;
async function position(wire,side,x,y) {
  wire.move(x,y);
  await until(()=>near(wire.state?.mallets[side].x,x)&&near(wire.state?.mallets[side].y,y),'move to intended position');
}
async function concedeFromTop(wire) {
  await until(()=>wire.state.phase==='serve'&&wire.state.serveSide===1,'losing side serves');
  await position(wire,1,420,112);
  await position(wire,1,420,396);
  await position(wire,1,260,396);
  wire.move(260,230);
}

test('same-origin transport confirms bank, authoritative score, configured sizes and rematch', {timeout:30_000}, async t=>{
  const net = await network(t);
  const [a,b,code] = await start(net,{
    guest:{size:'small'},
    beforeReady: async(a,b)=>{
      assert.equal(a.room.rule,'classic');
      assert.equal(a.room.players[1].size,'small');
      b.send('size',{size:'large'});
      await until(()=>a.room.players[1].size==='large','size changed in lobby');
      b.send('size',{size:{toString:null}});
      b.send('ping');
      await until(()=>b.messages.some(m=>m.type==='pong'),'invalid size safely ignored');
    },
  });
  assert.deepEqual(a.state.mallets.map(({size,radius})=>[size,radius]),[['medium',SIZES.medium.radius],['large',SIZES.large.radius]]);
  b.send('size',{size:'small'});
  b.send('ping');
  await until(()=>b.messages.filter(m=>m.type==='pong').length===2,'ignored change after beginning');
  assert.equal(a.room.players[1].size,'large');
  const observer = await net.open();
  observer.send('join',{code:'222222'});
  const missing = await until(()=>observer.messages.find(m=>m.type==='error'),'missing room error');
  assert.equal(missing.key,'missing');
  observer.send('join',{code});
  const full = await until(()=>observer.messages.find(m=>m.key==='full'),'full room error');
  assert.match(full.message,/満室/);
  assert.equal(observer.room,null);
  assert.equal((await fetch(net.origin+'/healthz')).status,200);
  assert.equal((await fetch(net.origin+'/neon-rink777/server.mjs')).status,404);
  assert.equal((await fetch(net.origin+'/neon-rink777/node_modules/ws/package.json')).status,404);
  await Promise.all([position(a,0,290,740),position(b,1,460,112)]);
  a.move(290,468);
  await until(()=>a.state.score[0]===1 && b.state.score[0]===1,'bank shot goals on both connections');
  const bank = a.events.find(e=>e.type==='wall' && e.x===0);
  assert.ok(bank && bank.y>0 && bank.y<880);
  assert.deepEqual(a.events.filter(e=>e.type==='goal'),b.events.filter(e=>e.type==='goal'));
  // Let the other player exercise serve and collision through real target
  // messages. Intentionally turn their shot into their own open net.
  for(let goal=2;goal<=7;goal++) {
    await concedeFromTop(b);
    await until(()=>a.state.score[0]===goal && b.state.score[0]===goal,'shared score '+goal);
  }
  await until(()=>a.room.phase==='finished' && b.room.phase==='finished','finish notification');
  assert.equal(a.room.winner,0);
  assert.equal(b.room.winner,0);
  assert.deepEqual(a.state.score,[7,0]);
  assert.deepEqual(b.state.score,[7,0]);
  assert.equal(a.events.filter(e=>e.type==='goal').length,7);
  assert.deepEqual(a.events.filter(e=>e.type==='goal'),b.events.filter(e=>e.type==='goal'));
  assert.ok(a.events.some(e=>e.type==='hit'&&e.side===0));
  assert.ok(a.events.some(e=>e.type==='hit'&&e.side===1));
  a.send('ready'); b.send('ready');
  await until(()=>a.room.match===2 && b.room.match===2 && b.state.phase==='serve','same room rematch');
  assert.equal(b.room.code,code);
  assert.equal(a.state.rule,'classic');
  assert.deepEqual(a.state.sizes,['medium','large']);
  assert.equal(a.state.serveSide,1);
  assert.deepEqual(a.state.score,[0,0]);
  b.send('leave');
  await until(()=>a.messages.find(m=>m.key==='departed'),'peer ends room');
});

test('chosen rule and mallet sizes are authoritative and skill needs a full meter', async t=>{
  const net = await network(t);
  const [a,b] = await start(net,{
    host:{rule:'skill',size:'small'},
    guest:{rule:'rush',size:'large'},
  });
  assert.equal(b.room.rule,'skill');
  assert.equal(a.state.rule,'skill');
  assert.deepEqual(a.state.sizes,['small','large']);
  assert.deepEqual(b.state.pucks.map(p=>p.id),a.state.pucks.map(p=>p.id));
  b.send('skill',{match:1,charge:100,side:0});
  b.send('ping');
  await until(()=>b.messages.some(m=>m.type==='pong'),'skill request handled');
  assert.equal(b.events.some(e=>e.type==='arm'),false);
  assert.equal(b.state.skill[1].charge,0);
  // The declared sizes determine clamping; coordinates cannot give a player
  // a smaller collision circle or enter the other half.
  a.move(0,0);b.move(520,880);
  await until(()=>a.state.mallets[0].x===SIZES.small.radius && a.state.mallets[1].x===520-SIZES.large.radius,'each side clamps using its size');
  assert.equal(a.state.mallets[0].y,440+SIZES.small.radius);
  assert.equal(a.state.mallets[1].y,440-SIZES.large.radius);
});

test('both peers get one charged hit and the same six-puck rush', {timeout:18_000}, async t=>{
  const net=await network(t);
  const [a,b]=await start(net,{host:{rule:'rush'}});
  await Promise.all([position(a,0,290,740),position(b,1,460,112)]);
  a.move(290,468);
  await until(()=>a.state.score[0]===1,'opening bank');
  await concedeFromTop(b);
  await until(()=>b.state.score[0]===2&&b.state.phase==='serve','second point and serve');
  assert.equal(b.state.skill[1].charge,100);
  b.send('skill',{match:0});
  b.send('ping');
  await until(()=>b.messages.some(m=>m.type==='pong'),'stale action processed');
  assert.equal(b.events.some(e=>e.type==='arm'),false);
  b.send('skill',{match:1});
  b.send('skill',{match:1});
  await until(()=>a.events.some(e=>e.type==='arm')&&b.events.some(e=>e.type==='arm'),'charged power is armed on both peers');
  assert.equal(a.state.skill[1].charge,0);
  await concedeFromTop(b);
  await until(()=>a.state.score[0]===3&&b.state.score[0]===3,'charged point');
  assert.equal(a.events.filter(e=>e.type==='arm').length,1);
  const shots=wire=>wire.events.filter(e=>e.type==='skill');
  assert.equal(shots(a).length,1);
  assert.deepEqual(shots(a),shots(b));
  assert.equal(shots(a)[0].side,1);
  await concedeFromTop(b);
  await until(()=>a.state.phase==='rush'&&b.state.phase==='rush','shared six puck rush');
  assert.deepEqual(a.state.pucks.map(p=>p.id),[0,1,2,3,4,5]);
  assert.deepEqual(a.state.pucks.map(p=>p.id),b.state.pucks.map(p=>p.id));
  assert.deepEqual(a.state.score,[4,0]);
  assert.deepEqual(b.state.score,[4,0]);
});

test('interpolation follows puck IDs and never restores a lost puck or expired effect', async t=>{
  const native=globalThis.WebSocket;
  let socket;
  class SimulatedSocket extends EventTarget {
    readyState=1;
    bufferedAmount=0;
    sent=[];
    constructor(){super();socket=this;}
    send(raw){this.sent.push(JSON.parse(raw));}
    close(){this.readyState=3;}
  }
  globalThis.WebSocket=SimulatedSocket;
  const client=createOnlineClient({url:'ws://localhost:8787/rink'});
  t.after(()=>{
    client.destroy();
    globalThis.WebSocket=native;
  });
  client.create({rule:'rush',size:'small'});
  socket.dispatchEvent(new Event('open'));
  assert.deepEqual(socket.sent[0],{type:'create',rule:'rush',size:'small'});
  function receive(payload){
    socket.dispatchEvent(new MessageEvent('message',{data:JSON.stringify(payload)}));
  }
  receive({type:'session',code:'ABCDEF',token:'test token',you:0});
  receive({type:'room',code:'ABCDEF',you:0,rule:'rush',match:1,phase:'match',
    players:[{size:'small'},{size:'large'}]});
  const state=createMatch({rule:'rush',sizes:['small','large']});
  state.phase='rush';
  state.pucks=[
    {...state.puck,id:0,x:100,specialUntil:150},
    {...state.puck,id:1,x:300,specialUntil:200},
  ];
  state.tick=120;
  receive({type:'frame',match:1,snapshot:state});
  client.move(0,0);
  assert.deepEqual(socket.sent.at(-1),{type:'input',match:1,x:SIZES.small.radius,y:440+SIZES.small.radius});
  state.tick=124;
  state.pucks=[{...state.pucks[1],specialUntil:0,x:310}];
  receive({type:'frame',match:1,snapshot:state});
  const sample=client.sample();
  assert.deepEqual(sample.pucks.map(puck=>puck.id),[1]);
  assert.ok(sample.pucks[0].x>=300&&sample.pucks[0].x<=310);
  assert.equal(sample.pucks[0].specialUntil,0);
  assert.equal(sample.mallets[0].size,'small');
  assert.equal(sample.mallets[1].size,'large');
  client.activateSkill();
  assert.deepEqual(socket.sent.at(-1),{type:'skill',match:1});
});

test('transport freezes play on disconnect, restores seat, and expires unrecovered room', {timeout:7000}, async t=>{
  const net = await network(t,{graceMs:950});
  const [a,b,code] = await start(net);
  const last = b.messages.find(m=>m.type==='session');
  assert.equal(last.you,1);
  assert.equal(a.messages.find(m=>m.type==='session').token===last.token,false);
  assert.equal(a.room.players.some(player=>player?.token),false);
  b.ws.terminate();
  await until(()=>a.room.phase==='paused','peer pause');
  const frozen = a.state.tick;
  await pause(95);
  assert.equal(a.state.tick,frozen);
  const guest = await net.open();
  guest.send('resume',{code,token:last.token});
  await until(()=>a.room.phase==='match'&&guest.state?.tick>frozen,'automatic state continuation');
  assert.equal(guest.room.you,1);
  assert.equal(guest.room.match,1);
  guest.ws.terminate();
  await until(()=>a.messages.find(m=>m.key==='reconnect'),'expired reconnect notice');
  const late = await net.open();
  late.send('join',{code});
  await until(()=>late.messages.find(m=>m.key==='missing'),'expired room is deleted');
});

test('online endpoints accept TLS and loopback, omitting credentials and malformed URLs', ()=>{
  assert.equal(normalizeOnlineUrl('wss://rink.example.com'),'wss://rink.example.com/rink');
  assert.equal(normalizeOnlineUrl('ws://127.0.0.1:8787/rink'),'ws://127.0.0.1:8787/rink');
  assert.equal(normalizeOnlineUrl('ws://rink.example.com/rink'),'');
  assert.equal(normalizeOnlineUrl('wss://user:pass@rink.example.com/rink'),'');
  assert.equal(normalizeOnlineUrl('wss://rink.example.com/rink?token=1'),'');
});
