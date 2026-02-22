
export const countSyllables = (text: string): number => {
  const word = text.toLowerCase().trim();
  if (word.length <= 3) return word.length > 0 ? 1 : 0;
  
  // Basic heuristic for English syllable counting
  let count = 0;
  const words = word.split(/\s+/);
  
  for (const w of words) {
    let cleanWord = w.replace(/(?:[^laeiouy]|ed|[^laeiouy]es|window)$|([aeiouy])\1+/g, '$1');
    cleanWord = cleanWord.replace(/^y/, '');
    const matches = cleanWord.match(/[aeiouy]{1,2}/g);
    count += matches ? matches.length : 0;
  }
  
  return Math.max(1, count);
};
