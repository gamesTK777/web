// Positive stamina means food, negative stamina means a game.
const rows=[
  ['goldfish','金魚すくい',150,-1,'play',0,'#bf2b28'],
  ['tako','たこ焼き',150,2.5,'cook',0,'#c84418'],
  ['shoot','射的',200,-1.5,'play',1,'#293870'],
  ['ice','かき氷',120,2,'cook',3,'#167b9a'],
  ['lottery','おもちゃくじ',100,-.5,'play',2,'#bd5024'],
  ['yaki','焼きそば',180,3,'cook',1,'#8e201b'],
  ['ring','輪投げ',150,-1,'play',3,'#087866'],
  ['drink','ドリンク',50,.5,'extra',3,'#246994'],
  ['cans','缶たおし',250,-2,'extra',0,'#9b2925'],
  ['banana','チョコバナナ',100,1.5,'extra',2,'#bc416f'],
  ['pong','ピンポンカップイン',200,-1.5,'fair',0,'#4e388f'],
  ['cotton','わたあめ',80,1,'cook',2,'#bd3659'],
  ['smart','スマートボール',150,-1,'extra',1,'#263b81'],
  ['mole','モグラたたき',250,-2.5,'fair',1,'#cb4b1e'],
  ['bon','盆踊り',0,0,'fair',2,'#bc2a24'],
  ['fire','打ち上げ花火',0,0,'fair',3,'#34477d']
]
export const lane=4.45
export const booths=rows.map(([id,name,cost,energy,photo,row,color],i)=>({
  id,name,cost,energy,photo,row,color,kind:energy>0?'food':energy<0?'game':'show',
  side:i%2?1:-1, x:i>=14?(i===14?0:5.6):i%2?4.32:-4.32,z:i>=14?-34:-Math.floor(i/2)*lane
}))
export const lookup=id=>booths.find(p=>p.id===id)
export const minimum=Math.min(...booths.filter(p=>p.kind==='game').map(p=>p.cost))
export const newTrip=()=>({yen:2000,energy:3,points:0,visits:{},playing:null})
export const timeBonus=seconds=>Math.floor(1200/(1+Math.max(0,seconds)/150))
export function reason(s,b){
  if(s.playing)return '体験中です'
  if(s.yen<minimum)return 'お祭り終了'
  if(s.yen<b.cost)return 'お金が足りません'
  if(s.energy+b.energy<0)return '体力が足りません'
  if(b.energy>0&&s.energy>=3)return '体力は満タンです'
  return ''
}
export function pay(s,b){
  if(reason(s,b))return false
  s.playing=b.id
  s.yen-=b.cost
  s.energy+=Math.min(0,b.energy)
  return true
}
export function finish(s,b,score){
  if(s.playing!==b.id)return null
  const recovery=Math.max(0,Math.min(b.energy,3-s.energy))
  const points=b.kind==='food'||(b.kind==='show'&&s.visits[b.id])?0:Math.max(0,Math.floor(score))
  s.energy+=recovery
  s.points+=points
  s.visits[b.id]=(s.visits[b.id]||0)+1
  s.playing=null
  return {points,recovery,ended:s.yen<minimum}
}
