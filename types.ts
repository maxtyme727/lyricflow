
export interface LyricLine {
  id: string;
  text: string;
  syllables: number;
}

export type WritingMethod = 'freestyle' | 'object-writing' | 'rhyme-first' | 'sensory' | 'story-teller' | 'call-and-response' | 'freewriting' | 'corrido-mode';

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

export type SongStructure = 'verse-chorus' | 'aaba' | 'verse-chorus-bridge' | 'pop-structure';

export interface SongStructureConfig {
  id: SongStructure;
  name: string;
  sections: string[];
}
