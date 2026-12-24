import {createBoard} from './board.mjs'
import {drawPostcard} from './pieces.mjs'
import {openLibrary} from './store.mjs'
import {icon,decorate} from './icons.mjs'

const $ = id => document.getElementById(id)
const action = key => document.querySelector('[data-do="'+key+'"]')
const popup = $('popup')
const places = [
  ['amalfi','イタリア','アマルフィ','レモン色の港'],
  ['kyoto','日本','京都','桜灯りの小路'],
  ['alps','スイス','アルプス','黄金の山岳鉄道'],
  ['reef','日本','沖縄','サンゴの海をゆく'],
  ['paris','フランス','パリ','街角のパン屋さん'],
  ['lapland','フィンランド','ラップランド','きつねと星の川']
].map(([id,country,city,title])=>({id,country,city,title,src:'art/'+id+'.webp'}))
const toPhoto = ({id,title,blob})=>({id,title,src:URL.createObjectURL(blob),local:true})
const counts = [6,24,54,96,216,384]
const levels = ['はじめて','やさしい','ふつう','むずかしい','上級','達人']
const pad = n => String(n).padStart(2,'0')
const clock = s => (s>=3600?Math.floor(s/3600)+':':'')+pad(Math.floor(s/60)%60)+':'+pad(Math.floor(s)%60)
const pref = (key,def) => { try { return localStorage.getItem('jigsaw-'+key) ?? def } catch { return def } }
function remember(key,value) { try { localStorage.setItem('jigsaw-'+key,value) } catch {} }
const pressed = (el,flag) => el.setAttribute('aria-pressed',String(flag))
const photos = [...places]
let lib, history=[], current, picture, game, busy=false, coverId=0, noticeId
let count = Number(pref('count',24))
if (!counts.includes(count)) count=24
let guideIndex = +pref('guide',1)
const guides=[0,.18,.38,.65]
if (!guides[guideIndex]) guideIndex=guideIndex===0?0:1
let mute = pref('mute',0)==='1'
let audio, buffers={}
function unlock() {
  if (mute || !window.AudioContext) return
  if (!audio) {
    audio=new AudioContext()
    for(const name of ['click','shine']) {
      fetch('./art/'+name+'.wav').then(r=>r.arrayBuffer()).then(data=>audio.decodeAudioData(data))
        .then(data=>buffers[name]=data).catch(()=>{})
    }
  }
  if (audio.state==='suspended') audio.resume().catch(()=>{})
}
function sound(event) {
  const buffer=buffers[event==='finish'?'shine':'click']
  if (mute || !buffer || !['join','snap','hint','finish'].includes(event)) return
  const sample=audio.createBufferSource(), gain=audio.createGain()
  sample.buffer=buffer
  gain.gain.value=event==='hint'?.15:.49
  sample.connect(gain).connect(audio.destination)
  sample.start()
}
function soundIcons() {
  for(const el of document.querySelectorAll('[data-do="sound"]')) {
    el.title=mute?'効果音をオンにする':'効果音をオフにする'
    el.setAttribute('aria-label',el.title)
    el.innerHTML=icon(mute?'muted':'audio')
  }
}
function notify(message) {
  clearTimeout(noticeId)
  $('toast').textContent=message
  $('toast').hidden=false
  noticeId=setTimeout(()=>$('toast').hidden=true,2300)
}
function issue(error) {
  console.error(error)
  const message=error.message && /[ぁ-龯]/.test(error.message)?error.message:'読み込めませんでした。もう一度お試しください。'
  if (popup.open) $('error').textContent=message
  else notify(message)
}
function sizes() {
  counts.forEach((n,i)=>{
    const btn=document.createElement('button')
    const bars=Array.from({length:i+1},(_,k)=>'M'+(4+(k+1)*22/(i+2))+' 4v16').join('')
    const rows=Array.from({length:1+Math.floor(i*.65)},(_,k)=>'M4 '+(4+(k+1)*16/(2+Math.floor(i*.65)))+'h22').join('')
    btn.innerHTML='<svg aria-hidden="true" viewBox="0 0 30 24" stroke="currentColor" fill="none"><rect x="4" y="4" width="22" height="16" rx="2.4" stroke-width="1.75"/><path stroke-width="'+(i>3?.75:1.2)+'" d="'+bars+rows+'"/></svg>'+n
    btn.setAttribute('aria-label',n+'ピース、'+levels[i])
    btn.onclick=()=>choose(n)
    $('sizes').append(btn)
  })
}
function choose(n) {
  if(busy) return
  count=n
  remember('count',n)
  $('level').textContent=levels[counts.indexOf(n)]
  const records = history.filter(g=>g.id===current.id)
  for(const [i,el] of [...$('sizes').children].entries()) {
    const g=records.find(g=>g.count===counts[i])
    el.classList.toggle('started',!!g?.active)
    pressed(el,n===counts[i])
  }
  const record=records.find(g=>n===g.count)
  $('playLabel').textContent=record?.active?'つづきから遊ぶ':'パズルを始める'
  $('play').disabled=!picture
  $('state').textContent=record?.active
    ?record.placed+' / '+n+' ピース　・　'+clock(record.elapsed)+' から再開'
    :record?.clears?'ベストタイム　'+clock(record.best)+'　・　'+record.clears+' 回完成'
    :''
}
function album() {
  $('tiles').replaceChildren()
  let visited=0
  for (const entry of photos) {
    const tile=document.createElement('button'), thumb=new Image()
    thumb.src=entry.local?entry.src:'art/thumb/'+entry.id+'.webp'
    thumb.alt=entry.title
    tile.title=entry.title
    const records=history.filter(g=>g.id===entry.id)
    const done=records.some(g=>g.clears>0)
    if(done) visited++
    tile.append(thumb)
    tile.insertAdjacentHTML('beforeend','<span class="tick">'+icon('check')+'</span>')
    if(done || records.some(g=>g.active)) tile.insertAdjacentHTML('beforeend',
      '<span class="badge">'+(done?icon('trophy'):icon('time'))+'</span>')
    tile.onclick=()=>showEntry(entry)
    $('tiles').append(tile)
  }
  $('stamps').textContent=visited+' / '+photos.length+' 完成'
}
async function select(entry,n=count) {
  if(busy || game || !entry) return
  const token=++coverId
  current=entry
  picture=null
  const i=photos.indexOf(entry)
  remember('photo',entry.id)
  choose(n)
  $('preview').disabled=true
  $('name').textContent=entry.title
  $('location').textContent=entry.local?'マイ写真':entry.country+'  /  '+entry.city
  $('remove').hidden=!entry.local
  $('number').textContent=pad(i+1)+' / '+pad(photos.length)
  const tiles=$('tiles')
  for(const [j,tile] of [...tiles.children].entries()) pressed(tile,i===j)
  const chosen=tiles.children[i]
  if(chosen) {
    const x=chosen.offsetLeft-tiles.scrollLeft
    if(x<0 || x+chosen.offsetWidth>tiles.clientWidth) tiles.scrollLeft+=x-(tiles.clientWidth-chosen.offsetWidth)/2
  }
  const img=new Image()
  img.src=entry.src
  try {
    await img.decode()
    if(token!==coverId) return
    const c=$('cover')
    drawPostcard(c.getContext('2d'),img,c.width,c.height,entry.id)
    picture=img
    $('preview').disabled=false
    $('play').disabled=false
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches) c.animate?.([{opacity:.45},{opacity:1}],{duration:220})
  } catch(error) {
    if(token!==coverId) return
    $('cover').getContext('2d').clearRect(0,0,1200,800)
    $('state').textContent='絵を読み込めません。別の絵を選んでください。'
    console.error(error)
  }
}
function step(dir){ return photos[(photos.indexOf(current)+dir+photos.length)%photos.length] }
function showEntry(entry,n=count) {
  select(entry,n)
  if ($('preview').getBoundingClientRect().top<0) window.scrollTo(0,0)
}
async function importPhoto(){
  const file=$('file').files?.[0]
  $('file').value=''
  if(!file || game || busy) return
  busy=true
  $('upload').disabled=true
  try {
    const {cropPhoto}=await import('./photo.mjs')
    const output=await cropPhoto(file)
    if(output) {
      const entry=toPhoto(await lib.addPhoto(output.blob,output.title))
      photos.splice(places.length,0,entry)
      album()
      busy=false
      showEntry(entry)
      notify('このブラウザのアルバムに追加しました')
    }
  } catch(error){issue(error)}
  finally {busy=false; $('upload').disabled=false}
}
async function removePhoto() {
  if(!current.local || busy) return
  busy=true
  try {
    await lib.removePhoto(current.id)
    URL.revokeObjectURL(current.src)
    photos.splice(photos.indexOf(current),1)
    history=history.filter(row=>row.id!==current.id)
    close()
    album()
    busy=false
    await select(places[0])
  } finally {busy=false}
}

// Accumulate active time only. Keep board mutations and save requests in the same order.
const elapsed = g => g.time + (g.started===null ? 0 : (performance.now()-g.started)/1000)
function suspend() {
  if(!game) return
  const stopped=game.done || document.hidden || popup.open || game.leaving
  game.time=elapsed(game)
  game.started=stopped?null:performance.now()
  game.board?.pause(stopped)
}
function checkpoint(g=game) {
  if(!g?.board || g.done) return
  clearTimeout(g.saveTimer)
  return lib.save({id:g.id,count:g.count,elapsed:elapsed(g),placed:g.placed,board:g.board.snapshot()}).catch(issue)
}
function update(g,info) {
  if(g!==game || g.done) return
  g.placed=info.placed
  $('placed').textContent=g.placed
  $('progress').value=g.placed
  action('undo').disabled=!info.canUndo
  action('fit').textContent=Math.round(info.zoom*100)+'%'
  action('out').disabled=info.zoom<=1
  pressed(action('edges'),info.edges)
  clearTimeout(g.saveTimer)
  if(info.complete) {
    g.done=true
    suspend()
    finish(g).catch(issue)
  } else if(g.board) {
    g.saveTimer=setTimeout(()=>checkpoint(g),200)
  }
}
function guide() {
  const value=guides[guideIndex]
  game.board.setGuide(value)
  pressed(action('guide'),value>0)
  action('guide').title='下絵の濃さ　'+Math.round(value*100)+'%'
}
async function start(fresh=false) {
  if(busy || !picture || game) return
  busy=true
  $('play').disabled=true
  try {
    const id=current.id
    const record=fresh?null:await lib.load(id,count)
    const saved=record?.active?record.board:null
    const seed=saved?.seed || id+'-'+count+'-'+Math.random().toString(36).slice(2)
    const factor=Math.round(Math.sqrt(count/6))
    const g=game={id,count,placed:0,done:false,leaving:false,started:null,
      time:saved?record.elapsed:0,best:record?.best,scroll:window.scrollY}
    $('playName').textContent=current.title
    $('pocket').querySelector('img').src=picture.src
    $('pocket').querySelector('small').textContent=$('location').textContent
    $('pocket').querySelector('b').textContent=current.title
    $('timer').textContent=clock(g.time)
    $('total').textContent=count
    $('progress').max=count
    $('game').hidden=false
    $('home').hidden=true
    document.body.classList.add('playing')
    g.board=createBoard($('desk'),{
      image:picture,cols:3*factor,rows:2*factor,seed,saved,onSound:sound,onNotice:notify,
      onChange:info=>update(g,info)
    })
    guide()
    suspend()
    checkpoint(g)
    if(!pref('taught','')) {
      notify('ピースを絵にドラッグ。タップでも置けます')
      remember('taught',1)
    }
  } catch(error) {
    game?.board?.destroy()
    game=null
    $('game').hidden=true
    $('home').hidden=false
    document.body.classList.remove('playing')
    issue(error)
  } finally {busy=false; $('play').disabled=false}
}
async function leave(next=null) {
  const g=game
  if(!g || busy || g.leaving) return
  g.leaving=true
  $('play').disabled=true
  busy=true
  suspend()
  close()
  await checkpoint(g)
  if(g.result) await g.result
  try { history=await lib.listGames() } catch(error) {issue(error)}
  g.board.destroy()
  $('pocket').querySelector('img').removeAttribute('src')
  game=null
  $('game').hidden=true
  $('home').hidden=false
  document.body.classList.remove('playing')
  $('toast').hidden=true
  busy=false
  album()
  await select(next||current)
  window.scrollTo(0,next?0:g.scroll)
}
async function restart() {
  if(!game || busy) return
  await leave()
  await start(true)
}
async function finish(g) {
  $('timer').textContent=clock(g.time)
  $('toast').hidden=true
  g.result=lib.complete({id:g.id,count:g.count,elapsed:g.time}).catch(error=>{issue(error);return null})
  const [record]=await Promise.all([g.result,new Promise(resolve=>setTimeout(resolve,780))])
  if(game!==g || g.leaving) return
  dialog('完成おめでとう！',
    '<div class="souvenir"><img alt=""><span>'+icon('trophy')+'</span></div>'+
    '<strong class="resultName"></strong><div class="resultLine">'+count+' ピース　'+icon('time')+clock(g.time)+'</div>'+
    '<p class="record">'+(!record?'記録を保存できませんでした':g.best!=null && g.time<g.best?'ベストタイム更新！':record.clears===1?'旅のアルバムに完成のしるしがつきました':'ベストタイム　'+clock(record.best))+'</p>'+
    button('next','次の絵を選ぶ','right','primary')+button('leave','アルバムに戻る','album'),'victory')
  popup.querySelector('img').src=picture.src
  popup.querySelector('.resultName').textContent=current.title
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    for(let i=0;i<34;i++) {
      const confetti=document.createElement('i')
      confetti.className='confetti'
      confetti.style.cssText='left:'+Math.random()*98+'%;background:'+['#ffc64a','#07897b','#ff9062','#78c8cc'][i%4]+';animation-delay:'+Math.random()*.45+'s'
      popup.append(confetti)
    }
  }
}
function button(key,label,symbol,style='secondary') {
  return '<button class="'+style+'" data-do="'+key+'">'+icon(symbol)+label+'</button>'
}
function dialog(title,body,type='') {
  popup.className=type
  popup.innerHTML='<header><h2 id="popupTitle"></h2><button class="round" data-do="close" aria-label="閉じる">'+icon('close')+'</button></header>'+body+'<p role="alert" id="error"></p>'
  $('popupTitle').textContent=title
  if(!popup.open) popup.showModal()
  popup.scrollTop=0
  suspend()
  if(game && !game.done) checkpoint()
}
function close() {
  if(popup.open) popup.close()
  suspend()
}
function dismiss() {
  if(game?.done) return leave()
  close()
}
function reference() {
  if(!picture) return
  dialog(current.title,'<img class="full" alt="パズルの完成見本">','reference')
  popup.querySelector('img').src=picture.src
}
function help() {
  dialog('遊び方',
   '<h3>ピースを置く</h3><p>トレイから絵の上へドラッグします。ピースをタップしてから、置きたい場所をタップしても遊べます。向きはそのままで大丈夫です。</p>'+
   '<h3>絵をつなぐ</h3><p>正しい場所に近づくと吸い付きます。隣り合うピースは先につなげて、まとめて動かせます。トレイは指で送るか矢印で移動します。</p>'+
   '<h3>じっくり探す</h3><p>「外枠」でふちのピースを絞り込み、「下絵」で見本の濃さを切り替えます。「ヒント」は選んだピースの置き場所を示します。「整理」はばらばらのピースをトレイに戻します。</p>'+
   '<p>指を広げるかホイールで拡大し、空いた所をドラッグして移動。倍率の数字を押すと全体に戻ります。</p>'+
   '<h3>写真と記録</h3><p>途中の配置と時間は絵とピース数ごとに自動保存します。自分の写真も記録もこのブラウザ内だけに保存します。サイトデータを消すと失われます。</p>'+
   button('close','閉じる','check','primary'),'help')
}
function records() {
  const list=history.filter(row=>photos.some(p=>p.id===row.id) && (row.active||row.clears))
  dialog('旅の記録','<p>完成した絵のベストタイムと、途中のパズルが並びます。</p><div id="records"></div>'+
   (list.length?'':'<div class="empty">'+icon('album')+'最初の一枚を選んでみましょう</div>')+button('close','アルバムに戻る','back'))
  for(const row of list) {
    const entry=photos.find(p=>p.id===row.id)
    const line=document.createElement('button')
    line.innerHTML='<img alt=""><span><b></b>'+row.count+' ピース'+(row.active?'　'+row.placed+' 枚配置':'')+'</span><span>'+
      (row.active?icon('time')+clock(row.elapsed)+'<br>':'')+(row.clears?icon('trophy')+clock(row.best):'')+'</span>'+icon('right')
    line.querySelector('b').textContent=entry.title
    line.querySelector('img').src=entry.local?entry.src:'art/thumb/'+entry.id+'.webp'
    line.onclick=()=>{close();showEntry(entry,row.count)}
    $('records').append(line)
  }
}
function pause() {
  dialog('ひとやすみ','<p class="pauseText">'+game.placed+' / '+game.count+' ピース　・　'+clock(elapsed(game))+'</p>'+
   button('close','パズルを再開','play','primary')+
   button('shuffle','トレイをシャッフル','shuffle')+
   (document.fullscreenEnabled?button('fullscreen',document.fullscreenElement?'全画面を終了':'全画面で遊ぶ','expand'):'')+
   button('help','遊び方','help')+button('reset','最初からやり直す','reset')+
   button('leave',lib.persistent?'保存してアルバムへ':'アルバムへ戻る','album'))
}

async function command(name) {
  if(busy || (game?.done && !popup.open)) return
  const board=game?.board
  switch(name){
    case 'close': return dismiss()
    case 'leave': return leave()
    case 'next': return leave(step(1))
    case 'history': return records()
    case 'help': return help()
    case 'reference': return reference()
    case 'sound':
      mute=!mute
      remember('mute',mute?1:0)
      soundIcons()
      unlock()
      return notify('効果音 '+(mute?'オフ':'オン'))
    case 'guide':
      guideIndex=(guideIndex+1)%guides.length
      remember('guide',guideIndex)
      guide()
      return notify(guides[guideIndex]?action('guide').title:'下絵 オフ')
    case 'edges': return board.setEdges(action('edges').getAttribute('aria-pressed')!=='true')
    case 'in': return board.zoomBy(1.4)
    case 'out': return board.zoomBy(1/1.4)
    case 'fit': return board.fit()
    case 'hint': return board.hint()
    case 'undo': return board.undo()
    case 'tidy': return board.tidy()
    case 'shuffle': close(); return board.shuffle()
    case 'fullscreen':
      if(document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
      return close()
    case 'delete': return removePhoto()
    case 'reset':
      return dialog('最初からやり直しますか？','<p>今の配置と経過時間を消して、同じ絵とピース数で始めます。ベストタイムは残ります。</p>'+
        button('close','今のパズルを続ける','back')+button('restart','やり直す','reset','primary'))
    case 'restart': return restart()
  }
}
// A fast swipe can suppress the next compatibility click on touchscreens.
// Use pointer-up for stationary taps on the play controls, once per gesture.
function touchControls() {
  const taps=new Map()
  let last=null
  document.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='touch') return
    const el=e.target.closest('#tools button,.playBar button,#popup button,.jig-shelf-head button,#pocket')
    if(el && !el.disabled) taps.set(e.pointerId,{el,x:e.clientX,y:e.clientY})
  })
  document.addEventListener('pointercancel',e=>taps.delete(e.pointerId))
  document.addEventListener('pointerup',e=>{
    const tap=taps.get(e.pointerId)
    if(!tap) return
    taps.delete(e.pointerId)
    last={x:e.clientX,y:e.clientY,at:performance.now()}
    if(Math.hypot(tap.x-e.clientX,tap.y-e.clientY)<14 &&
       tap.el.contains(document.elementFromPoint(e.clientX,e.clientY))) tap.el.click()
  })
  document.addEventListener('click',e=>{
    if(!last || !e.isTrusted || !e.detail || performance.now()-last.at>460) return
    if(Math.hypot(last.x-e.clientX,last.y-e.clientY)<12 && (e.pointerType==='touch' || !e.pointerType || e.sourceCapabilities?.firesTouchEvents)) {
      e.preventDefault()
      e.stopImmediatePropagation()
      last=null
    }
  },true)
}
async function init(){
  touchControls()
  decorate(document)
  soundIcons()
  document.addEventListener('pointerdown',unlock,{passive:true})
  document.addEventListener('keydown',unlock)
  document.addEventListener('click',event=>{
    const el=event.target.closest('[data-do]')
    if(el) command(el.dataset.do).catch(issue)
  })
  popup.oncancel=e=>{e.preventDefault();dismiss()}
  popup.addEventListener('click',e=>{
    if(e.target!==popup) return
    const b=popup.getBoundingClientRect()
    if(e.clientX<b.left || e.clientX>b.right || e.clientY<b.top || e.clientY>b.bottom) dismiss()
  })
  lib=await openLibrary(message=>{
    if(message.includes('保存できません')) $('temporary').hidden=false
    notify(message)
  })
  photos.push(...(await lib.listPhotos()).map(toPhoto))
  history=await lib.listGames()
  sizes()
  album()
  select(photos.find(p=>p.id===pref('photo'))||places[0])
  $('prev').onclick=()=>select(step(-1))
  $('next').onclick=()=>select(step(1))
  $('daily').onclick=()=>{
    const d=new Date()
    const day=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)
    const n=[24,54,24,96,54,24,54][d.getDay()]
    showEntry(places[day%places.length],n)
    notify('今日の一枚　'+n+' ピース')
  }
  $('upload').onclick=()=>$('file').click()
  $('file').onchange=importPhoto
  $('remove').onclick=()=>dialog('写真を削除しますか？','<p>アルバムの写真とそのパズルの記録を消します。端末の元の写真は残ります。</p>'+
    button('close','キャンセル','back')+button('delete','削除する','trash','secondary danger'))
  $('preview').onclick=reference
  $('play').onclick=()=>start()
  $('pause').onclick=()=>{if(!game?.done) pause()}
  $('exit').onclick=()=>leave().catch(issue)
  document.addEventListener('visibilitychange',()=>{
    suspend()
    if(document.hidden) checkpoint()
  })
  window.addEventListener('pagehide',()=>checkpoint())
  document.addEventListener('keydown',e=>{
    if(e.repeat || document.querySelector('dialog[open]')) return
    if(!game && ['ArrowLeft','ArrowRight'].includes(e.key)) select(step(e.key==='ArrowRight'?1:-1))
    else if(game && !game.done && e.key.toLowerCase()==='p') pause()
  })
  setInterval(()=>{ if(game?.started!=null) $('timer').textContent=clock(elapsed(game)) },250)
  setInterval(()=>{ if(game?.started!=null) checkpoint() },15000)
}
init().catch(issue)

// Read-only CSS coordinates for browser input regression tests.
export const boardLayout = () => game?.board?.getLayout()
