import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {setTimeout as pause} from 'node:timers/promises';
import {WebSocket as Ws} from 'ws';
import {createRinkServer} from './server.mjs';
import {normalizeOnlineUrl} from './online.mjs';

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
async function start(net){
  const [a,b] = await Promise.all([net.open(),net.open()]);
  a.send('create');
  await until(()=>a.room?.code,'host room');
  const code = a.room.code;
  b.send('join',{code});
  await until(()=>a.room?.players[1]?.connected && b.room?.you===1,'guest room');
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

test('same-origin transport confirms bank, authoritative score, final result and rematch', {timeout:30_000}, async t=>{
  const net = await network(t);
  const [a,b,code] = await start(net);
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
    await until(()=>b.state.phase==='serve'&&b.state.serveSide===1,'losing side serves');
    await position(b,1,420,112);
    await position(b,1,420,396);
    await position(b,1,260,396);
    b.move(260,230);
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
  assert.equal(a.state.serveSide,1);
  assert.deepEqual(a.state.score,[0,0]);
  b.send('leave');
  await until(()=>a.messages.find(m=>m.key==='departed'),'peer ends room');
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
