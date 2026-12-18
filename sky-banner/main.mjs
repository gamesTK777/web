import {create,chapters,types,at,terrainInfo,advantage,aura,moves,targets,preview,act,endTurn,cpu,distance} from './engine.mjs'
import {createTerrain} from './terrain.mjs'
import {drawUnit} from './units.mjs'
import {paint} from './board.mjs'
import {encounter} from './battle.mjs'
import {unlock,track,sfx,setAudio} from './sound.mjs'

const $=selector=>document.querySelector(selector)
const canvas=$('#map'),ctx=canvas.getContext('2d',{alpha:false}),modal=$('#modal'),play=$('#play')
const key='sky-banner.v1',captains=['lena','kai','mira']
const synopsis=[
  '星の火を奪った黒騎士が、北の水門を閉じた。二つの橋を渡り、草原に水を取り戻そう。',
  '夕日が沈む前に、南北の砦へ蒼穹の旗を掲げよう。関門の奥には、黒騎士が待つ。',
  '星を閉じ込めた最後の城。仲間の力を束ね、黒騎士の守りを破れ。'
]
const skills={lena:'隣の敵に通常の2倍の一撃',kai:'射程4・十字の範囲を一斉射撃',mira:'射程3・十字の味方を18回復',boss:'隣の敵に通常の1.5倍の一撃'}
const roles={lena:'旗の騎士',kai:'森の射手',mira:'星の巫女',boss:'敵将',sword:'槍兵に強い',horse:'剣兵に強い',pike:'騎兵に強い',archer:'射程3の遠距離攻撃'}
const chapter=n=>'第'+['一','二','三'][n]+'章'
const same=(p,q)=>!!p&&!!q&&p.x===q.x&&p.y===q.y
const btn=(name,text,cls='',disabled=false)=>`<button data-do="${name}" class="${cls}" ${disabled?'disabled':''}>${text}</button>`
const portrait=(kind)=>`<div class="portrait ${kind}" aria-hidden="true"></div>`
const read=k=>{try{return localStorage.getItem(k)}catch{return null}}
function put(k,value){try{localStorage.setItem(k,value);return true}catch{return false}}
let stored=null,s,terrain,screen,stage,chosen,ready=false,mode=null,view={},anim=null,frameId,toastId
let sound=read(key+'.sound')!=='off',speed=({'2':2,'4':4})[read(key+'.speed')]||1
const unit=id=>s.units.find(u=>u.id===id)
const free=()=>s.units.filter(u=>!u.side&&u.hp>0&&!u.done)
function readGame(){
  try{
    const data=JSON.parse(read(key))
    if(!data)return
    const {stage,turn,side,winner,units}=data
    if(!Number.isInteger(turn)||turn<1||![0,1].includes(side)||![0,1,null].includes(winner))return
    const base=create(stage,captains.map(k=>units.find(u=>u.id===k+'-troop').kind))
    for(const u of base.units){
      const v=units.find(v=>v.id===u.id)
      if(!v||v.kind!==u.kind||![v.x,v.y,v.hp,v.cd].every(Number.isInteger)||v.hp<0||v.hp>u.maxHp||
         !Number.isFinite(terrainInfo(base.map[v.y]?.[v.x])?.cost))return
      Object.assign(u,{x:v.x,y:v.y,hp:v.hp,cd:v.cd,done:!!v.done,guard:!!v.guard})
    }
    stored=Object.assign(base,{turn,side,winner,reason:String(data.reason||'')})
  }catch{notice('保存データを開けませんでした。')}
}
function save(){
  stored=JSON.parse(JSON.stringify(s))
  if(!put(key,JSON.stringify(s)))notice('自動保存できません。このページを閉じると進行が失われます。')
}
function notice(text) {
  const t=$('#toast')
  t.hidden=false;t.textContent=text;clearTimeout(toastId)
  toastId=setTimeout(()=>t.hidden=true,2700)
}
function display(id) {
  screen=id
  for (const n of ['title','brief','play'])$('#'+n).hidden=n!==id
  $('#utility').hidden=id==='play'
  window.scrollTo(0,0)
  if(id!=='play')cancelAnimationFrame(frameId)
}
function popup(title,body,controls,locked=false) {
  modal.innerHTML=`<h2>${title}</h2>${body}<div class="actions">${controls}</div>`
  modal.dataset.lock=locked?'yes':'no'
  if(!modal.open)modal.showModal()
  modal.scrollTop=0
}
modal.oncancel=e=>{if(modal.dataset.lock==='yes')e.preventDefault()}
function updateAudio(){
  setAudio(sound)
  $('#sound').textContent=sound?'♫ 音あり':'♫ 消音'
}
function title(){
  display('title');track('title')
  const desc=stored?chapter(stored.stage)+'　'+stored.title+'　'+(stored.winner===0?'勝利':stored.winner===1?'敗北':stored.turn+'ターン'):''
  $('#choices').innerHTML=(stored?btn('load','つづきから<small>'+desc+'</small>','major primary'):'')+
    btn('new','はじめから',stored?'major':'major primary')+btn('help','戦い方','major')
}
function brief(n,from=null) {
  display('brief');track('title');stage=n
  chosen=from?captains.map(k=>from.units.find(v=>v.id===k+'-troop').kind):['pike','horse','sword']
  const options=i=>['sword','pike','horse','archer'].map(k=>`<option value="${k}" ${chosen[i]===k?'selected':''}>${types[k].name}　移動${types[k].move}</option>`).join('')
  $('#brief').innerHTML=`<div class="kicker">CHAPTER　0${n+1}　✦　部隊編成</div>
    <h2>${chapters[n].title}</h2><p class="synopsis">${synopsis[n]}</p>
    <p><em>勝利条件　${chapters[n].objective}</em>　／　${chapters[n].limit}ターン以内</p>
    <div class="roster">${captains.map((k,i)=>`<div class="card">${portrait(k)}
      <h3>${types[k].name} <span>・ ${roles[k]}</span></h3>
      <div><em>${types[k].skill}</em><br><span>${skills[k]}</span></div>
      <label>傭兵 <select data-i="${i}" aria-label="${types[k].name}の傭兵">${options(i)}</select></label>
    </div>`).join('')}</div>
    <p>指揮官ごとに傭兵を選べます。<em>剣兵 → 槍兵 → 騎兵 → 剣兵</em> の順で有利。</p>
    <p class="muted">レナが倒れると敗北。出撃すると、この端末の進行を自動保存します。</p>
    <div class="entry">${btn('title','戻る')}${btn('deploy','出撃する','launch primary')}</div>`
}
$('#brief').onchange=e=>{if(e.target.matches('select')){chosen[e.target.dataset.i]=e.target.value;sfx('click')}}
function help(){
  popup('戦い方',`<div class="help">
   <h3>一手の流れ</h3><p>青い味方を選び、青いマスを押して移動先を決めます。その場なら足元を選択。赤い敵を押すと攻撃予測が出ます。攻撃前なら何度でも移動先を変えられます。</p>
   <h3>指揮官と傭兵</h3><p>自分の指揮官から縦横に合計2マス以内の傭兵は攻撃・防御が各2上昇。敵も同じです。剣は槍に、槍は騎兵に、騎兵は剣に強く、レナと黒騎士は剣扱いです。</p>
   <h3>反撃と必殺技</h3><p>通常攻撃を受けた部隊は、生き残り、射程が届けば反撃します。必殺技には反撃されません。再使用は3ターン後。ミレイは傷ついた味方をまとめて回復できます。</p>
   <h3>守りと回復</h3><p>待機でHPを5回復、防御で次の自軍ターンまで防御が5上昇。水色の回復拠点で行動を終えるとHPがさらに8回復。森は防御＋2、移動コスト2。砦は防御＋3。</p>
   <h3>勝利と記録</h3><p>敵将を倒すと勝利。第2章は味方で二つの砦に同時に乗っても勝てます。レナの戦死またはターン切れで敗北。行動確定ごとにこのブラウザに自動保存します。全3章、各章で部隊を再編できます。</p></div>`,btn('close','閉じる','primary'))
}
function menu(){
  popup('戦場メニュー','<p>'+chapter(s.stage)+'　'+s.title+'　／　'+s.turn+'ターン</p>',
    btn('close','戦場に戻る','primary')+btn('help','戦い方')+btn('sound',sound?'音を消す':'音を出す')+
    (document.fullscreenEnabled?btn('full',document.fullscreenElement?'全画面を終了':'全画面にする'):'')+
    btn('restart','この章をやり直す')+btn('title','タイトルへ戻る'))
}
function finish(){
  const win=s.winner===0,last=s.stage===2
  track(win?'victory':'defeat')
  const heading=win?(last?'全章クリア':'勝利'):'敗北'
  const text=win&&last?'星の火が空へ還り、三つの谷に朝が来た。レナたちは城の上に、蒼穹の旗を掲げた。':s.reason
  popup(heading,`<div class="result">${(win?captains:['boss']).map(portrait).join('')}</div>
    <em>${chapter(s.stage)}　${s.title}　／　${s.turn}ターン</em><p id="ending"></p>`,
    (win&&!last?btn('next','次の章へ','primary'):'')+
    btn('retry','部隊を編成して再挑戦',win?'':'primary')+btn('title','タイトルへ戻る'),true)
  $('#ending').textContent=text
}

function setReady(val){
  ready=val;play.dataset.ready=val?'yes':'no'
}
function header(){
  $('#chapter').innerHTML=`<h3>${chapter(s.stage)}　${s.title}</h3>勝利　${s.objective}`
  $('#turn').className=s.side?'enemy':''
  $('#turn').innerHTML=`${s.side?'敵軍':'自軍'}フェイズ<b>${s.turn} / ${s.limit}</b>ターン`
}
function inspect(u,where){
  const floor=s.map[where.y][where.x],tile=terrainInfo(floor)
  const buffs=u.leader&&unit(u.leader).hp>0&&distance(where,unit(u.leader))<=2
  const lead=u.leader?unit(u.leader).name+'隊 ・ '+(buffs?'指揮効果中':'指揮圏外'):roles[u.kind]
  const paired=!u.leader&&!u.side?unit(u.id+'-troop'):null
  const link=paired&&paired.hp>0?(distance(where,paired)<=2?'✦ '+paired.name+'を指揮中':paired.name+'は指揮圏外'):''
  const zone=tile.name+(tile.def?'　防御＋'+tile.def:floor==='h'?'　HP＋8':'')
  return `<div class="unit ${u.side?'red':''}">${u.leader?'<canvas width="120" height="120"></canvas>':portrait(u.kind)}
  <div><small>${u.side?'敵':'自'}軍 ・ ${lead}</small><h3>${u.name}</h3><div>HP　${u.hp} / ${u.maxHp}</div>
  <div class="hp"><i style="display:block;width:${u.hp/u.maxHp*100}%"></i></div></div></div>
  <div class="stats"><div>攻撃<b>${u.atk+(buffs?2:0)}</b></div><div>防御<b>${u.def+tile.def+(buffs?2:0)+(u.guard?5:0)}</b></div>
  <div>移動<b>${u.move}</b></div><div>射程<b>${u.range}</b></div></div>
  <div class="row muted"><span>◆ ${zone}</span><span>${u.guard?'防御中':buffs?'攻防＋2':u.done&&u.side===s.side?'行動済み':link}</span></div>`
}
function order(type=mode){return {id:view.selected,x:view.dest.x,y:view.dest.y,type,target:view.target}}
function forecast(u) {
  const r=preview(s,order())
  if(!r)return ''
  const other=unit(view.target),factor=advantage(u.kind,other.kind)
  const info=view.healing?'範囲回復':(factor>1?'兵種有利':factor<1?'兵種不利':'')+(r.effects.some(e=>e.counter)?' 反撃あり':' 反撃なし')
  const levels={}
  return `<div class="forecast"><div class="row"><em>戦闘予測</em><small>${info}</small></div>`+r.effects.map(e=>{
    const v=unit(e.id),hp=levels[e.id]??v.hp
    levels[e.id]=hp+e.delta
    return `<div class="row"><span>${e.counter?'反撃 → ':''}${v.name}</span><span>${hp} → <b class="${e.delta>0?'heal':''}">${hp+e.delta||'撃破'} (${e.delta>0?'+':''}${e.delta})</b></span></div>`
  }).join('')+'</div>'
}
function skillDetail(u){
  return u.skill?`<div><em>✦ ${u.skill}</em> ${u.cd?'あと'+u.cd+'ターン':''}<br><span class="muted">${skills[u.kind]}</span></div>`:`<span class="lead">${roles[u.kind]}</span>`
}
function squadButtons(){
  const army=$('#army')
  function chip(id){
    const u=unit(id),active=id===view.selected
    const art=u.leader?`<canvas id="chip-${id}" width="94" height="94"></canvas>`:portrait(id)
    const hp=u.hp?'HP '+u.hp+(aura(s,id)?' ✦':''):'撤退'
    return btn('unit-'+id,art+`<span>${u.name}<br><b>${hp}</b></span>`,!u.hp?'retired':active?'marked':u.done?'spent':'',!ready||!u.hp)
  }
  army.innerHTML='<small>自軍部隊　✦ 指揮効果中</small>'+captains.map(id=>
    `<div class="pair">${chip(id)}${chip(id+'-troop')}</div>`).join('')
  for(const k of captains)drawUnit($('#chip-'+k+'-troop').getContext('2d'),unit(k+'-troop'),47,86,79,0)
}
function update() {
  const u=unit(view.selected),p=view.dest||u,count=free().length
  let body=u?inspect(u,p):''
  const hint=text=>`<p class="hint">${text}</p>`
  if(!ready){
    body+=hint(s.winner!==null?'戦いが終わりました':s.side?'敵軍が行動中…':'部隊が行動中…')
  }else if(!u){
    body+=`<p class="heading">${count?'部隊を選択':'全員が行動済みです'}</p>`+hint(count?'青い台座の味方を選んでください。':'ターン終了で敵軍の行動へ進みます。')
  }else if(u.side||u.done){
    body+=skillDetail(u)+hint(u.side?'赤いマスは敵の移動範囲です。青い味方を選んで指示しましょう。':'この部隊は行動済みです。')+btn('cancel','選択を解除')
  }else if(!view.dest){
    const tip=s.stage===0&&s.turn===1&&u.id==='lena'?'橋の上の青いマスを選び、槍兵に蒼天斬を放とう。':'青いマスで移動先を選択。動かない場合は自分の足元を選びます。'
    body+=skillDetail(u)+hint(tip)+btn('stay','この場で行動')
  }else if(mode){
    body+=view.target?forecast(u):hint(view.healing?'緑の印の味方を選んでください。':'赤い印の敵を選んでください。')
    body+=btn('confirm',mode==='skill'?u.skill+'を発動':'攻撃する','primary',!view.target)+btn('back','命令を選び直す')
  }else{
    const can=targets(s,u.id,p.x,p.y).length,sk=targets(s,u.id,p.x,p.y,'skill').length
    body+=hint(can?'敵を選ぶか、命令を選択してください。':sk?'必殺技を使えます。':'攻撃できる相手がいません。')
    body+=`<div class="grid">${btn('attack','攻撃',can?'primary':'',!can)}
      ${u.skill?btn('skill',u.skill+(u.cd?' 残'+u.cd:''),sk?'primary':'',!sk):''}
      ${btn('guard','防御 ＋5')+btn('wait','待機 HP＋5',u.skill?'':'wide')+btn('cancel','移動をやめる','wide')}</div>`
  }
  $('#info').innerHTML=body
  if(u?.leader)drawUnit($('#info canvas').getContext('2d'),u,60,106,96,0)
  $('#orders').innerHTML=ready?btn('cycle','次の部隊 ・ '+count,'',!count)+btn('end','ターン終了',count?'':'primary'):''
  squadButtons()
  $('aside').scrollTop=0
  $('[data-do=menu]').disabled=!ready
}

function select(id=null){
  mode=null
  const u=unit(id)
  view={selected:id,moves:u&&(u.side||!u.done)?moves(s,u.id):[],dest:null,targets:[],target:null}
  $('#tag').hidden=true;update()
}
function choose(p){
  const id=view.selected
  mode=null
  view.dest={x:p.x,y:p.y};view.moves=[];view.target=null;view.healing=false
  view.targets=targets(s,id,p.x,p.y)
  update()
}
function aim(type,id){
  const {selected,dest}=view
  mode=type
  view.healing=type==='skill'&&selected==='mira'
  view.targets=targets(s,selected,dest.x,dest.y,mode)
  view.target=id||(view.targets.length===1?view.targets[0]:null)
  update()
}
function tileFromEvent(e){
  const b=canvas.getBoundingClientRect(),x=(e.clientX-b.x)/b.width*1320,y=(e.clientY-b.y)/b.height*840
  const pt=terrain.pick(x,y)
  if(pt&&at(s,pt.x,pt.y))return pt
  for(const u of s.units){
    if(u.hp<=0)continue
    const cell=view.selected===u.id&&view.dest?view.dest:u
    const a=terrain.point(cell.x,cell.y)
    if(Math.abs(a.x-x)<28&&a.y-y>0&&a.y-y<51)return {x:cell.x,y:cell.y}
  }
  return pt
}
canvas.onpointermove=e=>{
  if(!ready||e.pointerType==='touch')return
  const p=tileFromEvent(e);view.hover=p
  $('#tag').hidden=!p
  if(p){
    const code=s.map[p.y][p.x],t=terrainInfo(code)
    let u=at(s,p.x,p.y)
    if(same(p,view.dest))u=unit(view.selected)
    else if(view.dest&&u?.id===view.selected)u=null
    $('#tag').textContent=(u?u.name+'　HP '+u.hp+'　／　':'')+t.name+
      (t.def?'　防御＋'+t.def:code==='h'?'　HP＋8':!isFinite(t.cost)?'　進入不可':'')
  }
}
canvas.onpointerleave=()=>{view.hover=null;$('#tag').hidden=true}
canvas.onclick=e=>{
  if(!ready||modal.open)return
  const p=tileFromEvent(e)
  if(!p)return
  sfx('click')
  const u=unit(view.selected)
  let other=at(s,p.x,p.y)
  if(view.dest&&same(view.dest,p))other=u
  else if(view.dest&&other===u)other=null
  if(mode&&other&&view.targets.includes(other.id))return aim(mode,other.id)
  if(u&&!u.side&&!u.done){
    if(!other||other===u){
      if(moves(s,u.id).some(m=>same(m,p)))return choose(p)
      return notice('移動できないマスです')
    }
    if(other.side){
      if(view.dest&&targets(s,u.id,view.dest.x,view.dest.y).includes(other.id))return aim('attack',other.id)
      if(!view.dest){
        const near=view.moves.filter(m=>targets(s,u.id,m.x,m.y).includes(other.id)).sort((a,b)=>distance(a,u)-distance(b,u))
        if(near.length){choose(near[0]);return aim('attack',other.id)}
      }
    }
  }
  select(other?.id)
}

function drawPhase(p){
  ctx.save()
  ctx.globalAlpha=Math.min(1,p*5,(1-p)*5)
  const color=s.side?'#fc9c83':'#85dfff'
  const fill=ctx.createLinearGradient(0,0,1320,0)
  ;['#07112200','#08142afb','#07112200'].forEach((v,i)=>fill.addColorStop(i*.5,v))
  ctx.fillStyle=fill;ctx.fillRect(0,327,1320,183)
  ctx.fillStyle=color;ctx.fillRect(310,327,700,2);ctx.fillRect(310,508,700,2)
  ctx.textAlign='center';ctx.font='27px Georgia';ctx.fillText('T U R N    '+s.turn,660,381)
  ctx.fillStyle='#fff7dd';ctx.font='63px Flag,serif';ctx.fillText(s.side?'敵 軍 フ ェ イ ズ':'自 軍 フ ェ イ ズ',660,469)
  ctx.restore()
}
function frame(now){
  if(screen!=='play')return
  const a=anim
  const p=a?Math.min(1,Math.max(0,(now-a.start)/a.ms)):0
  if(a?.type==='battle')a.focus.render(ctx,p*a.focus.duration/1000)
  else{
    if(view.walk)view.walk.progress=p
    if(view.result)view.result.progress=p
    paint(ctx,terrain,s,now/1000,view)
    if(a?.type==='phase')drawPhase(p)
  }
  frameId=requestAnimationFrame(frame)
  if(a&&p===1){anim=null;a.resolve()}
}
function show(type,ms,focus=null){
  return new Promise(resolve=>{
    anim={type,start:performance.now(),ms:ms/speed,resolve,focus}
  })
}
function speedLabel(){ $('#speed').textContent=speed===4?'演出 省略':'演出 ×'+speed }
function skip(){if(anim?.type==='battle'){anim.resolve();anim=null}}
async function execute(o){
  const result=preview(s,o)
  if(!result)throw Error('確定できない行動')
  setReady(false);mode=null;$('#tag').hidden=true
  const u=unit(o.id),steps=result.path.length-1
  view={selected:o.id,target:o.target,healing:o.id==='mira'&&o.type==='skill'}
  update()
  if(steps){
    sfx('walk');view.walk={id:o.id,path:result.path,progress:0}
    await show('walk',steps*110+70)
  }else if(s.side)await show('focus',240)
  view.walk=null;view.dest=o
  if(o.target&&speed!==4){
    const focus=encounter(s,o,result)
    $('#skip').hidden=false
    await show('battle',focus.duration,focus)
    $('#skip').hidden=true
  }else if(o.target)sfx(view.healing?'heal':'hit')
  else if(o.type==='wait'&&result.effects.length)sfx('heal')
  act(s,o);save()
  view={result:{effects:result.effects,progress:0}}
  await show('result',result.effects.length?620:145)
  view={}
  if(s.winner!==null){update();finish();return}
  if(!s.side){setReady(true);select(free()[0]?.id)}
}
async function phase(){
  setReady(false);view={};mode=null;$('#tag').hidden=true
  header();update()
  if(s.winner!==null)return finish()
  track(s.side?'enemy':'field');sfx('phase')
  await show('phase',830)
  if(!s.side){
    setReady(true);select(free()[0]?.id)
    return
  }
  while(s.winner===null){
    const o=cpu(s)
    if(!o){endTurn(s);save();return phase()}
    await execute(o)
  }
}
function deploy(data){
  display('play');s=data;setReady(false)
  terrain=createTerrain(s.map,s.stage)
  save();speedLabel()
  cancelAnimationFrame(frameId);frameId=requestAnimationFrame(frame)
  return phase()
}
async function action(name){
  if(name==='sound'){
    sound=!sound;put(key+'.sound',sound?'on':'off');updateAudio()
    if(modal.open)menu()
    return
  }
  if(name==='full'){
    try{
      if(document.fullscreenElement)await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    }catch{notice('このブラウザは全画面に対応していません')}
    return
  }
  if(modal.open){modal.close();modal.replaceChildren()}
  switch(name){
    case 'new':
      return stored?popup('はじめから','<p>第1章へ進みます。出撃すると、今の記録は上書きされます。</p>',btn('start','編成へ進む','primary')+btn('close','戻る')):brief(0)
    case 'start':return brief(0)
    case 'title':return title()
    case 'load':return deploy(JSON.parse(JSON.stringify(stored)))
    case 'deploy':return deploy(create(stage,chosen))
    case 'next':return brief(s.stage+1,s)
    case 'retry':return brief(s.stage,s)
    case 'help':return help()
    case 'restart':return popup('この章をやり直す','<p>再出撃すると、この章の進行がリセットされます。</p>',btn('retry','編成へ進む','primary')+btn('close','戻る'))
    case 'menu':return menu()
    case 'speed':
      speed=speed===1?2:speed===2?4:1;put(key+'.speed',String(speed));speedLabel()
      if(speed===4)skip()
      return
    case 'skip':return skip()
    case 'close':return
  }
  if(!ready||screen!=='play')return
  if(name.startsWith('unit-'))return select(name.slice(5))
  switch(name){
    case 'cycle':{
      const list=free()
      return select(list[(list.findIndex(v=>v.id===view.selected)+1)%list.length]?.id)
    }
    case 'cancel':return select(view.dest?view.selected:null)
    case 'stay':return choose(unit(view.selected))
    case 'back':return choose(view.dest)
    case 'attack':case 'skill':return aim(name)
    case 'guard':case 'wait':return execute(order(name))
    case 'confirm':return execute(order())
    case 'end':
      if(free().length)return popup('ターンを終了',`<p>まだ${free().length}部隊が行動できます。<br>敵軍に手番を渡しますか？</p>`,btn('pass','終了する','primary')+btn('close','戻る'))
      return action('pass')
    case 'pass':endTurn(s);save();return phase()
  }
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-do]')
  if(!b||b.disabled)return
  unlock();sfx('click')
  action(b.dataset.do).catch(error=>{
    console.error(error)
    popup('進行を中断しました','<p>タイトルの「つづきから」で直前の記録を開けます。</p>',btn('title','タイトルへ戻る'),true)
  })
})
document.addEventListener('keydown',e=>{
  if(modal.open||e.key!=='Escape')return
  if(anim?.type==='battle')return skip()
  if(screen==='brief')return title()
  if(screen!=='play'||!ready)return
  if(mode)choose(view.dest)
  else if(view.dest)select(view.selected)
  else menu()
})
document.addEventListener('fullscreenchange',()=>$('#full').textContent=document.fullscreenElement?'縮小':'⛶ 全画面')
$('#full').hidden=!document.fullscreenEnabled
for(let i=0;i<56;i++){
  const mote=document.createElement('i')
  mote.style.cssText=`top:${i*43%95+9}%;left:${i*57%107-8}%;animation-delay:-${i*1.78}s;animation-duration:${6+(i*13)%8}s`
  $('#motes').append(mote)
}
readGame();updateAudio();title()
