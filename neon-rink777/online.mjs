import {advanceMallet, clampMallet, normalizeRule, normalizeSize, DT} from './physics.mjs?v=skill-storm-1';

const INTERPOLATION_MS = 84;
const INPUT_INTERVAL = 1000/60;
const RECONNECT_MS = 25_000;
const LOOPBACK = new Set(['localhost','127.0.0.1','[::1]']);
const text = {
  waiting:'対戦サーバーに接続しています…',
  reconnecting:'通信が途切れました。再接続しています…',
  failed:'対戦サーバーに接続できません。接続先を確認してください。',
  expired:'再接続の猶予が終了しました。ロビーから新しい対戦を始められます。',
};

export function normalizeOnlineUrl(value) {
  if(typeof value !== 'string' || !value || value.length > 240) return '';
  try {
    const url = new URL(value.trim());
    if(url.username || url.password || url.search || url.hash) return '';
    if(url.protocol !== 'wss:' && (url.protocol !== 'ws:' || !LOOPBACK.has(url.hostname))) return '';
    if(url.pathname === '/') url.pathname = '/rink';
    return url.href;
  } catch {
    return '';
  }
}

export function defaultOnlineUrl(location) {
  if(location.protocol === 'https:' && !location.hostname.endsWith('.github.io')) return normalizeOnlineUrl('wss://'+location.host+'/rink');
  if(location.protocol === 'http:' && LOOPBACK.has(location.hostname)) return normalizeOnlineUrl('ws://'+location.host+'/rink');
  return '';
}

function blend(a,b,t) {
  return {
    x:a.x+(b.x-a.x)*t, y:a.y+(b.y-a.y)*t,
    vx:a.vx+(b.vx-a.vx)*t, vy:a.vy+(b.vy-a.vy)*t,
  };
}

function interpolatePucks(snapshot,before,after,weight) {
  if(!snapshot.pucks) return {puck:{...snapshot.puck,...blend(before.puck,after.puck,weight)}};
  // Use current membership and metadata. An interpolation frame from before a
  // rush goal must never resurrect that puck or an ended power-shot effect.
  const pucks = snapshot.pucks.map(puck=>{
    const from=before.pucks?.find(candidate=>candidate.id===puck.id);
    const to=after.pucks?.find(candidate=>candidate.id===puck.id);
    if(!from || !to) return puck;
    // A stop or release is an instantaneous server decision. Delaying it by
    // the interpolation window would show a moving puck that is already held.
    const holdUntil=puck.holdUntil || 0;
    if(holdUntil>snapshot.tick || holdUntil!==(from.holdUntil || 0) || holdUntil!==(to.holdUntil || 0) ||
        holdUntil>before.tick || holdUntil>after.tick) return puck;
    return {...puck,...blend(from,to,weight)};
  });
  return {pucks,puck:pucks.find(puck=>puck.id===snapshot.puck?.id) ?? pucks[0] ?? snapshot.puck};
}

export function createOnlineClient({url,onRoom,onFrame,onEvent,onError,onStatus} = {}) {
  let socket = null, request = null, session = null, room = null, closed = false;
  let retryTimer, connectTimer, keepalive, lastPacket = 0, deadline = 0;
  let history = [], match = 0, lastEvent = 0, target = null, predicted = null;
  let lastSample = 0, debt = 0, inputTimer, lastSent = -Infinity;
  let packet = null;
  const status = (state, message = '') => onStatus?.({state,message});
  const send = (value) => {
    if(socket?.readyState !== 1 || socket.bufferedAmount > 32*1024) return false;
    socket.send(JSON.stringify(value));
    return true;
  };
  function resetControl() {
    clearTimeout(inputTimer); inputTimer = null;
    target = null; packet = null; predicted = null; lastSample = 0; debt = 0;
  }
  function releaseConnection() {
    clearTimeout(retryTimer); clearTimeout(connectTimer); clearInterval(keepalive);
    const previous = socket;
    socket = null;
    if(previous && previous.readyState < 2) previous.close();
  }
  function forgetSession() {
    request = null; session = null; room = null; deadline = 0;
    history = []; match = 0; lastEvent = 0; resetControl();
  }
  function fail(message) {
    releaseConnection();
    forgetSession();
    onRoom?.(null);
    status('error',message);
    onError?.(message);
  }
  function retry() {
    clearTimeout(retryTimer);
    if(!session || closed) return;
    deadline ||= performance.now()+RECONNECT_MS;
    if(performance.now() >= deadline) {fail(text.expired);return;}
    status('reconnecting',text.reconnecting);
    retryTimer = setTimeout(connect,Math.min(700,Math.max(0,deadline-performance.now())));
  }
  function useFrame(incoming,timestamp) {
    if(incoming.match < match || !incoming.snapshot) return;
    const snapshot = incoming.snapshot;
    const previous = history.at(-1)?.snapshot;
    if(incoming.match === match && previous && snapshot.tick <= previous.tick) return;
    if(incoming.match !== match || !previous || snapshot.phase!==previous.phase && ['serve','goal','rush','finished'].includes(snapshot.phase)) {
      history = [];
      resetControl();
    }
    if(incoming.match !== match) { match = incoming.match; lastEvent = 0; }
    history.push({timestamp,snapshot});
    if(history.length > 9) history.shift();
    for(const event of snapshot.events) {
      if(event.id > lastEvent) {
        lastEvent = event.id;
        onEvent?.({...event,match});
      }
    }
    onFrame?.(snapshot);
  }
  function receive(source, data) {
    let message;
    try {message = JSON.parse(data);} catch {return;}
    if(!message || typeof message.type !== 'string' || socket !== source) return;
    lastPacket = performance.now();
    switch(message.type) {
      case 'session':
        if(session) {
          history = [];
          resetControl();
        }
        session = {code:message.code,token:message.token,you:message.you};
        request = null; deadline = 0;
        clearTimeout(connectTimer);
        status('connected');
        break;
      case 'room': {
        const {type,...next} = message;
        if(next.code !== session?.code || !Array.isArray(next.players) || next.players.length !== 2) return;
        next.rule=normalizeRule(next.rule);
        next.players=next.players.map(player=>player ? {...player,size:normalizeSize(player.size)} : null);
        if(next.phase === 'paused') resetControl();
        room = next; onRoom?.(next);
        break;
      }
      case 'frame':
        if(session) useFrame(message,lastPacket);
        break;
      case 'error':
        fail(message.message||text.failed);
        break;
      case 'retry':
        if(session) {
          releaseConnection();
          retry();
        }
        break;
    }
  }
  function connect() {
    if(closed) return;
    if(session && performance.now() >= deadline) {fail(text.expired);return;}
    releaseConnection();
    const endpoint = normalizeOnlineUrl(url);
    if(!endpoint) {fail(text.failed);return;}
    let source;
    try {source = new WebSocket(endpoint);} catch {fail(text.failed);return;}
    socket = source;
    connectTimer = setTimeout(()=>{
      if(socket !== source) return;
      if(session) {
        releaseConnection(); retry();
      } else {
        fail(text.failed);
      }
    },session ? 2200 : 5500);
    source.addEventListener('open',()=>{
      if(socket !== source) return;
      lastPacket = performance.now();
      send(session ? {type:'resume',code:session.code,token:session.token} : request);
      keepalive = setInterval(()=>{
        if(socket !== source) return;
        if(performance.now()-lastPacket > 12_000) {
          releaseConnection(); resetControl();
          if(session) retry(); else fail(text.failed);
        } else send({type:'ping'});
      },3500);
    });
    source.addEventListener('message',event=>receive(source,event.data));
    source.addEventListener('close',()=>{
      if(socket !== source) return;
      releaseConnection(); resetControl();
      if(session) retry(); else fail(text.failed);
    });
  }
  function start(message) {
    if(closed || session || request) return;
    request = message;
    status('connecting',text.waiting);
    connect();
  }
  function flushInput() {
    clearTimeout(inputTimer); inputTimer = null;
    if(!packet) return;
    send(packet); packet = null; lastSent = performance.now();
  }
  function move(x,y) {
    if(room?.phase !== 'match' || deadline || !Number.isFinite(x) || !Number.isFinite(y)) return;
    const next = clampMallet(room.you,x,y,room.players[room.you]?.size);
    if(target && Math.hypot(target.x-next.x,target.y-next.y) < .05) return;
    target = next;
    packet = {type:'input',match,...next};
    const wait = INPUT_INTERVAL-(performance.now()-lastSent);
    if(wait <= 0) flushInput();
    else if(!inputTimer) inputTimer = setTimeout(flushInput,wait);
  }
  function stop() {
    target = null; packet = null;
    clearTimeout(inputTimer); inputTimer = null;
    if(room?.phase === 'match') send({type:'input',match,clear:true});
  }
  function sample(now = performance.now()) {
    const snapshot = history.at(-1)?.snapshot;
    if(!snapshot || !room) return null;
    if(room.phase === 'paused' || deadline) return snapshot;
    const renderAt = now - INTERPOLATION_MS;
    let before = history[0], after = before;
    for(let index=1;index<history.length;index++) {
      after = history[index];
      if(after.timestamp >= renderAt) break;
      before = after;
    }
    const duration = after.timestamp-before.timestamp;
    const weight = duration > 0 ? Math.max(0,Math.min(1,(renderAt-before.timestamp)/duration)) : 0;
    const mallets = snapshot.mallets.map((mallet,side)=>({...mallet,...blend(before.snapshot.mallets[side],after.snapshot.mallets[side],weight)}));
    const own = snapshot.mallets[room.you];
    predicted ??= {...own};
    const elapsed = lastSample ? Math.min(.06,Math.max(0,(now-lastSample)/1000)) : 0;
    lastSample = now;
    const distance = Math.hypot(predicted.x-own.x,predicted.y-own.y);
    if(distance > 155) predicted = {...own};
    if(target) {
      debt += elapsed;
      while(debt >= DT) {
        advanceMallet(predicted,target,room.you,DT);
        debt -= DT;
      }
      if(distance > 18) Object.assign(predicted,blend(predicted,own,Math.min(.12,elapsed*5)));
    } else {
      debt = 0;
      Object.assign(predicted,blend(predicted,own,Math.min(1,elapsed*20)));
    }
    mallets[room.you] = {...predicted};
    return {...snapshot,mallets,...interpolatePucks(snapshot,before.snapshot,after.snapshot,weight)};
  }
  const ready = () => send({type:'ready'});
  return {
    create:({rule,size}={})=>start({type:'create',rule:normalizeRule(rule),size:normalizeSize(size)}),
    join:(code,{size}={})=>start({type:'join',code:typeof code === 'string' ? code.toUpperCase().trim() : '',size:normalizeSize(size)}),
    configureSize:size=>send({type:'size',size:normalizeSize(size)}),
    activateSkill:()=>room?.phase === 'match' && !deadline && send({type:'skill',match}),
    ready, rematch:ready, move, stop, sample,
    leave(){
      if(session) send({type:'leave'});
      releaseConnection();
      forgetSession();
      onRoom?.(null); status('idle');
    },
    destroy(){
      if(session) send({type:'leave'});
      closed = true;
      releaseConnection();
      forgetSession();
    },
  };
}
