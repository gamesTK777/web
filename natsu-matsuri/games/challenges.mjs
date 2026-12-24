// Personal records are independent of money, festival points and album visits.
export const hosts=[1,0,9,8,2,6,10,7,11,4,0,1,5,3]
export const courses=['お手軽','腕試し','達人']
export const trials={
  goldfish:{
    goals:[270,350,410],
    tips:['右のエサを池に運び、集まった金魚をまとめてすくおう。','水流の先で待ちかまえて、二匹すくい！','潜った金魚はエサで水面に呼んでみよう。']
  },
  shoot:{
    goals:[350,460,555],
    tips:['光る景品を狙おう。台座より頭を狙うと倒れやすいよ。','中段も動くよ。景品の行く先で待って撃とう。','風で弾が流れるよ。着弾の目印を見て狙い直そう。']
  },
  lottery:{
    goals:[180,220,250],
    tips:['迷ったら招き猫のヒントを待とう。','ひもの交差が増えるよ。光のヒントなしで挑戦！','動く雲のすき間から、ひもの行き先を見きわめよう。']
  },
  ring:{
    goals:[310,365,390],
    tips:['縦・横・ななめに3本そろえるとビンゴ！','動く棒を狙ってビンゴを作ろう。','横風を読んで、輪が着く場所を合わせよう。']
  },
  cans:{
    goals:[500,570,610],
    tips:['花火缶の真ん中に強く当てると大連鎖！','鉄の缶は強打で一撃！ 弱い球なら2回当てよう。','動く盾のすき間から花火缶を狙ってみよう。']
  },
  pong:{
    goals:[300,350,380],
    tips:['跳ねる瞬間に狙うカップを押すと、そちらに曲がるよ。','動くカップの少し先を見て狙おう。','跳ねるタイミングが変わるよ。球をよく見て！']
  },
  smart:{
    goals:[215,255,280],
    tips:['赤い太鼓に当てると＋30点！','動く太鼓を追いかけて、左右に玉を寄せよう。','高得点の穴が動くよ。最後のひと押しを残そう。']
  },
  mole:{
    goals:[500,625,720],
    tips:['光る穴を長押しして待つと大槌で一撃！','兜にはすばやく2回。大槌なら1回で倒せるよ。','爆弾には気をつけて！ モグラだけを狙おう。']
  }
}
const congratulations={
  goldfish:'わあ、上手！ 金魚たちと仲良くなれたね。',
  shoot:'やるなあ！ 狙いどおりの一発だったぞ。',
  lottery:'お見事！ 福をたっぷり持ってお帰り。',
  ring:'大成功！ 手首の返しがきれいだったよ。',
  cans:'お見事です！ いい音が響きましたね。',
  pong:'いいコントロール！ また腕を競おうぜ。',
  smart:'すてきな玉さばき。お見事でしたね！',
  mole:'すっごい！ ぼくにもコツを教えてよ！'
}
export function comment(id,level,entry){
  return entry.cleared?congratulations[id]:trials[id].tips[level]
}
export function records(raw,rules){
  let data
  try{data=JSON.parse(raw)}catch{data=null}
  return Object.fromEntries(Object.keys(trials).map(id=>[id,courses.map((_,i)=>{
    const n=data?.[id]?.[i]
    return Number.isInteger(n)&&n>=0&&n<=rules[id].max?n:0
  })]))
}
export function countWins(scores,id){
  return trials[id].goals.filter((target,i)=>scores[id][i]>=target).length
}
export function record(scores,id,level,points){
  const before=scores[id][level],goal=trials[id].goals[level]
  scores[id][level]=Math.max(before,points)
  return {best:scores[id][level],high:points>before,cleared:points>=goal,first:before<goal&&points>=goal,goal}
}
