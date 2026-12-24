import {orders,trays,readBook,count,judge,current,canTake} from './orders.mjs?v=9'

const portrait=(o,alt='')=>'<span class="customer" aria-hidden="true" style="--gx:'+(o.face%3*50)+'%;--gy:'+Math.floor(o.face/3)*100+'%">'+alt+'</span>'
const dishName=id=>({drink:'ラムネ',ice:'かき氷',cotton:'わたあめ',banana:'チョコバナナ',yaki:'焼きそば',tako:'たこ焼き'})[id]
const placed=(book,id)=>orders.filter(o=>o.id===id&&book.best[o.key]).length
const stamps=(book,id)=>'<span class="stampLine">'+[0,1,2].map(i=>'<i class="'+(book.best[id+'-'+i]?'inked':'')+'">'+(book.best[id+'-'+i]?'済':i+1)+'</i>').join('')+'</span>'
const menuButton=(id,title,css='minor')=>'<button id="'+id+'" class="'+css+'">'+title+'</button>'
const sample=(t,i)=>'<i class="dishColor pat'+i+'" style="--color:'+t.light+';--rim:'+t.base+'"></i>'
function ticket(o){
  return '<div class="request"><b>'+o.short+'</b><strong>'+o.goal+'点以上</strong></div>'
}
export function openCounter({read,store,enter,panel,menu,play,sfx,inField}){
  let book=readBook(read('requests.v1')),selected=null,saved=true,fromTitle=false
  function leave(){
    if(fromTitle&&!inField())enter()
    else menu()
    fromTitle=false
  }
  const persist=()=>{saved=store('requests.v1',JSON.stringify(book))}
  const warning=()=>saved?'':'<p class="warning">記録を保存できません。このページ内で続けられます。</p>'
  function banner(){
    const visitors=[0,4,1].map(i=>portrait(orders[i*3])).join('')
    return '<button id="jobs" class="jobs"><span class="fans">'+visitors+'</span><span>屋台のおしごと<small>お客さんの注文にこたえよう</small></span><b>'+count(book)+' / 18　›</b></button>'
  }
  function offer(id){
    const o=current(book,id)
    return '<button class="orderHere" data-order="'+o.key+'">'+portrait(o)+'<span>注文を見る<small>'+o.guest+'</small></span></button>'
  }
  function palette(){
    return '<button id="changeTray" class="changeTray">'+sample(trays[book.tray],book.tray)+'お盆を選ぶ</button>'
  }
  function showTrays(){
    const n=count(book)
    panel('cabinet','お盆を選ぶ','<p class="detail">注文を達成して新しい柄を集めよう。選んだお盆が実食と記念写真に登場します。</p><div class="patterns">'+trays.map((t,i)=>
      '<button data-tray="'+i+'" aria-pressed="'+(book.tray===i)+'" '+(n<t.need?'disabled':'')+'>'+sample(t,i)+'<b>'+t.name+'</b><small>'+(t.need>n?'あと '+(t.need-n)+' 件':i===book.tray?'使用中':'選ぶ')+'</small></button>'
    ).join('')+'</div>'+warning()+menuButton('cabinetBack','料理に戻る','main-btn'),'注文達成　'+n+' / 18')
  }
  function jobs(){
    selected=null;enter()
    const n=count(book),next=trays.find(t=>t.need>n)
    const cards=orders.filter(o=>!o.level).map(o=>{
      const c=placed(book,o.id),pick=current(book,o.id)
      return '<button class="job" data-order="'+pick.key+'">'+portrait(o)+
        '<span class="jobLabel"><small>'+o.guest+'</small><b>'+dishName(o.id)+'</b>'+stamps(book,o.id)+'</span>'+
        (c===3?'<span class="allDone">常連</span>':'')+'</button>'
    }).join('')
    panel('directory jobMenu','屋台のおしごと','<div class="dir-top">'+menuButton('jobsBack',inField()?'会場に戻る':fromTitle?'タイトルへ':'戻る')+'</div>'+
      '<div class="jobTrack"><span>達成 <b>'+n+' / 18</b></span><meter min="0" max="18" value="'+n+'"></meter><span>'+
      (next?'あと '+(next.need-n)+' 件で「'+next.name+'」':'全員が常連さん！')+'</span></div>'+
      '<div class="customers">'+cards+'</div>'+warning()+
      (n===18?'<div class="ribbon">全店制覇　✦　合計ベスト '+Object.values(book.best).reduce((a,b)=>a+b,0)+' / 1,800 点</div>':'<p class="detail">注文どおりに作り、目標点以上を取ると次の注文が届きます。</p>'))
  }
  function select(o){
    if(!canTake(book,o))return
    enter();selected=o
    const tickets=orders.filter(item=>item.id===o.id).map(item=>{
      const best=book.best[item.key],locked=!canTake(book,item)
      return '<button data-order="'+item.key+'" aria-pressed="'+(item===o)+'" '+(locked?'disabled':'')+'>注文 '+(item.level+1)+
        '<small>'+(best?best+'点 ✓':locked?'未開放':item.goal+'点〜')+'</small></button>'
    }).join('')
    panel('ticket',dishName(o.id),'<div class="ticketGrid">'+portrait(o,'<span>'+o.guest+'</span>')+
      '<div class="bubble">'+o.line+'</div></div>'+ticket(o)+'<p class="serveHelp">'+o.tip+'</p>'+
      '<div class="ticketTabs">'+tickets+'</div>'+(inField()?'<p class="orderInfo">無料・体力の変化なし。お祭りの時計は進みます。</p>':'')+'<div class="actions">'+menuButton('jobs','お客さん一覧')+menuButton('takeOrder','注文を受ける','main-btn')+'</div>','屋台のおしごと　／　注文 '+(o.level+1))
  }
  function report(o,dish){
    selected=o
    const {matched,pass,first,reward,book:updated}=judge(book,o,dish)
    book=updated
    if(pass)persist()
    const triple=placed(book,o.id)===3
    const speech=pass?o.thanks:!matched?'惜しい！ 「'+o.short+'」でお願いできる？':'味は注文どおり！ あと'+(o.goal-dish.score)+'点、もう一度作ってくれる？'
    const end=count(book)===18
    const heading=pass?first&&end?'全18件、達成！':first&&triple?'常連さんになった！':'注文達成！':'もうひといき！'
    const message=reward>0?'<div class="gift">'+sample(trays[reward],reward)+'新しいお盆「'+trays[reward].name+'」を入手！</div>':''
    const received='<div class="receipt"><img src="'+dish.shot.thumb+'" alt="手作りの'+dishName(o.id)+'"><div><b>'+dishName(o.id)+'　'+dish.score+'点</b>'+
      '<span>'+(matched?'✓':'×')+' '+o.short+'</span><span>'+(dish.score>=o.goal?'✓':'×')+' '+o.goal+'点以上</span>'+
      '<a href="'+dish.shot.card+'" download="宵まつり-'+o.guest+'の注文.jpg">記念写真を保存</a></div></div>'
    const next=orders.find(item=>item.id===o.id&&!book.best[item.key])
    const more=first&&end?menuButton(inField()?'jobsBack':'changeTray',inField()?'会場に戻る':'お盆を見に行く','main-btn'):pass&&next?'<button class="main-btn" data-order="'+next.key+'">次の注文へ</button>':menuButton('takeOrder',pass?'もう一度':'作り直す','main-btn')
    const tip=pass?'':!matched?o.tip:dish.grades.reduce((a,b)=>a.score<b.score?a:b).label+'の工程をていねいに。'
    panel('orderResult'+(first?' celebrate':'')+(first&&end?' allOrders':''),heading,
      '<div class="response">'+portrait(o)+'<div class="bubble">'+speech+'</div></div>'+received+message+
      (tip?'<div class="chefTip">'+tip+'</div>':'')+warning()+
      '<div class="actions">'+menuButton('jobs','お客さん一覧')+more+'</div>'+(inField()&&!(first&&end)?menuButton('jobsBack','会場に戻る'):''),o.guest+'の注文　／　達成 '+count(book)+' 件')
    sfx(pass?'win':'tap')
  }
  function handle(button){
    const {order,tray}=button.dataset
    if(order)select(orders.find(o=>o.key===order))
    else if(tray!=null){
      const i=Number(tray)
      if(trays[i]?.need<=count(book)){book.tray=i;persist();showTrays()}
    }else if(button.id==='takeOrder'&&selected)play(selected)
    else if(button.id==='changeTray')showTrays()
    else if(button.id==='workBtn'){fromTitle=true;jobs()}
    else if(button.id==='jobs')jobs()
    else if(button.id==='jobsBack')leave()
    else if(button.id==='cabinetBack'){fromTitle=false;menu()}
    else return false
    return true
  }
  function back(card){
    if(card.matches('.orderResult,.ticket'))jobs()
    else if(card.matches('.jobMenu'))leave()
    else if(card.matches('.cabinet')){fromTitle=false;menu()}
    else return false
    return true
  }
  return {offer,banner,palette,select,ticket,report,handle,back,get tray(){return book.tray},portrait}
}
