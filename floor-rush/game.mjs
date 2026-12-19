import cherry from './charts/cherry.mjs?v=sync1';
import orbit from './charts/orbit.mjs?v=sync1';
import sunrise from './charts/sunrise.mjs?v=sync1';
import switchIt from './charts/switch.mjs?v=sync1';
import bloom from './charts/bloom.mjs?v=sync1';
import { Sound } from './music.mjs?v=sync1';
import { comboTier } from './spark.mjs?v=sync1';
import { Club } from './club.mjs?v=sync1';
import { Round, grades, gradeColors, phase } from './rhythm.mjs?v=sync1';

const tracks = [
  {id:'cherry', title:'Cherry Rush', chart:cherry, sample:90.42, hue:0, colors:['#ff2085','#20d4ff','#fa2cc2']},
  {id:'orbit', title:'Out of Orbit', chart:orbit, sample:93.18, hue:-58, colors:['#4364ff','#1cfff4','#8b6eff']},
  {id:'sunrise', title:'One More Sunrise', chart:sunrise, sample:41.67, hue:65, colors:['#ff5859','#ffcd37','#ff790d']},
  {id:'switch', title:'Switch It', chart:switchIt, sample:31.81, hue:148, colors:['#ccff19','#1dfff2','#66ff56'], fresh:true},
  {id:'bloom', title:'Laser Bloom', chart:bloom, sample:94.82, hue:-34, colors:['#ac5aff','#ff705e','#ff54bd'], fresh:true}
];
const keys = ['KeyD','KeyF','KeyJ','KeyK'];
const $ = query => document.querySelector(query);
const all = query => [...document.querySelectorAll(query)];
const screens = ['select','loading','floor','break','result'];
const prefix = 'tk777.floor-rush.';
const stamp = seconds => Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0');
const scoreText = value => String(value).padStart(7,'0');
function read(key, fallback) {
  try {
    const stored = localStorage.getItem(prefix+key);
    return stored===null ? fallback : JSON.parse(stored);
  } catch { return fallback; }
}
let notification;
function notice(text) {
  clearTimeout(notification);
  $('#notice').textContent = text;
  $('#notice').hidden = false;
  notification = setTimeout(()=>$('#notice').hidden=true,3200);
}
function save(key,value) {
  try { localStorage.setItem(prefix+key,JSON.stringify(value)); }
  catch { notice('このブラウザでは記録を保存できませんでした。'); }
}

const options = {};
const sound = new Sound(options);
const club = new Club($('#view'),$('#pads'),options);
const held = new Map();
let screen = 'select';
let index = 0;
let listening = false, requestId = 0;
let round, buffer, animation, pausedAt, resumeAt;
let lastSecond, lastCombo, lastScore;
let now = 0;

function show(name) {
  screen = name;
  for(const id of screens) {
    const visible = name===id || (id==='floor' && ['break','result'].includes(name));
    $('#'+id).hidden = !visible;
  }
  $('#floor').inert = name!=='floor';
  document.activeElement?.blur();
  if (name==='break') $('#resume').focus({preventScroll:true});
}

const defaults = {music:95,sfx:60,lag:0,speed:1,calm:matchMedia('(prefers-reduced-motion: reduce)').matches};
const prefs = read('options',{});
for(const [key,value] of Object.entries(defaults)) {
  const element = $('#'+key);
  const toggle = element.type==='checkbox';
  const initial = typeof prefs?.[key]===typeof value ? prefs[key] : value;
  if (toggle) element.checked = initial;
  else element.value = initial;
  function update() {
    const v=options[key]=toggle ? element.checked : element.valueAsNumber;
    if(toggle) return;
    const unit = key==='speed'?'×':key==='lag'?' ms':'%';
    $('output[for="'+key+'"]').value = (key==='lag' && v>0?'+':'')+v+unit;
  }
  update();
  element.oninput = () => {
    update();
    sound.applyVolume();
    save('options', options);
  };
}

function togglePreview(on) {
  listening=on;
  $('#listen').setAttribute('aria-pressed',String(on));
  $('.bars').classList.toggle('listening',on);
  $('#listen span').textContent = on?'停止':'試聴';
  $('#listen use').setAttribute('href',on?'#stop':'#headset');
}
function silence() {
  requestId++;
  sound.stop();
  togglePreview(false);
}
async function preview() {
  const song = tracks[index];
  silence();
  togglePreview(true);
  const id = requestId;
  try {
    await sound.prepare(song);
    if (id!==requestId) return;
    const src = sound.preview();
    src.onended = ()=>{ if(id===requestId) togglePreview(false); };
  } catch {
    if(id!==requestId) return;
    togglePreview(false);
    notice('試聴できませんでした。通信を確認してください。');
  }
}

// Keep the old per-difficulty scores separate from these new charts.
const bestKey = ()=>'high.'+tracks[index].id+'.sync1';
function density({notes,duration}) {
  const bins=Array(40).fill(0);
  for(const [time] of notes) {
    const i=Math.floor(time/duration*bins.length);
    bins[Math.min(i,bins.length-1)]++;
  }
  const peak=Math.max(1,...bins);
  $('#density').replaceChildren(...bins.map((count,i)=>{
    const bar=document.createElement('i');
    bar.style.height=100*count/peak+'%';
    bar.style.setProperty('--hue',325-140*i/bins.length);
    return bar;
  }));
}
function select(i) {
  const restart = listening && i!==index;
  index = (i+tracks.length)%tracks.length;
  const song=tracks[index];
  all('#songs button').forEach((b,n)=>b.setAttribute('aria-pressed',String(n===index)));
  for(const el of all('.song-name')) el.textContent=song.title;
  for(const el of all('.note-count')) el.textContent=song.chart.notes.length;
  $('#tempo').textContent=Math.round(song.chart.bpm)+' BPM';
  density(song.chart);
  document.documentElement.dataset.record=song.id;
  const best=read(bestKey(),null);
  $('#best').textContent = best===null?'—':scoreText(best);
  if(restart) preview();
}
for(const [i,song] of tracks.entries()) {
  const button=document.createElement('button');
  button.dataset.record=song.id;
  const badge=song.fresh?'<span class="fresh">NEW</span>':'';
  button.innerHTML='<div class="cover"></div>'+badge+'<div class="info"><strong>'+song.title+
    '</strong><small>'+Math.round(song.chart.bpm)+' BPM　'+stamp(song.chart.duration)+'</small></div>';
  if(song.fresh) {
    button.className='new-track';
    button.setAttribute('aria-label','新曲 '+song.title+'　'+button.querySelector('small').textContent);
  }
  button.onclick=()=>{select(i);button.blur();};
  $('#songs').append(button);
}
$('#listen').onclick=()=>listening?silence():preview();
$('#how').onclick=()=>{silence();$('#info').showModal();};
for(const button of all('[data-options]')) button.onclick=()=>$('#settings').showModal();
for(const button of all('.close,.close-action')) button.onclick=()=>button.closest('dialog').close();
for(const button of all('[data-expand]')) {
  if(!document.fullscreenEnabled) button.hidden=true;
  button.onclick=async()=>{
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {notice('全画面に切り替えられませんでした。');}
  };
}
document.addEventListener('fullscreenchange',()=>{
  for(const b of all('[data-expand]')) {
    b.querySelector('use').setAttribute('href',document.fullscreenElement?'#collapse':'#expand');
    b.setAttribute('aria-label',document.fullscreenElement?'全画面を解除':'全画面');
  }
});

function feedback(type,note,grade) {
  club.respond(type,note,grade,now);
  if(type==='hit') sound.tap(note,grade,phase(round.chart.beats,note.time));
  if(type==='judge') {
    if(note.length) sound.release(note.lane,grade!==3);
    if(round.combo===10 || (round.combo>0 && round.combo%25===0)) {
      club.milestone(round.combo,now);
    }
  }
}

function updateHUD() {
  const remaining=Math.ceil(Math.max(0,round.chart.duration-now));
  if(lastSecond!==remaining) {
    lastSecond=remaining;
    $('#timer').textContent=stamp(remaining);
  }
  if(lastScore!==round.score) {
    lastScore=round.score;
    $('#points').textContent=scoreText(round.score);
  }
  if(lastCombo!==round.combo) {
    lastCombo=round.combo;
    const counter=$('#streak');
    counter.hidden=round.combo<2;
    counter.querySelector('b').textContent=round.combo;
    counter.dataset.tier=comboTier(round.combo);
    if(!options.calm && round.combo>=2) {
      const peak=club.show.peak;
      const big=peak && now-peak.start<.16;
      counter.animate?.([
        {transform:'scale('+(big?1.29:1.105)+')'},
        {transform:'scale(.985)',offset:.78},
        {transform:'scale(1)'}
      ],{duration:big?300:142,easing:'ease-out'});
    }
  }
  $('#timeline i').style.transform='scaleX('+Math.min(1,Math.max(0,now/round.chart.duration))+')';
  const meter=round.rush?(round.until-round.beat)/16:round.meter/18;
  $('#meter i').style.transform='scaleX('+meter+')';
  $('#meter').classList.toggle('hot',round.rush);
}

function results() {
  const score=round.finish();
  const accuracy=score/10000;
  const old=read(bestKey(),0);
  if (score>old) save(bestKey(),score);
  $('#record').textContent=score>old?'NEW BEST':'SCORE';
  $('#rank').textContent=score===1e6?'S+':score>=950000?'S':score>=870000?'A':score>=750000?'B':score>=600000?'C':'D';
  $('#total').textContent=scoreText(score);
  $('#max').textContent=round.max+(round.max===round.notes.length?' ★':'');
  $('#accuracy').textContent=accuracy.toFixed(2)+'%';
  $('#grades').replaceChildren();
  round.counts.forEach((count,i)=>{
    const dt=document.createElement('dt'), dd=document.createElement('dd');
    dt.textContent=grades[i];
    dt.style.color=gradeColors[i];
    dd.textContent=count;
    $('#grades').append(dt,dd);
  });
  sound.stop();
  if(score>old) sound.cheer();
  clearHands();
  show('result');
}

function songTime(timestamp) {return sound.time(timestamp)-options.lag/1000;}
function frame(timestamp) {
  if(screen!=='floor') return;
  const raw=songTime(timestamp);
  now=Math.max(resumeAt,raw);
  if(raw>=resumeAt+.24 && Number.isFinite(resumeAt)) {
    // Allow a moment to put fingers back on existing holds after a pause.
    for(let lane=0;lane<4;lane++) if(!club.down[lane]) round.release(lane,now);
    resumeAt=-Infinity;
  }
  round.update(now);
  club.draw(now);
  updateHUD();
  const resuming=Number.isFinite(resumeAt);
  const countdown=Math.min(resuming?2:3,Math.ceil(((resuming?resumeAt:0)-raw)*round.chart.bpm/60));
  if(countdown>0) {
    const c=club.c;
    c.save();
    c.textAlign='center';
    c.textBaseline='middle';
    c.font='italic 700 '+Math.min(130,club.h*.14)+'px Barlow,sans-serif';
    c.fillStyle='#daff20';c.shadowColor='#000';c.shadowBlur=12;
    c.fillText(countdown,club.w/2,club.h*.52);
    c.restore();
  }
  if(sound.time()>=buffer.duration+.08 && now>=round.chart.duration) {
    results();
    return;
  }
  animation=requestAnimationFrame(frame);
}

async function begin() {
  silence();
  clearHands();
  cancelAnimationFrame(animation);
  const song=tracks[index], id=requestId;
  buffer=null;
  $('#loading-text').textContent='音源を準備中…';
  show('loading');
  try {
    const loaded=await sound.prepare(song);
    if(id!==requestId) return;
    buffer=loaded;
    round=new Round(song.chart,feedback);
    show('floor');
    club.begin(round,song);
    lastSecond=lastCombo=lastScore=-1;
    resumeAt=-Infinity;
    sound.start(buffer,0,3*60/song.chart.bpm,3);
    frame();
    if(document.hidden) pause();
  } catch (error) {
    if(id!==requestId) return;
    console.error(error);
    $('#loading-text').textContent='曲を開始できませんでした。通信やブラウザの音声設定を確認してください。';
    show('loading');
  }
}

function clearHands() {
  held.clear();
  club.clear();
}
function pause() {
  if(screen!=='floor') return;
  pausedAt=Math.max(0,sound.time(),resumeAt+options.lag/1000);
  cancelAnimationFrame(animation);
  sound.stop();
  clearHands();
  show('break');
}
async function resume() {
  if(screen!=='break') return;
  const id=++requestId;
  try { await sound.enable(); }
  catch {notice('音声を再開できません。もう一度お試しください。');return;}
  if(id!==requestId || screen!=='break' || document.hidden) return;
  const offset=Math.min(buffer.duration-.01,pausedAt);
  resumeAt=offset-options.lag/1000;
  show('floor');
  club.resize();
  sound.start(buffer,offset,2*60/round.chart.bpm,2);
  sound.restoreHolds(round.held,offset);
  frame();
}
function menu() {
  cancelAnimationFrame(animation);
  silence();
  // A preview can now replace the song without retaining the previous PCM.
  buffer=null;
  clearHands();
  show('select');
  select(index);
}
$('#go').onclick=begin;
$('#pause').onclick=pause;
$('#resume').onclick=resume;
$('#cancel').onclick=menu;
for(const b of all('[data-retry]')) b.onclick=begin;
for(const b of all('[data-menu]')) b.onclick=menu;

function press(id,lane,timestamp) {
  if(held.has(id) || screen!=='floor') return;
  held.set(id,lane);
  if(club.down[lane]) return;
  club.down[lane]=true;
  club.gesture(lane);
  const raw=songTime(timestamp);
  now=Math.max(resumeAt,raw);
  if(raw>=resumeAt && !round.press(lane,now) && now>=0 && !round.held[lane]) {
    sound.ghost(lane);
  }
}
function release(id,timestamp) {
  const lane=held.get(id);
  if(lane===undefined) return;
  held.delete(id);
  if([...held.values()].includes(lane)) return;
  club.down[lane]=false;
  now=Math.max(resumeAt,songTime(timestamp));
  round.release(lane,now);
}
for(const pad of all('[data-lane]')) {
  pad.onpointerdown=e=>{
    if(e.button!==0) return;
    e.preventDefault();
    pad.setPointerCapture(e.pointerId);
    press(e.pointerId,Number(pad.dataset.lane),e.timeStamp);
  };
  pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>release(e.pointerId,e.timeStamp);
  pad.oncontextmenu=e=>e.preventDefault();
}
document.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||$('dialog[open]')) return;
  const lane=keys.indexOf(e.code);
  if(e.repeat) {
    if(screen==='floor') e.preventDefault();
    return;
  }
  if(screen==='floor') {
    if(lane>=0) {e.preventDefault();press(e.code,lane,e.timeStamp);}
    if(e.key==='Escape'||e.code==='Space') {e.preventDefault();pause();}
  } else if(screen==='break' && e.key==='Escape') resume();
  else if(screen==='loading' && e.key==='Escape') menu();
  else if(screen==='result' && e.key==='Escape') menu();
  else if(screen==='select'){
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();
      select(index+(e.key==='ArrowLeft'?-1:1));
      document.activeElement?.blur();
    }
    if(e.key==='Enter' && e.target===document.body) begin();
  }
});
document.addEventListener('keyup',e=>release(e.code,e.timeStamp));
function blur() {
  if(screen==='floor') pause();
  if(listening) silence();
}
window.addEventListener('blur',blur);
document.addEventListener('visibilitychange',()=>{if(document.hidden) blur();});
window.addEventListener('pagehide',blur);
window.addEventListener('resize',()=>{if(screen==='floor') club.resize();});
select(0);
show('select');
