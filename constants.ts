
import { WritingMethodConfig, GenreConfig } from './types';

export const WRITING_METHODS: WritingMethodConfig[] = [
  {
    id: 'freestyle',
    name: 'Freestyle',
    description: 'Standard creative flow without specific constraints.',
    instructions: 'Just start writing. Focus on the core emotion or message of your song.'
  },
  {
    id: 'object-writing',
    name: 'Object Writing',
    description: 'Dive deep into sensory details of a single object or memory.',
    instructions: 'Pick an object. Spend 10 minutes writing everything you can smell, taste, feel, see, and hear about it.'
  },
  {
    id: 'rhyme-first',
    name: 'Rhyme Mapping',
    description: 'Plan your rhyme scheme before writing the full lines.',
    instructions: 'Decide your end-words first (e.g., AABB or ABAB) and then build the story around them.'
  },
  {
    id: 'sensory',
    name: 'Sense Bound',
    description: 'Forcing a line for each of the five senses.',
    instructions: 'Challenge yourself: write one line for Sight, one for Sound, one for Touch, etc.'
  },
  {
    id: 'story-teller',
    name: 'Story Teller',
    description: 'Focus on narrative progression, characters, and plot.',
    instructions: 'Write your lyrics like a story. Establish a setting, introduce a conflict, and build to a resolution.'
  },
  {
    id: 'call-and-response',
    name: 'Call & Response',
    description: 'Create a dialogue between lead vocals and backing vocals.',
    instructions: 'Write a line (Call) and then write a response to it. Great for choruses and group anthems.'
  },
  {
    id: 'freewriting',
    name: 'Freewriting',
    description: 'Write continuously without editing or stopping.',
    instructions: 'Set a timer for 5-10 minutes. Write whatever comes to mind without stopping to correct or judge. Capture the raw flow.'
  },
  {
    id: 'corrido-mode',
    name: 'Corrido Mode',
    description: 'Specialized mode for writing Mexican Corridos.',
    instructions: 'Focus on storytelling, honor, and legacy. Use 3/4 time signature rhythm (waltz). Structure often follows a strict rhyme scheme (ABCB) and tells a chronological story.'
  }
];

export const GENRES: GenreConfig[] = [
  {
    id: 'pop',
    name: 'Pop',
    themes: ['Love', 'Heartbreak', 'Celebration', 'Self-EmpowerMENT'],
    vocabulary: 'Relatable, current, simple, catchy phrases.',
    structure: 'Verse-Chorus-Verse-Chorus-Bridge-Chorus'
  },
  {
    id: 'rock',
    name: 'Rock',
    themes: ['Rebellion', 'Social Issues', 'Personal Struggle', 'Energy'],
    vocabulary: 'Raw, gritty, metaphorical, strong verbs.',
    structure: 'Verse-Chorus-Verse-Chorus-Solo-Chorus'
  },
  {
    id: 'country',
    name: 'Country',
    themes: ['Storytelling', 'Home', 'Family', 'Working Class Life'],
    vocabulary: 'Conversational, narrative, imagery-heavy (trucks, roads, stars).',
    structure: 'Verse-Chorus-Verse-Chorus-Chorus'
  },
  {
    id: 'hip-hop',
    name: 'Hip-Hop',
    themes: ['Ambition', 'Identity', 'City Life', 'Social Commentary'],
    vocabulary: 'Complex wordplay, internal rhymes, slang, rhythmic focus.',
    structure: 'Verse-Verse-Chorus-Verse'
  },
  {
    id: 'trap',
    name: 'Trap',
    themes: ['Money', 'Hustle', 'Luxury', 'Street Loyalty'],
    vocabulary: 'Aggressive, triplets, heavy slang, repetitive rhythmic hooks.',
    structure: 'Intro-Verse-Chorus-Verse-Chorus-Outro'
  },
  {
    id: 'oldie',
    name: 'Oldie',
    themes: ['Young Love', 'Summer Nights', 'Nostalgia', 'Dancing'],
    vocabulary: 'Classic, romantic, doo-wop style, melodic innocence.',
    structure: 'AABA (Verse-Verse-Bridge-Verse)'
  },
  {
    id: 'love',
    name: 'Love Ballad',
    themes: ['Devotion', 'Intimacy', 'Longing', 'Deep Connection'],
    vocabulary: 'Tender, emotive, poetic, soft imagery.',
    structure: 'Verse-Chorus-Verse-Chorus-Bridge-Chorus'
  },
  {
    id: 'corrido',
    name: 'Corrido',
    themes: ['Honor', 'Local Legends', 'Family Legacy', 'Struggle'],
    vocabulary: 'Story-driven, regional folk, formal narrative, specific names.',
    structure: 'Strophic (Repeating Verses) or ABCB rhyme scheme.'
  },
  {
    id: 'folk',
    name: 'Folk',
    themes: ['Nature', 'History', 'Simple Truths', 'Melancholy'],
    vocabulary: 'Poetic, acoustic imagery, archaic or timeless words.',
    structure: 'Strophic (AABB) or Verse-Chorus'
  }
];

export const SONG_STRUCTURES: import('./types').SongStructureConfig[] = [
  {
    id: 'verse-chorus',
    name: 'Verse-Chorus',
    sections: ['[Verse 1]', '[Chorus]', '[Verse 2]', '[Chorus]']
  },
  {
    id: 'verse-chorus-bridge',
    name: 'Verse-Chorus-Bridge',
    sections: ['[Verse 1]', '[Chorus]', '[Verse 2]', '[Chorus]', '[Bridge]', '[Chorus]']
  },
  {
    id: 'pop-structure',
    name: 'Pop Standard',
    sections: ['[Intro]', '[Verse 1]', '[Chorus]', '[Verse 2]', '[Chorus]', '[Bridge]', '[Chorus]', '[Outro]']
  },
  {
    id: 'aaba',
    name: 'AABA (Classic)',
    sections: ['[Verse 1]', '[Verse 2]', '[Bridge]', '[Verse 3]']
  }
];

export const SYLLABLE_VOWEL_GROUPS = /[aeiouy]+/gi;
