
import { GoogleGenAI, Type } from "@google/genai";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

const withRetry = async <T>(fn: () => Promise<T>, retries = 3, delay = 1000): Promise<T> => {
  try {
    return await fn();
  } catch (error: any) {
    const isTransient = error.status === 503 || error.status === 429 || 
                        error.message?.includes('503') || error.message?.includes('unavailable') ||
                        error.message?.includes('overloaded');
    if (retries > 0 && isTransient) {
      console.warn(`Gemini API transient error, retrying... (${retries} left)`, error);
      await new Promise(resolve => setTimeout(resolve, delay));
      return withRetry(fn, retries - 1, delay * 2);
    }
    throw error;
  }
};

/**
 * Fast suggestions using the lightest model for low latency.
 */
export const suggestNextLine = async (context: string, method: string, genre: string, message: string) => {
  const ai = getAI();
  const systemPrompt = `As a songwriting assistant specializing in ${genre} and using the "${method}" method. 
  The core message of the song is: "${message}".`;
  
  const response = await withRetry(() => ai.models.generateContent({
    model: 'gemini-2.5-flash-lite-latest',
    contents: `Based on the message "${message}", suggest the next 2 lines for this lyric:\n\n${context}\n\nEnsure it matches the ${genre} style and maintains a good rhyme scheme.`,
    config: {
      systemInstruction: systemPrompt,
      temperature: 0.8,
    }
  }));
  return response.text;
};

/**
 * Deep Thinking Analysis for complex rhyme and structure improvements.
 * Uses gemini-3-pro-preview with maximum thinking budget.
 */
export const deepRhymeAnalysis = async (lyrics: string, genre: string, message: string) => {
  const ai = getAI();
  const response = await withRetry(() => ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `Critique these lyrics for a ${genre} song with the message: "${message}". 
    Focus on:
    1. Internal and end rhymes (suggest more unique or slant rhymes where clichés exist).
    2. Meter and "Flow" consistency.
    3. How well it conveys the theme.
    Provide specific "Rewrite Options" for weak sections.
    
    Lyrics:
    ${lyrics}`,
    config: {
      thinkingConfig: { thinkingBudget: 32768 },
      temperature: 0.7,
    }
  }));
  return response.text;
};

/**
 * Search Grounding to verify references, cultural mentions, or find modern slang.
 */
export const searchGroundingCheck = async (query: string) => {
  const ai = getAI();
  const response = await withRetry(() => ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: query,
    config: {
      tools: [{ googleSearch: {} }],
    },
  }));
  
  const text = response.text;
  const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
    title: chunk.web?.title,
    uri: chunk.web?.uri
  })).filter((s: any) => s.title && s.uri) || [];
  
  return { text, sources };
};

/**
 * Chatbot functionality for general songwriting Q&A.
 */
export const songAssistantChat = async (history: {role: 'user' | 'model', parts: {text: string}[]}[], message: string) => {
  const ai = getAI();
  const chat = ai.chats.create({
    model: 'gemini-3-pro-preview',
    history: history,
    config: {
      systemInstruction: "You are a world-class songwriting coach. Help the user with lyrics, rhymes, story structure, and music theory. Be encouraging and creative.",
    }
  });
  
  const response = await withRetry(() => chat.sendMessage({ message }));
  return response.text;
};

export const getRhymes = async (word: string) => {
  const ai = getAI();
  const response = await withRetry(() => ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Find rhymes for the word "${word}". 
    Return a JSON object with three arrays: "perfect", "near", and "slant".
    Limit to 10 words per category.
    Example: {"perfect": ["cat", "bat"], "near": ["bad", "pad"], "slant": ["cut", "bet"]}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          perfect: { type: Type.ARRAY, items: { type: Type.STRING } },
          near: { type: Type.ARRAY, items: { type: Type.STRING } },
          slant: { type: Type.ARRAY, items: { type: Type.STRING } }
        }
      },
      temperature: 0.7,
    }
  }));
  try {
    return JSON.parse(response.text);
  } catch (e) {
    return { perfect: [], near: [], slant: [] };
  }
};

export const generateThematicIdeas = async (genre: string, mood: string) => {
  const ai = getAI();
  const response = await withRetry(() => ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Generate 10 creative songwriting prompts and keywords for a ${mood} ${genre} song.
    Return as a JSON array of strings.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: { type: Type.STRING }
      },
      temperature: 0.9,
    }
  }));
  try {
    return JSON.parse(response.text);
  } catch (e) {
    return [];
  }
};

export const analyzeSyllables = async (text: string) => {
  const ai = getAI();
  const response = await withRetry(() => ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analyze the syllables in the text: "${text}".
    1. Provide a breakdown of syllables per word (e.g. "hel-lo (2)").
    2. Suggest 3 alternative words/phrases with different syllable counts for the main concepts.
    
    Return JSON:
    {
      "breakdown": ["word-1 (1)", "word-2 (2)"],
      "total": 3,
      "alternatives": [
        {"original": "word", "suggestions": ["alt1 (1)", "alt2 (3)"]}
      ]
    }`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          breakdown: { type: Type.ARRAY, items: { type: Type.STRING } },
          total: { type: Type.NUMBER },
          alternatives: { 
            type: Type.ARRAY, 
            items: { 
              type: Type.OBJECT,
              properties: {
                original: { type: Type.STRING },
                suggestions: { type: Type.ARRAY, items: { type: Type.STRING } }
              }
            } 
          }
        }
      }
    }
  }));
  try {
    return JSON.parse(response.text);
  } catch (e) {
    return null;
  }
};

export const generateRhymingOptions = async (lastLine: string, genre: string, message: string) => {
  const ai = getAI();
  const response = await withRetry(() => ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `The last line was: "${lastLine}". 
    The song theme is: "${message}".
    Generate 4 different options for the next line that rhyme with "${lastLine}" in a ${genre} style.
    Return as a JSON array of strings.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: { type: Type.STRING }
      },
      temperature: 0.8,
    }
  }));
  try {
    return JSON.parse(response.text);
  } catch (e) {
    return [];
  }
};

export const generateFullBars = async (context: string, genre: string, message: string) => {
  const ai = getAI();
  const response = await withRetry(() => ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `Generate exactly 4 bars (lines) of lyrics for a ${genre} song. 
    Topic: "${message}"
    Context so far: "${context}"
    Requirements: 
    1. Strong rhythm/meter.
    2. Clever rhyme scheme.
    3. Max 12-14 syllables.
    Return ONLY the 4 lines.`,
    config: {
      temperature: 0.85,
    }
  }));
  return response.text;
};

export const transcribeAudio = async (base64Data: string, mimeType: string) => {
  const ai = getAI();
  const response = await withRetry(() => ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: [
      { inlineData: { data: base64Data, mimeType: mimeType } },
      { text: "Transcribe this audio recording of a song idea. Just give me the text." },
    ],
  }));
  return response.text;
};

export const rhymeifyNotes = async (notes: string, genre: string) => {
  const ai = getAI();
  const response = await withRetry(() => ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Transform these scattered notes into structured, rhyming lyrics for a ${genre} song. 
    
    IMPORTANT: 
    1. DO NOT CUT THE CONTENT SHORT. Process the entirety of the provided notes.
    2. ORGANIZE IN SECTIONS: If the content is long, use headers like [Verse 1], [Chorus], [Bridge], [Verse 2].
    3. Maintain a consistent meter suitable for ${genre}.
    4. Ensure the rhyming is clever and captures the emotional essence of the notes.
    
    NOTES:
    "${notes}"`,
    config: { 
      temperature: 0.7,
      thinkingConfig: { thinkingBudget: 0 }
    }
  }));
  return response.text;
};

/**
 * Generates Suno-style style prompt hashtags based on lyrics and genre.
 */
export const generateSunoPrompt = async (lyrics: string, genre: string) => {
  const ai = getAI();
  const response = await withRetry(() => ai.models.generateContent({
    model: 'gemini-2.5-flash-lite-latest',
    contents: `Based on these lyrics and the genre "${genre}", generate a Suno AI style prompt for the "Style" field. 
    
    Requirements:
    1. Use a series of descriptive hashtags and comma-separated tags.
    2. Focus on mood, sub-genre, instrumentation, and vocal style.
    3. Include bracketed tags like [Genre: ...], [Style: ...], [Vocal: ...], [Tempo: ...].
    4. Ensure it includes a dense list of hashtags at the end (e.g., #melodic #uplifting #80sSynth).
    5. Keep it concise and optimized for Suno's style input.
    
    Lyrics:
    ${lyrics.substring(0, 500)}`,
    config: {
      temperature: 0.8,
    }
  }));
  return response.text;
};

export const getGenreStyleGuide = async (genre: string) => {
  const ai = getAI();
  const response = await withRetry(() => ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Provide a concise 3-point style guide for ${genre} lyrics.`,
    config: { temperature: 0.5 }
  }));
  return response.text;
};

export const analyzeAndExtendBars = async (pastedBars: string, genre: string, message: string) => {
  const ai = getAI();
  const response = await withRetry(() => ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analyze these bars:
    "${pastedBars}"
    
    Song Theme: "${message}"
    Genre: ${genre}
    
    Tasks:
    1. Identify the rhyme scheme and meter.
    2. Suggest 4 new bars that continue this context and match the rhyme scheme.
    
    Return as JSON:
    {
      "analysis": "string describing rhyme/meter",
      "suggestions": ["bar 1", "bar 2", "bar 3", "bar 4"]
    }`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          analysis: { type: Type.STRING },
          suggestions: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        },
        required: ["analysis", "suggestions"]
      },
      temperature: 0.8,
    }
  }));
  try {
    return JSON.parse(response.text);
  } catch (e) {
    return { analysis: "Error analyzing", suggestions: [] };
  }
};

export const analyzeStructure = async (lyrics: string) => {
  const ai = getAI();
  const response = await withRetry(() => ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analyze these lyrics for rhyme scheme and meter:\n\n${lyrics}`,
    config: { temperature: 0.3 }
  }));
  return response.text;
};

export const getLineSuggestions = async (line: string, genre: string, context: string) => {
  const ai = getAI();
  const response = await withRetry(() => ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analyze this lyric line: "${line}".
    Context: "${context}".
    Genre: ${genre}.
    
    Provide 3 alternative versions of this line to improve:
    1. Word choice (more impactful verbs/imagery).
    2. Syllable count/flow (better rhythm).
    3. Rhyme potential (easier to rhyme with).
    
    Return as JSON array of strings.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: { type: Type.STRING }
      },
      temperature: 0.7,
    }
  }));
  try {
    return JSON.parse(response.text);
  } catch (e) {
    return [];
  }
};
export const generateMetaphors = async (topic: string, genre: string, message: string) => {
  const ai = getAI();
  const response = await withRetry(() => ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Generate 5 creative metaphors about "${topic}" for a ${genre} song with theme: "${message}".`,
    config: { temperature: 0.9 }
  }));
  return response.text;
};
