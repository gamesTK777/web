import {MODES, TypingRun} from './engine.mjs';
import {ArcadeSound} from './sound.mjs';

const byId = id => document.getElementById(id);
const arena = byId('arena');
const effectLayer = byId('effects');
const ctx = effectLayer.getContext('2d');
const word = byId('word');
const drone = byId('drone');
const feedback = byId('feedback');
const input = byId('typing-input');
const dialog = byId('help-dialog');
const modeButtons = [...document.querySelectorAll('[data-mode]')];
const format = new Intl.NumberFormat('ja-JP');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const touchEntry = matchMedia('(pointer: coarse), (max-width: 600px)');
const recordsKey = 'tk777-last-key-records-v1';
const settingsKey = 'tk777-last-key-settings-v1';
const sound = new ArcadeSound();
let records = readStorage(recordsKey);
let settings = readStorage(settingsKey);
let mode = Object.hasOwn(MODES, settings.mode) ? settings.mode : 'agent';
let muted = settings.muted === true;
let run;
let letters = [];
let lastFrame = performance.now();
let lastTick = lastFrame;
let hudAt = 0;
let feedbackUntil = 0;
let missUntil = 0;
let width = 0, height = 0, density = 1;
let kick = 0, light = 0;
let waves = [], shards = [];

function readStorage(key) {
  try {
    const stored = JSON.parse(localStorage.getItem(key));
    return stored && typeof stored === 'object' && !Array.isArray(stored) ? stored : {};
  } catch { return {}; }
}

function writeStorage(key, data) {
  try { localStorage.setItem(key, JSON.stringify(data)); } catch { /* Play works without browser storage. */ }
}

function label(id, content) {
  const node = byId(id);
  if (node.textContent !== content) node.textContent = content;
}

function updateSound() {
  sound.setMuted(muted);
  byId('sound').setAttribute('aria-pressed', String(!muted));
  label('sound', muted ? '効果音 OFF' : '効果音 ON');
}

function displayMode() {
  for (const button of modeButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
    button.disabled = run?.state === 'playing' || run?.state === 'paused';
  }
  label('best-mode', modeButtons.find(button => button.dataset.mode === mode).querySelector('strong').textContent);
  label('best-score', Number.isSafeInteger(records[mode]) && records[mode] >= 0 ? format.format(records[mode]) : '—');
}

function view(type) {
  arena.dataset.view = type;
  byId('ready').hidden = type !== 'ready';
  byId('playfield').hidden = type !== 'playing';
  byId('pause').hidden = type !== 'playing';
  byId('paused').hidden = type !== 'paused';
  byId('result').hidden = type !== 'result';
  document.body.toggleAttribute('data-playing', type === 'playing');
  displayMode();
}

function updateHud() {
  const maxTime = run?.maxTime ?? MODES[mode].duration;
  const time = run?.remaining ?? maxTime;
  const result = run?.result();
  label('time', String(Math.ceil(time)).padStart(2, '0'));
  label('score', format.format(result?.score ?? 0));
  label('combo', String(run?.combo ?? 0));
  label('accuracy', result && (result.hits || result.mistakes) ? `${result.accuracy}%` : '—');
  label('wpm', result?.hits && maxTime - time >= 3 ? format.format(result.wpm) : '—');
  byId('timer').max = maxTime;
  byId('timer').value = time;
  document.body.toggleAttribute('data-urgent', run?.state === 'playing' && time <= 10);
}

function renderWord() {
  letters = [...run.word].map(char => {
    const item = document.createElement('span');
    item.className = 'letter';
    item.textContent = char;
    item.setAttribute('aria-hidden', 'true');
    return item;
  });
  word.replaceChildren(...letters);
  label('word-announcement', `入力する英単語 ${run.word}`);
  updateLetters();
}

function updateLetters() {
  for (const [index, letter] of letters.entries()) {
    letter.classList.toggle('done', index < run.cursor);
    letter.classList.toggle('current', index === run.cursor);
  }
}

function showFeedback(message, tone, ms) {
  feedback.textContent = message;
  feedback.dataset.tone = tone;
  feedbackUntil = performance.now() + ms;
}

function focusPlaying() {
  if (touchEntry.matches) input.focus();
  else arena.focus({preventScroll: true});
}

function selectMode(next) {
  if (!Object.hasOwn(MODES, next) || run?.state === 'playing' || run?.state === 'paused') return;
  mode = next;
  settings = {...settings, mode};
  writeStorage(settingsKey, settings);
  run = undefined;
  view('ready');
  updateHud();
}

function begin() {
  if (run?.state === 'playing' || run?.state === 'paused' || dialog.open) return;
  sound.unlock();
  sound.play('start');
  run = new TypingRun(mode);
  lastTick = performance.now();
  waves = []; shards = []; kick = 0; light = 0;
  feedbackUntil = missUntil = 0;
  word.removeAttribute('data-miss');
  feedback.textContent = '';
  input.value = '';
  renderWord();
  view('playing');
  updateHud();
  focusPlaying();
}

function pause() {
  if (run?.state !== 'playing' || !advanceRun(performance.now())) return;
  run.pause();
  input.value = '';
  view('paused');
  updateHud();
  byId('resume').focus({preventScroll: true});
}

function resume() {
  if (run?.state !== 'paused' || dialog.open) return;
  sound.unlock();
  run.resume();
  lastTick = performance.now();
  view('playing');
  updateHud();
  focusPlaying();
}

function finish() {
  const result = run.result();
  const best = result.score > (Number.isSafeInteger(records[mode]) ? records[mode] : 0);
  if (best) {
    records = {...records, [mode]: result.score};
    writeStorage(recordsKey, records);
  }
  byId('record-note').hidden = !best;
  label('result-score', format.format(result.score));
  label('result-words', format.format(result.words));
  label('result-accuracy', `${result.accuracy}%`);
  label('result-wpm', `${format.format(result.wpm)} WPM`);
  label('result-combo', format.format(result.bestCombo));
  label('result-tip', result.mistakes > 0 ? `ミス ${format.format(result.mistakes)} 回。次は光る文字をよく見て、正確率を伸ばしましょう。` : result.hits ? 'ノーミスで終了。次は速度に挑戦できます。' : '次は光っている文字から順番に入力してみましょう。');
  sound.play('finish');
  view('result');
  updateHud();
  byId('retry').focus({preventScroll: true});
}

function type(char) {
  if (dialog.open || run?.state !== 'playing' || !advanceRun(performance.now())) return;
  const outcome = run.type(char);
  if (outcome === 'ignored') return;
  if (outcome === 'miss') {
    sound.play('miss');
    word.setAttribute('data-miss', '');
    missUntil = performance.now() + 130;
    showFeedback('MISS', 'miss', 325);
  } else {
    word.removeAttribute('data-miss');
    if (feedback.dataset.tone === 'miss') feedback.textContent = '';
    if (outcome === 'word') {
      const combo = run.combo > 0 && run.combo % 5 === 0;
      const reward = combo ? 'combo' : 'word';
      impact(reward);
      if (!reducedMotion.matches) {
        for (const active of drone.getAnimations?.() ?? []) active.cancel();
        drone.animate?.([
          {opacity: 1, transform: 'scale(1) rotate(0deg)'},
          {opacity: 0, transform: 'scale(1.65) rotate(-19deg)', offset: .29},
          {opacity: 0, transform: 'translateY(-14px) scale(.6)', offset: .48},
          {opacity: 1, transform: 'translateY(0) scale(1)'}
        ], {duration: 420, easing: 'ease-out'});
      }
      sound.play(reward, run.combo);
      showFeedback(combo ? `${run.combo} COMBO` : run.combo > 1 ? `CLEAR · ${run.combo} COMBO` : 'TARGET CLEAR', reward, 650);
      renderWord();
    } else {
      impact('hit');
      sound.play('hit', run.combo);
      updateLetters();
    }
  }
  updateHud();
}

function resizeEffects() {
  width = effectLayer.clientWidth;
  height = effectLayer.clientHeight;
  density = Math.min(window.devicePixelRatio || 1, 2);
  effectLayer.width = Math.round(width * density);
  effectLayer.height = Math.round(height * density);
}

function impact(kind) {
  if (!ctx || reducedMotion.matches) return;
  const big = kind !== 'hit', combo = kind === 'combo';
  const target = word.getBoundingClientRect(), scene = effectLayer.getBoundingClientRect();
  const droneTarget = big ? drone.getBoundingClientRect() : null;
  const x = droneTarget ? droneTarget.left - scene.left + droneTarget.width * .5 : target.left - scene.left + target.width * (.48 + (Math.random() - .5) * .67);
  const y = droneTarget ? droneTarget.top - scene.top + droneTarget.height * .5 : target.bottom - scene.top - target.height * .15;
  const color = combo ? '#fff09f' : big ? '#ff9a50' : '#ffca62';
  const life = combo ? .58 : big ? .42 : .16;
  waves.push({x, y, color, life, max: life, big});
  for (let index = 0; index < (combo ? 42 : big ? 25 : 5); index++) {
    const angle = Math.random() * 2 * Math.PI;
    const speed = (55 + Math.random() * 255) * (big ? 1.5 : .64);
    const time = life * (.55 + Math.random() * .63);
    shards.push({x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 50,
      life: time, max: time, size: Math.random() * (big ? 15 : 7) + 3, color});
  }
  if (waves.length > 16) waves.splice(0, waves.length - 16);
  if (shards.length > 220) shards.splice(0, shards.length - 220);
  light = Math.max(light, combo ? .19 : big ? .12 : .033);
  if (big) kick = combo ? 6 : 3;
}

function drawEffects(dt) {
  if (!ctx) return;
  ctx.setTransform(density, 0, 0, density, 0, 0);
  ctx.clearRect(0, 0, width, height);
  if (light > 0) {
    ctx.fillStyle = `rgba(255,158,63,${light})`;
    ctx.fillRect(0, 0, width, height);
    light = Math.max(0, light - 1.25 * dt);
  }
  waves = waves.filter(wave => (wave.life -= dt) > 0);
  for (const wave of waves) {
    const remaining = wave.life / wave.max;
    const progress = 1 - remaining;
    ctx.strokeStyle = wave.color;
    ctx.globalAlpha = remaining * (wave.big ? .82 : .62);
    ctx.lineWidth = wave.big ? 2.5 : 1.3;
    ctx.beginPath();
    ctx.ellipse(wave.x, wave.y, 6 + progress * (wave.big ? 92 : 24), 3 + progress * (wave.big ? 55 : 12), 0, 0, Math.PI * 2);
    ctx.stroke();
    if (progress < .48) {
      const lightRay = ctx.createLinearGradient(width * .1, height * .82, wave.x, wave.y);
      lightRay.addColorStop(0, 'transparent');
      lightRay.addColorStop(.8, wave.color);
      lightRay.addColorStop(1, '#fff7ce');
      ctx.strokeStyle = lightRay;
      ctx.beginPath();
      ctx.moveTo(width * .1, height * .82);
      ctx.lineTo(wave.x, wave.y);
      ctx.stroke();
    }
  }
  shards = shards.filter(shard => (shard.life -= dt) > 0);
  for (const shard of shards) {
    shard.x += shard.vx * dt;
    shard.y += shard.vy * dt;
    shard.vy += 410 * dt;
    ctx.globalAlpha = shard.life / shard.max;
    ctx.strokeStyle = shard.color;
    ctx.lineWidth = shard.size > 9 ? 2.5 : 1.5;
    const angle = Math.atan2(shard.vy, shard.vx);
    ctx.beginPath();
    ctx.moveTo(shard.x, shard.y);
    ctx.lineTo(shard.x - Math.cos(angle) * shard.size, shard.y - Math.sin(angle) * shard.size);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  if (kick > 0) {
    arena.style.setProperty('--kick-x', `${(Math.random() - .5) * kick}px`);
    arena.style.setProperty('--kick-y', `${(Math.random() - .5) * kick}px`);
    kick = Math.max(0, kick - dt * 44);
    if (!kick) { arena.style.removeProperty('--kick-x'); arena.style.removeProperty('--kick-y'); }
  }
}

function advanceRun(now) {
  const elapsed = Math.max(0, (now - lastTick) / 1000);
  lastTick = Math.max(lastTick, now);
  if (!run.advance(elapsed)) return true;
  finish();
  return false;
}

function frame(now) {
  const delta = Math.max(0, (now - lastFrame) / 1000);
  lastFrame = now;
  if (run?.state === 'playing' && advanceRun(now) && now - hudAt >= 100) { updateHud(); hudAt = now; }
  if (feedbackUntil && now >= feedbackUntil) { feedback.textContent = ''; feedbackUntil = 0; }
  if (missUntil && now >= missUntil) { word.removeAttribute('data-miss'); missUntil = 0; }
  if (light || kick || shards.length || waves.length) drawEffects(Math.min(.05, delta));
  requestAnimationFrame(frame);
}

arena.tabIndex = -1;
byId('start').onclick = begin;
byId('retry').onclick = begin;
byId('pause').onclick = pause;
byId('resume').onclick = resume;
for (const id of ['choose', 'quit']) byId(id).onclick = () => {
  run = undefined;
  selectMode(mode);
  byId('start').focus({preventScroll: true});
};
for (const button of modeButtons) button.onclick = () => selectMode(button.dataset.mode);
byId('sound').onclick = () => {
  muted = !muted;
  settings = {...settings, muted};
  writeStorage(settingsKey, settings);
  updateSound();
  if (!muted) sound.unlock();
};
byId('help').onclick = () => { pause(); dialog.showModal(); };
byId('close-help').onclick = () => dialog.close();

document.addEventListener('keydown', event => {
  if (dialog.open || event.isComposing || event.ctrlKey || event.altKey || event.metaKey) return;
  if (event.repeat) {
    if (event.target === input && /^[a-z]$/i.test(event.key)) event.preventDefault();
    return;
  }
  if (event.key === 'Escape') {
    if (run?.state === 'playing') { event.preventDefault(); pause(); }
    else if (run?.state === 'paused') { event.preventDefault(); resume(); }
    return;
  }
  if (event.target === input) return;
  if (event.key === 'Enter' && !event.target.closest?.('button,a,input')) {
    if (arena.dataset.view === 'ready' || arena.dataset.view === 'result') { event.preventDefault(); begin(); }
    else if (run?.state === 'paused') { event.preventDefault(); resume(); }
    return;
  }
  if (run?.state === 'playing' && /^[a-z]$/i.test(event.key)) {
    event.preventDefault();
    type(event.key);
  }
});
input.addEventListener('beforeinput', event => {
  if (event.inputType === 'insertFromPaste' || event.inputType === 'insertFromDrop') event.preventDefault();
});
input.addEventListener('input', event => {
  if (event.isComposing) return;
  const value = input.value.slice(0, 24);
  input.value = '';
  if (event.inputType === 'insertFromPaste' || event.inputType === 'insertFromDrop') return;
  for (const char of value) type(char);
});
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
window.addEventListener('blur', pause);
new ResizeObserver(resizeEffects).observe(arena);
updateSound();
view('ready');
updateHud();
requestAnimationFrame(frame);
