/** Shared by the map, team roster, name badges and outfit trim. */
export const partyPhrases = {
  hello:'やあ！', come:'こっちに来て！', nice:'いいね！',
  help:'手伝って！', build:'建てよう！', food:'収穫しよう！'
} as const

const accents = [
  '#4cd0b2','#ff9761','#7dc6ff','#cc91fa','#ebce59','#f78697',
  '#a6d854','#73afef','#ffbc55','#ed8ace','#67d9ea','#e48161'
]

export function partySeed(id:string) {
  let hash=2166136261
  for(let i=0;i<id.length;i++)hash=Math.imul(hash^id.charCodeAt(i),16777619)
  return hash>>>0
}

export function partyColor(id:string):string {
  return accents[partySeed(id)%accents.length]
}
