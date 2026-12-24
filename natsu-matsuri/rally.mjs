import {lookup,reason} from './festival.mjs'

// A single source of truth for the stamps. Earlier albums include legitimate
// zero-score food visits. Practice bests and orders never count as a visit.
export const routes=[
  {id:'kingyo',title:'金魚と夕涼み',place:'水辺の小路',color:'#0f686c',stops:['goldfish','ice','pong','drink']},
  {id:'prize',title:'大当たりの夜',place:'景品通り',color:'#9b342d',stops:['lottery','shoot','banana','ring']},
  {id:'snacks',title:'屋台のおやつ',place:'にぎわい横丁',color:'#82421d',stops:['cans','tako','mole','cotton']},
  {id:'sky',title:'川辺の花火',place:'やぐら広場',color:'#443774',stops:['bon','smart','yaki','fire']}
]
export const routeFor=id=>routes.find(r=>r.stops.includes(id))
export function progress(route,album,grade){
  const ranks=route.stops.map(id=>album[id]===undefined?0:grade(lookup(id),album[id]))
  const count=ranks.filter(Boolean).length,masters=ranks.filter(n=>n===3).length
  return {ranks,count,masters,unlocked:count===4,gold:masters===4}
}
// Use the player's preferred trail where possible. A step has to be playable
// right now; don't suggest a snack on a full stomach or an unaffordable stall.
export function suggest(trip,album,preferred){
  const rank=r=>r.stops.filter(id=>album[id]!==undefined).length+(r.id===preferred?5:0)
  const todo=[...routes].sort((a,b)=>rank(b)-rank(a))
  for(const r of todo){
    const b=r.stops.map(lookup).find(b=>album[b.id]===undefined&&!reason(trip,b))
    if(b)return {route:r,b}
  }
  return null
}
const art=r=>'art/post/'+r.id+'.webp'
const stampRow=({ranks})=>'<span class="inkStamps" aria-hidden="true">'+ranks.map((n,i)=>'<i class="imprint s'+n+'">'+(n===3?'極':n?'済':i+1)+'</i>').join('')+'</span>'
const ink=(r)=>'style="--inkColor:'+r.color+'"'
export function makeRally({album,grade,read,store,go,reset,tripNow}){
  const popup=document.getElementById('postbox')
  const get=r=>progress(r,album,grade)
  const total=()=>routes.filter(r=>get(r).unlocked).length
  let preferred=read('trail'),current,offer
  function suggestion(){
    const t=tripNow()
    offer=t?suggest(t,album,preferred):null
    const start=document.getElementById('trail')
    start.classList.toggle('complete',total()===4)
    start.innerHTML='<svg><use href="#letter"/></svg><span>'+(offer?'次は '+offer.b.name:'絵はがき　'+total()+' / 4')+'</span>'
    start.title='絵はがき集め'
    start.setAttribute('aria-label','絵はがき集め　'+start.textContent)
  }
  function reward(b,first){
    const r=routeFor(b.id),p=get(r)
    const message=p.gold?'全店名人の金はがき':p.unlocked?(first?'絵はがき完成！':'絵はがきを見る'):'絵はがき　'+p.count+' / 4'
    return `<button class="newStamp${first?' justStamped':''}${p.unlocked?' gotIt':''}" data-post="${r.id}" ${ink(r)}>
       <svg><use href="#letter"/></svg><span>${r.title}<b>${message}</b></span>${stampRow(p)}<span>›</span></button>`
  }
  function show(routeId){
    if(!popup.open){reset();popup.showModal()}
    current=routes.find(r=>r.id===routeId)
    if(current)detail(current)
    else gallery()
    popup.scrollTop=0
    popup.querySelector('button')?.focus({preventScroll:true})
  }
  function gallery(){
    const panels=routes.map(r=>{
      const p=get(r)
      return `<button data-page="${r.id}" ${ink(r)} class="souvenir ${p.gold?'gilt':''}">
        <span class="previewArt ${p.unlocked?'':'mist'}"><img alt="" src="${art(r)}">
        <b>${p.gold?'全店名人':p.unlocked?'完成':'あと'+(4-p.count)+'か所'}</b></span>
        <strong>${r.title}</strong>${stampRow(p)}</button>`
    }).join('')
    popup.innerHTML=`<div class="letterBar"><h2 id="postHeading">絵はがき集め</h2><span>完成 ${total()} / 4</span><button data-dismiss>閉じる</button></div>
      <p>お祭りで各組の4か所を体験すると、絵が完成。<br>4か所すべてで名人になると金色の特別版に！</p>
      <section class="postGrid">${panels}</section>
      <small>何度かのお出かけに分けて集められます。無料練習は対象外です。</small>`
  }
  function detail(r){
    const p=get(r),trip=tripNow()
    const stops=r.stops.map((id,i)=>{
      const b=lookup(id),n=p.ranks[i],note=trip?reason(trip,b):''
      const cost=b.cost?b.cost+'円':'無料'
      const label=note?note.replace('です',''):cost+(b.energy?' ・ 体力 '+(b.energy>0?'＋':'−')+Math.abs(b.energy):'')
      return `<button data-stop="${id}" ${!trip||trip.playing?'disabled':''}>
        <i class="imprint s${n}">${n===3?'極':n?'済':i+1}</i>
        <span>${b.name}<small>${label}</small></span>${trip?'›':''}</button>`
    }).join('')
    const caption=p.gold?'全店名人　金の絵はがき':p.unlocked?'絵はがき完成！':'あと'+(4-p.count)+'か所で完成'
    const titleLabel=p.unlocked?'絵はがきを保存':trip?'次の店へ':'お祭りで集めよう'
    popup.innerHTML=`<div class="letterBar"><button data-page="">‹ 一覧</button><h2 id="postHeading">${r.title}</h2><button data-dismiss>閉じる</button></div>
      <section class="postDetails" ${ink(r)}>
        <div class="postView ${p.gold?'gilt':''} ${p.unlocked?'':'mist'}">
          <img src="${art(r)}" alt="${p.unlocked?r.title:'記念の絵はがき'}">
          ${p.unlocked?'':'<span class="sealLock">'+stampRow(p)+'</span>'}
        </div>
        <div class="steps"><strong>${caption}</strong><div>${stops}</div>
        ${p.unlocked?'<a class="main-btn" download="宵まつり-'+r.title+'.jpg" aria-disabled="true">絵を準備中…</a>':''}
        <small>${trip?'お店を選ぶと移動します。入店前に料金を確認できます。':'会場での体験がスタンプになります。'}</small></div>
      </section>`
    if(p.unlocked){
      const img=popup.querySelector('.postView img'),save=popup.querySelector('a')
      Promise.all([img.decode(),document.fonts.load('42px Matsuri')]).then(()=>{
        if(!save.isConnected)return
        const url=printCard(img,r,p.gold)
        popup.querySelector('.postView').classList.add('ready')
        img.src=url;save.href=url;save.textContent=titleLabel
        save.removeAttribute('aria-disabled')
      }).catch(()=>{save.textContent='再度開いてください'})
    }
  }
  popup.addEventListener('cancel',e=>{
    if(current){e.preventDefault();show()}
  })
  popup.addEventListener('click',e=>{
    const button=e.target.closest('button')
    if(!button||button.disabled)return
    const d=button.dataset
    if('dismiss' in d)return popup.close()
    if('page' in d)return show(d.page)
    if(d.stop&&tripNow()&&current?.stops.includes(d.stop)){
      preferred=current.id
      store('trail',preferred)
      popup.close()
      go(d.stop)
    }
  })
  return {show,suggestion,reward,total,open:()=>popup.open,trail:()=>show(offer?.route.id)}
}

// The downloadable card is built locally; use the same image as the album.
function printCard(img,route,gold){
  const canvas=document.createElement('canvas')
  const w=canvas.width=1620,ih=Math.round(1520*img.naturalHeight/img.naturalWidth)
  const h=canvas.height=ih+212,c=canvas.getContext('2d')
  const accent=gold?'#bd7c19':route.color
  c.fillStyle=gold?'#fff1cb':'#fff9e8';c.fillRect(0,0,w,h)
  c.strokeStyle=accent;c.lineWidth=4;c.strokeRect(18,18,w-36,h-36)
  c.lineWidth=2;c.strokeRect(27,27,w-54,h-54)
  c.drawImage(img,50,50,1520,ih)
  c.fillStyle=route.color;c.font='56px Matsuri,serif';c.textAlign='left'
  c.fillText(route.title,66,h-74)
  c.fillStyle='#6f493e';c.font='24px sans-serif'
  c.fillText(route.stops.map(id=>lookup(id).name).join('　・　'),485,h-83,800)
  c.translate(1440,h-96);c.rotate(-.08)
  c.strokeStyle=c.fillStyle=accent;c.lineWidth=4
  c.strokeRect(-105,-51,210,102);c.font='39px Matsuri,serif';c.textAlign='center'
  c.fillText('宵まつり',0,0);c.font='bold 20px sans-serif'
  c.fillText(gold?'全 店 名 人':'縁 日 記 念',0,32)
  return canvas.toDataURL('image/jpeg',.95)
}
