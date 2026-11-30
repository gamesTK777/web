import {TABLE, DT, createMatch, stepMatch, createCPU, cpuTarget, clampMallet, activateSkill, cpuWantsSkill, normalizeRule, normalizeSize, SKILL_TIERS, availableSkillTier} from './physics.mjs?v=skill-storm-1';
import {createRinkRenderer} from './rink-art.mjs?v=skill-storm-1';
import {createRinkAudio} from './rink-audio.mjs?v=skill-storm-1';
import {createOnlineClient, defaultOnlineUrl, normalizeOnlineUrl} from './online.mjs?v=skill-storm-1';
import {DEFAULT_ONLINE_URL} from './config.mjs';

const $ = id => document.getElementById(id);
const canvas = $('rink');
const preview = createRinkRenderer($('preview'));
const view = createRinkRenderer(canvas);
const audio = createRinkAudio();
const settingsKey = 'neon-rink777-settings-v1';
const narrow = matchMedia('(max-width: 660px)');
const horizontal = matchMedia('(orientation: landscape)');
const touchScreen = matchMedia('(any-pointer: coarse)');
const allowedQuality = ['auto','high','low'];
const difficultyNames = {easy:'やさしい',normal:'ふつう',hard:'つよい'};
const ruleOptions = {
  classic:{name:'クラシック', description:'シンプルな7点先取。'},
  skill:{name:'必殺技バトル', description:'ゲージを最大300％までためて、軌道が変わる必殺技で攻めます。'},
  rush:{name:'パックラッシュ', description:'先に4点に届くとパックが6個に。必殺技と連続得点で逆転を狙えます。'}
};
const skillHints = [
  '一瞬止まったパックが、弧を描いてゴールに向かう。',
  'パックが3方向に分裂。どれも得点できる。',
  '5個のパックで連続攻撃。時間差で両サイドから襲いかかる。',
];
const sizeOptions = {small:'小・機動力',medium:'中・バランス',large:'大・守備範囲'};
const settings = {quality:'auto',muted:false,music:.62,reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches};
let trialRule='classic',trialSizes=['medium','medium'],onlineSize='medium';
let storedEndpoint = '';
try {
  const saved = JSON.parse(localStorage.getItem(settingsKey));
  if (allowedQuality.includes(saved?.quality)) settings.quality = saved.quality;
  if (typeof saved?.muted === 'boolean') settings.muted = saved.muted;
  if (typeof saved?.music === 'number' && saved.music>=0 && saved.music<=1) settings.music=saved.music;
  if (typeof saved?.reducedMotion === 'boolean') settings.reducedMotion = saved.reducedMotion;
  storedEndpoint = normalizeOnlineUrl(localStorage.getItem('neon-rink777-server') || '');
} catch {}

let mode = '', layout = 0, difficulty = 'normal', inputStyle = 'dual', cpu, match, client, room;
let chosenMatch={rule:'classic',sizes:['medium','medium']};
let screen = 'home', dialogType = '', latest, endpoint, networkMessage = '', terminalRoom = false;
let last = 0, accumulator = 0, lastEvent = 0, pendingFinish = null, cameraStart = 0, demoClock = 0;
let lastPhase = '';
let skillNotice=null;
const keys = new Set(), pointers = new Map();
let targets = [null,null], mousePoint = null;
const keySets = [['KeyA','KeyD','KeyW','KeyS'],['ArrowLeft','ArrowRight','ArrowUp','ArrowDown']];
const demo = createMatch();

function node(tag, text, className) {
  const element = document.createElement(tag);
  if (text != null) element.textContent = text;
  if (className) element.className = className;
  return element;
}
function button(text, action, primary = false) {
  const item = node('button',text,'button' + (primary?' primary':''));
  item.type = 'button';
  item.onclick = action;
  return item;
}
function choice(text, hint, action, primary = false) {
  const item = button(text,action,primary);
  item.append(node('small',hint));
  return item;
}
function setText(el, text) {
  if (el.textContent !== text) el.textContent = text;
}
function saveSettings() {
  audio.setMuted(settings.muted);
  audio.setMusicVolume(settings.music);
  $('mute').textContent = settings.muted ? '消音中' : '音声オン';
  $('mute').setAttribute('aria-pressed',String(settings.muted));
  try {localStorage.setItem(settingsKey,JSON.stringify(settings));} catch {}
}
function panel(type, title, onDismiss) {
  resetInput();
  dialogType = type;
  const sheet = node('section',null,'sheet');
  const heading = node('h2',title);heading.id = 'dialogTitle';
  sheet.append(heading);
  const close = button('×',onDismiss || closePanel);
  close.className = 'tool sheet-close';
  close.setAttribute('aria-label','閉じる');
  if (onDismiss !== false) sheet.append(close);
  $('pane').replaceChildren(sheet);
  $('dialog').oncancel = event => {
    event.preventDefault();
    if (onDismiss !== false) (onDismiss || closePanel)();
  };
  if (!$('dialog').open) $('dialog').showModal();
  return sheet;
}
function closePanel() {
  dialogType = '';
  if ($('dialog').open) $('dialog').close();
}
function home() {
  closePanel();
  audio.setPlaying(false);
  mode = ''; match = null; screen = 'home'; latest = null; pendingFinish = null;
  stopOnline();
  resetInput();$('play').hidden=true;$('home').hidden=false;$('brand').hidden=true;
  document.body.classList.remove('match-open');
}
function showMatch(now = performance.now()) {
  if (screen === 'play') return;
  closePanel();
  $('play').hidden=false;$('home').hidden=true;$('brand').hidden=false;
  document.body.classList.add('match-open');
  screen='play';cameraStart=now;
  updateLayout(true);
}
function updateLayout(force = false) {
  const next = mode==='online' ? (room?.you===1?2:0) : (horizontal.matches?1:0);
  if (!force && next === layout) return;
  resetInput();
  layout=next;
  $('stage').dataset.orientation=String(layout);
  $('stage').dataset.side=String(mode==='online' ? room?.you ?? 0 : 0);
  $('stage').dataset.facing=String(mode==='local' && inputStyle==='touch');
  view.layout && drawCourt(latest || match,performance.now());
}
function beginOffline(newMode,newInput='dual',options=chosenMatch) {
  audio.unlock();
  mode=newMode;inputStyle=newInput;
  chosenMatch=options;
  match=createMatch(options); latest=match;
  cpu=mode==='solo' ? createCPU(difficulty,1) : null;
  lastEvent=0;pendingFinish=null;accumulator=0;skillNotice=null;
  resetInput();view.resetEffects();closePanel();showMatch();updateLayout(true);
  updateScore(match);canvas.focus({preventScroll:true});
}
function selectField(id,labelText,values,selected,onChange) {
  const holder=node('div');
  const label=node('label',labelText);label.htmlFor=id;
  const select=node('select');select.id=id;
  for(const [value,text] of Object.entries(values)){
    const option=node('option',text);option.value=value;select.append(option);
  }
  select.value=selected;
  select.onchange=()=>onChange(select.value);
  holder.append(label,select);
  return holder;
}
function ruleChooser(sheet) {
  const description=node('p',ruleOptions[trialRule].description,'rule-note');
  const guide=node('details',null,'skill-guide');guide.hidden=trialRule==='classic';
  guide.append(node('summary','3つの必殺技とカウンター'));
  const moves=node('dl');
  for (const [i,text] of skillHints.entries()) {
    const tier=i+1,model=SKILL_TIERS[tier];
    const label=node('dt',model.cost+'％　'+model.name);label.dataset.tier=String(tier);
    moves.append(label,node('dd',text));
  }
  guide.append(moves,node('p','発動時のゲージに応じて技が決まり、5秒以内の次の強打に乗ります。相手の技を打ち返すと、カウンターでゲージを獲得します。'));
  const choices=Object.fromEntries(Object.entries(ruleOptions).map(([key,rule])=>[key,rule.name]));
  sheet.append(selectField('matchRule','試合ルール',choices,trialRule,value=>{
    trialRule=normalizeRule(value);
    description.textContent=ruleOptions[trialRule].description;
    guide.hidden=trialRule==='classic';
  }),description,guide);
}
function matchSetup(sheet,local) {
  ruleChooser(sheet);
  const sizes=node('div',null,'match-sizes');
  sizes.append(selectField('size0',local?'1Pのマレット':'あなたのマレット',sizeOptions,trialSizes[0],value=>{trialSizes[0]=normalizeSize(value);}));
  if(local)sizes.append(selectField('size1','2Pのマレット',sizeOptions,trialSizes[1],value=>{trialSizes[1]=normalizeSize(value);}));
  sheet.append(sizes);
}
function offlineOptions(local=false) {
  return {rule:trialRule,sizes:[trialSizes[0],local?trialSizes[1]:'medium']};
}
function showSolo() {
  const sheet=panel('solo','ひとりで遊ぶ');
  matchSetup(sheet,false);
  const choices=node('div',null,'choices');
  for (const [level,hint] of [['easy','落ち着いて狙える練習向け'],['normal','ラリーと壁反射を楽しむ標準設定'],['hard','隙を読む守備とバンクショット']]) {
    choices.append(choice(difficultyNames[level],hint,()=>{difficulty=level;beginOffline('solo','dual',offlineOptions());},level==='normal'));
  }
  sheet.append(choices);
}
function showLocal() {
  const sheet=panel('local','この端末で2人');
  matchSetup(sheet,true);
  const choices=node('div',null,'choices');
  choices.append(choice('対面タッチ','画面の両端から、各自の陣地をドラッグ',()=>beginOffline('local','touch',offlineOptions(true)),touchScreen.matches),
    choice('WASD 対 矢印キー','1PはWASD、2Pは矢印キーで操作',()=>beginOffline('local','dual',offlineOptions(true)),!touchScreen.matches),
    choice('マウス 対 矢印キー','1Pはマウス、2Pは矢印キーで操作',()=>beginOffline('local','mouse',offlineOptions(true))));
  sheet.append(choices);
}
function showSettings() {
  const sheet=panel('settings','設定');
  const quality=node('select');quality.id='quality';
  for (const [value,text] of [['auto','自動'],['high','高画質'],['low','軽量']]) {
    const option=node('option',text);option.value=value;quality.append(option);
  }
  quality.value=settings.quality;quality.onchange=()=>{settings.quality=quality.value;saveSettings();};
  const qualityLabel=node('label','画質');qualityLabel.htmlFor=quality.id;
  const reduce=node('input');reduce.type='checkbox';reduce.checked=settings.reducedMotion;reduce.id='motion';
  reduce.onchange=()=>{settings.reducedMotion=reduce.checked;saveSettings();};
  const reduceLabel=node('label');reduceLabel.htmlFor=reduce.id;reduceLabel.append(reduce,'モーション軽減');
  const volume=node('input');volume.type='range';volume.id='musicVolume';volume.min='0';volume.max='100';
  volume.value=String(Math.round(settings.music*100));
  const music=node('label','BGM音量 '+volume.value+'%');music.htmlFor=volume.id;
  volume.oninput=()=>{settings.music=Number(volume.value)/100;music.textContent='BGM音量 '+volume.value+'%';saveSettings();};
  sheet.append(qualityLabel,quality,music,volume,reduceLabel,button('完了',closePanel,true));
}
$('solo').onclick=()=>{audio.unlock();showSolo();};
$('local').onclick=()=>{audio.unlock();showLocal();};
$('network').onclick=()=>{audio.unlock();showLobby();};
$('settings').onclick=()=>{audio.unlock();showSettings();};
$('mute').onclick=()=>{audio.unlock();settings.muted=!settings.muted;saveSettings();};
$('brand').onclick=event=>{event.preventDefault();exitMatch();};
$('exit').onclick=exitMatch;
function exitMatch() {
  const sheet=panel('exit','対戦を終了しますか？');
  if (mode==='online') sheet.append(node('p','部屋から退出します。'));
  const actions=node('div',null,'actions');
  actions.append(button('対戦に戻る',closePanel),button('終了する',home,true));sheet.append(actions);
}

function arenaSide() {return mode==='online'?room?.you ?? 0:0;}
function canControl() {
  return screen==='play' && !dialogType && (mode!=='online'||room?.phase==='match') && ['play','serve','rush'].includes(latest?.phase);
}
function useSkill(side) {
  if(!canControl() || (mode!=='local'&&side!==arenaSide()))return;
  if(mode==='online')client?.activateSkill();
  else activateSkill(match,side);
}
for(const side of [0,1])$('seat'+side).querySelector('.power-shot').onclick=()=>useSkill(side);
function controlSide(side,kind) {
  if (mode==='local') {
    if (inputStyle==='touch') return kind==='touch';
    if (inputStyle==='mouse') return side===0?kind==='mouse':kind==='key';
    return kind==='key';
  }
  return side===arenaSide();
}
function resetInput() {
  keys.clear();mousePoint=null;targets=[null,null];
  const ids=[...pointers.keys()];pointers.clear();
  for (const id of ids) if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);
  if (client && room?.phase==='match') client.stop();
}
function stopSide(side) {
  if (mode==='online') client?.stop();
  else targets[side]=null;
}
function sendTarget(side,x,y) {
  const point=clampMallet(side,x,y,latest?.mallets?.[side]?.size);
  if(mode==='online')client?.move(point.x,point.y);
  else targets[side]=point;
}
function clearPointer(event) {
  const previous=pointers.get(event.pointerId);
  if (!previous) return;
  pointers.delete(event.pointerId);
  stopSide(previous.side);
}
function withinTable(point) {
  return point && point.x>=0 && point.x<=TABLE.width && point.y>=0 && point.y<=TABLE.height;
}
canvas.addEventListener('pointerdown',event=>{
  if (!canControl() || event.pointerType==='mouse' || event.button!==0) return;
  const point=view.toWorld(event.clientX,event.clientY);
  if (!withinTable(point)) return;
  const side=point.y < TABLE.height/2 ? 1 : 0;
  if (!controlSide(side,'touch') || [...pointers.values()].some(pointer=>pointer.side===side)) return;
  event.preventDefault();
  const mallet=latest.mallets[side];
  pointers.set(event.pointerId,{side,point,x:mallet.x,y:mallet.y});
  try {canvas.setPointerCapture(event.pointerId);} catch {clearPointer(event);}
});
canvas.addEventListener('pointermove',event=>{
  if (!canControl()) return;
  const point=view.toWorld(event.clientX,event.clientY);
  if (!point) return;
  if (event.pointerType==='mouse') {
    const side=arenaSide();
    if (controlSide(side,'mouse') && withinTable(point)) {
      mousePoint=point;sendTarget(side,point.x,point.y);
    }
    return;
  }
  const anchor=pointers.get(event.pointerId);
  if (anchor) sendTarget(anchor.side,anchor.x+point.x-anchor.point.x,anchor.y+point.y-anchor.point.y);
});
for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,clearPointer);
canvas.addEventListener('pointerleave',event=>{
  if(event.pointerType==='mouse' && mousePoint) {
    mousePoint=null;
    stopSide(arenaSide());
  }
});
canvas.addEventListener('contextmenu',event=>event.preventDefault());
window.addEventListener('keydown',event=>{
  if (!canControl()||event.altKey||event.metaKey||event.ctrlKey) return;
  if(!event.repeat&&['KeyQ','Slash'].includes(event.code)) {
    event.preventDefault();
    useSkill(mode==='local'?Number(event.code==='Slash'):arenaSide());
    return;
  }
  if (!keySets.some(group=>group.includes(event.code))) return;
  event.preventDefault();
  keys.add(event.code);
});
window.addEventListener('keyup',event=>keys.delete(event.code));
window.addEventListener('blur',resetInput);
document.addEventListener('visibilitychange',()=>{last=0;accumulator=0;resetInput();});
for(const query of [horizontal,narrow])query.addEventListener('change',()=>{if(screen==='play')updateLayout(true);});
window.screen.orientation?.addEventListener('change',resetInput);
window.addEventListener('orientationchange',resetInput);

const keyboardMoving=[false,false];
function keyboardTargets(state) {
  if (!canControl()) return;
  for (const side of [0,1]) {
    if (!controlSide(side,'key')||[...pointers.values()].some(pointer=>pointer.side===side)) continue;
    let x=0,y=0;
    const groups=mode==='local'?[keySets[side]]:keySets;
    for (const [left,right,up,down] of groups) {
      x+=Number(keys.has(right))-Number(keys.has(left));
      y+=Number(keys.has(down))-Number(keys.has(up));
    }
    const m=state.mallets[side],moving=!!(x||y);
    if (moving) {
      if (mode!=='local') mousePoint=null;
      const length=Math.hypot(x,y),lookAhead=TABLE.maxMalletSpeed*.072;
      const [worldX,worldY]=[[x,y],[y,-x],[-x,-y],[-y,x]][layout];
      sendTarget(side,m.x+worldX/length*lookAhead,m.y+worldY/length*lookAhead);
    } else if (keyboardMoving[side] && (mode==='local'||!mousePoint)) stopSide(side);
    keyboardMoving[side]=moving;
  }
}

function stopOnline() {
  client?.destroy();client=null;room=null;terminalRoom=false;networkMessage='';
  const url=new URL(location.href);
  if(url.searchParams.has('room') || url.searchParams.has('server')) {
    url.searchParams.delete('room');url.searchParams.delete('server');history.replaceState(null,'',url);
  }
}
function connect(url,code) {
  if (!url) {networkMessage='対戦サーバーの接続先を入力してください。';showLobby(code);return;}
  client?.destroy();
  endpoint=url;terminalRoom=false;
  networkMessage='対戦サーバーに接続しています…';
  if (!room) showLobby(code,networkMessage);
  client=createOnlineClient({
    url,
    onRoom:receiveRoom,
    onFrame:frame=>{latest=frame;},
    onEvent:matchEvent,
    onError:message=>{
      networkMessage=typeof message==='string'?message:(message?.message||'オンライン対戦でエラーが発生しました。');
      if (screen==='play' || room) showInterrupted(networkMessage);
      else showLobby(code);
    },
    onStatus:status=>{
      if (terminalRoom) return;
      if (status.state==='reconnecting' && screen==='play') showInterrupted(status.message||'再接続を試みています。',true);
      else if (client && !room && ['offline','closed','error','disconnected','failed'].includes(status.state)) {
        networkMessage=status.message||'対戦サーバーに接続できません。';showLobby(code);
      }
    }
  });
  if (code) client.join(code,{size:onlineSize});else client.create({rule:trialRule,size:onlineSize});
}
function receiveRoom(next) {
  const previous = room;
  room=next;
  if(!next) {if(screen==='play')showInterrupted(networkMessage||'部屋を退出しました。');return;}
  networkMessage='';
  terminalRoom=false;
  if (next.phase==='lobby') {mode='online';showRoom();return;}
  if (next.phase==='paused') {
    if(screen==='play')showInterrupted('接続が切れました。再接続まで試合を一時停止します。',true,next.graceMs);
    else showRoom();
    return;
  }
  if (['match','finished'].includes(next.phase)) {
    mode='online';
    if (!previous || previous.match!==next.match) {
      lastEvent=0;pendingFinish=null;latest=null;skillNotice=null;view.resetEffects();
    }
    showMatch();
    if (dialogType==='connection'||dialogType==='room'||(dialogType==='result' && next.phase==='match')) closePanel();
  }
}
function showInterrupted(message,waiting=false,graceMs) {
  terminalRoom=!waiting;
  resetInput();
  const sheet=panel('connection',waiting?'接続待ち':'オンライン対戦',false);
  sheet.append(node('p',message));
  if (waiting && Number.isFinite(graceMs) && graceMs>0) sheet.append(node('p','再接続の猶予 '+Math.ceil(graceMs/1000)+' 秒'));
  sheet.append(button('オンラインロビーへ',()=>{home();showLobby();},true));
}
function showLobby(code='',info='') {
  const sheet=panel('lobby','オンライン対戦',()=>{
    if(!room) {client?.destroy();client=null;}
    closePanel();
  });
  const configured=endpoint||storedEndpoint||normalizeOnlineUrl(DEFAULT_ONLINE_URL)||defaultOnlineUrl(location);
  if (info || networkMessage) sheet.append(node('p',info||networkMessage,info?'':'error'));
  else if (!configured) sheet.append(node('p','オンライン対戦を始めるには、公開済みの対戦サーバーの接続先を入力してください。'));
  const server=node('input');server.id='serverAddress';server.type='url';server.placeholder='wss://rink.example.com/rink';server.value=configured||'';
  server.autocapitalize='off';server.spellcheck=false;
  const serverLabel=node('label','対戦サーバー');serverLabel.htmlFor=server.id;
  if(!configured || networkMessage) sheet.append(serverLabel,server);
  ruleChooser(sheet);
  const open=desired=>{
    const url=normalizeOnlineUrl(server.value.trim());
    if(!url){networkMessage='対戦サーバーに wss:// から始まるURLを入力してください。';showLobby(desired);return;}
    try{localStorage.setItem('neon-rink777-server',url);}catch{}
    storedEndpoint=url;connect(url,desired);
  };
  sheet.append(button('部屋を作る',()=>open(''),true));
  const field=node('input');field.id='roomCode';field.placeholder='部屋コード';field.value=code;field.maxLength=16;field.autocapitalize='characters';field.spellcheck=false;
  const row=node('div',null,'inline'),form=node('form');const join=button('参加',()=>{});
  join.type='submit';join.onclick=null;field.setAttribute('aria-label','部屋コード');
  form.onsubmit=event=>{event.preventDefault();const chosen=field.value.trim().toUpperCase();if(!chosen){field.focus();return;}open(chosen);};
  row.append(field,join);form.append(row);sheet.append(form);
}
function inviteLink() {
  const url=new URL(location.href);
  url.search='';url.hash='';url.searchParams.set('room',room.code);
  if (endpoint && endpoint!==defaultOnlineUrl(location) && endpoint!==normalizeOnlineUrl(DEFAULT_ONLINE_URL)) url.searchParams.set('server',endpoint);
  return url.href;
}
function share(sheet) {
  const link=inviteLink();
  const status=node('p','');
  status.setAttribute('role','status');
  const input=node('input');
  input.readOnly=true;input.value=link;input.setAttribute('aria-label','招待リンク');input.onclick=()=>input.select();
  const copy=button('コピー',async ()=>{
    try {await navigator.clipboard.writeText(link);status.textContent='招待リンクをコピーしました。';}
    catch {input.focus();input.select();status.textContent='選択したリンクをコピーしてください。';}
  });
  const form=node('div',null,'inline');form.append(input,copy);sheet.append(form,status);
}
function showRoom() {
  const sheet=panel('room','対戦ルーム',()=>{home();});
  sheet.append(node('p',room.code,'code'));
  const rule=ruleOptions[normalizeRule(room.rule)];
  sheet.append(node('p',rule.name+' · '+rule.description));
  share(sheet);
  const roster=node('ul',null,'room-roster');
  for(const [i,player] of room.players.entries()) {
    const line=node('li');line.append(node('b',i===room.you?'あなた':'対戦相手'),
      node('span',!player?'入室待ち':!player.connected?'再接続待ち':(player.ready?'準備完了':'準備中')+' · '+sizeOptions[normalizeSize(player.size)]));
    roster.append(line);
  }
  const ready=button(room.players[room.you]?.ready?'相手の準備を待っています':'準備完了',()=>{
    audio.unlock();
    client?.ready();
  },true);
  ready.disabled=!!room.players[room.you]?.ready||!room.players[1-room.you]?.connected;
  sheet.append(roster);
  const mine=room.players[room.you];
  if(mine&&!mine.ready)sheet.append(selectField('roomMallet','あなたのマレット',sizeOptions,normalizeSize(mine.size),value=>{
    onlineSize=normalizeSize(value);
    client?.configureSize(onlineSize);
  }));
  sheet.append(ready);
}
function showResult(state) {
  const homeSide=arenaSide();
  const heading=mode==='local'?(state.winner+1)+'Pの勝利':state.winner===homeSide?'あなたの勝利':'あなたの敗北';
  const sheet=panel('result',heading,()=>{home();});
  const points=node('div',null,'result-score');
  points.append(node('span',state.score[homeSide]),node('span','–'),node('span',state.score[1-homeSide]));sheet.append(points);
  const actions=node('div',null,'actions');
  const again=button('もう一度遊ぶ',()=>{
    if (mode!=='online') {beginOffline(mode,inputStyle);return;}
    client?.rematch();again.disabled=true;again.textContent='相手の準備を待っています';
  },true);
  actions.append(button('タイトルへ',home),again);sheet.append(actions);
}

function updateScore(state) {
  const side=arenaSide();
  const modeRule=normalizeRule(state.rule);
  for(const i of [0,1]) {
    const seat=$('seat'+i);
    const label=mode==='local'?(i+1)+'P':i===side?'あなた':mode==='solo'?'CPU':'対戦相手';
    setText(seat.querySelector('.seat-label'),label);
    setText(seat.querySelector('.score'),String(state.score[i]));
    setText(seat.querySelector('.seat-mark'),i===side?'●':'◆');
    setText(seat.querySelector('.seat-cue'),state.phase==='serve'&&state.serveSide===i?'サーブ':'');
    const skill=state.skill?.[i];
    const container=seat.querySelector('.power');
    container.hidden=modeRule==='classic'||!skill;
    if(!container.hidden) {
      const charge=Math.floor(skill.charge),armed=skill.armedUntil>state.tick;
      const control=mode==='local'||i===side;
      const trigger=container.firstElementChild,meter=container.lastElementChild;
      const tier=armed?(skill.tier||1):availableSkillTier(charge);
      const ready=tier>0&&!armed;
      container.dataset.armed=String(armed);container.dataset.ready=String(ready);container.dataset.tier=String(tier);
      trigger.disabled=!control||!ready||!canControl();
      setText(trigger.firstElementChild,tier?SKILL_TIERS[tier].name:'必殺技');
      const remaining=armed?Math.max(1,Math.ceil((skill.armedUntil-state.tick)*DT)):null;
      setText(trigger.lastElementChild,armed?'構え · '+remaining+'秒':charge+'％'+(ready&&control?' · 発動':''));
      if(meter.value!==charge) {
        meter.value=charge;
        meter.style.setProperty('--fill',charge/3+'%');
        meter.setAttribute('aria-valuetext',charge+'％。最大300％');
      }
    }
  }
  setText($('matchLabel'),mode==='local'?'この端末で2人':mode==='solo'?'CPU対戦 · '+difficultyNames[difficulty]:'オンライン対戦');
  setText($('ruleLabel'),ruleOptions[modeRule].name+' · 7点先取');
  const notice=$('skillMessage');
  notice.hidden=modeRule==='classic';
  const active=skillNotice&&performance.now()<skillNotice.until;
  setText(notice,active?skillNotice.text:'');
  notice.dataset.tier=active?skillNotice.tier:'0';
  $('roomPill').hidden=mode!=='online';setText($('roomPill'),room?.code || '');
  const hint=mode==='local'?{dual:'1P WASD　/　2P 矢印キー',mouse:'1P マウス　/　2P 矢印キー',touch:'両端から各自のマレットをドラッグ'}[inputStyle]
    :touchScreen.matches?'自陣をドラッグ':'マウス または WASD／矢印キー';
  const keysHint=modeRule==='classic'||touchScreen.matches?'':mode==='local'?'　/　必殺技 1P Q・2P /':'　/　必殺技 Q';
  setText($('instructions'),hint+keysHint);
  let status='';
  if(state.phase==='serve')status=state.serveSide===side||mode==='local'?'サーブ側がパックを打って開始':'相手のサーブ';
  if(state.phase==='goal')status='ゴール！';
  if(state.phase==='rush'){
    const left=Math.max(0,Math.ceil((state.rushUntil-state.tick)*DT));
    status='パックラッシュ · 残り '+left+' 秒';
  }
  setText($('status'),status);
}
function drawCourt(state,now) {
  if (!state) return;
  const transition=settings.reducedMotion?0:Math.max(0,1-(now-cameraStart)/520);
  const angle=state.phase==='serve'&&transition>0 ? .58*transition : 0;
  view.draw(state,{orientation:layout,title:angle,quality:settings.quality,reducedMotion:settings.reducedMotion,now,viewSide:arenaSide()});
}
function demoFrame(dt,now) {
  if(!settings.reducedMotion) {
    const before=demoClock;
    demoClock+=dt;
    if(before<.7 && demoClock>=.7) {
      demo.phase='play';demo.mallets[1].x=138;Object.assign(demo.puck,{x:260,y:650,vx:584,vy:-775});
    }
    if(demoClock>=.7 && demoClock<4) {
      accumulator+=dt;
      while(accumulator>=DT){stepMatch(demo);accumulator-=DT;}
      for(const event of demo.events) if(event.id>lastDemoEvent){preview.event(event);lastDemoEvent=event.id;}
    }
  }
  preview.draw(demo,{orientation:1,title:1,quality:settings.quality,reducedMotion:settings.reducedMotion,now,viewSide:0});
}
let lastDemoEvent=0;
function matchEvent(event) {
  view.event(event);
  audio.event(event);
  if(event.type==='skill'||event.type==='counter') {
    const owner=mode==='local'?(event.side+1)+'P':event.side===arenaSide()?'あなた':'相手';
    const tier=event.tier||1;
    const label=event.type==='counter'?'カウンター'+(event.gain>0?' ＋'+event.gain+'％':''):SKILL_TIERS[tier]?.name;
    if(label)skillNotice={text:owner+' · '+label,tier,until:performance.now()+1700};
  }
}
function frame(now) {
  const dt=last?Math.min(.054,(now-last)/1000):0;last=now;
  if (screen==='home') demoFrame(dt,now);
  else {
    if(mode==='online') {
      const sample=client?.sample(now);
      if(sample) latest=sample;
      if(latest)keyboardTargets(latest);
    } else if(match) {
      if(!dialogType) {
        keyboardTargets(match);
        accumulator+=dt;
        while(accumulator>=DT) {
          if(cpu) {
            targets[1]=cpuTarget(match,cpu);
            if(cpuWantsSkill(match,cpu))activateSkill(match,1);
          }
          stepMatch(match,targets);accumulator-=DT;
        }
      }
      for(const event of match.events) if(event.id>lastEvent) {
        matchEvent(event);lastEvent=event.id;
      }
      latest=match;
    }
    if(latest) {
      if(latest.phase!==lastPhase) {
        if(['goal','rush','serve'].includes(latest.phase))resetInput();
        lastPhase=latest.phase;
      }
      drawCourt(latest,now);updateScore(latest);
      if(latest.phase==='finished' && !dialogType) {
        pendingFinish??=now;
        if(now-pendingFinish>=150)showResult(latest);
      }else if(latest.phase!=='finished')pendingFinish=null;
    }
  }
  audio.setRush(latest?.phase==='rush');
  audio.setPlaying(screen==='play'&&!dialogType&&(!room||room.phase==='match')&&latest?.phase!=='finished');
  requestAnimationFrame(frame);
}
saveSettings();
requestAnimationFrame(frame);
const invite=new URL(location.href);
if(invite.searchParams.has('room')) {
  const code=(invite.searchParams.get('room')||'').trim().toUpperCase().slice(0,16);
  const provided=invite.searchParams.get('server');
  const url=provided ? normalizeOnlineUrl(provided) : normalizeOnlineUrl(DEFAULT_ONLINE_URL)||defaultOnlineUrl(location)||storedEndpoint;
  if(code&&url)connect(url,code);
  else {networkMessage=provided&&!url?'招待リンクのサーバーURLが無効です。':'';showLobby(code);}
}
