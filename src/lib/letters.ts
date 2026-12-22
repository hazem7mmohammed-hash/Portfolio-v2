/** Arabic letters that never join the one after them. */
const ENDS_JOIN = /[اأإآدذرزوؤةىء]/

/**
 * Splits a word into pieces that can move on their own. Latin splits letter by
 * letter; Arabic only where the script itself breaks, so joined letters stay joined.
 */
export function splitWord(word: string): string[] {
  if (!/[\u0600-\u06ff]/.test(word)) return [...word]
  const pieces = ['']
  for (const letter of word) {
    pieces[pieces.length - 1] += letter
    if (ENDS_JOIN.test(letter)) pieces.push('')
  }
  return pieces.filter(Boolean)
}
