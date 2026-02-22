
export interface LyricLine {
  id: string;
  text: string;
  syllables: number;
}

export type WritingMethod = 'freestyle' | 'object-writing' | 'rhyme-first' | 'sensory';

export type Genre = 'pop' | 'rock' | 'country' | 'hip-hop' | 'folk' | 'r&b' | 'trap' | 'oldie' | 'love' | 'corrido';

export interface Suggestion {
  type: 'rhyme' | 'line' | 'metaphor';
  content: string;
}

export interface WritingMethodConfig {
  id: WritingMethod;
  name: string;
  description: string;
  instructions: string;
}

export interface GenreConfig {
  id: Genre;
  name: string;
  themes: string[];
  vocabulary: string;
  structure: string;
}

export interface TranscriptionResult {
  text: string;
  timestamp: number;
}
