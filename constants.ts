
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

export const SYLLABLE_VOWEL_GROUPS = /[aeiouy]+/gi;
