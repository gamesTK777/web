import {Battle,chapters,skills,finger,fingers} from './battle.mjs?v=band1';
import {Spellbook,magicList} from './spellbook.mjs?v=magic1';
import {Sorcery} from './sorcery.mjs?v=magic1';
import {Boss} from './boss.mjs?v=boss1';
import {decorateDesk} from './desk.mjs?v=crystal1';
import {Sound} from './sound.mjs?v=magic1';
import {Chants} from './chants.mjs?v=magic1';
import {Stage,titleSnow,ready,loadArt,colors} from './stage.mjs?v=magic1';

const $=s=>document.querySelector(s);
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const sound=new Sound();
const panel=$('#panel'),field=$('#field');
const storage='tk777.ice-type.v1';
let memory={};
try{memory=JSON.parse(localStorage.getItem(storage))||{};}catch{}
const best=chapters.map((_,i)=>({
  stars:[1,2,3].includes(memory.records?.[i]?.stars)?memory.records[i].stars:0,
  score:Math.max(0,Math.floor(Number(memory.records?.[i]?.score)||0))
}));
let introduced=memory.intro===true, muted=memory.muted===true;
let voice=memory.voice!==false;
const balloon=$('#yuki-line'),lessonHeading=$('#lesson h2');
const lessonTitle=lessonHeading.textContent;
const chants=new Chants();
let lineUntil=0;
let guide=[0,1,2].includes(memory.guide)?memory.guide:0;
let review=String(memory.review||'').replace(/[^A-Z]/g,'').slice(0,26);
let charm=Number.isInteger(memory.charm)&&best[memory.charm]?.stars?memory.charm:-1;
const book=new Spellbook(best,memory.magic);
let saved=true;
function save(){
  try{localStorage.setItem(storage,JSON.stringify({intro:introduced,muted,voice,guide,records:best,review,charm,magic:book.choice}));saved=true;}
  catch{saved=false;}
}
let screen='home', modal='',game,stage,last=0,request=0,noticeUntil=0;
let trial=0,errors=0;
const test='FJFJ';
const palette=['#ff9bb2','#ffd386','#96edc3','#6ee6ff','#6ee6ff','#96edc3','#ffd386','#ff9bb2'];
const keys={};
const mode=()=>game?.boss?'boss':'play';
const next=()=>Math.max(0,best.findIndex(b=>!b.stars));
const count=()=>best.filter(b=>b.stars).length;
const stars=n=>'<div class="stars" aria-label="星 '+n+'こ">'+[1,2,3].map(i=>'<span class="'+(i<=n?'lit':'')+'">'+icon('star')+'</span>').join('')+'</div>';

function activeView(view){
  clearLine();
  chants.reset(true);
  sound.stopLine();
  screen=view;
  bookUI();
  document.body.dataset.view=view;
  field.hidden=view==='home';
  $('#arena').classList.remove('boss');
  $('#lesson').hidden=view!=='lesson';
  $('#battle').hidden=view==='lesson';
  $('#target').hidden=view!=='play';
  $('#route').hidden=view!=='play';
  $('#combo').hidden=true;
  $('#callout').textContent='';
  $('#warning').hidden=true;
  $('#warning').textContent='';
  $('#start span').textContent=count()&&count()<chapters.length?'つづきから':'はじめる';
  document.activeElement?.blur();
}
function soundUI(){
  $('#sound').innerHTML=icon(muted?'mute':'audio');
  $('#sound').setAttribute('aria-label',muted?'音を出す':'音を消す');
  $('#sound').dataset.muted=String(muted);
}
function menuMusic(){sound.stopLine();sound.resume();sound.scene('menu');}
function close(){
  modal='';
  if(panel.open)panel.close();
  document.activeElement?.blur();
  last=performance.now();
}
function home(){
  request++;
  close();activeView('home');
  $('#loading').hidden=true;
  game=stage=null;
  menuMusic();
}
function popup(name,title,html){
  modal=name;
  panel.dataset.panel=name;
  $('#heading').textContent=title;
  $('#content').innerHTML=html;
  panel.classList.toggle('wide',name==='levels'||name==='book');
  if(!panel.open)panel.showModal();
  panel.scrollTop=0;
  ($('#content .primary')||$('#content .mark')||$('#close')).focus({preventScroll:true});
}
const button=(label,action,cls='glass')=>'<button class="'+cls+'" data-action="'+action+'">'+label+'</button>';
// All entrances share a single picker. Opening it during play freezes
// the exact same battle and chant clocks as the pause menu.
let bookFrom='';
function sigil(spell){
  return spell?'<canvas class="spell-art" width="240" height="240" data-art="'+spell.id+'" aria-hidden="true"></canvas>':
    icon(book.choice==='cycle'?'star':'burst');
}
function paintGems(parent){
  const canvases=parent.querySelectorAll('.spell-art');
  if(!canvases.length)return;
  const img=loadArt('spell-gems');
  img.decode().then(()=>{
    for(const canvas of canvases)if(canvas.isConnected)Sorcery.icon(canvas,img,canvas.dataset.art);
  }).catch(()=>{for(const canvas of canvases)canvas.hidden=true;});
}
function bookUI(){
  const spell=book.active,homeButton=$('#my-book'),battleButton=$('#equipped');
  homeButton.hidden=!count();
  homeButton.innerHTML=icon('book')+'まほうの本 <small>'+count()+' / 6</small>';
  const label=spell?.name||(book.choice==='cycle'?'おまかせ':'いつもの氷');
  battleButton.hidden=!count()||screen!=='play';
  battleButton.setAttribute('aria-label','まほうをえらぶ　'+label);
  battleButton.innerHTML=sigil(spell)+'<span>'+label+'</span>'+icon('book');
  paintGems(battleButton);
}
function openBook(){
  if(!$('#loading').hidden||(!modal&&game?.finished))return;
  bookFrom=modal||screen;
  if(bookFrom==='play'){
    clearLine();chants.reset();
    sound.scene('off');
  }
  menuMusic();
  const cards=magicList.map(spell=>{
    const town=chapters[spell.town],open=!!best[spell.town].stars;
    return '<button class="page" style="--glow:'+spell.color+'" data-magic="'+spell.id+'" '+
      'aria-pressed="'+(book.choice===spell.id)+'" '+(open?'':'disabled')+'>'+
      '<small>0'+(spell.town+1)+'　'+town.name+'</small>'+
      sigil(spell)+'<strong>'+spell.name+'</strong><span>'+(open?spell.hint:'クリアで おぼえる')+'</span></button>';
  }).join('');
  const option=(id,symbol,label,disabled=false)=>'<button data-magic="'+id+'" aria-pressed="'+
    (book.choice===id)+'" class="glass" '+(disabled?'disabled':'')+'>'+icon(symbol)+label+'</button>';
  popup('book','まほうの本','<p class="book-note">おぼえた まほう　<b>'+count()+' / 6</b></p>'+
    '<div class="pages">'+cards+'</div>'+
    '<div class="options">'+option('ice','burst','いつもの氷')+option('cycle','star','おまかせ',!count())+'</div>'+
    '<p class="book-tip" role="status"></p>'+
    button(bookFrom==='play'?'つづける':'もどる','return-book','primary'));
  paintGems(panel);bookHint();
}
function bookHint(){
  const note=$('.book-tip');
  note.textContent=!saved?'この端末に 記録をのこせませんでした。':
    !count()?'町をクリアして 新しいまほうを おぼえよう！':
    book.choice==='cycle'?'正解するたびに おぼえたまほうが 順番に出るよ。':
    (book.active?.name||'いつもの氷')+' は 正解すると出るよ！';
}
function leaveBook(){
  sound.stopLine();
  const previous=bookFrom;
  bookFrom='';
  if(previous==='play')resume();
  else if(previous==='result')result(true);
  else if(previous==='levels')levels();
  else if(previous==='pause')pause();
  else close();
}
function chooseMagic(id){
  if(modal!=='book'||!book.choose(id))return;
  save();bookUI();bookHint();
  for(const el of panel.querySelectorAll('[data-magic]'))
    el.setAttribute('aria-pressed',String(el.dataset.magic===id));
  sound.stopLine();sound.play('star');
  if(book.active)sound.speak(id);
}
function crystals(){
  if(!count())return '';
  // Keep the original crystal tint separate from the equipped magic.
  return '<div class="charms">'+chapters.map((s,i)=>
    '<button style="--shine:'+colors[i]+'" aria-label="'+s.gem+'" title="'+s.gem+'" data-gem="'+i+'" aria-pressed="'+(i===charm)+'" '+(best[i].stars?'':'disabled')+'>'+icon('burst')+'</button>'
  ).join('')+'</div><small id="jewel">'+(charm>=0?chapters[charm].gem+' で まほうを出そう！':'結晶をえらぶと まほうの色が変わるよ')+'</small>';
}
function levels(){
  menuMusic();
  const cards=chapters.map((s,i)=>
    '<button class="card '+(i===next()?'mark':'')+'" data-action="level-'+i+'">'+
      '<img alt="" src="'+loadArt(s.bg).src+'"><canvas class="rival" role="img" aria-label="'+s.rival.name+'" width="360" height="360"></canvas><span class="num">'+(i+1)+'</span>'+
      '<strong>'+s.name+'</strong><small>'+s.lesson+'</small>'+stars(best[i].stars)+'</button>'
  ).join('');
  const progress='<div class="journey">'+icon('burst')+'雪の結晶 <b>'+count()+' / 6</b>'+icon('star')+
    '<b>'+best.reduce((v,b)=>v+b.stars,0)+' / 18</b></div>';
  popup('levels','ステージを えらぼう','<div class="cards">'+cards+'</div>'+progress+crystals()+
    '<div class="practice-links">'+button(icon('book')+'まほうの本','book')+(review?button('にがてな文字を れんしゅう','review'):'')+
    button(icon('book')+'指のおきかた から','intro')+'</div>');
  panel.querySelectorAll('.card .rival').forEach((el,i)=>{
    const {rival}=chapters[i],img=loadArt(rival.art);
    img.decode().then(()=>{if(el.isConnected)Boss.preview(el,img,rival);})
      .catch(()=>{el.hidden=true;});
  });
}
function help(){
  if(screen==='home')menuMusic();
  popup('help','あそびかた','<div class="manual"><p>町ごとに ちがうわざをつかう「けむり団」が やってきた！　まほうつかいのユキと 町をまもろう。</p>'+
    '<h3>① ゆびの おきかた</h3><p>人さしゆびは 左が <b>F</b>、右が <b>J</b>。左手は A S D F、右手は J K L と L の右にあるキーが おうち。打ったら もどしてね。なれたら 手もとを見ずに 画面を見よう。</p>'+
    '<h3>② 文字を 1つ おそう</h3><p>光る文字と おなじキーをポン！ 大文字も Shift はいらないよ。ボスは左から じゅんばんに。まちがえても 何度でも OK。画面のキーも おせるよ。<br>ガイドは「オン」「自動」「オフ」の順に切りかわるよ。「自動」は4れんぞくで ヒントが消えるよ。</p>'+
    '<h3>③ まほうを えらぼう</h3><p><b>1</b>　30で こおりのかべ。こうげきを2回ふせぐ。<br><b>2</b>　60で ふぶき。2人を こおらせる。<br><b>3</b>　100で アイスボム。見える全員を こおらせる。<br>ボスのはじめのわざは ユキがまもるよ。ボスには ふぶきで5秒、ボムで10秒 こうげきを止めるよ。ボタンでも、スペースキーで今いちばん強いわざを出しても OK！</p>'+
    '<h3>④ 星を あつめよう</h3><p>クリアで★1つ。正しく打てた文字が75％で★2つ、90％で4れんぞくもできたら★3つ。時間は気にしなくていいよ。ハートがなくなっても 助けがくるよ。</p>'+
    '<h3>⑤ ユキと いっしょに となえよう！</h3><p>3れんぞくから ユキが ほめてくれるよ。まちがえたら、光っているキーを もういちど おそう。5れんぞくで まほうが パワーアップ！ ボスの さいごの文字には とくべつな じゅもんが あるよ。声だけ けしたいときは「ひとやすみ」で「ユキの声」を オフにしてね。</p><h3>⑥ まほうを おぼえよう</h3><p>町をはじめてクリアすると、新しいまほうを1つ おぼえるよ。つぎの町でも、前の町でも、正解すると出るよ。「まほうの本」で すきなまほうをえらんでね。「おまかせ」は 町の番号の順で まほうがかわるよ。数字キーの大技と、ボスのさいごのまほうも そのままつかえるよ。</p><small>ユキの声　VOICEVOX:四国めたん</small></div>'+
    (screen==='home'?button('指のおきかた から','intro','primary'):button('もどる','pause','primary')));
}
function pause(){
  if(!game||game.finished||screen==='home')return;
  sound.scene('off');
  clearLine();
  chants.reset();
  popup('pause','ひとやすみ',button('つづける','resume','primary')+
    (screen==='play'?button(icon('book')+'まほうの本','book'):'')+
    '<button class="glass" id="voice-toggle" data-action="voice"></button>'+
    button('あそびかた','help')+button('もういちど','retry')+button('タイトルへ','home'));
  voiceUI();
}
function voiceUI(){
  const toggle=$('#voice-toggle');
  toggle.setAttribute('aria-pressed',String(voice));
  toggle.innerHTML=icon(voice?'audio':'mute')+'ユキの声　'+(voice?'オン':'オフ');
}
function resume(){
  close();sound.resume();sound.scene(screen==='lesson'?'menu':mode());
}
function dismiss(){
  if(modal==='book')leaveBook();
  else if(modal==='pause')resume();
  else if(modal==='help'&&screen!=='home')pause();
  else if(modal==='result'||modal==='error')home();
  else close();
}
function result(returning=false){
  const g=game,i=g.stage.index;
  sound.scene('menu');if(!returning)sound.play('star');
  balloon.hidden=true;
  if(!returning)sound.speak('win');
  const retry=button('もういちど','retry');
  const proceed=i<0||i===chapters.length-1?button('ステージへ','levels','primary'):button('つぎの町へ','level-'+(i+1),'primary');
  const reward=g.learned;
  const line=reward?'<button class="reward" data-action="book" style="--glow:'+reward.color+'">'+
    sigil(reward)+'<span><small>新しいまほうを おぼえた！</small><strong>'+reward.name+'</strong></span>'+icon('book')+'</button>':'<p class="prize">'+icon('burst')+(i<0?'にがてな文字に チャレンジできたね！':g.stage.gem+(g.unlocked?' を てにいれた！':' の町を まもった！'))+'</p>';
  const msg=g.stars===3?'すごい！ 星が 3つ そろったよ。':g.accuracy<75?'ゆっくりで OK！ つぎは 75％を めざそう。':'90％と 4れんぞくで 星が 3つになるよ。';
  const portrait='<div class="laurels" aria-hidden="true"><div class="portrait"><img alt="" src="'+loadArt('victory').src+'"></div></div>';
  popup('result',i===5?'お城を まもったよ！':'やったね！ クリア！',portrait+'<div id="result-stars">'+stars(g.stars)+'</div>'+line+
    '<div class="rec"><div>スコア<strong>'+g.score+'</strong></div><div>せいかくさ<strong>'+g.accuracy+'%</strong></div><div>れんぞく<strong>'+g.max+'</strong></div></div>'+
    '<p class="note">'+msg+(i<0?'':'<br>ベスト '+best[i].score+'　／　結晶 '+count()+'こ')+'</p>'+
    (g.wrong.size?button('おさらい　'+[...g.wrong].slice(0,6).join(' ')+(g.wrong.size>6?' …':''),'review'):'')+
    proceed+'<div class="pair">'+retry+button('タイトルへ','home')+'</div>'+(!saved?'<p>このブラウザには記録を残せませんでした。</p>':''));
  if(reward)paintGems(panel);
}
function practice(){
  const letters=review||'FJ';
  start({...chapters[0],index:-1,name:'おさらい',count:Math.max(8,letters.length),keys:letters,boss:(letters+letters).slice(0,3)},false);
}
function action(name){
  if(name==='voice'){
    voice=!voice;
    sound.setSpoken(voice);
    voiceUI();save();return;
  }
  if(name.startsWith('level-')){const i=Number(name.slice(6));start(chapters[i],i===0&&!introduced);return;}
  const actions={home,help,levels,book:openBook,'return-book':leaveBook,review:practice,intro:()=>start(chapters[0],true),retry:()=>start(game.stage,screen==='lesson'),resume,pause};
  actions[name]?.();
}
function message(text,seconds=1.24){
  $('#callout').textContent=text;
  noticeUntil=game.time+seconds;
}
function clearLine(){
  lineUntil=0;
  balloon.hidden=true;
  lessonHeading.textContent=lessonTitle;
  sound.cancelPendingLine();
}
function say(type,data){
  const lesson=screen==='lesson';
  const line=chants.pick(type,data,lesson?{time:performance.now()/1000}:game);
  if(!line)return;
  if(lesson)lessonHeading.textContent=line.text;
  else{
    balloon.dataset.kind=line.kind;
    balloon.dataset.clip=line.id;
    balloon.innerHTML='<span>'+line.text.split(' ').map(part=>'<b>'+part+'</b>').join(' ')+'</span>';
    balloon.hidden=false;
  }
  lineUntil=line.until;
  sound.speak(line.id);
}
function event(type,data){
  if(type==='cast'&&!(game.boss&&data.defeat))data.magic=book.next();
  stage.event(type,data);
  if(type==='cast'&&errors){
    if(balloon.dataset.kind==='encourage')clearLine();
    $('#callout').textContent='';
  }
  if(['cast','miss','wall','blizzard','bomb','rescue'].includes(type))say(type,data);
  if(type==='cast'){
    sound.play('hit');
    if(data.combo&&data.combo%5===0)message(data.combo+' れんぞく！　'+(data.magic?.name||'こおりのあらし'));
  } else if(type==='miss'){
    sound.play('miss');errors++;
    message(game.letter+' を おしてみよう');
  } else if(type==='charge'){
    sound.play('charge');
    if(!game.boss)message(skills[data].name+' が つかえるよ！');
  } else if(type==='boss'){
    $('#arena').classList.add('boss');
    sound.scene('boss');sound.play('boss');
    const {rival}=game.stage;
    $('#chapter').textContent='BOSS';
    $('#place').textContent=rival.name;
    $('#warning').textContent=rival.move+'！';
    message('ボスだ！ 左から じゅんばんに！',1.5);
  } else if(type==='throw'){
    if(data.rival)sound.signature(data.rival.pattern);
    else sound.trick(data.member.pattern);
  } else if(type==='parried'){
    sound.play('blocked');
    message('ユキが まもったよ！',1.1);
  } else if(type==='hint')message(data);
  else if(type==='win'){
    sound.play('win');
    game.winAt=game.time;
    const record=best[game.stage.index];
    if(record){
      game.unlocked=!record.stars;
      record.stars=Math.max(record.stars,game.stars);
      record.score=Math.max(record.score,game.score);
      if(game.unlocked)game.learned=book.unlock(game.stage.index);
    }
    if(game.stage.index<0||game.wrong.size)review=[...game.wrong].join('');
    save();
    message('ナイス！',1);
  } else {
    if(!['wall','blizzard','bomb'].includes(type))sound.play(type);
    const notices={wall:'かべで 2回 まもるよ！',blizzard:data?.boss?'5秒 こうげきを ストップ！':'ふぶき！',bomb:data?.boss?'10秒 こうげきを ストップ！':'アイスボム！',blocked:'かべで まもった！',hurt:'だいじょうぶ！ つづけよう',rescue:'雪の力で かいふく！'};
    if(notices[type])message(notices[type]);
  }
}
async function start(s,intro=false){
  const id=++request;
  close();
  sound.resume();sound.scene('off');
  $('#loading').hidden=false;
  try{await ready(s);}
  catch{
    if(id===request){
      $('#loading').hidden=true;
      popup('error','絵を読みこめませんでした','<p>通信を確認してから、もう一度開いてください。</p>'+button('タイトルへ','home'));
    }
    return;
  }
  if(id!==request)return;
  loadArt('victory');
  game=new Battle(s,event);
  stage=new Stage($('#battle'),$('#target'),game,charm,(phase,kind,power,magic)=>{
    if(phase==='release'&&magic)sound.spellTone(magic.id,kind==='storm');
    else if(phase==='counter')sound.signature(s.rival.pattern);
    else if(phase==='break'&&power===2)sound.signature(s.rival.pattern,true);
    else sound.motion(phase,kind,power);
  });
  $('#loading').hidden=true;
  trial=errors=0;
  $('#chapter').textContent=intro?'LESSON':s.index===-1?'REVIEW':'STAGE 0'+(s.index+1);
  $('#place').textContent=intro?'ゆびの れんしゅう':s.name;
  activeView(intro?'lesson':'play');
  sound.scene(intro?'menu':'play');sound.play('start');
  last=performance.now();
  update();
  if(document.hidden)pause();
}
function beginFight(){
  introduced=true;save();
  activeView('play');
  $('#chapter').textContent='STAGE 01';
  $('#place').textContent=game.stage.name;
  errors=0;
  sound.scene('play');sound.play('start');
  message('ユキと けむり団を とめよう！',2);
  update();
}
for(const line of ['QWERTYUIOP','ASDFGHJKL','ZXCVBNM']){
  const row=document.createElement('div');row.className='row';
  for(const k of line){
    const key=document.createElement('button');
    key.className='key';key.textContent=k;key.dataset.letter=k;
    key.setAttribute('aria-label',k+'　'+fingers[finger(k)]);
    key.onclick=()=>input(k);keys[k]=key;row.append(key);
  }
  $('#keyboard').append(row);
}
const spells=skills.map((item,i)=>{
  const el=document.createElement('button');
  el.title=item.hint;el.className='spell';el.dataset.skill=i+1;
  el.innerHTML='<kbd>'+(i+1)+'</kbd>'+icon(['ward','wind','burst'][i])+item.name+'<small>'+item.cost+'</small>';
  el.onclick=()=>spell(i+1);
  $('#spells-list').append(el);
  return el;
});
decorateDesk();
function update(){
  const intro=screen==='lesson';
  const letter=intro?test[trial]:game.letter;
  const show=intro||errors>0||guide===0||(guide===1&&game.combo<4);
  const index=show?finger(letter):-1;
  const letters=intro?test:game.boss?game.stage.boss:letter;
  const pos=intro?trial:game.bossIndex;
  const marker=intro?$('#trial'):$('#target');
  const html=[...letters].map((k,i)=>'<span class="'+(i<pos?'done':i===pos?'current':'')+'">'+k+'</span>').join('');
  if(marker.innerHTML!==html)marker.innerHTML=html;
  if(!intro)marker.hidden=game.finished;
  $('#nudge').innerHTML=game.finished?'おみごと！':intro&&errors?'もういちど　<b>'+letter+'</b> を おそう':show?'<b>'+letter+'</b>　'+fingers[index]+'で おそう':'手もとを 見ないで トライ！';
  $('#guide').hidden=intro;
  $('#guide').textContent=['ガイド　オン','ガイド　自動','ガイド　オフ'][guide];
  for(const [k,el] of Object.entries(keys))el.classList.toggle('hot',show&&k===letter);
  for(let i=0;i<8;i++) {
    const f=$('#finger'+i);
    f.classList.toggle('active',i===index);
    f.style.fill=i===index?'#ffdf66':'#73a1cc';
    f.style.stroke=i===index?'white':palette[i];
    f.style.strokeWidth=i===index?'2':'1';
  }
  $('#who').textContent=index>=0?fingers[index]:'指を おうちに';
  $('#hearts').innerHTML=[0,1,2].map(i=>'<span class="'+(i<game.hearts?'':'off')+'">♥</span>').join('');
  $('#score').textContent=String(game.score).padStart(5,'0');
  $('#power').textContent=game.power;
  $('#mana div').style.width=game.power+'%';
  $('#mana').classList.toggle('full',game.power>=100);
  spells.forEach((el,i)=>{
    const ok=skills[i].cost<=game.power && !game.finished && (i!==0||game.shield<2);
    el.classList.toggle('ready',ok);el.disabled=intro;
    el.setAttribute('aria-label',skills[i].name+' '+skills[i].cost+(ok?' 使えます':''));
  });
  $('#combo').hidden=intro||game.combo<2;
  $('#combo b').textContent=game.combo;
  $('#route i').style.width=100*game.progress/game.total+'%';
}
function input(k){
  if(screen==='home'||modal||game.finished||!$('#loading').hidden)return;
  sound.resume();
  const intro=screen==='lesson';
  const ok=intro?k===test[trial]:game.type(k);
  const el=keys[k];
  clearTimeout(el.timer);
  el.classList.remove('good','bad');el.classList.add(ok?'good':'bad');
  el.timer=setTimeout(()=>el.classList.remove('good','bad'),165);
  if(ok)errors=0;
  if(intro) {
    sound.play(ok?'hit':'miss');
    if(ok){trial++;clearLine();}
    else {errors++;say('miss');}
    if(trial===test.length){beginFight();return;}
  }
  update();
}
function spell(i){
  if(screen!=='play'||modal||game.finished||!$('#loading').hidden)return;
  sound.resume();
  if(game.use(i))errors=0;
  update();
}
$('#equipped').onclick=openBook;
$('#my-book').onclick=openBook;
$('#rest').onclick=pause;
$('#skip').onclick=beginFight;
$('#guide').onclick=()=>{
  guide=(guide+1)%3;save();update();sound.play('select');
  if(screen==='play')message(['光るキーと 指を見よう','4れんぞくで ヒントが消えるよ','まちがえたら ヒントが出るよ'][guide],2);
};
$('#start').onclick=()=>start(chapters[next()],!introduced&&next()===0);
$('#levels').onclick=levels;
$('#how').onclick=help;
$('#close').onclick=dismiss;
$('#content').onclick=e=>{
  const pick=e.target.closest('[data-magic]');
  if(pick){chooseMagic(pick.dataset.magic);return;}
  const gem=e.target.closest('[data-gem]');
  if(gem&&!gem.disabled){
    const idx=Number(gem.dataset.gem);
    charm=idx===charm?-1:idx;
    save();sound.play('star');
    for(const button of document.querySelectorAll('[data-gem]'))button.setAttribute('aria-pressed',String(Number(button.dataset.gem)===charm));
    $('#jewel').textContent=charm>=0?chapters[charm].gem+' で まほうを出そう！':'結晶をえらぶと まほうの色が変わるよ';
    return;
  }
  const el=e.target.closest('[data-action]');
  if(el)action(el.dataset.action);
};
panel.oncancel=e=>{e.preventDefault();dismiss();};
$('#sound').onclick=()=>{
  muted=!muted;sound.setMuted(muted);soundUI();save();
  if(!muted){
    if(screen==='home'||screen==='lesson')menuMusic();else sound.scene(mode());
    sound.play('select');
  }
};
$('#screen').hidden=!document.fullscreenEnabled;
$('#screen').onclick=async()=>{
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  }catch{if(screen==='play')message('全画面にできませんでした');}
};
document.addEventListener('fullscreenchange',()=>$('#screen').setAttribute('aria-label',document.fullscreenElement?'全画面をやめる':'全画面'));
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||modal||!$('#loading').hidden)return;
  if(screen==='home'){
    if(e.code==='Enter'&&!e.repeat&&e.target===document.body){e.preventDefault();$('#start').click();}
    return;
  }
  if(e.code==='Escape'){e.preventDefault();pause();return;}
  const code=e.code;
  const letter=/^Key[A-Z]$/.test(code)?code[3]:/^[a-zA-Z]$/.test(e.key)?e.key.toUpperCase():'';
  const skill=/^(Digit|Numpad)[123]$/.test(code)?Number(code.at(-1)):code==='Space'?0:-1;
  if(!letter&&skill<0)return;
  e.preventDefault();
  if(e.repeat)return;
  if(letter)input(letter);else spell(skill);
});
function leave(){
  if(screen!=='home'&&!modal&&$('#loading').hidden)pause();
}
window.addEventListener('blur',leave);
document.addEventListener('visibilitychange',()=>{if(document.hidden)leave();last=performance.now();});
function frame(ms){
  const dt=Math.max(0,Math.min(.06,(ms-last)/1000));last=ms;
  if(!modal&&$('#loading').hidden&&!document.hidden) {
    if(screen==='home')titleSnow($('#snow'),ms/1000);
    if(screen==='lesson'&&lineUntil&&ms/1000>=lineUntil)clearLine();
    if(screen==='play'){
      const hp=game.hearts,shield=game.shield;
      game.tick(dt);
      if(chants.waiting&&game.time>=chants.freeAt)say('miss');
      if(!balloon.hidden&&game.time>=lineUntil)clearLine();
      if(game.hearts!==hp||game.shield!==shield)update();
      stage.render(dt);
      const warning=$('#warning');
      warning.hidden=game.finished||(!game.shot&&game.threat<.79);
      if(!game.boss&&!warning.hidden){
        const {name,move}=(game.shot?.unit||game.target).member;
        const notice=name+'の '+move+'！';
        if(warning.textContent!==notice)warning.textContent=notice;
      }
      if(game.time>=noticeUntil&&$('#callout').textContent)$('#callout').textContent='';
      if(game.finished && game.time-game.winAt>2.42)result();
    }
  }
  requestAnimationFrame(frame);
}
sound.setSpoken(voice);
sound.setMuted(muted);
soundUI();
activeView('home');
loadArt('spell-gems');loadArt(chapters[next()].band[0].art);loadArt('yuki');loadArt(chapters[next()].bg);
requestAnimationFrame(frame);
