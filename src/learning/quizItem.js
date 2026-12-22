// What the choice quiz needs to ask one word.
export const toQuizItem = word => ({
  id: word.id,
  text: word.trad,
  pinyin: word.pinyin,
  label: word.emoji ? `${word.emoji} ${word.senses[0]}` : word.senses[0],
  senses: word.senses,
  picture: word.picture,
})



// 是 and 事 sound the same, 睡 and 睡覺 mean the same: together, two answers would be right.
export function isAmbiguous(first, second) {
  return first.pinyin === second.pinyin
    || Boolean(first.senses?.some(sense => second.senses?.includes(sense)))
}
