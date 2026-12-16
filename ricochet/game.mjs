import { Prompt, deck, meaning } from './lexicon.mjs?v=agent1';
import { Soundtrack } from './score.mjs?v=ink3';
import { Action } from './action.mjs?v=agent2';

const $ = selector => document.querySelector(selector);
const body = document.body, input = $('#typing'), help = $('#instructions');
const sound = new Soundtrack();
const action = new Action($('#film'), (cue,chain)=>sound.cue(cue,chain));
const chapter = ['おくじょう', 'ガラスのろうか', 'あさのとう'];
const bosses = ['アカギ','ヒムロ','シドウ'];
const hearts = [...document.querySelectorAll('#hearts i')];
const maxLife = hearts.length;
const prefix = 'tk777.ricochet.';
const read = key => { try { return localStorage.getItem(prefix + key); } catch { return null; } };
function write(key, value) {
  try { localStorage.setItem(prefix + key, value); return true; } catch { return false; }
}
const pad = score => String(score).padStart(6,'0');
let language, run, muted, feedbackTimer, finishTimer, composing = false, graphicsLost = false;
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
  if (run.boss) $('#guard i').style.transform = 'scaleX('+rest.length/(typed.length+rest.length)+')';
  $('#guide').dataset.rest = rest;
  $('#guide').style.setProperty('--letters', Math.max(8, typed.length+rest.length));
  $('#typed').textContent = typed.replaceAll(' ','␣');
  $('mark').textContent = rest[0] === ' ' ? '␣' : rest[0];
  $('#rest').textContent = rest.slice(1).replaceAll(' ','␣');
  $('#keys .next')?.classList.remove('next');
  keycaps.get(rest[0])?.classList.add('next');
  $('#keys .space').parentElement.hidden = language !== 'en';
}
function accuracy() { return (100 * run.hits / Math.max(1,run.hits+run.misses)).toFixed(1)+'%'; }
function stats() {
  const life = maxLife-run.misses;
  $('#life').setAttribute('aria-valuenow',life);
  $('#game').toggleAttribute('data-danger',life<=1);
  hearts.forEach((heart,i)=>heart.classList.toggle('lost',i>=life));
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
    sound.play();
  }
  run.prompt = new Prompt(item);
  run.boss = (index+1)%6 === 0 || index === items.length-1;
  $('#scene-no').textContent = '0'+(stage+1);
  $('#location').textContent = drill ? 'ふくしゅう' : chapter[stage];
  $('#word').textContent = language==='en' ? meaning(item.text) : item.text;
  $('#boss').hidden = !run.boss;
  $('#boss strong').textContent = bosses[stage];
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
  if (graphicsLost) return;
  clearTimeout(finishTimer);
  sound.pause(true);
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
  if (state() !== 'pause' || graphicsLost) return;
  sound.unlock();
  sound.play();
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
function finish(failed = false) {
  run.finished = true;
  const duration = elapsed();
  input.blur();
  $('#guide').dataset.rest = '';
  $('#typed').textContent = run.prompt.typed.replaceAll(' ','␣');
  $('mark').textContent = $('#rest').textContent = '';
  $('#keys .next')?.classList.remove('next');
  $('#boss').hidden = true;
  const kpm = Math.round(run.hits*60000 / Math.max(1,duration));
  const record = !failed && !run.drill && run.score > best();
  const saved = record && write('high.' + language, run.score);
  $('#outcome').textContent = failed ? 'GAME OVER' : run.drill ? 'PRACTICE' : saved ? 'NEW BEST' : 'MISSION COMPLETE';
  $('#result-label').textContent = failed ? 'ライフが なくなった' : run.drill ? 'ふくしゅう できた！' : 'クリア！';
  $('#points').textContent = pad(run.score);
  $('#rank').classList.toggle('failed',failed);
  $('#rank').textContent = failed ? run.index+'/'+run.items.length : run.misses === 0 ? 'S' : run.hits >= 19*run.misses ? 'A' : run.hits >= 9*run.misses ? 'B' : 'C';
  $('#acc').textContent = accuracy();
  $('#kpm').textContent = kpm;
  $('#chain').textContent = run.max;
  const review = [...run.missed].slice(0,3).map(item=>item.text).join('・');
  $('#review').textContent = (run.missed.size ? 'もういちど　'+review+(run.missed.size>3?'　ほか'+(run.missed.size-3)+'もん':'') : 'ぜんぶ せいかい！') +
    (record && !saved ? '　きろくを ほぞんできませんでした。' : '');
  $('#drill').hidden = !run.missed.size;
  // Fast typists can finish while the last crossing is still on screen.
  // Let the final pose land first, with a deadline for backgrounded tabs.
  const deadline=performance.now()+3500;
  function results() {
    const ready=failed ? action.defeated : action.duel.pending.length===0 && action.duel.knockout>=.46;
    if (!ready && !document.hidden && !graphicsLost && performance.now()<deadline) {
      finishTimer=setTimeout(results,60);
      return;
    }
    action.pause();
    sound.pause();
    if (!document.hidden && document.hasFocus()) sound.cue(failed ? 'defeat' : 'clear');
    screen('result');
  }
  finishTimer=setTimeout(results,reduced.matches ? 670 : failed ? 1550 : 1360);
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
    const failed = run.misses===maxLife;
    action.struck(run.misses,failed);
    stats();
    animate(hearts[maxLife-run.misses],[{background:'#fff7e6',scale:reduced.matches?1:1.45},{}],240);
    if (!reduced.matches) animate($('#guide'),[{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'none'}],125);
    if (failed) {
      message('ライフ 0 / '+maxLife);
      finish(true);
    } else message('ライフ のこり '+(maxLife-run.misses)+'　つぎは　'+(run.prompt.rest[0]===' '?'SPACE':run.prompt.rest[0].toUpperCase()));
    return;
  }
  message();
  run.hits++;
  run.chain++;
  run.max = Math.max(run.max,run.chain);
  run.score += 10 + Math.min(40,run.chain-1);
  if(!reduced.matches) animate($('#combo'),[{scale:1.23},{scale:1}],155);
  const {typed,rest,done} = run.prompt;
  action.shoot(done,run.chain);
  if (done) {
    const now = elapsed();
    const speed = Math.min(500,Math.round(60000*typed.length/Math.max(1,now-run.wordStart)));
    const bonus = (run.boss ? 1000 : 250) + speed;
    run.wordStart = now;
    run.score += bonus;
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
  if (e.isComposing || composing || e.key==='Process') { message('キーボードを えいご（ABC）にしてね'); return; }
  if (e.key === ' ' && e.target.matches('button')) return;
  if (/^[a-z ]$/i.test(e.key)) {
    e.preventDefault();
    if(!e.repeat) type(e.key);
  } else if (e.key.length === 1 && /[^\x00-\x7f]/.test(e.key)) message('キーボードを えいご（ABC）にしてね');
});
input.addEventListener('compositionstart',()=>{ composing=true; });
input.addEventListener('compositionend',()=>{ composing=false; input.value=''; message('キーボードを えいご（ABC）にしてね'); });
input.addEventListener('paste',e=>e.preventDefault());
input.addEventListener('drop',e=>e.preventDefault());
input.addEventListener('input',e=>{
  if (e.isComposing || composing) return;
  const data = e.data ?? input.value;
  input.value='';
  if (data && /^[a-z ]$/i.test(data)) type(data);
  else if (data) message('ABCで 1もじずつ うってね');
});
// Canvas 2D can lose its backing store under graphics pressure. Wait for
// explicit resume after restoration so no typing is scored behind a blank panel.
function graphicsState(lost) {
  graphicsLost = lost;
  if (lost) pause();
  $('#paused-label').textContent = lost ? 'がめんを なおしています' : 'ひとやすみ';
  $('#play').firstChild.textContent = lost ? 'がめんを なおしています' : playLabel;
  for (const id of ['play','resume','restart','replay','drill']) $('#'+id).disabled = lost;
}
const playLabel = $('#play').firstChild.textContent;
$('#film').addEventListener('contextlost',()=>graphicsState(true));
$('#film').addEventListener('contextrestored',()=>graphicsState(false));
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
