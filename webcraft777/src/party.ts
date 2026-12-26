import type {GameUI} from './ui'
import type {World} from './world'
import type {RoomPlayer} from './online-client'
import {terrainMap,starColors,type Star} from './atlas'
import {bearing} from './expedition'
import {partyColor,partyPhrases} from './party-style'
import './party.css'

export const PARTY_PHRASES=partyPhrases
export type PartyPhrase=keyof typeof partyPhrases
type Pin={x:number;z:number}
type Peer=RoomPlayer
export type PartyState={
  self:Pin & {y:number;yaw:number}
  peers:readonly Peer[]
  pin:Pin|null
  allowWarp:boolean
  tracking:string|null
  stars:number
  harvests:number
  builds:number
  connected:boolean
  revision?:number
  starsOnMap?:readonly Star[]
  starMask?:number
}
export type PartyActions={
  play():void
  journal():void
  invite():void
  pin(value:Pin|null):void
  track(id:string|null):void
  warp(id:string):void
  allowWarp(value:boolean):void
  say(key:PartyPhrase):void
}

const signals=Object.keys(partyPhrases) as PartyPhrase[]
const paths={
  hello:'M6 12V7a1.5 1.5 0 0 1 3 0v4-7a1.5 1.5 0 0 1 3 0v7-6a1.5 1.5 0 0 1 3 0v6-3a1.5 1.5 0 0 1 3 0v8a6 6 0 0 1-6 6h-1c-2 0-3-1-5-3l-3-4a1.5 1.5 0 0 1 2-2l2 2M19 3l2 2',
  come:'M12 22s7-7 7-13a7 7 0 1 0-14 0c0 6 7 13 7 13ZM15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  nice:'M12 21 3 12C-2 5 7 0 12 7 17 0 26 5 21 12Z',
  help:'M12 2 22 20H2ZM12 9v4m0 3v.5',
  build:'M2 11 12 3 22 11M5 9v11h5v-6h4v6h5V9',
  food:'M5 22 18 9m-6 6V9L7 5v5l5 5Zm-4 4h6l4-5h-5m1-1V8l6-6v6l-6 5Z',
  crew:'M3 21v-4q0-3 3-3h7q3 0 3 3v4M13 7a4 4 0 1 0-8 0 4 4 0 0 0 8 0ZM17 4q6 3 0 6m1 4q3 0 3 3v3',
  banner:'M5 21V3m0 1h14l-3 5 3 5H5',
  star:'m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',
  arrow:'M12 3 21 21 12 17 3 21Z'
}
const icon=(key:keyof typeof paths)=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[key]+'"/></svg>'
const goals=[
  {key:'stars',label:'星集め',max:3,icon:'star'},
  {key:'harvests',label:'麦の収穫',max:5,icon:'food'},
  {key:'builds',label:'設計図建築',max:3,icon:'build'}
] as const
const clamp=(v:number,min=0,max=255)=>Math.max(min,Math.min(max,v))
const snap=(p:Pin)=>({x:clamp(Math.floor(p.x)),z:clamp(Math.floor(p.z))})

// The terrain layer only changes with block edits. Player badges move separately.
// Project onto an integer crop, shared by the renderer and the touch hit test.
function partyMap(world:World,canvas:HTMLCanvasElement) {
  const tile=document.createElement('canvas')
  tile.width=tile.height=256
  const tc=tile.getContext('2d')!,ctx=canvas.getContext('2d')!
  const pixels=tc.createImageData(256,256)
  let previous:number|undefined,ready=false,scale=1,left=0,top=0
  function draw(state:PartyState,zoom:boolean,cursor:Pin|null){
    if(!ready || previous!==state.revision){
      previous=state.revision
      pixels.data.set(terrainMap(world))
      tc.putImageData(pixels,0,0)
      ready=true
    }
    const width=zoom?64:256
    scale=canvas.width/width
    left=clamp(Math.round(state.self.x-width/2),0,256-width)
    top=clamp(Math.round(state.self.z-width/2),0,256-width)
    ctx.imageSmoothingEnabled=false
    ctx.drawImage(tile,left,top,width,width,0,0,768,768)
    ctx.lineWidth=1.5
    ctx.strokeStyle='#fff8d983'
    ctx.beginPath()
    for(let i=0;i<256;i+=zoom?8:32){
      const x=(i-left)*scale,z=(i-top)*scale
      ctx.moveTo(x,0);ctx.lineTo(x,768);ctx.moveTo(0,z);ctx.lineTo(768,z)
    }
    ctx.stroke()
    const point=(p:Pin)=>({x:(p.x-left)*scale,y:(p.z-top)*scale})
    const center=(p:Pin)=>point({x:p.x+.5,z:p.z+.5})
    const me=point(state.self)
    function line(x:number,y:number,color:string){
      ctx.lineWidth=6;ctx.strokeStyle=color;ctx.setLineDash([12,10])
      ctx.beginPath();ctx.moveTo(me.x,me.y);ctx.lineTo(x,y);ctx.stroke();ctx.setLineDash([])
    }
    ctx.lineJoin='round'
    for(const star of state.starsOnMap??[]){
      if((state.starMask??0)&(1<<star.index))continue
      const {x,y}=point(star)
      ctx.fillStyle=starColors[star.index]??'#ffda76';ctx.strokeStyle='#263926';ctx.lineWidth=5
      ctx.beginPath()
      for(let i=0;i<10;i++){
        const angle=i*Math.PI/5,r=i%2?12:25
        ctx.lineTo(x+r*Math.sin(angle),y-r*Math.cos(angle))
      }
      ctx.closePath();ctx.fill();ctx.stroke()
    }
    const followed=state.peers.find(peer=>peer.id===state.tracking)
    if(followed){
      const target=point(followed.pose)
      line(target.x,target.y,'#bffff2')
    }
    if(state.pin){
      const {x,y}=center(state.pin)
      line(x,y,'#fff5a8')
      ctx.beginPath();ctx.arc(x,y,13,0,Math.PI*2);ctx.fillStyle='#ffe793';ctx.fill()
      ctx.strokeStyle='#532324';ctx.lineWidth=5;ctx.stroke()
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y-60);ctx.lineTo(x+44,y-48)
      ctx.lineTo(x,y-30);ctx.fillStyle='#fd6448';ctx.fill();ctx.stroke()
    }
    // Keep coincident members separately numbered at spawn. Each displaced badge
    // has a short leader pointing back to its true coordinate.
    const used=[me]
    const badges=state.peers.map((peer,i)=>{
      const origin=point(peer.pose)
      if(origin.x<0||origin.x>768||origin.y<0||origin.y>768)return
      let x=origin.x,y=origin.y
      for(let k=0;k<33;k++){
        const a=k*Math.PI/4,r=Math.ceil(k/8)*58
        x=clamp(origin.x+Math.cos(a)*r,31,737)
        y=clamp(origin.y+Math.sin(a)*r,31,737)
        if(used.every(t=>Math.hypot(t.x-x,t.y-y)>54))break
      }
      used.push({x,y})
      ctx.beginPath();ctx.moveTo(origin.x,origin.y);ctx.lineTo(x,y)
      ctx.lineWidth=5;ctx.strokeStyle='#153d37';ctx.stroke()
      return {x,y,i,peer}
    })
    for(const badge of badges){
      if(!badge)continue
      const {x,y,i,peer}=badge
      ctx.fillStyle=partyColor(peer.id)
      ctx.beginPath();ctx.arc(x,y,25,0,Math.PI*2)
      ctx.fill();ctx.strokeStyle='#123932';ctx.lineWidth=5;ctx.stroke()
      if(peer.id===state.tracking){
        ctx.strokeStyle='#fff8ba';ctx.lineWidth=5;ctx.beginPath();ctx.arc(x,y,31,0,Math.PI*2);ctx.stroke()
      }
      ctx.font='bold 34px system-ui';ctx.textAlign='center';ctx.textBaseline='middle'
      ctx.fillStyle='#102f2b';ctx.fillText(String(i+1),x,y+1)
    }
    ctx.save()
    ctx.translate(clamp(me.x,21,747),clamp(me.y,21,747))
    ctx.rotate(-state.self.yaw)
    ctx.fillStyle='#fffce2';ctx.strokeStyle='#153b36';ctx.lineWidth=6
    ctx.beginPath();ctx.moveTo(0,-26);ctx.lineTo(18,18);ctx.lineTo(0,11);ctx.lineTo(-18,18)
    ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()
    if(cursor){
      const {x,y}=center(cursor)
      ctx.beginPath();ctx.arc(x,y,26,0,Math.PI*2)
      ctx.strokeStyle='#113730';ctx.lineWidth=9;ctx.stroke()
      ctx.strokeStyle='#fff1b5';ctx.lineWidth=5;ctx.stroke()
    }
  }
  function at(e:MouseEvent,self:Pin){
    const r=canvas.getBoundingClientRect()
    const x=left+(e.clientX-r.left)*768/r.width/scale
    const z=top+(e.clientY-r.top)*768/r.height/scale
    // The browser rounds clicks to CSS pixels. Near the self marker this
    // can move the hit onto the immediately preceding block.
    return Math.hypot(self.x-x,self.z-z)*scale*r.width/768<2?snap(self):snap({x,z})
  }
  return {draw,at}
}

export function showParty(ui:GameUI,world:World,read:()=>PartyState,actions:PartyActions){
  // Only constant labels go into markup. Nicknames, directions and live totals
  // are written through textContent so a shared room cannot inject markup.
  const page=ui.journal(`<div class="party-hub">
    <header class="party-head">
      <h1>${icon('crew')}仲間</h1>
      <span class="party-connection" role="status"></span>
      <button type="button" data-party="journal">設計図・畑の使い方</button>
      <button type="button" data-party="close">閉じる</button>
    </header>
    <div class="party-sections">
      <section class="party-land">
        <div class="party-heading"><h2>みんなの地図</h2><span class="party-coordinates"></span>
          <button type="button" data-party="zoom" aria-label="周辺を拡大" aria-pressed="false">拡大</button></div>
        <canvas width="768" height="768" tabindex="0" aria-label="地図をタップして全員に目印を共有。矢印キーで場所を選び、Enterでも共有できます"></canvas>
        <div class="party-key"><span>${icon('arrow')}自分</span><span>↑ 北</span><span>${icon('star')}星</span><span>タップで目印を共有</span></div>
        <div class="party-pin">${icon('banner')}<span aria-live="polite"></span></div>
        <div class="party-map-actions"><button type="button" data-party="here">現在地を共有</button>
          <button type="button" data-party="clear">目印を消す</button></div>
      </section>
      <section class="party-signals">
        <div class="party-heading"><h2>みんなに合図</h2><span class="party-sent" role="status"></span></div>
        <div class="party-phrases">${signals.map(k=>'<button type="button" data-party="'+k+'">'+icon(k)+'<span>'+partyPhrases[k]+'</span></button>').join('')}</div>
      </section>
      <section class="party-roster">
        <div class="party-heading"><h2>仲間の場所</h2>
          <button type="button" data-party="allow" role="switch" aria-checked="false" aria-describedby="party-allow-note">合流OK<i></i></button></div>
        <p id="party-allow-note">合流OKにすると、仲間があなたの近くに移動できます。</p>
        <div class="party-rows"></div>
        <div class="party-alone">仲間が入るとここに表示されます。<br>リンクを送って、友だちを招待しましょう。</div>
        <button type="button" data-party="invite">${icon('crew')}招待リンクをコピー</button>
      </section>
      <section class="party-goals">
        <div class="party-heading"><h2>協力ミッション</h2><span class="party-score"></span></div>
        <div class="party-quests">${goals.map(g=>'<div data-goal="'+g.key+'"><strong>'+icon(g.icon)+g.label+'</strong><b></b><span><i></i></span></div>').join('')}</div>
        <p role="status"></p>
      </section>
    </div></div>`)
  const find=<T extends HTMLElement=HTMLElement>(selector:string)=>page.querySelector<T>(selector)!
  const btn=(key:string)=>find<HTMLButtonElement>('[data-party="'+key+'"]')
  const canvas=find<HTMLCanvasElement>('canvas'),map=partyMap(world,canvas)
  const rows=find('.party-rows'),labels=new Map<string,HTMLElement>()
  const write=(node:HTMLElement,value:string)=>{if(node.textContent!==value)node.textContent=value}
  let cursor:Pin|null=null,zoom=false,nextSignal=0,signal:PartyPhrase='hello'
  function member(peer:Peer){
    const id=peer.id
    const row=document.createElement('div')
    row.className='party-peer'
    row.innerHTML='<b></b><div><strong dir="auto"></strong><small></small><span role="status" hidden></span></div><button type="button" data-peer="track">追跡</button><button type="button" data-peer="warp">合流</button>'
    const badge=row.querySelector('b')!
    badge.style.background=partyColor(id)
    const [track,warp]=row.querySelectorAll('button')
    track.onclick=()=>{
      const state=read()
      if(state.peers.some(p=>p.id===id))actions.track(state.tracking===id?null:id)
      if(page.isConnected)update()
    }
    warp.onclick=()=>{
      const state=read()
      if(state.connected&&state.peers.find(p=>p.id===id)?.allowWarp)actions.warp(id)
    }
    labels.set(id,row)
    return row
  }
  function update(){
    const s=read()
    const connection=find('.party-connection')
    write(connection,s.connected?(s.peers.length+1)+'人':'再接続中')
    connection.classList.toggle('party-wait',!s.connected)
    btn('allow').setAttribute('aria-checked',String(s.allowWarp))
    btn('allow').disabled=!s.connected
    const now=performance.now(),sending=now<nextSignal
    write(find('.party-sent'),sending?'「'+partyPhrases[signal]+'」':'')
    for(const k of signals)btn(k).disabled=!s.connected||sending
    const pin=s.pin
    const pinInfo=cursor?'Enter で共有　X '+cursor.x+'　Z '+cursor.z:
      pin?'共有の目印　'+bearing({...pin,y:0},s.self)+'　X '+pin.x+'　Z '+pin.z:'共有の目印はありません'
    write(find('.party-pin span'),pinInfo)
    btn('clear').disabled=!pin||!s.connected
    btn('here').disabled=!s.connected
    canvas.setAttribute('aria-disabled',String(!s.connected))
    write(find('.party-coordinates'),'X '+Math.floor(s.self.x)+'　Z '+Math.floor(s.self.z))
    map.draw(s,zoom,cursor)
    const active=new Set(s.peers.map(p=>p.id))
    for(const [id,row] of labels)if(!active.has(id)){
      row.remove()
      labels.delete(id)
    }
    find('.party-alone').hidden=!!s.peers.length
    s.peers.forEach((p,i)=>{
      const row=labels.get(p.id)??member(p)
      if(rows.children[i]!==row)rows.insertBefore(row,rows.children.item(i))
      write(row.querySelector('b')!,String(i+1))
      write(row.querySelector('strong')!,p.nickname)
      write(row.querySelector('small')!,bearing(p.pose,s.self)+'　Y '+Math.floor(p.pose.y))
      const speech=row.querySelector('span')!
      const phrase=p.emote&&Object.hasOwn(partyPhrases,p.emote)&&p.emoteSeq&&Math.abs(Date.now()-p.emoteSeq)<5500
        ?partyPhrases[p.emote as PartyPhrase]:''
      write(speech,phrase)
      speech.hidden=!phrase
      const [track,warp]=row.querySelectorAll('button')
      const following=s.tracking===p.id
      track.setAttribute('aria-pressed',String(following))
      track.setAttribute('aria-label',p.nickname+'の方向を表示')
      write(track,following?'追跡中':'追跡')
      warp.disabled=!p.allowWarp||!s.connected
      warp.title=p.allowWarp?'この仲間の近くに移動':'相手が合流OKにすると移動できます'
      warp.setAttribute('aria-label',p.nickname+'の近くに合流')
    })
    let cleared=0
    for(const g of goals){
      const count=clamp(s[g.key],0,g.max)
      const quest=find('[data-goal="'+g.key+'"]'),complete=count===g.max
      if(complete)cleared++
      quest.classList.toggle('party-done',complete)
      write(quest.querySelector('b')!,(complete?'✓ ':'')+count+' / '+g.max)
      quest.querySelector('i')!.style.width=(count/g.max*100)+'%'
    }
    find('.party-goals').classList.toggle('party-achieved',cleared===goals.length)
    write(find('.party-score'),cleared+' / '+goals.length+' 達成')
    write(find('.party-goals p'),cleared===goals.length?'全達成！ この部屋の全員が光をまとい、採掘速度が2倍になりました。':'すべて達成すると、この部屋の全員が光をまとい、採掘速度が2倍に！')
  }
  btn('close').onclick=()=>actions.play()
  btn('journal').onclick=()=>actions.journal()
  btn('invite').onclick=()=>actions.invite()
  btn('allow').onclick=()=>{actions.allowWarp(!read().allowWarp);if(page.isConnected)update()}
  function toggleZoom(){
    zoom=!zoom
    btn('zoom').setAttribute('aria-pressed',String(zoom))
    btn('zoom').textContent=zoom?'全体':'拡大'
    update()
  }
  btn('zoom').onclick=()=>{cursor=null;toggleZoom()}
  function mark(p:Pin|null){
    cursor=null
    if(read().connected)actions.pin(p)
    if(page.isConnected)update()
  }
  btn('here').onclick=()=>mark(snap(read().self))
  btn('clear').onclick=()=>mark(null)
  canvas.onclick=e=>mark(map.at(e,read().self))
  canvas.onkeydown=e=>{
    if(!read().connected)return
    if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)mark(cursor??snap(read().self));return}
    if(!['ArrowUp','ArrowLeft','ArrowDown','ArrowRight'].includes(e.key))return
    e.preventDefault()
    const p=cursor??read().pin??read().self
    const step=e.shiftKey?8:1
    cursor=snap({x:p.x+step*(Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft')),
      z:p.z+step*(Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp'))})
    if(zoom&&(Math.abs(cursor.x-read().self.x)>30||Math.abs(cursor.z-read().self.z)>30))toggleZoom()
    else update()
  }
  canvas.onblur=()=>{cursor=null;if(page.isConnected)update()}
  for(const key of signals)btn(key).onclick=()=>{
    if(nextSignal>performance.now()||!read().connected)return
    signal=key
    nextSignal=performance.now()+1100
    actions.say(key)
    if(page.isConnected)update()
  }
  // The panel is replaced on every GameUI screen change. No global listeners
  // or active timers survive closing this page.
  function poll(){
    if(!page.isConnected)return
    if(!document.hidden)update()
    window.setTimeout(poll,400)
  }
  poll()
}
