
/**
 * Simple syllable counter for English words.
 */
export function countSyllables(word: string): number {
  word = word.toLowerCase();
  if (word.length <= 3) return 1;
  word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '');
  word = word.replace(/^y/, '');
  const syllables = word.match(/[aeiouy]{1,2}/g);
  return syllables ? syllables.length : 1;
}

export interface ReadabilityStats {
  wordCount: number;
  sentenceCount: number;
  characterCount: number;
  syllableCount: number;
  complexWordCount: number;
}

export function getStats(text: string): ReadabilityStats {
  const words = text.trim().split(/\s+/).filter(w => w.length > 0);
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const characters = text.replace(/\s/g, '').length;
  
  let syllableCount = 0;
  let complexWordCount = 0;
  
  words.forEach(word => {
    const s = countSyllables(word);
    syllableCount += s;
    if (s >= 3) complexWordCount++;
  });

  return {
    wordCount: words.length || 0,
    sentenceCount: sentences.length || 0,
    characterCount: characters || 0,
    syllableCount,
    complexWordCount
  };
}

export interface ReadabilityScores {
  fleschKincaid: number;
  gunningFog: number;
  smog: number;
  colemanLiau: number;
  ari: number;
}

export function calculateScores(stats: ReadabilityStats): ReadabilityScores {
  const { wordCount, sentenceCount, characterCount, syllableCount, complexWordCount } = stats;
  
  if (wordCount === 0 || sentenceCount === 0) {
    return { fleschKincaid: 0, gunningFog: 0, smog: 0, colemanLiau: 0, ari: 0 };
  }

  // Flesch-Kincaid Grade Level
  const fk = 0.39 * (wordCount / sentenceCount) + 11.8 * (syllableCount / wordCount) - 15.59;

  // Gunning Fog Index
  const gf = 0.4 * ((wordCount / sentenceCount) + 100 * (complexWordCount / wordCount));

  // SMOG Index
  const smog = 1.0430 * Math.sqrt(30 * complexWordCount / sentenceCount) + 3.1291;

  // Coleman-Liau Index
  const L = (characterCount / wordCount) * 100;
  const S = (sentenceCount / wordCount) * 100;
  const cl = 0.0588 * L - 0.296 * S - 15.8;

  // Automated Readability Index (ARI)
  const ari = 4.71 * (characterCount / wordCount) + 0.5 * (wordCount / sentenceCount) - 21.43;

  return {
    fleschKincaid: Math.max(0, parseFloat(fk.toFixed(1))),
    gunningFog: Math.max(0, parseFloat(gf.toFixed(1))),
    smog: Math.max(0, parseFloat(smog.toFixed(1))),
    colemanLiau: Math.max(0, parseFloat(cl.toFixed(1))),
    ari: Math.max(0, parseFloat(ari.toFixed(1)))
  };
}

export function getGradeLevelDescription(score: number): string {
  if (score <= 6) return "Easy (5th-6th Grade)";
  if (score <= 8) return "Average (7th-8th Grade)";
  if (score <= 10) return "Fairly Difficult (9th-10th Grade)";
  if (score <= 12) return "Difficult (11th-12th Grade)";
  if (score <= 16) return "Very Difficult (College)";
  return "Extremely Difficult (Graduate)";
}
