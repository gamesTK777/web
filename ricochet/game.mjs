import { Prompt, deck, meaning } from './lexicon.mjs';
import { Soundtrack } from './score.mjs';
import { Action } from './action.mjs';

const $ = selector => document.querySelector(selector);
const body = document.body, input = $('#typing'), help = $('#instructions');
const sound = new Soundtrack(), action = new Action($('#film'));
const chapter = ['紅の屋上', 'ガラス回廊', '夜明けの塔'];
const prefix = 'tk777.ricochet.';
const read = key => { try { return localStorage.getItem(prefix + key); } catch { return null; } };
function write(key, value) {
  try { localStorage.setItem(prefix + key, value); return true; } catch { return false; }
}
const pad = score => String(score).padStart(6,'0');
let language, run, muted, feedbackTimer, finishTimer, composing = false;
const touch = () => getComputedStyle(input).display !== 'none';
const state = () => body.dataset.screen;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const best = () => Number(read('high.' + language)) || 0;

function setLanguage(choice) {
  language = choice;
  for (const button of document.querySelectorAll('[data-lang]')) {
    button.setAttribute('aria-pressed', button.dataset.lang === choice);
  }
  $('#best').textContent = pad(best());
}
function setMuted(value) {
  muted = value;
  sound.mute(value);
  $('#audio use').setAttribute('href', value ? '#mute' : '#volume');
  $('#audio').setAttribute('aria-pressed',!value);
  $('#audio').title = value ? '音をオンにする' : '音をオフにする';
}
function screen(name) {
  body.dataset.screen = name;
  $('#game').inert = name !== 'play';
  composing = false;
  input.value = '';
  if (name === 'play') {
    if (touch()) input.focus({preventScroll:true});
    else document.activeElement?.blur();
  } else {
    input.blur();
    if (name === 'pause') $('#resume').focus({preventScroll:true});
    if (name === 'result') $('#replay').focus({preventScroll:true});
  }
  fit();
}
function fit() {
  const h = window.visualViewport?.height || innerHeight;
  document.documentElement.style.setProperty('--h', Math.round(h)+'px');
  document.querySelector('main').style.top = Math.round(window.visualViewport?.offsetTop || 0)+'px';
  if (state() === 'play') action.resize();
}
window.visualViewport?.addEventListener('resize', fit);
window.visualViewport?.addEventListener('scroll', fit);
window.addEventListener('resize', fit);

const keycaps = new Map();
for (const letters of ['qwertyuiop','asdfghjkl','zxcvbnm',' ']) {
  const row = document.createElement('div');
  for (const key of letters) {
    const cap = document.createElement('kbd');
    cap.textContent = key === ' ' ? 'SPACE' : key.toUpperCase();
    if (key === ' ') cap.className = 'space';
    keycaps.set(key, cap);
    row.append(cap);
  }
  $('#keys').append(row);
}
function animate(element, frames, duration) {
  if (!element.animate) return;
  element.getAnimations().forEach(a => a.cancel());
  element.animate(frames,{duration, easing:'ease-out'});
}
function guide() {
  const {typed, rest} = run.prompt;
  $('#guide').dataset.rest = rest;
  $('#guide').style.setProperty('--letters', Math.max(8, typed.length+rest.length));
  $('#typed').textContent = typed.replace(' ','␣');
  $('mark').textContent = rest[0] === ' ' ? '␣' : rest[0];
  $('#rest').textContent = rest.slice(1).replace(' ','␣');
  $('#keys .next')?.classList.remove('next');
  keycaps.get(rest[0])?.classList.add('next');
  $('#keys .space').parentElement.hidden = language !== 'en';
}
function accuracy() { return (100 * run.hits / Math.max(1,run.hits+run.misses)).toFixed(1)+'%'; }
function stats() {
  $('#combo b').textContent = run.chain;
  $('#combo').hidden = run.chain < 2;
  $('#score').textContent = pad(run.score);
  $('#accuracy').textContent = run.hits + run.misses ? accuracy() : '100%';
}
function word() {
  const {items, index, drill} = run;
  const item = items[index];
  const stage = Math.min(2,Math.floor(index/6));
  if (run.stage !== stage) {
    run.stage = stage;
    sound.play(stage);
  }
  run.prompt = new Prompt(item);
  run.boss = (index+1)%6 === 0 || index === items.length-1;
  $('#scene-no').textContent = '0'+(stage+1);
  $('#location').textContent = drill ? '復習' : chapter[stage];
  $('#word').textContent = language==='en' ? meaning(item.text) : item.text;
  $('#boss').hidden = !run.boss;
  $('#progress').textContent = String(index+1).padStart(2,'0')+' / '+String(items.length).padStart(2,'0');
  $('#steps').replaceChildren();
  for (let i=0; i<Math.min(6,items.length-stage*6); i++) {
    const bar = document.createElement('i');
    bar.className = i<index%6 ? 'past' : i===index%6 ? 'now' : '';
    $('#steps').append(bar);
  }
  action.target(stage,index%6,run.boss);
  guide();
}
function message(text = '') {
  clearTimeout(feedbackTimer);
  $('#feedback').textContent = text;
  if (text) feedbackTimer = setTimeout(message,2000);
}
function begin(practice) {
  clearTimeout(finishTimer);
  sound.pause();
  sound.unlock();
  run = {items:practice || deck(language), drill:!!practice, index:0, stage:-1, chain:0, max:0,
    hits:0, misses:0, score:0, missed:new Set(), started:performance.now(), elapsed:0, wordStart:0};
  screen('play');
  $('#reward').getAnimations?.().forEach(a => a.cancel());
  message();
  action.start();
  stats();
  word();
  sound.cue('start');
}
const elapsed = () => run.elapsed + performance.now() - run.started;
function pause() {
  if (state() !== 'play' || run.finished) return;
  run.elapsed = elapsed();
  sound.pause();
  action.pause();
  screen('pause');
}
function resume() {
  if (state() !== 'pause') return;
  sound.unlock();
  sound.play(run.stage);
  screen('play');
  run.started = performance.now();
  action.resume();
}
function quit() {
  clearTimeout(finishTimer);
  sound.pause();
  action.pause();
  run = null;
  screen('title');
  setLanguage(language);
}
function finish() {
  run.finished = true;
  const duration = elapsed();
  input.blur();
  $('#guide').dataset.rest = '';
  $('#typed').textContent = run.prompt.typed.replace(' ','␣');
  $('mark').textContent = $('#rest').textContent = '';
  $('#keys .next')?.classList.remove('next');
  $('#boss').hidden = true;
  const kpm = Math.round(run.hits*60000 / Math.max(1,duration));
  const record = !run.drill && run.score > best();
  const saved = record && write('high.' + language, run.score);
  $('#outcome').textContent = run.drill ? 'PRACTICE' : saved ? 'NEW BEST' : 'MISSION COMPLETE';
  $('#result-label').textContent = run.drill ? '復習完了' : '任務完了';
  $('#points').textContent = pad(run.score);
  $('#rank').textContent = run.misses === 0 ? 'S' : run.hits >= 19*run.misses ? 'A' : run.hits >= 9*run.misses ? 'B' : 'C';
  $('#acc').textContent = accuracy();
  $('#kpm').textContent = kpm;
  $('#chain').textContent = run.max;
  const review = [...run.missed].slice(0,3).map(item=>item.text).join('・');
  $('#review').textContent = (run.missed.size ? '復習　'+review+(run.missed.size>3?' ほか'+(run.missed.size-3)+'問':'') : 'ノーミス！ 全問正解です。') +
    (record && !saved ? '　記録を保存できませんでした。' : '');
  $('#drill').hidden = !run.missed.size;
  finishTimer = setTimeout(() => {
    action.pause();
    sound.pause();
    if (!document.hidden && document.hasFocus()) sound.cue('clear');
    screen('result');
  },reduced.matches ? 200 : 880);
}

function type(key) {
  if (state() !== 'play' || run.finished || !/^[a-z ]$/i.test(key)) return;
  key = key.toLowerCase();
  const ok = run.prompt.hit(key);
  const cap = keycaps.get(key);
  if (cap) animate(cap,[{background:ok?'#fff6de':'#bd1836',color:'#161415'},{}],175);
  if (!ok) {
    run.chain = 0;
    run.misses++;
    run.missed.add(run.items[run.index]);
    sound.cue('miss');
    stats();
    if (!reduced.matches) animate($('#guide'),[{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'none'}],125);
    message('もう一度　'+(run.prompt.rest[0]===' '?'SPACE':run.prompt.rest[0].toUpperCase()));
    return;
  }
  message();
  run.hits++;
  run.chain++;
  run.max = Math.max(run.max,run.chain);
  run.score += 10 + Math.min(40,run.chain-1);
  if(!reduced.matches) animate($('#combo'),[{scale:1.23},{scale:1}],155);
  sound.cue('hit',run.chain);
  const {typed,rest,done} = run.prompt;
  action.shoot(typed.length / (typed.length+rest.length),done,run.chain);
  if (done) {
    const now = elapsed();
    const speed = Math.min(500,Math.round(60000*typed.length/Math.max(1,now-run.wordStart)));
    const bonus = (run.boss ? 1000 : 250) + speed;
    run.wordStart = now;
    run.score += bonus;
    sound.cue(run.boss ? 'boss' : 'break');
    const reward = $('#reward');
    reward.textContent = (run.boss ? 'BREAK  ' : '')+'+'+bonus;
    animate(reward,[{opacity:1},{opacity:1,offset:.55},{opacity:0,transform:reduced.matches?'none':'translateY(-22px)'}],750);
    if (++run.index === run.items.length) finish();
    else word();
  } else guide();
  stats();
}

document.addEventListener('keydown',e => {
  if (help.open || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Escape') {
    if (!e.repeat && state()==='play') pause();
    else if (!e.repeat && state()==='pause') resume();
    return;
  }
  if (state() !== 'play') {
    if (e.key==='Enter' && !e.repeat && document.activeElement===body && state()==='title') begin();
    return;
  }
  if (e.isComposing || composing || e.key==='Process') { message('半角英数に切り替えてください'); return; }
  if (e.key === ' ' && e.target.matches('button')) return;
  if (/^[a-z ]$/i.test(e.key)) {
    e.preventDefault();
    if(!e.repeat) type(e.key);
  } else if (e.key.length === 1 && /[^\x00-\x7f]/.test(e.key)) message('半角英数に切り替えてください');
});
input.addEventListener('compositionstart',()=>{ composing=true; });
input.addEventListener('compositionend',()=>{ composing=false; input.value=''; message('半角英数に切り替えてください'); });
input.addEventListener('paste',e=>e.preventDefault());
input.addEventListener('drop',e=>e.preventDefault());
input.addEventListener('input',e=>{
  if (e.isComposing || composing) return;
  const data = e.data ?? input.value;
  input.value='';
  if (data && /^[a-z ]$/i.test(data)) type(data);
  else if (data) message('半角英数で1文字ずつ入力してください');
});
window.addEventListener('blur',pause);
document.addEventListener('visibilitychange',()=>{
  if (document.hidden) { pause(); sound.pause(); }
});
$('#audio').onclick = () => {
  setMuted(!muted);
  write('mute',Number(muted));
  if (!muted) { sound.unlock(); sound.cue('ui'); }
  if (state()==='play' && touch()) input.focus({preventScroll:true});
  else $('#audio').blur();
};
$('#help').onclick = () => help.showModal();
$('#play').onclick = () => begin();
$('#pause').onclick = pause;
$('#resume').onclick = resume;
$('#restart').onclick = $('#replay').onclick = () => begin(run.drill ? run.items : null);
$('#drill').onclick = () => begin([...run.missed]);
$('#quit').onclick = $('#home').onclick = quit;
for (const button of document.querySelectorAll('[data-lang]')) button.onclick = ()=>{
  setLanguage(button.dataset.lang);
  write('language',language);
};
setMuted(read('mute')==='1');
setLanguage(read('language')==='en'?'en':'jp');
screen('title');
