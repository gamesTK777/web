// Each order checks actual ingredients and technique, independently of the trip.
const menus=[
  ['tako','健太','最高！ もうひと回り、みこしを担げそうだ。',[
    ['全部、定番で','わっしょい！ いつもの定番、6個お願い！','仕上げは「定番」のまま、6個ともなぞろう。',f=>f.classic===6],
    ['定番3・ねぎ塩3','相棒と半分こするんだ。定番とねぎ塩を3個ずつな！','上の3個を塗って、左で味を変えてから下の3個を塗ろう。',f=>f.classic===3&&f.negi===3],
    ['3種類を2個ずつ','仲間にも食べ比べてもらいたいな。3つの味を2個ずつ頼むよ！','縦に2個ずつ塗って、列ごとに味を変えよう。',f=>f.classic===2&&f.negi===2&&f.mentai===2]
  ]],
  ['ice','ひなた','きらきらしてる！ 夏の夜をひとりじめした気分。',[
    ['2色以上の氷','2色以上でカラフルなかき氷にしてくれる？','シロップの色を変えて、別の場所を塗ろう。',f=>f.colors>=2],
    ['3色＋飾り1つ以上','虹みたいな3色がいいな。飾りもお願い！','氷を3色に染めて、練乳のときに左で飾りを選んで氷に置こう。',f=>f.colors===3&&f.toppings>=1],
    ['3色＋飾り3つ以上','花火みたいに華やかに！ 3色の氷に飾りを3つ以上のせてね。','左の飾りを選んで3か所にのせよう。練乳も忘れずに。',f=>f.colors===3&&f.toppings>=3]
  ]],
  ['yaki','源さん','この香ばしさ、昔からのお祭りの味だねえ。',[
    ['薬味は緑の目盛り','焼きそばをひとつ。薬味はちょうどいい量で頼むよ。','最後は長押し。緑の目盛りで離そう。',f=>f.spice>=.65&&f.spice<=1.19],
    ['薬味は少なめ','今日はあっさり食べたいなあ。薬味は少しでいいよ。','半秒くらい長押しして、緑の目盛りで離そう。',f=>f.spice>=.36&&f.spice<.65],
    ['薬味はたっぷり','今夜はぜいたくにいこうか。薬味をたっぷりのせておくれ！','最後は約1.3秒長押しして、緑で離そう。',f=>f.spice>1.19]
  ]],
  ['drink','そうた','ぷはーっ！ のどがシュワシュワする！',[
    ['青いラムネ','太鼓たたいたら、のどカラカラ！ 青いラムネください！','真ん中のビンをつかんで、上に引き上げよう。',f=>f.flavor===1],
    ['いちご＋みかん','赤いいちごのやつに、みかんもつけて！','左のビンを選び、封切りのときに「みかん」を選ぼう。',f=>f.flavor===0&&f.extra===1],
    ['メロン＋フロート','緑のメロンの上に、アイスがぷかっと浮いてるのがいい！','右のビンを選び、封切りのときに「フロート」を選ぼう。',f=>f.flavor===2&&f.extra===2]
  ]],
  ['cotton','こはる','わあっ、ふわっふわ！ 帰ったら絵日記にかくね！',[
    ['ソーダのくま','水色のくまさん、つくってほしいな！','ソーダを選んで、耳づくりで「くま」にしよう。',f=>f.flavor===1&&f.animal===0],
    ['いちごのねこ','うちのねこみたいにしてね。いちごあじだよ！','赤いザラメを使って、耳づくりで「ねこ」を選ぼう。',f=>f.flavor===0&&f.animal===1],
    ['レモンのうさぎ','お月さまの色の、レモンのうさぎさんがいい！','黄色いザラメを使って、耳づくりで「うさぎ」を選ぼう。',f=>f.flavor===2&&f.animal===2]
  ]],
  ['banana','すみれ','まぁ、すてき。食べるのがもったいないくらいね。',[
    ['ミルクチョコ','思い出の味なの。ミルクチョコでお願いできるかしら。','チョコにひたすときに、左上のミルクを選ぼう。',f=>f.flavor===0],
    ['いちご＋飾り2種以上','いちごチョコに、2種類以上の飾りでおめかししてね。','いちごを選んで、飾りを2種類以上、バナナの上に描こう。',f=>f.flavor===1&&f.pens>=2],
    ['ホワイト＋飾り全3種','白いチョコに線とハートと粒チョコ、ぜんぶお願いね。','ホワイトを選び、バナナの上に3種類のペンで描こう。',f=>f.flavor===2&&f.pens===3]
  ]]
]
const smiles=[
  ['はふはふっ。やっぱり祭りにはこの味だな！','この3個は相棒に。あいつ、ねぎ塩が好きなんだ。'],
  ['色の重なるところがきれい！ ひと口食べるのが惜しいな。','小さな虹に飾りまで。写真、撮ってもいい？'],
  ['ああ、鉄板のいい香り。これを待ってたんだ。','これなら麺の香ばしさがよくわかるねえ。'],
  ['カランって鳴った！ あっ、ビー玉が見える！','いちごにみかん、ぼくの好きなものばっかりだ！'],
  ['そらいろのくまさんだ！ どっちのお耳から食べようかな。','このおひげ、うちのミケとおんなじ！'],
  ['小さい頃、母と一本ずつ食べたのよ。懐かしいわ。','いちごのピンクに飾りがよく映えるわね。ありがとう。']
]
export const targets=[65,78,90]
export const orders=menus.flatMap(([id,guest,thanks,rows],face)=>rows.map(([short,line,tip,check],level)=>({
  id,guest,face,level,short,line,tip,check,thanks:smiles[face][level]||thanks,goal:targets[level],key:id+'-'+level
})))
export const trays=[
  {name:'朱の青海波',need:0,base:'#923130',light:'#af3c2b',dark:'#792a31',paper:'#ffdf9b',pattern:'#ffbe7540'},
  {name:'藍の花火',need:1,base:'#253675',light:'#30539a',dark:'#181840',paper:'#d9f6ff',pattern:'#baf4ff91'},
  {name:'桜吹雪',need:6,base:'#943657',light:'#e4687a',dark:'#982351',paper:'#ffe3eb',pattern:'#ffd7dcb3'},
  {name:'翡翠の麻の葉',need:12,base:'#1b6959',light:'#218e7e',dark:'#10434f',paper:'#cdfff0',pattern:'#adffe691'},
  {name:'金の菊',need:18,base:'#472335',light:'#7b4530',dark:'#201130',paper:'#ffda71',pattern:'#ffe998cc'}
]
export function count(book){return Object.keys(book.best).length}
export function readBook(raw){
  const best={}
  let data
  try{data=JSON.parse(raw)}catch{}
  for(const o of orders){
    const score=data?.best?.[o.key]
    if(canTake({best},o)&&Number.isInteger(score)&&score>=o.goal&&score<=100)best[o.key]=score
  }
  const tray=trays[data?.tray]?.need<=Object.keys(best).length&&Number.isInteger(data.tray)?data.tray:0
  return {best,tray}
}
export function canTake({best},order){
  return orders.includes(order)&&(!order.level||!!best[order.id+'-'+(order.level-1)])
}
export function current(book,id){
  const list=orders.filter(o=>o.id===id)
  return list.find(o=>!book.best[o.key])||list[2]
}
export function judge(book,order,dish){
  const {detail,score}=dish||{}
  const valid=detail&&typeof detail==='object'&&!Array.isArray(detail)&&Object.values(detail).every(Number.isFinite)
  const matched=!!valid&&orders.includes(order)&&order.check(detail)
  const pass=matched&&canTake(book,order)&&Number.isInteger(score)&&score>=order.goal&&score<=100
  const first=pass&&!book.best[order.key]
  const best=pass?{...book.best,[order.key]:Math.max(score,book.best[order.key]||0)}:book.best
  const reward=first?trays.findIndex(t=>t.need===Object.keys(best).length):-1
  return {matched,pass,first,reward,book:{best,tray:reward>0?reward:book.tray}}
}
