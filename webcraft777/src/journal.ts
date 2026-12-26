import type {Homestead} from './homestead'
import type {GameUI} from './ui'
import {drawMap,starColors,starsFound,terrainMap,type Weather} from './atlas'
import {BLUEPRINTS} from './blueprints'
import {blueprintIcon} from './blueprint-view'
import {TERRAIN_PRESETS} from './stages'
import {ITEMS,quantity} from './inventory'
import {bearing} from './expedition'
import {drawGardenIcon} from './garden-art'

type Tab='map'|'build'|'farm'
const weatherNames={auto:'自動',clear:'晴れ',rain:'雨'}
const sketch=(id:number)=>{
  const c=document.createElement('canvas')
  c.width=c.height=32
  drawGardenIcon(c.getContext('2d')!,id)
  return '<img width="48" height="48" src="'+c.toDataURL()+'" alt="">'
}
const button=(act:string,text:string)=>'<button type="button" data-book="'+act+'">'+text+'</button>'
export const weatherName=(w:Weather)=>weatherNames[w]
export function showJournal(ui:GameUI,s:Homestead,tab:Tab,actions:{play:()=>void;save:()=>void;home:()=>void;back:()=>void;undo:()=>void;party?:()=>void}){
  const {world,player:p,atlas:a,data,stars}=s
  const creative=data.mode==='creative',coop=!!actions.party
  const page=ui.journal('<div class="book-nav"><b>'+(coop?button('crew','仲間'):'旅の手帳')+'</b><nav>'+
    (Object.entries({map:'地図',build:'設計図',farm:'畑と暮らし'}) as [Tab,string][]).map(([t,label])=>
      '<button type="button" data-book="'+t+'" aria-pressed="'+(tab===t)+'">'+label+'</button>').join('')+
    '</nav>'+button('play','閉じる')+'</div><div class="book-body"></div>')
  const body=page.querySelector<HTMLElement>('.book-body')!
  function bind(id:string,fn:()=>void){
    const btn=page.querySelector<HTMLButtonElement>('[data-book="'+id+'"]')
    if(btn)btn.onclick=fn
  }
  bind('play',actions.play)
  if(actions.party)bind('crew',actions.party)
  for(const t of ['map','build','farm'] as const)bind(t,()=>showJournal(ui,s,t,actions))
  if(tab==='build'){
    body.innerHTML='<div class="build-intro"><span>図面を選び、入口にする地面に照準を合わせて設置。向きは R で変更。'+
      (creative?'':' 整地に支柱が必要な場合は原木を追加で使います。')+'</span>'+
      (creative&&!coop?button('undo','直前の編集を戻す'):'')+'</div><div class="designs">'+BLUEPRINTS.map((d,i)=>{
        const enough=creative||d.cost.every(item=>quantity(data.bag,item.id)>=item.count)
        return '<button data-book="design-'+i+'"><img src="'+blueprintIcon(d)+'" alt=""><strong>'+d.name+'</strong>'+
          '<small>'+d.width+' × '+d.depth+'　高さ '+d.height+'</small><span>'+d.description+'</span>'+
          '<div class="bill">'+d.cost.map(part=>{
            const have=quantity(data.bag,part.id)
            return '<small class="'+(!creative&&have<part.count?'short':'')+'">'+ITEMS[part.id].name+' '+(creative?'×':have+'/')+part.count+'</small>'
          }).join('')+'</div><b>'+(enough?'図面を持つ':'材料不足・下見する')+' →</b></button>'
      }).join('')+'</div>'
    BLUEPRINTS.forEach((_,i)=>bind('design-'+i,()=>{s.choose(i);actions.play()}))
    bind('undo',actions.undo)
    return
  }
  if(tab==='farm'){
    const lessons=[
      [39,'麦畑を作る',creative?'持ち物から「麦畑」を選び、空の見える所に置きます。':'木材1個と、草地または砂2個を使って麦畑を2つ作れます。作った畑をホットバーに登録して置きます。'],
      [40,'水を活かす','畑の上を空けて約60秒。近くに水があるときや、雨に当たる場所なら最短約30秒で実ります。'],
      [41,'穂が金色になったら','右クリックかタップで刈り取り、自動で次の種をまきます。'+(creative?'':'1区画から小麦を3個収穫できます。')],
      [46,'焼きたてパン', (creative?'持ち物で焼きたてパンを選択。':'小麦3個でパンを作ってホットバーに登録。')+'手に持って使うと90秒間、採掘速度が1.6倍になります。'],
      [42,'自宅を飾る','赤瓦、木組みの壁、石畳を組み合わせてみましょう。設計図の「赤瓦の別荘」もおすすめです。']
    ] as const
    body.innerHTML='<div class="book-stats">収穫 '+s.garden.harvests+' 回　／　パン '+a.bread+' 食　／　設計図で建築 '+a.builds+' 回</div>'+
      '<div class="lessons">'+lessons.map(([id,title,text])=>'<section>'+sketch(id)+'<div><strong>'+title+'</strong><p>'+text+'</p></div></section>').join('')+'</div>'
    return
  }
  const home=data.journey.home
  const scene=TERRAIN_PRESETS.find(t=>t.id===world.stage)!
  body.innerHTML='<div class="atlas-grid"><section><div class="atlas-heading"><strong>'+scene.name+'</strong> X '+Math.floor(p.x)+'　Y '+Math.floor(p.y)+'　Z '+Math.floor(p.z)+'</div>'+
    '<div class="atlas-surface"><canvas id="atlas-canvas" aria-label="地図上をタップして目印を置く"></canvas><span>↑ 北</span></div>'+
    '<small>地図をタップして目印を置く　▲ 自分　⌂ 拠点</small></section><section>'+
    '<div class="star-title"><strong>星のかけら</strong><b>'+starsFound(a)+' / 3</b></div>'+
    '<p>'+(a.stars===7?'星の力でいつでも拠点へ帰れます。':'光る星に近づいて集めよう。3つそろうと、ここから拠点に帰還できます。')+'</p>'+
    '<div class="star-list">'+stars.map(star=>button('star'+star.index,
      '<i style="background:'+starColors[star.index]+'">'+(a.stars&(1<<star.index)?'✓':'★')+'</i>'+star.name+'<small>'+bearing(star,p)+'</small>')).join('')+'</div>'+
    '<div class="pin-line"><span id="pin-info"></span>'+button('clear','目印を消す')+'</div>'+
    '<div class="camp-actions">'+button('home','現在地を拠点に')+button('return','拠点へ帰還')+'</div>'+
    (coop?'<p>ルームの時刻と天気は仲間と共通です。</p>':'<div class="weather-row"><b>天気</b>'+Object.entries(weatherNames).map(([key,label])=>button('sky'+key,label)).join('')+'</div>')+
    (creative&&!coop?'<div class="weather-row"><b>時刻</b>'+['朝','昼','夕方','夜'].map((label,k)=>button('day'+k,label)).join('')+'</div>':'')+'</section></div>'
  const pixels=terrainMap(world),canvas=page.querySelector('canvas')!
  const draw=()=>{
    drawMap(canvas,pixels,p,home,stars,a)
    const pin=a.pin
    page.querySelector('#pin-info')!.textContent=pin?'目印　'+bearing({...pin,y:0},p):'目印なし'
    page.querySelector<HTMLButtonElement>('[data-book=clear]')!.disabled=!pin
    for(const k of Object.keys(weatherNames))page.querySelector('[data-book=sky'+k+']')?.setAttribute('aria-pressed',String(a.weather===k))
  }
  const mark=(x:number,z:number)=>{a.pin={x:Math.floor(x),z:Math.floor(z)};draw();actions.save()}
  canvas.onclick=e=>{
    const r=canvas.getBoundingClientRect()
    const x=Math.max(0,Math.min(255,(e.clientX-r.left)*256/r.width)),z=Math.max(0,Math.min(255,(e.clientY-r.top)*256/r.height))
    const nearby=stars.find(t=>Math.hypot(t.x-x,t.z-z)<9)
    mark(nearby?.x??x,nearby?.z??z)
  }
  for(const star of stars)bind('star'+star.index,()=>mark(star.x,star.z))
  bind('clear',()=>{a.pin=null;draw();actions.save()})
  bind('home',()=>{actions.home();showJournal(ui,s,'map',actions)})
  page.querySelector<HTMLButtonElement>('[data-book=return]')!.disabled=a.stars!==7||!home
  bind('return',actions.back)
  for(const key of Object.keys(weatherNames) as Weather[])bind('sky'+key,()=>{
    a.weather=key;s.view.setWeather(key);draw();actions.save()
  })
  ;[.27,.43,.72,.90].forEach((time,i)=>bind('day'+i,()=>{data.day=time;actions.play();actions.save()}))
  draw()
}
