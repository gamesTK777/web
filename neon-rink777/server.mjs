import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {randomBytes, randomInt} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {WebSocket, WebSocketServer} from 'ws';
import {createMatch, stepMatch, clampMallet, activateSkill, normalizeRule, normalizeSize, SIZES, DT} from './physics.mjs';

const HTTP_TYPES = {html:'text/html; charset=utf-8',mjs:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',svg:'image/svg+xml',png:'image/png',webp:'image/webp',jpg:'image/jpeg',woff2:'font/woff2'};
const FRONTEND = /^(?:index\.html|(?!(?:server|.*\.test)\.mjs$)[\w-]+\.(?:css|mjs)|assets\/[\w-]+\.(?:svg|png|webp|jpg|woff2))$/;
const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
const MAX_OUTGOING = 64 * 1024;
const ROOM_TIMEOUT = 45 * 60_000;
const NO_ROOM_TIMEOUT = 90_000;
const messages = {
  missing:'部屋が見つかりません。招待リンクか部屋コードを確認してください。',
  full:'この部屋は満室です。',
  reconnect:'再接続の猶予が終了しました。新しい部屋で対戦してください。',
  departed:'対戦相手が退出しました。ロビーから新しい対戦を始められます。',
  unavailable:'現在、新しい部屋を作成できません。少し待ってお試しください。',
  timeout:'部屋の待機時間が終了しました。新しい部屋を作成してください。',
  invalid:'部屋コードを確認してください。',
};

async function staticRequest(request, response) {
  if(request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, {Allow:'GET, HEAD'}).end();
    return;
  }
  const path = request.url.split('?')[0];
  if(path === '/neon-rink777') {
    response.writeHead(308, {Location:'/neon-rink777/'+request.url.slice(path.length)}).end();
    return;
  }
  if(path === '/healthz') {
    response.writeHead(200, {'Content-Type':'text/plain','Cache-Control':'no-store'});
    response.end(request.method === 'GET' ? 'ok\n' : undefined);
    return;
  }
  const file = path.replace(/^\/(?:neon-rink777\/)?/, '') || 'index.html';
  if(!FRONTEND.test(file)) {
    response.writeHead(404).end();
    return;
  }
  try {
    const contents = await readFile(new URL(file, import.meta.url));
    response.writeHead(200, {
      'Content-Type':HTTP_TYPES[file.split('.').at(-1)],
      'Content-Length':contents.length,
      'Cache-Control':'no-cache',
      'X-Content-Type-Options':'nosniff',
      'Referrer-Policy':'no-referrer',
    });
    response.end(request.method === 'GET' ? contents : undefined);
  } catch {
    response.writeHead(404).end();
  }
}

export function createRinkServer({
  origins = [],
  graceMs = 25_000,
  maximumRooms = 100,
} = {}) {
  const server = createServer(staticRequest);
  const sockets = new WebSocketServer({noServer:true, maxPayload:1024, perMessageDeflate:false});
  const rooms = new Map();
  const connections = new Map();
  const allowedOrigins = new Set(origins);

  server.on('upgrade', (request, socket, head) => {
    const origin = request.headers.origin;
    let sameOrigin = false;
    try {
      const source = new URL(origin);
      sameOrigin = ['http:', 'https:'].includes(source.protocol) && source.host === request.headers.host;
    } catch {}
    if(request.url !== '/rink' || !(sameOrigin || allowedOrigins.has(origin))) {
      socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');
      return;
    }
    if(connections.size >= maximumRooms * 2 + 20) {
      socket.end('HTTP/1.1 503 Service Unavailable\r\nConnection: close\r\n\r\n');
      return;
    }
    sockets.handleUpgrade(request, socket, head, ws => sockets.emit('connection', ws));
  });

  function send(ws, message) {
    if(ws?.readyState !== WebSocket.OPEN) return;
    if(ws.bufferedAmount > MAX_OUTGOING) {
      ws.terminate();
      return;
    }
    ws.send(typeof message === 'string' ? message : JSON.stringify(message));
  }
  const error = (ws, key) => send(ws, {type:'error', key, message:messages[key]});
  const roomPhase = room => {
    if(room.players.some(player => player && !player.ws)) return 'paused';
    if(!room.state) return 'lobby';
    return room.state.phase === 'finished' ? 'finished' : 'match';
  };
  function roomInfo(room) {
    const deadline = Math.min(...room.players.filter(player => player && !player.ws).map(player => player.deadline));
    return {
      code:room.code,
      rule:room.rule,
      phase:roomPhase(room),
      players:room.players.map(player => player ? {connected:!!player.ws, ready:player.ready, size:player.size} : null),
      match:room.match,
      winner:room.state?.winner ?? null,
      graceMs:Number.isFinite(deadline) ? Math.max(0, deadline-Date.now()) : null,
    };
  }
  function broadcastRoom(room) {
    const info = roomInfo(room);
    room.players.forEach((player, side) => send(player?.ws, {type:'room', ...info, you:side}));
  }
  function frame(room, replay = false) {
    if(!room.state) return;
    const events = replay ? room.state.events : room.state.events.filter(event=>event.id>room.sentEventId);
    const data = JSON.stringify({type:'frame',match:room.match,snapshot:{...room.state,events}});
    room.sentEventId = room.state.eventId;
    room.players.forEach(player => send(player?.ws, data));
  }
  function removeRoom(room, reason, departing) {
    if(!rooms.delete(room.code)) return;
    room.players.forEach(player => {
      if(!player?.ws) return;
      const ws = player.ws, connection = connections.get(ws);
      if(connection) connection.room = null;
      if(ws !== departing) error(ws,reason);
      else send(ws,{type:'left'});
      ws.close(4001);
    });
  }
  function makeCode() {
    let code;
    do { code = Array.from({length:6}, () => ALPHABET[randomInt(ALPHABET.length)]).join(''); }
    while(rooms.has(code));
    return code;
  }
  function resetTargets(room) {
    room.targets = [null,null];
  }
  function attach(ws, connection, room, side, previous, size) {
    const player = previous ?? {token:randomBytes(24).toString('base64url'),ready:false,size:normalizeSize(size)};
    player.ws = ws;
    player.deadline = null;
    room.players[side] = player;
    connection.room = room;
    connection.side = side;
    room.activeAt = Date.now();
    resetTargets(room);
    send(ws,{type:'session',token:player.token,code:room.code,you:side});
    broadcastRoom(room);
    frame(room,true);
  }
  function createRoom(ws, connection, message) {
    if(rooms.size >= maximumRooms) {error(ws,'unavailable');return;}
    const code = makeCode();
    const room = {code,rule:normalizeRule(message.rule),players:[null,null],targets:[null,null],match:0,state:null,sentEventId:0,activeAt:Date.now()};
    rooms.set(code,room);
    attach(ws,connection,room,0,null,message.size);
  }
  function joinRoom(ws, connection, message, resuming) {
    const code = typeof message.code === 'string' ? message.code.toUpperCase().trim() : '';
    if(!/^[2-9A-Z]{6}$/.test(code)) {error(ws,resuming?'reconnect':'invalid');return;}
    const room = rooms.get(code);
    if(!room) {error(ws,resuming?'reconnect':'missing');return;}
    if(room.players.some(player => player && !player.ws && player.deadline <= Date.now())) {
      removeRoom(room,'reconnect');
      error(ws,resuming?'reconnect':'missing');
      return;
    }
    if(resuming) {
      const side = room.players.findIndex(player => player && !player.ws && player.token === message.token);
      if(side === -1) {send(ws,{type:'retry'});return;}
      attach(ws,connection,room,side,room.players[side]);
      return;
    }
    if(room.players.every(Boolean)) {error(ws,'full');return;}
    attach(ws,connection,room,1,null,message.size);
  }
  function setReady(room, side) {
    const phase = roomPhase(room);
    if(phase !== 'lobby' && phase !== 'finished') return;
    if(room.players[side].ready) return;
    room.players[side].ready = true;
    if(room.players.every(player => player?.ws && player.ready)) {
      room.state = createMatch({firstServe:room.match % 2,rule:room.rule,sizes:room.players.map(player=>player.size)});
      room.match++;
      room.sentEventId = 0;
      resetTargets(room);
      room.players.forEach(player => {player.ready = false;});
      broadcastRoom(room);
      frame(room);
    } else {
      broadcastRoom(room);
    }
  }
  function command(ws, connection, data, binary) {
    if(binary) return;
    const now = Date.now();
    if(now-connection.rateStart >= 1000) {
      connection.rateStart = now;
      connection.rateCount = 0;
    }
    if(++connection.rateCount > 100) return;
    let message;
    try { message = JSON.parse(data.toString()); } catch { return; }
    if(!message || typeof message.type !== 'string') return;
    if(message.type === 'ping') { send(ws,{type:'pong'}); return; }
    const room = connection.room;
    if(!room) {
      if(message.type === 'create' && connection.rateCount <= 5) createRoom(ws,connection,message);
      if(message.type === 'join' && connection.rateCount <= 5) joinRoom(ws,connection,message,false);
      if(message.type === 'resume' && connection.rateCount <= 5) joinRoom(ws,connection,message,true);
      return;
    }
    const side = connection.side;
    if(message.type === 'leave') {
      removeRoom(room,'departed',ws);
    } else if(message.type === 'ready') {
      setReady(room,side);
    } else if(message.type === 'size') {
      const player = room.players[side];
      if(roomPhase(room)==='lobby' && !player.ready && typeof message.size==='string' && Object.hasOwn(SIZES,message.size) && player.size!==message.size) {
        player.size=message.size;
        broadcastRoom(room);
      }
    } else if(roomPhase(room) !== 'match' || message.match !== room.match) {
      return;
    } else if(message.type === 'skill') {
      if(activateSkill(room.state,side)) room.activeAt=now;
    } else if(message.type === 'input') {
      if(message.clear === true) {
        room.targets[side] = null;
        room.activeAt = now;
      } else if(Number.isFinite(message.x) && Number.isFinite(message.y)) {
        room.targets[side] = clampMallet(side,message.x,message.y,room.players[side].size);
        room.activeAt = now;
      }
    }
  }
  sockets.on('connection', ws => {
    const now = Date.now();
    const connection = {room:null,side:null,connectedAt:now,rateStart:now,rateCount:0,alive:true};
    connections.set(ws,connection);
    ws.on('pong',()=>{connection.alive = true;});
    ws.on('error',()=>ws.terminate());
    ws.on('message',(data,binary)=>command(ws,connection,data,binary));
    ws.on('close',()=>{
      connections.delete(ws);
      const room = connection.room;
      if(!room || !rooms.has(room.code)) return;
      const player = room.players[connection.side];
      if(player?.ws !== ws) return;
      player.ws = null;
      player.deadline = Date.now() + graceMs;
      resetTargets(room);
      broadcastRoom(room);
    });
  });

  const stepMilliseconds = DT * 1000;
  let last = performance.now(), debt = 0;
  const loop = setInterval(()=>{
    const now = performance.now();
    debt += Math.min(96,now-last);
    last = now;
    const steps = Math.floor(debt/stepMilliseconds);
    if(!steps) return;
    debt -= steps*stepMilliseconds;
    for(const room of rooms.values()) {
      if(roomPhase(room) !== 'match') continue;
      const previousTick = room.state.tick, oldEvent = room.state.eventId, previousPhase = room.state.phase;
      for(let index=0;index<steps && room.state.phase!=='finished';index++) {
        const phase = room.state.phase;
        stepMatch(room.state,room.targets);
        if(phase!==room.state.phase && (room.state.phase==='serve' || room.state.phase==='rush')) resetTargets(room);
      }
      if(Math.floor(room.state.tick/4) !== Math.floor(previousTick/4) || oldEvent!==room.state.eventId || previousPhase!==room.state.phase) frame(room);
      if(room.state.phase==='finished') {
        room.activeAt = Date.now();
        broadcastRoom(room);
      }
    }
  },8);
  const cleanup = setInterval(()=>{
    const time = Date.now();
    for(const room of rooms.values()) {
      if(room.players.some(player => player && !player.ws && player.deadline <= time)) removeRoom(room,'reconnect');
      else if(time-room.activeAt > ROOM_TIMEOUT) removeRoom(room,'timeout');
    }
    for(const [ws,connection] of connections) {
      if(!connection.room && time-connection.connectedAt > NO_ROOM_TIMEOUT) ws.close(4001);
    }
  },Math.min(1000,Math.max(25,graceMs/4)));
  const heartbeat = setInterval(()=>{
    for(const [ws,connection] of connections) {
      if(!connection.alive) ws.terminate();
      else if(ws.readyState === WebSocket.OPEN) {connection.alive=false;ws.ping();}
    }
  },10_000);
  server.once('close',()=>{
    clearInterval(loop); clearInterval(cleanup); clearInterval(heartbeat);
    for(const ws of connections.keys()) ws.terminate();
    sockets.close();
  });
  return server;
}

if(process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 8787);
  const host = process.env.HOST || '127.0.0.1';
  const origins = (process.env.RINK_ALLOWED_ORIGINS || '').split(',').map(value => value.trim()).filter(Boolean);
  createRinkServer({origins}).listen(port,host,()=>console.log(`NEON RINK 777 · http://${host}:${port}/neon-rink777/`));
}
