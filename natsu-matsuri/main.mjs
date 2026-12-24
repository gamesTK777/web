import {makeRally} from './rally.mjs?v=11'
import {openCounter} from './kitchen/counter.mjs?v=9'
import {tako,yaki} from './kitchen/hot.mjs?v=11'
import {cotton,banana} from './kitchen/sweets.mjs?v=11'
import {ice,drink} from './kitchen/cold.mjs?v=11'
import {createCooking} from './kitchen/service.mjs?v=11'
import {loadEntry,updateEntry} from './kitchen/notebook.mjs?v=8'
import {readAlbum,medal,register,maximum} from './album.mjs?v=7'
import {booths,lookup,minimum,reason,pay,finish,timeBonus,newTrip} from './festival.mjs'
import {createGame,rules} from './games.mjs?v=12'
import {courses,trials,records,countWins,record,hosts,comment} from './games/challenges.mjs?v=10'
import {createFood,foods} from './food.mjs?v=8'
import {createShow,shows} from './show.mjs?v=13'
import {unlock,setAudio,sfx,ambience,prepareSong,songState,switchSong,danceTime,resumeDance} from './sound.mjs?v=13'
import {chart,selection,songs,selectTrack,rotation,nextSong} from './rhythm.mjs?v=13'

const $=q=>document.querySelector(q), hud=$('#hud'), map=$('#world'), pad=$('#stick')
const layer=$('#layer'), card=$('#card'), canvas=$('#activity'), ctx=canvas.getContext('2d')
const info={...rules,...foods,...shows}
const read=k=>{try{return localStorage.getItem('yoi.'+k)}catch{return null}}
function store(k,v){try{localStorage.setItem('yoi.'+k,v);return true}catch{return false}}
selectTrack(read('bonSong'))
const album=readAlbum(read('album'),booths,info)
let canSave=true
const savedAxes=read('reverseAxes')||''
const reverse={x:savedAxes.includes('x'),y:savedAxes.includes('y')}
const num=x=>x.toLocaleString('ja-JP')
const stamp=t=>[Math.floor(t/60),Math.floor(t)%60].map(x=>String(x).padStart(2,'0')).join(':')
const button=(id,text,hot=false,off=false)=>`<button id="${id}" class="${hot?'main-btn':'minor'}" ${off?'disabled':''}>${text}</button>`
const action=(...items)=>'<div class="actions">'+items.join('')+'</div>'
const coarse=matchMedia('(pointer: coarse)')
let lastDance
let world,loading,trip,from,near,mode='title',attraction,session,started,elapsed=0,hiddenAt,restSince
let sound=read('sound')!=='off',best=Number(read('best'))||0,ended=false,previous=0
let pid=null,look=null,active=null,dx=0,dz=0
const keys=new Set()
function updateSound(){
  setAudio(sound&&!document.hidden)
  $('#cookingSound use').setAttribute('href',sound?'#audio':'#muted')
  $('#cookingSound').setAttribute('aria-label',sound?'音を消す':'音を出す')
  $('#audioBtn use').setAttribute('href',sound?'#audio':'#muted')
  $('#audioBtn').setAttribute('aria-label',sound?'音を消す':'音を出す')
}
let settleTimer
function panel(cls,title,content,caption=''){
  clearControls()
  // Let the final taps of a rapid-fire action land before enabling the receipt.
  // Only the result sheet is inert; the festival clock continues as usual.
  clearTimeout(settleTimer)
  card.inert=/(^|\s)(result|dishResult|orderResult)(\s|$)/.test(cls)
  if(card.inert)settleTimer=setTimeout(()=>{card.inert=false},270)
  $('#field').hidden=true
  layer.hidden=false;card.className=cls
  layer.classList.toggle('live',card.classList.contains('welcome')&&!!world)
  card.innerHTML=`<div class="eyebrow">${caption}</div><h2 id="heading">${title}</h2>`+content
  card.scrollTop=0;layer.scrollTop=0
  if(card.classList.contains('directory'))card.querySelector('.dir-top').prepend($('#heading'))
}
const turnButton=$('#turnGame'),tall=matchMedia('(orientation:portrait) and (max-width:900px)')
let wide=false
function turnBoard(enabled){
  wide=enabled&&tall.matches
  document.body.classList.toggle('wideBoard',wide)
  turnButton.setAttribute('aria-pressed',String(wide))
  turnButton.setAttribute('aria-label',wide?'縦向きに戻す':'横向きにして拡大')
}
function change(name){
  if(wide)turnBoard(false)
  mode=name;document.body.dataset.screen=name
  document.body.classList.toggle('fallback',!world)
  $('#field').hidden=name!=='field'
  $('#stall').hidden=name!=='event'
  $('#liveTip').hidden=name!=='event'
  if(name==='event')hint('','')
  hud.hidden=name==='title'||!trip
  $('#kitchenNav').hidden=true
  document.body.classList.remove('cooking','servingOrder','playing','dancing')
  layer.hidden=true;card.replaceChildren()
  layer.classList.remove('live');$('#stall').classList.remove('live')
  clearControls()
}
function status(){
  $('#yen').textContent=num(trip.yen)
  const life=$('#energy')
  life.dataset.val=trip.energy
  life.setAttribute('aria-label',trip.energy+' / 3')
  life.innerHTML=[0,1,2].map(i=>'<i class="'+(trip.energy>=i+1?'full':trip.energy>i?'half':'')+'">♥</i>').join('')
  $('#pts').textContent=num(trip.points)
  $('#rest').hidden=trip.energy>=.5
  $('#trail').hidden=trip.energy===0
}
function title(){
  change('title')
  trip=null;ended=false;ambience(0);setAudio(false)
  $('#souvenirs b').textContent=postcards.total()+' / 4'
  $('#best').textContent=best?'自己ベスト　'+num(best)+' pt':''
  $('#start').textContent='お祭りへ行く　›';$('#start').disabled=false
}
async function start(goDance=false){
  if(loading)return
  if(sound)prepareSong()
  loading=true;$('#start').disabled=true;$('#start').textContent='提灯を灯しています…'
  try{
    if(!world){
      const [,module]=await Promise.all([document.fonts.load('32px Matsuri'),import('./world.mjs?v=13')])
      world=await module.createWorld(map)
    }
    world.reset();world.render()
  }catch(e){
    console.error('会場を案内図に切り替えます',e)
    world=null
  }
  loading=false;ended=false;near=null;trip=newTrip();elapsed=0;from=performance.now()
  $('#time').textContent='00:00'
  status();updateSound();sfx('bell');returnField()
  if(goDance)visit('bon')
}
function returnField(){
  change('field')
  postcards.suggestion()
  near=null;$('#visit').hidden=true
  $('#tip').textContent=coarse.matches?'左の丸で移動 ・ ドラッグで見回す\n屋台をタップすると入店':'WASD・矢印で移動　／　ドラッグで見回す　／　屋台をクリック'
  if(!world)directory()
}
function help(){
  panel('','遊び方',`<div class="instructions"><p><em>所持金2,000円、体力はハート3個。</em><br>屋台を選んで遊び、ポイントを集めよう。残金が100円を下回ると、最後の体験が終わった時点で集計します。</p>
    <p>左下の丸かWASD・矢印キーで歩き、画面をドラッグして見回します。右上のメニューの「操作設定」で左右・上下の視点移動を別々に反転できます。道をタップして移動したり、屋台を直接選んだりできます。スマホの縦画面では、遊びと手作り料理の「横向きにして拡大」を押すと、画面の向きを固定したまま大きく遊べます。「会場案内」からは全店へひとっ飛び。</p>
    <p><em>お腹がすいたら</em><br>料理を作り、3口食べると体力が回復します。「店主におまかせ」では手伝うほど調理が早くなります。体力ゼロのときは無料で15秒休んでハートを1個戻せます。</p>
    <p><em>絵はがき集め</em><br>お祭りで4か所を体験するごとに、その組の絵はがきが完成します。左上の封筒から次の店を選べます。訪問は別の日に分けても大丈夫。4か所とも名人になったら金の絵はがきに！ タイトルの「絵はがき」で見返したり、画像を保存したりできます。</p>
    <p><em>屋台で遊ぶ</em><br>タイトルから遊びの8店に無料で挑戦できます。「お手軽」「腕試し」「達人」で仕掛けと目標が変わります。目標点に届くと星を獲得！ 会場と無料練習のベストは共通です。練習ではお祭りの得点や縁日手帖の記録は変わりません。</p>
    <p><em>屋台で料理</em><br>タイトルから6品を無料で練習できます。工程ごとの平均点で採点し、80点以上で名人です。練習や「屋台のおしごと」は所持金・体力・縁日手帖の訪問数に影響しません。</p><p><em>屋台のおしごと</em><br>「屋台で料理」や会場の食べ物屋台から注文を選び、指定の味や飾りと目標点を両方満たしたら成功。完成した料理をタップして手渡そう。注文を1・6・12・18件達成すると新しいお盆が使えるようになります。</p>
    <p><em>やぐらと川辺</em><br>盆踊りでは「夏灯り」「川風サイダー」「花火ダッシュ」の順で3曲が繰り返し流れます。歌入りの「宵まつり音頭」も単独で選べます。曲を選び、太鼓と輪が重なるときにタップかスペースキーで手拍子。水色の玉は間を空けずに続けて叩こう。花火は金の輪が重なる瞬間、花の中心をタップ。どちらも何度でも無料で楽しめます。ポイントが入るのはそれぞれ初回だけです。</p>
    <p><em>縁日手帖</em><br>会場案内から開くと、訪れた屋台の写真と自己ベストを見返せます。全16か所の名人を目指そう。</p>
    <p><em>時間ボーナス</em><br>入場から終了までが短いほど、最大1,200ポイントが加わります。メニューを見ている時間や調理時間も含まれます。</p></div>`+button('cancel','閉じる',true),'宵まつり')
}
function options(){
  panel('','ひといき',`<div class="option">
   ${button('cancel','会場に戻る',true)+button('guideBtn','会場案内')+button('book','縁日手帖')+'<button class="minor" data-post="">絵はがき集め</button>'+button('jobs','屋台のおしごと')+button('controls','操作設定')+button('more','遊び方')+
   button('mute',sound?'音を消す':'音を出す')+(document.fullscreenEnabled?button('fullBtn',document.fullscreenElement?'全画面を終了':'全画面にする'):'')+
   button('exit','タイトルへ')}</div><p class="detail">メニュー中も時計は進みます。</p>`,'宵まつり')
}
function controls(){
  const row=(axis,label)=>`<div class="axis" role="group" aria-label="${label}の視点">
    <strong>${label}</strong>
    <button id="${axis}Normal" data-axis="${axis}" data-dir="normal">通常</button>
    <button id="${axis}Reverse" data-axis="${axis}" data-dir="reverse">反転</button>
    <span id="${axis}Example" aria-live="polite"></span></div>`
  panel('controls','操作設定',row('x','左右')+row('y','上下')+
    '<p class="detail" id="saveNote" role="status">変更はこのブラウザに自動保存されます。</p>'+
    action(button('resetLook','初期値に戻す'),button('cancel',mode==='title'?'閉じる':'会場に戻る',true)),'ドラッグで見回す方向')
  showDirections()
  card.querySelector('[aria-pressed=true]').focus({preventScroll:true})
}
function showDirections(){
  for(const axis of ['x','y']){
    $('#'+axis+'Normal').setAttribute('aria-pressed',String(!reverse[axis]))
    $('#'+axis+'Reverse').setAttribute('aria-pressed',String(reverse[axis]))
  }
  $('#xExample').textContent='右にドラッグ　→　'+(reverse.x?'左':'右')+'を向く'
  $('#yExample').textContent='上にドラッグ　→　'+(reverse.y?'下':'上')+'を向く'
}
function setDirection(axis,inverted){
  if(axis)reverse[axis]=inverted
  else reverse.x=reverse.y=false
  showDirections()
  const saved=store('reverseAxes',(reverse.x?'x':'')+(reverse.y?'y':''))
  $('#saveNote').textContent=saved?'このブラウザに保存しました。':'保存できないため、今回はこのページでのみ有効です。'
}
function photo(b){
  if(b.kind!=='show')return '<div class="photo" style="background:center/cover url(art/'+(b.kind==='food'?'kitchen':'play')+'/'+b.id+'.webp)"></div>'
  const style='background-image:url(art/'+b.photo+'.webp?v=7);background-position:center '+b.row*100/3+'%'
  return '<div class="photo" style="'+style+'"></div>'
}
function benefit(b){
  if(b.kind==='game')return '体力 −'+(-b.energy)+'　最大'+info[b.id].max+'pt'
  if(b.kind==='food')return '体力 ＋'+b.energy+'　手作り '+recipes[b.id].steps.length+'工程'
  return trip.visits[b.id]?'体験済み ・ もう一度見る':'初回 最大'+info[b.id].max+'pt'
}
function seal(rank){
  return '<i class="seal level'+rank+'">'+['未訪','参加','上手','名人'][rank]+'</i>'
}
function recordText(b,n){
  return b.kind==='food'?'お手伝い '+n+' / '+maximum(b,info):num(n)+' pt'
}
function albumGrade(b,score){
  const paid=journal[b.id]?.paid
  const helper=medal(score,maximum(b,info))
  return paid==null?helper:Math.max(helper,medal(paid,100))
}
function collection(){
  const count=Object.keys(album).length
  let masters=0
  const entries=booths.map(b=>{
    const score=album[b.id],rank=albumGrade(b,score)
    const paid=journal[b.id]?.paid
    if(rank===3)masters++
    return `<button data-place="${b.id}" class="memory ${rank?'':'unseen'}">
      ${photo(b)}${seal(rank)}
      <strong>${b.name}</strong><small>${paid!=null?'手作り '+paid+' 点'+(score?' ・ 手伝い '+score+'/'+maximum(b,info):''):rank?recordText(b,score):'これから'}</small></button>`
  })
  const title=masters===16?'全店名人！':count===16?'全店制覇！':'お祭りの記録'
  panel('directory album','縁日手帖',`<div class="dir-top">${button('guideBtn','会場案内')}${button('cancel','閉じる')}</div>
    <div class="collection"><b>${title}</b>　訪問 ${count} / 16　名人 ${masters}</div>
    <p class="detail">最高得点が満点の半分で「上手」、8割で「名人」。食べ物は手作りの点数とお手伝いの成功率のうち、高い方で判定します。</p>
    <div class="memories">${entries.join('')}</div>
    <p class="detail">写真を選んでお店へ　／　${canSave?'記録はこのブラウザに残ります。':'保存できないため今回はこのページ内だけの記録です。'}</p>`)
}
function award(b,record){
  const {first,high,best}=record
  const rank=albumGrade(b,best)
  const note=first?'手帖に初めての一枚！':high?'自己ベスト更新！':'自己ベスト'
  return `<div class="award">${photo(b)}<span>${note}<b>${recordText(b,best)}</b></span>${seal(rank)}</div>`+postcards.reward(b,first)
}
function directory(){
  const places=booths.map(b=>{
    const why=reason(trip,b)
    return `<button data-place="${b.id}" data-available="${!why}" class="place ${b.kind} ${trip.visits[b.id]?'visited':''}">
    ${photo(b)}<span>${b.name}<small>${why?'<em>'+why.replace('です','')+'</em>':benefit(b)}</small></span><b>${b.cost?b.cost+'円':'無料'}</b></button>`
  })
  panel('directory planner','会場案内',`<div class="dir-top">${button('book','縁日手帖 '+Object.keys(album).length)}${button(world?'cancel':'menuBtn',world?'閉じる':'メニュー')}</div>
    ${world?'':'<p>3D表示が使えないため、案内図から遊べます。3DはWebGL 2に対応したブラウザでお試しください。</p>'}
    <div class="categories" role="group" aria-label="屋台を絞り込む">${['全部','遊び','食べ物','催し','今行ける'].map((x,i)=>`<button data-filter="${i}" aria-pressed="${!i}">${x}</button>`).join('')}</div>
    ${trip.energy===0?button('sit','無料で15秒休憩　体力 ＋1'):''}
    <div class="list">${places.join('')}</div><p class="detail">お店を選ぶと移動　／　✓ は今夜の訪問先</p>`)
}
function filterDirectory(tab){
  const type=['','game','food','show','available'][tab.dataset.filter]
  for(const b of card.querySelectorAll('[data-filter]'))b.setAttribute('aria-pressed',String(b===tab))
  for(const place of card.querySelectorAll('.place'))place.hidden=type==='available'?place.dataset.available!=='true':!!type&&!place.classList.contains(type)
  card.scrollTop=0
}
const recipes={tako,yaki,ice,cotton,banana,drink}
// Give one actionable suggestion for the weakest step of this particular dish.
const advice={
  tako:['生地の目盛りが緑の間に離すと、同じ大きさにそろうよ。','タコは穴の真ん中を通るように、横になぞってみよう。','左上から順に焼けるよ。緑の「返す！」が合図。','列の真ん中をまっすぐ通るとソースがきれいにかかるよ。'],
  yaki:['材料の真上にある丸を目がけて運ぼう。','ヘラを横に大きく滑らせると、全体に火が通るよ。','麺は下から上へ、大きくすばやく返そう。','麺の真ん中を通って、上下の列にソースを引こう。','薬味の目盛りが緑に入ったら離そう。'],
  cotton:['ザラメの量は緑の目盛りを目安にしてね。','釜の点線に沿って、同じ向きのまま2周しよう。','左右とも緑で止めると、大きさのそろった耳になるよ。'],
  banana:['先端から根元まで一気にむくときれいだよ。','串の先を真ん中に合わせて、まっすぐ深く刺そう。','チョコの深さが緑の位置に来たら引き上げよう。','バナナの先から根元まで、すき間なく飾ろう。'],
  ice:['途中で逆に回さず、同じ向きに回し続けよう。','氷の左端から右端まで塗ると、味がよく染みるよ。','左から右へ、星を5つとも通ってみよう。'],
  drink:['ビンの真ん中をつかんで、まっすぐ引き上げよう。','赤い封は真横に引こう。','ポンと開いても、泡が落ち着くまでは押したまま！','下の方を押すとゆっくり注げるよ。金の線で離そう。']
}
const dishes=booths.filter(b=>b.kind==='food')
const journal=Object.fromEntries(dishes.map(b=>[b.id,loadEntry(read('chef.'+b.id))]))
let cooking=null
const shop=openCounter({read,store,panel,sfx,inField:()=>!!trip,
  enter:()=>trip?change('jobs'):title(),menu:()=>trip?returnField():kitchenMenu(),
  play:o=>beginCooking(lookup(o.id),true,o)})
const postcards=makeRally({album,grade:albumGrade,read,store,go:visit,reset:clearControls,
  tripNow:()=>trip&&!ended&&!session?trip:null})
function kitchenMenu(){
  title()
  const menu=dishes.map(({id,name})=>{
    const {thumb,best}=journal[id]
    return `<button class="dish" data-recipe="${id}">
      <img src="${thumb||'art/kitchen/'+id+'.webp?v=9'}" alt="">
      <strong>${name}</strong><small>${best===null?recipes[id].steps.length+' 工程':'ベスト '+best+' 点'}</small>
    </button>`
  }).join('')
  panel('directory kitchenMenu','屋台で料理',`<div class="dir-top">${button('cancel','閉じる')}</div>
    ${shop.banner()}
    <div class="recipes">${menu}</div>
    <div class="menuFoot"><span>好きな料理を選んで無料で練習</span>${shop.palette()}</div>`)
}
function cookingResult(b,dish,practice){
  const {score,grades,shot}=dish
  const previous=journal[b.id],entry=updateEntry(previous,dish,practice)
  journal[b.id]=entry
  const saved=store('chef.'+b.id,JSON.stringify(entry))
  const mark=medal(score,100)
  const heading=score===100?'満点の一皿！':score>=80?'屋台の名人！':score>=50?'おいしくできた！':'最後まで作れたね！'
  const rows=grades.map(row=>`<li><b>${row.label}</b><span>${row.comment}</span><strong>${row.score}点</strong></li>`).join('')
  const weakest=grades.reduce((a,row,i)=>row.score<grades[a].score?i:a,0)
  const tip=score===100?'':'<div class="chefTip"><b>店主のコツ</b> '+advice[b.id][weakest]+'</div>'
  const first=album[b.id]===undefined
  const result=practice?null:finish(trip,b,0)
  if(result){
    // Keep older assistance stamps independently of the new 100-point scale.
    register(album,b,info,0)
    canSave=store('album',JSON.stringify(album))
    status()
  }
  const caption=previous.best!==null&&score>previous.best?'自己ベスト更新！':heading
  const memory=`<div class="dishAward"><img src="${shot.thumb}" alt="自分で作った${b.name}"><div>${caption}<strong>${score}<small> / 100 点</small></strong>
    <a download="宵まつり-${b.name}.jpg" href="${shot.card}">記念写真を保存</a></div>${seal(mark)}</div>`+(result?postcards.reward(b,first):'')
  const warning=saved&&(practice||canSave)?'':'<p class="warning">端末に記録を保存できませんでした。</p>'
  sfx('win')
  if(result?.ended)return summary(b.name+'　体力 ＋'+result.recovery,memory+tip+warning)
  change('result')
  const back=trip?button('leave','会場に戻る'):button('otherDish','ほかの料理')
  const next=practice?button('makeAgain','もう一度作る',true):button('guideBtn','会場案内',true)
  panel('result dishResult',b.name,`${memory}<ul class="ratings">${rows}</ul>${tip}
    <p class="detail">${practice?'練習の記録　／　ベスト '+entry.best+' 点':'体力 ＋'+result.recovery+'　残り '+num(trip.yen)+'円　／　体力 '+trip.energy+' / 3'}</p>
    ${warning}${action(back,next)}`,'ごちそうさま！')
}
function beginCooking(b,practice,order=null){
  if(session||!b||b.kind!=='food'||!practice&&(!trip||!pay(trip,b)))return
  attraction=b
  change('event')
  if(trip)status()
  updateSound()
  cooking={practice,paused:false,order}
  $('#stallName').textContent=b.name
  $('#playTip').textContent=recipes[b.id].how
  document.body.classList.add('cooking')
  if(order){
    document.body.classList.add('servingOrder')
    $('#playTip').textContent=order.tip
    $('#stallName').textContent=order.short+'　／　'+order.goal+'点以上'
  }
  if(!trip){
    $('#kitchenNav').hidden=false
    if(order){
      $('#kitchenNav strong').innerHTML=shop.portrait(order)+'<span>'+order.short+'<small>'+order.guest+'の注文　'+order.goal+'点以上</small></span>'
    }else $('#kitchenNav strong').textContent=b.name+'　練習'
  }
  const thisSession=createCooking(b.id,recipes[b.id],{sfx,hint,name:b.name,order,tray:shop.tray,finish:dish=>{
    if(session!==thisSession)return
    session=null;cooking=null
    if(order){change('result');shop.report(order,dish)}
    else cookingResult(b,dish,practice)
  }})
  session=thisSession
  started=performance.now()
  session.draw(ctx,0)
}
function pauseCooking(){
  if(!cooking||cooking.paused)return
  cooking.paused=true
  cooking.at=performance.now()
  panel('cookingPause',attraction.name,`${cooking.order?shop.ticket(cooking.order)+'<p>'+cooking.order.tip+'</p>':''}<p>${recipes[attraction.id].how}</p>
    <div class="option">${button('resumeCooking','調理を続ける',true)}
    ${button('soundInKitchen',sound?'音を消す':'音を出す')}
    ${cooking.practice?button('endPractice',cooking.order?'注文に戻る':'練習をやめる'):button('switchToChef','店主に作り直してもらう')}</div>
    ${cooking.practice?trip?'<p class="detail">お祭りの時計は進みます。</p>':'':'<p class="detail">店主に頼んでも追加料金はかかりません。<br>調理を止めてもお祭りの時計は進みます。</p>'}`,'調理を中断中')
}
function resumeCooking(){
  if(!cooking?.paused)return
  started+=performance.now()-cooking.at
  cooking.paused=false;layer.hidden=true;card.replaceChildren()
  updateSound()
}
function retire(){
  if(!cooking?.paused)return
  const {practice,order}=cooking
  session.dispose();session=null;cooking=null
  if(order)return shop.select(order)
  if(!practice)return begin(true)
  if(trip)returnField()
  else kitchenMenu()
}
function hint(text,count){
  const live=$('#liveTip')
  if(live.firstChild.textContent!==text)live.firstChild.textContent=text
  if(live.lastChild.textContent!==count){
    live.lastChild.textContent=count
    if(cooking&&count==='できあがり！')$('#playTip').textContent=cooking.order?'ひと皿できあがり！　タップしてお客さんに渡そう。':'3口でごちそうさま！　食べ終わったら、記念写真を保存できるよ。'
  }
}
const games=booths.filter(b=>b.kind==='game')
const scores=records(read('challenges'),rules)
let level=0,playing=null
function wins(){
  return games.reduce((n,{id})=>n+countWins(scores,id),0)
}
function hostAdvice(b,text){
  const tile=hosts[booths.indexOf(b)]
  return `<span class="advice"><i aria-hidden="true" style="background-image:url(art/hosts-${tile>=6?'b':'a'}.webp);background-position:${tile%3*50}% ${tile%6<3?0:100}%"></i><span>${text}</span></span>`
}
function challengeMenu(){
  title()
  const tally=wins()
  const tiles=games.map(({name,id})=>{
    const count=countWins(scores,id)
    return `<button data-game="${id}" class="playTile ${count===3?'master':''}">
      <img src="art/play/${id}.webp?v=10" alt="">
      <strong>${name}</strong>${marks(id)}</button>`
  }).join('')
  panel('directory arcadeMenu','屋台で遊ぶ',`<div class="dir-top"><span class="tally">達成　${tally} / 24</span>${button('cancel','閉じる')}</div>
    <div class="gameTiles">${tiles}</div>
    <p class="detail">${tally===24?'全店制覇！　縁日の大名人': 'お金も体力も使わず、好きな屋台で何度でも挑戦！'}</p>`)
}
function marks(id){
  return '<span class="marks">'+courses.map((s,i)=>`<i aria-label="${s} ${scores[id][i]>=trials[id].goals[i]?'達成':'未達成'}" class="${scores[id][i]>=trials[id].goals[i]?'won':''}">★</i>`).join('')+'</span>'
}
function chooseGame(b,startLevel=0){
  if(session||trip?.playing||ended||b?.kind!=='game')return
  attraction=b
  level=courses[startLevel]?startLevel:0
  const {id,name,cost,energy}=b, note=trip?reason(trip,b):null
  const price=trip?`<div class="breakdown"><strong>${cost}円</strong><span>体力 −${-energy}　最大 ${rules[id].max} pt</span></div>`:''
  const warning=note||((trip&&trip.yen-cost<minimum)?'この体験が終わると最終集計です。':'')
  panel((trip?'welcome':'practice')+' playEntry',name,`
    ${trip?'':'<img class="sample" src="art/play/'+id+'.webp?v=10" alt="">'}
    <div class="levels" role="group" aria-label="コース">${courses.map((title,i)=>`<button data-level="${i}">${scores[id][i]>=trials[id].goals[i]?'★ ':''}${title}</button>`).join('')}</div>
    <div class="target" aria-live="polite"></div>
    <p>${rules[id].how}<br><b id="courseTip"></b></p>
    ${price}${warning?'<p class="warning">'+warning+'</p>':''}
    ${action(trip?button('cancel','戻る'):button('arcade','ほかの屋台'),button('begin',trip?'遊ぶ':'挑戦する',true,!!note))}
    ${note?button('guideBtn','ほかの屋台へ'):''}`,trip?'縁日の遊び':'屋台で遊ぶ　・　無料')
  selectLevel(level)
}
function selectLevel(i){
  if(!courses[i])return
  level=i
  const {id}=attraction,high=scores[id][level]
  for(const b of card.querySelectorAll('[data-level]'))b.setAttribute('aria-pressed',String(+b.dataset.level===i))
  card.querySelector('.target').textContent='目標 '+trials[id].goals[i]+' 点　／　'+(high?'ベスト '+high+' 点':'初挑戦')
  $('#courseTip').textContent=trials[id].tips[i]
}
function playGame(){
  const b=attraction
  if(session||ended||b?.kind!=='game'||(trip&&!pay(trip,b)))return
  const {name,id}=b
  change('event');updateSound()
  document.body.classList.add('playing')
  const label=name+'　'+courses[level]
  if(trip)status()
  else{
    $('#kitchenNav').hidden=false
    $('#kitchenNav strong').textContent=label
  }
  $('#stallName').textContent=label
  $('#playTip').innerHTML=hostAdvice(b,trials[id].tips[level])
  const current=createGame(id,{sfx,level,hint,finish:(points,line)=>{
    if(session!==current)return
    session=null;playing=null
    const result=trip&&finish(trip,b,points)
    const entry=record(scores,id,level,points)
    const saved=store('challenges',JSON.stringify(scores))
    let memory=''
    if(trip){
      const page=register(album,b,info,points)
      if(page.high)canSave=store('album',JSON.stringify(album))
      status();memory=award(b,page)
    }
    sfx('win')
    const caption=entry.first&&wins()===24?'全店制覇！　縁日の大名人':entry.first?'初めての目標達成！':entry.cleared?'目標達成！':'目標まで あと'+(entry.goal-points)+'点'
    if(result?.ended)return summary(name+'　＋'+points+' pt　'+caption,memory)
    change('result')
    const canPlay=!trip||!reason(trip,b)
    const next=entry.cleared&&level<2&&canPlay?button('nextLevel',courses[level+1]+'に進む　›'):''
    const back=trip?action(button('leave','会場に戻る'),button('guideBtn','会場案内')):action(button('arcade','ほかの屋台'),button('levels','コース選択'))
    panel('result gameResult'+(entry.cleared?' cleared':''),caption,`
      <div class="scoreStamp">${marks(id)}<div class="big">${trip?'＋':''}${points} <small>pt</small></div>
      <span>目標 ${entry.goal} 点　／　${entry.high?'新記録！':'ベスト '}${entry.best} 点</span></div>
      <p>${line}</p>${hostAdvice(b,comment(id,level,entry))}
      ${trip?memory+'<span class="detail">残り '+num(trip.yen)+'円　／　体力 '+trip.energy+' / 3</span>':''}
      ${saved&&canSave?'':'<p class="warning">この端末に記録を保存できませんでした。</p>'}
      ${canPlay?action(button('retry',trip?'もう一度　'+b.cost+'円':'もう一度遊ぶ',true),next):''}
      ${back}`,name+'　・　'+courses[level])
  }})
  playing={paused:false}
  session=current;started=performance.now();session.draw(ctx,0,0)
}
function pausePlay(){
  if(!playing||playing.paused)return
  playing.paused=true;playing.at=performance.now()
  const {id,name}=attraction
  panel('playPause',name,`<p>${rules[id].how}</p><p><em>${trials[id].tips[level]}</em></p>
    <div class="option">${button('resumePlay','続きを遊ぶ',true)+button('soundInKitchen',sound?'音を消す':'音を出す')}
    ${!trip?button('stopPlay','屋台を選び直す'):''}</div>
    ${trip?'<p class="detail">お祭り全体の時計は進みます。</p>':''}`,courses[level]+'　・　中断中')
}
function resumePlay(){
  if(!playing?.paused)return
  started+=performance.now()-playing.at
  previous=performance.now()
  layer.hidden=true;card.replaceChildren();playing.paused=false
  updateSound()
}
function songPanel(b,note){
  const choices=Object.entries(songs).map(([id,tune])=>
    `<button data-song="${id}" aria-pressed="${selection===id}"><i class="record" aria-hidden="true"></i>
      <span><b>${tune.title}</b><small>${id==='ondo'?'歌入り':'J-POP'} ・ ${tune.bpm} BPM</small></span></button>`).join('')
  const record=album.bon!==undefined?'自己ベスト '+album.bon+' pt':'名人の目標 240 pt'
  panel('welcome bonMenu',b.name,`<div class="tracks" role="group" aria-label="踊る曲を選ぶ">${choices}</div>
   <div class="nowPlaying"><button id="songAudio" aria-label="${sound?'音を消す':'音を出す'}"><svg><use href="#${sound?'audio':'muted'}"/></svg></button><span id="playingSong" role="status"></span></div>
   <p>${info.bon.how}</p>
   <div class="bonStats"><b>手拍子 ${chart.times.length} 回</b>　${record}</div>
   <div class="breakdown"><strong>無料</strong><span>約${Math.round(chart.seconds)}秒 ・ ${trip.visits.bon?'再挑戦は加点なし':'初回 最大300 pt'}</span></div>
   ${note?'<p class="warning">'+note+'</p>':''}
   ${action(button('cancel','戻る'),button('begin','踊る',true,!!note))}`,'夏の催し　◆　曲を選ぼう')
  reflectSong()
}
function reflectSong(){
  const el=$('#playingSong')
  if(!el)return
  const status={muted:'消音中 ・ 光に合わせて遊べます',unsupported:'音声非対応 ・ 光に合わせて遊べます',
    loading:'曲を読み込み中…',missing:'音源未取得 ・ 光に合わせて遊べます',
    ready:(selection==='ondo'?'歌入り':'3曲ループ '+(rotation.indexOf(selection)+1)+'/3')+'　'+chart.title}
  el.textContent=status[songState()]
}
// Track changes also update the preview without rebuilding the panel or
// stealing focus from a user about to press 踊る.
window.addEventListener('bontrackchange',()=>{
  const el=$('#playingSong')
  if(!el)return
  for(const b of card.querySelectorAll('[data-song]'))b.setAttribute('aria-pressed',String(b.dataset.song===selection))
  card.querySelector('p').textContent=info.bon.how
  card.querySelector('.bonStats b').textContent='手拍子 '+chart.times.length+' 回'
  card.querySelector('.breakdown span').textContent='約'+Math.round(chart.seconds)+'秒 ・ '+(trip.visits.bon?'再挑戦は加点なし':'初回 最大300 pt')
  reflectSong()
  if(sound&&!document.hidden)prepareSong()?.then(reflectSong)
})
function eventTime(input){
  const now=performance.now()
  const elapsed=Math.max(0,(now-started)/1000)
  if(attraction?.id!=='bon')return elapsed
  // Account for the input waiting on a slow WebGL frame. Older Safari
  // versions may report epoch timestamps instead of a performance clock.
  const age=now-input?.timeStamp
  const wait=age>=0&&age<200?age/1000:0
  return Math.max(0,danceTime(elapsed)-wait)
}
function visit(id){
  const b=lookup(id)
  if(!b||!trip||trip.playing||ended)return
  attraction=b
  world?.visit(b.id)
  ambience(b.kind==='show'?.8:Math.pow(1-(34+b.z)/43,2))
  const note=reason(trip,b)
  const time=info[id].duration
  if(b.kind==='food'){
    const recipe=recipes[id],best=journal[id].paid
    const tip=note?'<p class="warning">'+note+'</p>':trip.yen-b.cost<minimum?'<p class="warning">この食事の後に最終集計です。</p>':''
    const main=note?button('tryFood','無料で練習',true):button('begin','自分で作る',true)
    const alt=note?button('guideBtn','ほかの屋台へ'):button('chef','店主におまかせ　'+time+'秒')
    panel('welcome foodWelcome',b.name,`<div class="perk">手作り ${recipe.steps.length}工程　／　${best==null?'80点で名人':'ベスト '+best+'点'}</div>
      <p>${recipe.how}</p>
      <div class="breakdown"><strong>${b.cost}円</strong><span>体力 ${trip.energy} → ${Math.min(3,trip.energy+b.energy)}</span></div>
      ${tip}${action(button('cancel','戻る'),main)}<div class="foodModes">${alt}${shop.offer(id)}</div>`,'屋台ごはん')
    return
  }
  if(b.kind==='game')return chooseGame(b)
  const cost=b.cost?b.cost+'円':'無料'
  if(id==='bon'){
    if(sound)prepareSong()?.then(reflectSong)
    return songPanel(b,note)
  }
  const prompt='打ち上げる'
  const text='夏の催し'
  const perk=benefit(b)
  panel('welcome',b.name,`${world?'<div class="perk">'+perk+'</div>':'<div class="preview">'+photo(b)+'<b>'+perk+'</b></div>'}
   <p>${info[id].how}</p>
   <div class="goal">${album[id]!==undefined?'自己ベスト '+recordText(b,album[id])+'　':''}名人の目標　${recordText(b,Math.ceil(maximum(b,info)*.8))}</div>
   <div class="breakdown"><strong>${cost}</strong><span>約${Math.round(time)}秒 ・ 得点は初回のみ</span></div>
   ${note?'<p class="warning">'+note+'</p>':trip.yen-b.cost<minimum?'<p class="warning">この体験が終わると最終集計です。</p>':''}
   ${action(button('cancel','戻る'),button('begin',prompt,true,!!note))}
   ${note?button('guideBtn','ほかの屋台へ'):''}`,text)
}
function begin(paid=false){
  const b=attraction
  if(!b||session||!trip||(paid?trip.playing!==b.id:!pay(trip,b)))return
  change('event');status()
  $('#stallName').textContent=b.id==='bon'?chart.title+'　・　'+chart.bpm+' BPM':b.name
  $('#playTip').textContent=info[b.id].how
  const fn={food:createFood,show:createShow}[b.kind]
  if(b.id==='bon'){
    lastDance=selection
    document.body.classList.add('dancing')
    $('#playTip').textContent='手拍子'
  }
  const liveStage=b.id==='bon'&&!!world
  $('#stall').classList.toggle('live',liveStage)
  const thisSession=fn(b.id,{sfx,liveStage,hint,finish:(points,line,assists)=>{
    if(session!==thisSession)return
    const result=finish(trip,b,points)
    if(!result)return
    const record=register(album,b,info,b.kind==='food'?assists:points)
    if(record.high)canSave=store('album',JSON.stringify(album))
    session.dispose?.();session=null
    status();sfx('win')
    const reward=b.kind==='food'?'体力 ＋'+result.recovery:result.points?'＋'+num(result.points)+' pt':record.score+' pt（再挑戦・加点なし）'
    const memory=award(b,record)
    if(result.ended)return summary(b.name+'　'+reward,memory)
    change('result')
    panel('result',b.name,`${memory}<p>${line}</p><div class="big${!result.points&&b.kind==='show'?' replay':''}">${reward}</div>
      <p class="detail">残り ${num(trip.yen)}円　／　体力 ${trip.energy} / 3</p>
      ${canSave?'':'<p class="warning">このブラウザでは手帖を保存できません。</p>'}
      ${reason(trip,b)?'':button('retry',b.kind==='food'?'もう一度注文する':b.id==='bon'&&selection!=='ondo'?'次の曲で踊る':b.kind==='show'?'もう一度挑戦する':'もう一度挑戦する　'+b.cost+'円')}
      ${action(button('leave','会場に戻る',true),button('guideBtn','会場案内'))}`,b.kind==='food'?'ごちそうさま！':'お祭りの記録')
  }})
  session=thisSession;started=performance.now()
  session.draw(ctx,0,0)
}
function summary(line,memory){
  elapsed=Math.max(0,(performance.now()-from)/1000)
  ended=true
  const bonus=timeBonus(elapsed),total=trip.points+bonus,record=total>best
  if(record){best=total;store('best',best)}
  change('summary');$('#time').textContent=stamp(elapsed);ambience(0)
  panel('result','お祭りの思い出',`${memory}<p>${line}</p>
    <p class="detail">残金${trip.yen}円でお祭り終了　・　${Object.keys(trip.visits).length}か所を訪問</p>
    <div class="breakdown"><span>${num(trip.points)} pt</span><span>＋ 時間ボーナス <b id="bonus">${num(bonus)}</b> pt</span></div>
    <p class="big"><span id="final">${num(total)}</span> <small>pt</small></p>
    <p><em>${record?'自己ベスト更新！':'自己ベスト '+num(best)+' pt'}</em></p>
    ${action(button('home','タイトル'),button('again','もう一度遊ぶ',true))}`,'宵まつり　✦　最終得点')
}
function rest(){
  if(trip.energy!==0)return
  change('rest');restSince=performance.now()
  panel('','夕涼み','<p>ベンチでひと休み。15秒で体力を1回復します。</p><div class="big" id="seconds">15</div>'+button('cancel','休憩をやめる'),'休憩所　・　無料')
}

function clearControls(){
  keys.clear();pid=null;look=null;dx=dz=0;pad.firstElementChild.style.transform=''
  if(active!==null)session?.pointer?.('cancel',0,0,Math.max(0,(performance.now()-started)/1000))
  active=null;world?.stop()
}
function steer(e){
  const r=pad.getBoundingClientRect()
  const x=e.clientX-r.x-r.width/2,y=e.clientY-r.y-r.height/2
  const length=Math.max(r.width*.32,Math.hypot(x,y))
  dx=x/length;dz=-y/length
  pad.firstElementChild.style.transform=`translate(${dx*r.width*.29}px,${-dz*r.width*.29}px)`
}
pad.onpointerdown=e=>{
  if(pid!==null)return
  pid=e.pointerId
  pad.setPointerCapture(pid);steer(e)
}
pad.onpointermove=e=>{if(e.pointerId===pid)steer(e)}
pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{
  if(pid===e.pointerId){pid=null;dx=dz=0;pad.firstElementChild.style.transform=''}
}
map.onpointerdown=e=>{
  if(!world||mode!=='field'||postcards.open()||!layer.hidden||look||e.button!==0)return
  look={id:e.pointerId,x:e.clientX,y:e.clientY,total:0}
  map.setPointerCapture(e.pointerId)
}
// Keep a quick look gesture from swallowing the next menu tap as a scroll stop.
map.addEventListener('touchmove',e=>{
  if(look&&e.cancelable)e.preventDefault()
},{passive:false})
map.onpointermove=e=>{
  if(look?.id!==e.pointerId)return
  const x=e.clientX-look.x,y=e.clientY-look.y
  look.total+=Math.hypot(x,y);look.x=e.clientX;look.y=e.clientY
  if(look.total>4){
    const unit=Math.max(430,Math.min(1000,innerWidth))
    world.look((reverse.x?-x:x)/unit,(reverse.y?-y:y)/unit)
  }
}
map.onpointerup=e=>{
  if(look?.id!==e.pointerId)return
  const tap=look.total<8;look=null
  if(!tap)return
  const id=world.pick(e.clientX/map.clientWidth,e.clientY/map.clientHeight)
  if(id){sfx('tap');visit(id)}
}
map.onpointercancel=map.onlostpointercapture=e=>{if(look?.id===e.pointerId)look=null}
function gameInput(type,e){
  if(!session?.pointer||mode!=='event'||cooking?.paused||playing?.paused||active!==null&&active!==e.pointerId)return
  if(type==='down'){
    if(e.button!==0)return
    active=e.pointerId;canvas.setPointerCapture(active)
  }else if(type!=='move'&&active!==e.pointerId)return
  const rect=canvas.getBoundingClientRect()
  const u=(e.clientX-rect.left)/rect.width,v=(e.clientY-rect.top)/rect.height
  // Undo the 90 degree screen rotation in CSS pixels. Pointer capture and
  // the game's virtual board retain identical bounds at every device scale.
  session.pointer(type,(wide?v:u)*960,(wide?1-u:v)*600,eventTime(e))
  if(type==='up'||type==='cancel')active=null
}
for(const name of ['down','move','up','cancel'])canvas.addEventListener('pointer'+name,e=>gameInput(name,e))
$('#stall').addEventListener('pointerdown',e=>{
  if(e.target!==canvas&&active===null&&attraction?.id==='bon'&&mode==='event'){
    if(e.button===0)session?.pointer('down',480,507,eventTime(e))
  }
})
canvas.onlostpointercapture=e=>gameInput('cancel',e)
map.oncontextmenu=canvas.oncontextmenu=pad.oncontextmenu=e=>e.preventDefault()
window.addEventListener('blur',()=>{clearControls();pauseCooking();pausePlay()})
window.addEventListener('resize',()=>{
  clearControls()
  if(wide&&!tall.matches)turnBoard(false)
  if(world&&mode!=='title')world.render()
})
map.addEventListener('webglcontextlost',e=>{
  e.preventDefault()
  world=null;document.body.classList.add('fallback')
  if(mode==='field'&&layer.hidden)directory()
})
document.addEventListener('visibilitychange',()=>{
  clearControls()
  if(document.hidden){pauseCooking();pausePlay();hiddenAt=performance.now();setAudio(false)}
  else{
    if(session&&!cooking?.paused&&!playing?.paused&&hiddenAt!=null)started+=performance.now()-hiddenAt
    if(trip||cooking||playing){unlock();updateSound()}
    if(session&&attraction?.id==='bon')resumeDance(Math.max(0,(performance.now()-started)/1000))
    hiddenAt=null;previous=0
  }
})
function close(){
  if(playing?.paused)return resumePlay()
  if(!trip&&card.matches('.practice,.gameResult'))return challengeMenu()
  if(cooking?.paused)return resumeCooking()
  if(shop.back(card))return
  if(!trip&&mode==='result')return kitchenMenu()
  if(mode==='title'){layer.hidden=true;card.replaceChildren();return}
  if(!ended&&mode!=='event')returnField()
}
window.addEventListener('keydown',e=>{
  if(postcards.open())return
  if(!layer.hidden){
    if(e.key==='Escape'&&!e.repeat)close()
    return
  }
  if(mode==='event'&&attraction?.id==='bon'&&e.code==='Space'){
    e.preventDefault()
    if(!e.repeat)session?.pointer('down',480,470,eventTime(e))
    return
  }
  if(playing&&e.key==='Escape'&&!e.repeat)return pausePlay()
  if(cooking&&e.key==='Escape'&&!e.repeat)return pauseCooking()
  if(mode!=='field')return
  if(e.key.startsWith('Arrow'))e.preventDefault()
  if(e.repeat)return
  if(e.key==='Escape')return options()
  if(e.code==='KeyM')return directory()
  if(e.code==='KeyE'&&near)return visit(near.id)
  keys.add(e.code)
})
window.addEventListener('keyup',e=>keys.delete(e.code))
async function fullscreen(){
  try{
    if(document.fullscreenElement)await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  }catch{}
}
document.addEventListener('click',async e=>{
  const b=e.target.closest('button')
  if(!b||b.disabled||loading||postcards.open()||!layer.hidden&&!layer.contains(b))return
  unlock()
  if(mode!=='title')sfx('tap')
  if(!session&&!ended&&shop.handle(b))return
  if(b.dataset.post!==undefined)return postcards.show(b.dataset.post)
  if(b.dataset.song&&card.classList.contains('bonMenu')){
    if(selection!==b.dataset.song){
      switchSong(b.dataset.song)
      store('bonSong',selection)
      songPanel(attraction,reason(trip,attraction))
      card.querySelector('[data-song="'+selection+'"]').focus({preventScroll:true})
    }
    if(sound)prepareSong()?.then(reflectSong)
    reflectSong()
    return
  }
  if(b.dataset.game)return chooseGame(lookup(b.dataset.game))
  if(b.dataset.level!==undefined)return selectLevel(+b.dataset.level)
  if(b.dataset.recipe)return beginCooking(lookup(b.dataset.recipe),true)
  if(b.dataset.filter!==undefined)return filterDirectory(b)
  if(b.dataset.place)return visit(b.dataset.place)
  if(b.dataset.axis)return setDirection(b.dataset.axis,b.dataset.dir==='reverse')
  if(b.dataset.cmd==='help')return help()
  switch(b.id){
    case 'playBtn':case 'arcade':return challengeMenu()
    case 'levels':return chooseGame(attraction,level)
    case 'nextLevel':return chooseGame(attraction,level+1)
    case 'resumePlay':return resumePlay()
    case 'stopPlay':
      if(playing?.paused&&!trip){session=playing=null;challengeMenu()}
      return
    case 'bonBtn':return start(true)
    case 'songAudio':
      sound=!sound;store('sound',sound?'on':'off');updateSound()
      if(sound)prepareSong()?.then(reflectSong)
      return songPanel(attraction,reason(trip,attraction))
    case 'start':case 'again':return start()
    case 'otherDish':case 'kitchenBtn':return kitchenMenu()
    case 'tryFood':case 'makeAgain':return beginCooking(attraction,true)
    case 'endPractice':case 'switchToChef':return retire()
    case 'resumeCooking':return resumeCooking()
    case 'soundInKitchen':case 'cookingSound':
      sound=!sound;store('sound',sound?'on':'off');updateSound()
      if($('#soundInKitchen'))$('#soundInKitchen').textContent=sound?'音を消す':'音を出す'
      return
    case 'cookingPause':case 'options':case 'menuBtn':return playing?pausePlay():cooking?pauseCooking():options()
    case 'controlsBtn':case 'controls':return controls()
    case 'resetLook':return setDirection()
    case 'rest':case 'sit':return rest()
    case 'visit':if(near)visit(near.id);return
    case 'turnGame':
      if(playing||cooking){clearControls();turnBoard(!wide)}
      return
    case 'trail':return postcards.trail()
    case 'guide':case 'guideBtn':return directory()
    case 'book':return collection()
    case 'retry':
      if(attraction.id==='bon'&&selection===lastDance&&selection!==nextSong(selection))switchSong(nextSong(selection))
      return attraction.kind==='game'?(trip?chooseGame(attraction,level):playGame()):visit(attraction.id)
    case 'more':return help()
    case 'cancel':case 'leave':return close()
    case 'begin':return attraction.kind==='game'?playGame():attraction.kind==='food'?beginCooking(attraction,false):begin()
    case 'chef':return begin()
    case 'mute':case 'audioBtn':
      sound=!sound;store('sound',sound?'on':'off');updateSound()
      if(mode==='title')setAudio(false)
      if(b.id==='mute')options()
      return
    case 'full':case 'fullBtn':
      await fullscreen()
      if(b.id==='fullBtn')options()
      return
    case 'exit':return panel('','お祭りを出る？','<p>今回の記録は残りません。</p>'+action(button('cancel','戻る'),button('home','タイトルへ',true)))
    case 'home':return title()
  }
})
const key=(a,b)=>Number(keys.has(a)||keys.has(b))
function loop(now){
  requestAnimationFrame(loop)
  if((!trip&&!cooking&&!playing)||document.hidden||ended)return
  const dt=Math.max(0,Math.min(.05,(now-previous)/1000));previous=now
  if(!trip){
    if(!cooking?.paused&&!playing?.paused)session.draw(ctx,Math.max(0,(now-started)/1000),dt)
    return
  }
  elapsed=Math.max(0,(now-from)/1000)
  const stampNow=stamp(elapsed)
  if($('#time').textContent!==stampNow)$('#time').textContent=stampNow
  if(cooking?.paused||playing?.paused||postcards.open())return
  if(mode==='event'&&session){
    const t=attraction.id==='bon'?eventTime():Math.max(0,(now-started)/1000)
    if(world&&attraction.id==='bon')world.stage('bon',canvas.getBoundingClientRect(),dt,t)
    session.draw(ctx,t,dt)
  }else if(world&&!layer.hidden&&layer.classList.contains('live')){
    const pane=card.getBoundingClientRect(),top=hud.getBoundingClientRect().bottom
    const wide=pane.left>innerWidth*.26
    world.stage(attraction.id,{left:0,top,width:wide?pane.left:innerWidth,height:(wide?innerHeight:pane.top)-top},dt)
  }else if(mode==='field'&&layer.hidden&&world){
    const {which,volume}=world.move(dt,dx+key('KeyD','ArrowRight')-key('KeyA','ArrowLeft'),dz+key('KeyW','ArrowUp')-key('KeyS','ArrowDown'),key('KeyR','KeyR')-key('KeyQ','KeyQ'))
    ambience(volume)
    if(which!==near){
      near=which
      $('#visit').hidden=!near
      $('#visit').textContent=near?near.name+'　'+(near.cost?near.cost+'円':'無料'):''
    }
  }else if(mode==='rest'){
    const left=Math.ceil(15-(now-restSince)/1000)
    if(left>0)$('#seconds').textContent=left
    else{trip.energy=1;status();sfx('bell');returnField()}
  }
}
$('#full').hidden=!document.fullscreenEnabled
for(let i=0;i<45;i++){
  const dot=document.createElement('i')
  dot.style.cssText=`left:${i*27%101}%;top:${i*43%93+8}%;animation-duration:${i%7+5}s;animation-delay:-${i*5.41}s`
  $('#petals').append(dot)
}
updateSound();title()
requestAnimationFrame(loop)
