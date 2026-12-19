(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const main = $('#main'), panel = $('#panel'), bar = $('#bar');
  const bank = window.timeQuestions;
  const courses = {
    read: ['いま なんじ？', 'Read the Clock'],
    elapsed: ['かかった時間', 'How Long?'],
    shift: ['何分あと・まえ', 'Before & After'],
    story: ['お話クイズ', 'Time Stories']
  };
  const key = 'tk777.timeStudy.v1';
  function load() {
    try { return JSON.parse(localStorage.getItem(key)) || {}; }
    catch { return {}; }
  }
  const saved = load();
  let lang = saved.lang === 'en' ? 'en' : 'ja';
  let sound = saved.sound !== false;
  let autoRead = saved.autoRead !== false;
  const restoreIds = ids => new Set(bank.filter(q=>Array.isArray(ids) && ids.includes(q.id)).map(q=>q.id));
  const earned = restoreIds(saved.earned);
  const mistakes = restoreIds(saved.mistakes);
  const filters = {
    new: ['まだの問題','Unsolved',q=>!earned.has(q.id)],
    retry: ['まちがえた問題','Mistakes',q=>mistakes.has(q.id)],
    won: ['正解した問題','Solved',q=>earned.has(q.id)],
    all: ['すべての問題','All questions',()=>true]
  };
  let filter = Object.keys(filters).includes(saved.filter) ? saved.filter : 'new';
  const eligible = mode => list(mode).filter(filters[filter][2]);
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify({lang, sound, autoRead, filter, earned: [...earned], mistakes: [...mistakes]}));
    } catch { notice(t('このブラウザでは きろくが のこらないよ。', 'Progress can’t be saved in this browser.')); }
  }
  const t = (ja, en) => lang === 'ja' ? ja : en;
  const name = mode => t(...courses[mode]);
  const list = mode => bank.filter(q => q.mode === mode);
  let page = 'home', round = [], remaining = [], index = 0, solved, tried, showHint, choices, practiceTime = 610;
  const current = () => round[index];
  const symbols = {
    games:'<path d="M8 6h8c3 0 4 2 5 6l1 5c.5 3-2 4-4 2l-3-3H9l-3 3c-2 2-4.5 1-4-2l1-5c1-4 2-6 5-6Z"/><path d="M8 9v4m-2-2h4m5 1h.1M18 10h.1"/>',
    home:'<path d="m3 11 9-8 9 8v9H3Zm6 9v-7h6v7"/>',
    help:'<circle cx="12" cy="12" r="10"/><path d="M9 9a3.1 3.1 0 1 1 4.5 2.7Q12 12.5 12 14m0 3h.01"/>',
    close:'<path d="m6 6 12 12M6 18 18 6"/>',
    star:'<path fill="currentColor" stroke-width="2.3" d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 7L12 18l-6.2 3.2 1.2-7-5-4.9 6.9-1Z"/><path d="m10 9 1.5-3" stroke="white" stroke-width="1.5" opacity=".7"/>',
    play:'<path fill="currentColor" d="M7 5v14l11-7Z"/>',
    speaker:'<path fill="currentColor" d="M3 9h4l5-4v14l-5-4H3Z"/><path d="M16 8q3 4 0 8m3-11q5 7 0 14"/>',
    mute:'<path d="M3 9h4l5-4v14l-5-4H3Zm13 0 6 6m-6 0 6-6"/>',
    slow:'<path d="M2 15h15V9a3 3 0 1 1 3 3h-1m-15 3v3m10-3v3M3 15C3 4 16 4 16 15Z"/><path d="M19 8h.1"/>',
    pause:'<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/>',
    light:'<path d="M9 16v-1a7 7 0 1 1 6 0v1ZM10 20h4M11 23h2"/><path d="M9 9q0-2 2-3"/>',
    clock:'<circle cx="12" cy="12" r="9.6"/><path d="M12 6v6l4 2"/>',
    filter:'<path d="M3 6h6m4 0h8M3 17h10m4 0h4"/><circle cx="10" cy="6" r="2.6"/><circle cx="15" cy="17" r="2.6"/>',
    check:'<path d="m4 12 5 5L20 6"/>',
    again:'<path d="M4 10a8 8 0 1 1 1 7m-2-13v7h7"/>'
  };
  const icon = id => `<svg class="icon ${id === 'star' ? 'star' : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${symbols[id]}</svg>`;
  const art = mode => `<span class="friend ${mode}" aria-hidden="true"></span>`;
  const label = (id,txt,cls='pill') => `<button type="button" class="${cls}" data-act="${id}">${txt}</button>`;
  const roundBtn = (id,img,txt) => `<button type="button" class="pill circle" data-act="${id}" aria-label="${txt}" title="${txt}">${icon(img)}</button>`;
  const pad = n => String(n).padStart(2, '0');
  function format(value, duration=false) {
    const h = Math.floor(value / 60) || (duration ? 0 : 12), m = value % 60;
    return t(duration ? `${h}時間${m}分` : `${h}時${m}分`, duration ? `${h} h ${m} min` : `${h}:${pad(m)}`);
  }
  const timeTag = value => `<span class="time">${format(value)}</span>`;
  let noticeTimer;
  function notice(text) {
    clearTimeout(noticeTimer);
    $('#notice').textContent = text;
    noticeTimer = setTimeout(() => { $('#notice').textContent = ''; }, 3800);
  }
  let ctx, praise;
  function audioContext() {
    try {
      ctx ||= new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state !== 'running') ctx.resume().catch(() => {});
      return ctx;
    } catch { return null; }
  }
  function chime(notes) {
    if (!sound || !audioContext()) return;
    notes.forEach((hz, i) => {
      const osc = ctx.createOscillator(), gain = ctx.createGain(), start = ctx.currentTime + .11*i;
      osc.frequency.value = hz;
      gain.gain.setValueAtTime(.0001, start);
      gain.gain.exponentialRampToValueAtTime(.075, start + .012);
      gain.gain.exponentialRampToValueAtTime(.0001, start + .38);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + .4);
    });
  }

  const reader = makeReader(audioContext, syncSpeaker, () =>
    notice(t('音声を ひらけません。もう一度 ためしてね。','Audio isn’t available. Please try again.')));
  const feedback = makeFeedback(audioContext, shuffle);
  function stopReading() {
    reader.stop();
    feedback.stop();
  }
  function syncSpeaker() {
    for (const action of ['listen','slow','sayTime']) {
      const btn = $(`[data-act="${action}"]`);
      if (!btn) continue;
      const on = action === reader.active;
      btn.setAttribute('aria-pressed', String(on));
      btn.innerHTML = on ? icon('pause') + t('とめる','Stop') :
        action === 'sayTime' ? icon('speaker') + t('時こくを きく','Hear the time') :
        action === 'slow' ? icon('slow') + t('ゆっくり','Slower') : icon('speaker') + t('きく','Listen');
    }
  }
  function header() {
    const home = page === 'home';
    bar.innerHTML = `${home ? `<a class="pill" href="../index.html">${icon('games')}${t('ゲーム一覧','Arcade')}</a>` :
      label('home',icon('home')+t('コース','Courses'))}
      <div class="right">
        <div class="language" role="group" aria-label="${t('ことば','Language')}">
          <button data-act="ja" lang="ja" aria-pressed="${lang === 'ja'}">日本語</button>
          <button data-act="en" lang="en" aria-pressed="${lang === 'en'}">English</button>
        </div>
        ${roundBtn('help','help',t('あそびかた','How to play'))}
      </div>`;
  }
  function logo() {
    return `<h1 aria-label="${t('タイムスタディ','Time Study')}">
      <img src="art/clock.svg" alt="">
      <span class="title" aria-hidden="true">${[...t('タイムスタディ','TimeStudy')].map((c,i) =>
        `<span class="${i < t(3,4) ? 'warm' : 'cool'}" data-letter="${c}">${c}</span>`).join('')}</span>
      <i class="shine"></i></h1>`;
  }
  function homeView() {
    return `<section class="home">${logo()}
      <h2 class="prompt">${t('コースを えらぼう！', 'Choose a course!')}</h2>
      <div class="courses">${Object.keys(courses).map(mode => {
        const course = list(mode);
        const count = course.filter(q=>earned.has(q.id)).length;
        const empty = !eligible(mode).length;
        return `<button class="course ${mode}" data-course="${mode}">
          <span class="picture">
            <span class="count">${icon('star')}${count}<small>/ ${course.length}</small></span>
            <i class="twinkle"></i>${art(mode)}
          </span>
          <span class="caption">${name(mode)}<span class="go">${icon(empty ? (filter==='new'?'check':'filter') : 'play')}</span></span>
        </button>`;
      }).join('')}</div>
      <div class="extras">
        ${label('lab', icon('clock')+t('うごかす時計','My clock'))}
        ${label('filters',icon('filter')+`<span><small>${t('出題','Filter')}</small>${t(...filters[filter])}</span>`)}
        ${label('stars', icon('star')+t('ほしのきろく','My stars'))}
      </div></section>`;
  }
  function present(content, focus=false) {
    header();
    $('#burst').replaceChildren();
    main.classList.remove('celebrating');
    main.innerHTML = content;
    document.documentElement.lang = lang;
    document.title = t('タイムスタディ','Time Study') + ' | TK777 ARCADE';
    document.body.dataset.page = page;
    if (focus) { main.focus({preventScroll:true}); window.scrollTo(0,0); }
    syncSpeaker();
  }
  function render(focus=false) {
    if (page === 'lab') return lab(focus);
    const view = {home:homeView, quiz:quizView, done:doneView}[page];
    present(view(), focus);
  }
  function home() { stopReading(); page='home'; render(true); }

  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i+1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function options(q) {
    // Distractors model reading the next hour, reversing direction or missing a step.
    const a = q.answer, step = a%5 ? 1 : 5;
    const common = [a-60, a+60, a-step, a+step, a+10, a-10];
    const wrong = {
      read: [a+60, a-step, a+step, a+30, q.start%60 ? a-60 : a+15],
      elapsed: [a+60, a+step, a-step, a+10, a-10, 60-(a%60)],
      shift: [q.start-q.delta, q.start, ...common],
      story: [q.start, 2*q.start-a, ...common]
    }[q.mode];
    const valid = q.mode === 'elapsed' ? wrong.filter(n => n>0 && n<180) : wrong.map(dial.wrap);
    const others = [...new Set(valid)].filter(n => n !== a);
    return shuffle([a,...shuffle(others).slice(0,3)]);
  }
  function begin(questions) {
    round = questions.slice(0,5);
    remaining = questions.slice(5);
    index = 0;
    nextQuestion();
  }
  function start(mode) {
    const pool = eligible(mode);
    if (!pool.length) return openPanel('filters',mode);
    begin(filter === 'new' ? pool : shuffle(pool));
  }
  function nextQuestion() {
    stopReading();
    page = 'quiz'; solved = false; tried = new Set(); showHint = false;
    choices = options(current());
    render(true);
  }
  function stage(mode, title, extra='') {
    return `<div class="stage ${mode}">${art(mode)}<h2>${title}</h2>${extra}</div>`;
  }
  function visualize(q) {
    const guides = showHint || solved;
    if (q.mode === 'story' && !guides) {
      return `<div class="detective">${art('story')}<span>${t('どの 時間を つかうかな？','Which times do you need?')}</span></div>`;
    }
    const at = (time, caption, alt) => `<div class="face">${dial.face(time,alt,guides)}<span>${caption}</span></div>`;
    if (q.mode === 'elapsed') return `<div class="dials pair">
      ${at(q.start, t('はじめ','Start'), format(q.start))}
      <svg class="to" viewBox="0 0 30 24" aria-hidden="true"><path d="M1 9h14V2l14 10-14 10v-7H1Z" fill="currentColor"/></svg>
      ${at(q.end,t('おわり','Finish'), format(q.end))}
    </div>`;
    const reading = q.mode==='read';
    const value = solved ? q.end : q.start;
    const alt = reading && !solved ?
      t(`短いはりの位置は${Math.floor(value/60)||12}のところ。長いはりは12から${value%60}目もり。`,
        `Hour hand at or past ${Math.floor(value/60)||12}. Minute hand ${value%60} marks past twelve.`) : format(value);
    const caption = reading && !solved ? `<span class="hour">${t('時','Hours')}</span> ・ <span class="minute">${t('分','Minutes')}</span>` : timeTag(value);
    return `<div class="dials">${at(value, caption, alt)}</div>`;
  }
  // Keep each time together on narrow screens. Highlight only useful information
  // on request, leaving distracting times, book counts, etc. unmarked.
  function readable(text, q) {
    const times = t(/何時間?何分|\d+時(?:間)?(?:\d+分)?|\d+分/g, /\d+:\d\d|\d+ (?:more )?(?:minutes?|hours?)\b|\d+-minute\b/g);
    const irrelevant = {
      story02:['10時10分','10:10'], story03:['4時30分','4:30'], story05:['9時','9:00'], story08:['1時','1:00'],
      story11:['10時','10:00'], story12:['6時','6:00'], story13:['10時10分','10:10']
    };
    return text.replace(times, phrase => {
      const lit = q && (showHint || solved) && !phrase.startsWith('何') && !irrelevant[q.id]?.includes(phrase);
      return `<span class="chunk${lit ? ' clue' : ''}">${phrase}</span>`;
    });
  }
  function quizView() {
    const q = current(), item = q[lang];
    const progress = `<div class="progress">${icon('star')}${index+1} / ${round.length}</div>`;
    return `<section class="board ${q.mode}">
      ${stage(q.mode,name(q.mode),progress)}
      <div class="question"><p>${readable(item.text, q)}</p>
        <div class="audio">${label('listen','','speak')}${label('slow','','speak secondary')}</div>
      </div>
      <div class="work">
        ${visualize(q)}
        <div class="answers">
          ${solved ? `<div class="success" role="status">
            <div class="reward">
              <img class="medal" width="88" height="76" src="art/smile-star.svg" alt="">
              <div><h3>${icon('check')}${t('せいかい！','Correct!')}</h3>
                <div class="praise">${t(...praise.text)}</div>
              </div>
            </div>
            <strong>${format(q.answer,q.mode==='elapsed')}</strong>
            <p>${readable(item.explain)}</p></div>
            ${label('next',index+1===round.length ? t('けっかを 見る','See results') : t('つぎの もんだい','Next question'),'primary')}` :
          `<h3>${t('こたえを えらぼう','Choose your answer')}</h3>
          <div class="options">${choices.map(v=>`<button data-value="${v}" ${tried.has(v)?'disabled':''}>${format(v,q.mode==='elapsed')}</button>`).join('')}</div>
          <div class="hint-row">
            <span role="status">${tried.size?t('もう一度！','Try again!'):''}</span>
            ${label('hint', icon('light')+(showHint?t('ヒントを とじる','Hide hint'):t('ヒント','Hint')),'hint-toggle')}
          </div>
          ${showHint ? `<p class="hint" role="status">${readable(item.hint)}</p>` : ''}`}
        </div>
      </div>
    </section>`;
  }
  function celebrate() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    main.classList.add('celebrating');
    const burst = $('#burst');
    // Fan out from the prize instead of covering the clock and explanation.
    const anchor = $('.medal') || $('.result-stars');
    const rect = anchor.getBoundingClientRect();
    const x = rect.left + rect.width / 2, y = rect.top + rect.height / 2;
    const span = Math.min(320, innerWidth * .46);
    const colors = ['#ffad0a','#ff6684','#00c4ac','#ffce21','#9082ff','#34b2fc'];
    for (let i=0; i<32; i++) {
      const bit = document.createElement('i');
      const side = i%2 ? 1 : -1;
      const dx = side * span * (.33+Math.random()*.75);
      const rise = Math.min(210,innerHeight*.23) * (.48+Math.random()*.58);
      bit.style.cssText = `left:${x}px;top:${y}px;background:${colors[i%6]};
        --x:${dx}px;--y:-${rise}px;--spin:${side*(320+Math.random()*350)}deg;
        animation-delay:${Math.random()*.14}s`;
      burst.append(bit);
      bit.addEventListener('animationend',()=>bit.remove(),{once:true});
    }
  }
  function answer(value) {
    if (solved || tried.has(value)) return;
    stopReading();
    const q = current();
    if (value !== q.answer) {
      tried.add(value);
      mistakes.add(q.id);
      save();
      showHint = true;
      if (sound) feedback.cue(false);
      render();
      const hint = $('.hint');
      if (hint.getBoundingClientRect().bottom>innerHeight) hint.scrollIntoView({block:'nearest'});
      return;
    }
    solved = true;
    if (!tried.size) mistakes.delete(q.id);
    earned.add(q.id); save();
    praise = feedback.choose();
    if (sound) {
      feedback.cue(true);
      reader.praise(praise.id,lang);
    }
    render();
    if (q.mode !== 'read') {
      const delta = q.delta ?? (dial.wrap(q.end-q.start+360)-360);
      dial.sweep($('.dials .face:last-child .clock'), q.start, delta);
    }
    $('[data-act="next"]').focus({preventScroll:true});
    $('.answers').scrollIntoView({block:'nearest'});
    celebrate();
  }
  function advance() {
    if (!solved) return;
    if (index+1 < round.length) { index++; nextQuestion(); return; }
    stopReading();
    page='done'; render(true);
    celebrate();
  }
  function doneView() {
    const mode = current().mode;
    return `<section class="board result ${mode}">${art(mode)}
      <h2>${t('よく できたね！', 'Well done!')}</h2>
      <div class="result-stars">${round.map(()=>icon('star')).join('')}</div>
      <p>${t(`${round.length}もん クリア！　あつめた ほしは ${earned.size} / ${bank.length}`,
        `${round.length} solved! You have ${earned.size} of ${bank.length} stars.`)}</p>
      <div class="finish-actions">
        ${remaining.length ? label('continue', t('つづきを あそぶ','Keep going'),'primary') : ''}
        ${label('replay',icon('again')+t('もう一度','Play again'),'primary alternate')}
        ${label('home',icon('home')+t('コースへ','Courses'))}
      </div></section>`;
  }
  function lab(focus) {
    const unit = delta => Math.abs(delta)===60 ? t('1時間', '1 hr') : Math.abs(delta)+t('分',' min');
    present(`<section class="board lab">
      <h2>${t('うごかす時計','Play with a clock')}</h2>
      <p>${t('長い はりを 指で まわしてみよう。','Drag the long hand around the clock.')}</p>
      <div class="work">
        ${dial.face(practiceTime,format(practiceTime),true)}
        <div class="lab-controls">
          <output>${timeTag(practiceTime)}</output>
          ${label('sayTime','','speak')}
          <div class="adjust">${[-1,1,-5,5,-60,60].map(delta=>`<button data-step="${delta}">${delta>0?'＋':'−'}${unit(delta)}</button>`).join('')}</div>
          <div class="lab-tools">
            <button type="button" role="switch" aria-checked="${autoRead}" data-act="autoRead"><span></span>${t('自動で きく','Auto-read')}</button>
            ${label('reset',icon('again')+t('もどす','Reset'),'pill')}
          </div>
        </div>
      </div>
    </section>`, focus);
    dial.enableDrag($('.lab .clock'), ()=>practiceTime, setPractice, readAfterMove);
  }
  function setPractice(n) {
    stopReading();
    practiceTime = dial.wrap(n);
    const svg = $('.lab .clock');
    dial.move(svg, practiceTime);
    svg.setAttribute('aria-label',format(practiceTime));
    $('.lab output').innerHTML = timeTag(practiceTime);
  }
  function readAfterMove() {
    if (autoRead && page === 'lab' && !panel.open && !document.hidden) reader.clock(practiceTime, lang, true);
  }
  function adjust(n) {
    setPractice(n);
    readAfterMove();
  }
  function filterView(mode) {
    const pool = mode ? list(mode) : bank;
    const note = mode ? t(`「${name(mode)}」には 今の えらび方で 出せる 問題が ないよ。`,`No questions match your filter in “${name(mode)}”.`) :
      t('どの コースにも つかえるよ。','This applies to every course.');
    const notes = {
      new: t('正解した 問題は 出さないよ。','Skip questions you’ve already solved.'),
      retry: t('つぎに 1回で 正解したら、ここから はずれるよ。','Get it right on your first try to remove it from this list.'),
      won: t('ほしを とった 問題を おさらい。','Practice questions you earned a star for.'),
      all: t('じゅんばんを まぜて 出すよ。','Play all questions in a shuffled order.')
    };
    return `<div class="filter-list"><p>${note}</p>
      ${Object.entries(filters).map(([key,[ja,en,match]])=>{
        const n = pool.filter(match).length;
        return `<button data-filter="${key}" aria-pressed="${key===filter}" ${mode && !n ? 'disabled' : ''}>
          <span class="choice-mark">${icon('check')}</span>
          <span>${t(ja,en)}<small>${notes[key]}</small></span>
          <b>${n}${t('問','')}</b>
        </button>`;
      }).join('')}</div>`;
  }
  function openPanel(which,mode='') {
    stopReading();
    panel.dataset.course = mode;
    const help = which==='help';
    const how = `<div class="help-text">
      <p>${t('すきな コースで 5もんずつ あそぼう。正解すると ほしが もらえるよ。','Pick a course and play five questions at a time. Solve each question to earn a star.')}</p>
      <p>${t('「出題」で 問題を えらぼう。はじめは まだ 正解していない 問題だけが 出るよ。','Choose a filter on the course screen. At first, you’ll see only unsolved questions.')}</p>
      <p>${t('「きく」で お話を きこう。「ゆっくり」でも きけるよ。日本語と 英語は いつでも かえられるよ。','Tap Listen to hear the story or Slower to hear it slowly. Switch languages at any time.')}</p>
      <p>${t('青い 短い はりは「時」、赤い 長い はりは「分」。こまったら ヒントを 見よう！','The short blue hand shows hours. The long red hand shows minutes. Tap Hint for help.')}</p>
      <p>${t('「うごかす時計」では はりを とめると、時こくが きけるよ。「自動で きく」で 入り切り できるよ。','In My clock, stop moving the hand to hear the time. Tap Auto-read to turn this on or off.')}</p>
      <p>${t('「ほしのきろく」から すきな もんだいに もう一度 チャレンジできるよ。きろくは このブラウザに のこるよ。','Choose any question from My stars to try it again. Stars are saved in this browser.')}</p>
      <p>${t('「こうか音」で、こたえの音と ほめる声を オン・オフできるよ。','Sound effects turns the answer sounds and cheers on or off.')}</p>
      ${label('sound','')}
      <small>${t('日本語音声','Japanese voice')}　VOICEVOX:ずんだもん<br>${t('英語音声　Kokoro','English voice　Kokoro')}</small>
    </div>`;
    const book = `<div class="book"><strong>${icon('star')} ${earned.size} / ${bank.length}</strong>
      <p>${t('あそびたい もんだいを えらぼう。','Pick a question to practice.')}</p>
      ${Object.keys(courses).map(mode=>`<div class="row ${mode}"><h3>${name(mode)}</h3><div>
        ${list(mode).map((q,i)=>`<button class="${earned.has(q.id)?'won':''}" data-review="${q.id}"
          aria-label="${name(mode)} ${i+1} ${earned.has(q.id)?t('クリア','completed'):''}">
          ${icon('star')}${i+1}</button>`).join('')}</div></div>`).join('')}
      </div>`;
    const title = which==='filters' ? t('出す 問題を えらぼう','Choose questions') : help?t('あそびかた','How to play'):t('ほしのきろく','My stars');
    panel.innerHTML = `<div class="panel-top"><h2 id="panelTitle">${title}</h2>
      ${roundBtn('close','close',t('とじる','Close'))}</div>${which==='filters'?filterView(mode):help?how:book}`;
    if (help) updateSound();
    panel.showModal();
    panel.scrollTop = 0;
  }
  function updateSound() {
    const btn = $('[data-act="sound"]');
    btn.innerHTML = icon(sound?'speaker':'mute') + (sound ? t('こうか音　オン','Sound effects on') : t('こうか音　オフ','Sound effects off'));
    btn.setAttribute('aria-pressed',String(sound));
  }
  const actions = {
    home, help:()=>openPanel('help'), stars:()=>openPanel('stars'), close:()=>panel.close(),
    filters:()=>openPanel('filters'),
    sound:()=>{ sound=!sound; updateSound(); save(); chime([660]); },
    lab:()=>{ page='lab'; render(true); }, reset:()=>adjust(610),
    sayTime:()=>reader.clock(practiceTime,lang),
    autoRead:()=>{
      stopReading();
      autoRead=!autoRead;
      save();
      $('[data-act="autoRead"]').setAttribute('aria-checked',String(autoRead));
      readAfterMove();
    },
    listen:()=>{feedback.stop();reader.question('listen',current().id,lang);},
    slow:()=>{feedback.stop();reader.question('slow',current().id,lang);},
    next:advance, replay:()=>begin(round), continue:()=>begin(remaining),
    hint:()=>{
      showHint=!showHint;
      render();
      $('[data-act="hint"]').focus({preventScroll:true});
      if (showHint) $('.hint').scrollIntoView({block:'nearest'});
    }
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    const {act,course,review,value,step} = b.dataset;
    if (act==='ja' || act==='en') {
      if (act === lang) return;
      stopReading();
      lang = act;
      save(); render();
      $(`[data-act="${lang}"]`).focus({preventScroll:true});
    } else if (b.dataset.filter) {
      filter = b.dataset.filter;
      save();
      panel.close();
      if (panel.dataset.course) start(panel.dataset.course);
      else {
        render();
        $('[data-act="filters"]').focus({preventScroll:true});
      }
    } else if (course) start(course);
    else if (review) { panel.close(); begin([bank.find(q=>q.id===review)]); }
    else if (value !== undefined) answer(Number(value));
    else if (step) adjust(practiceTime + Number(step));
    else actions[act]?.();
  });
  document.addEventListener('visibilitychange',()=>{ if (document.hidden) stopReading(); });
  window.addEventListener('pagehide',stopReading);
  render();
})();
