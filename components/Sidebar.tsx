
import React, { useState, useEffect, useRef } from 'react';
import { 
  getRhymes, 
  generateMetaphors, 
  getGenreStyleGuide, 
  transcribeAudio, 
  rhymeifyNotes,
  songAssistantChat,
  searchGroundingCheck,
  generateSunoPrompt,
  generateRhymingOptions,
  analyzeAndExtendBars,
  generateThematicIdeas,
  analyzeSyllables
} from '../geminiService';
import { Genre, LyricLine } from '../types';
import { GENRES } from '../constants';

interface SidebarProps {
  lastWord: string;
  lastLineText: string;
  onSuggestionSelect: (content: string) => void;
  selectedGenre: Genre;
  songMessage: string;
  deepAnalysisResult?: string;
  lines: LyricLine[];
}

const Sidebar: React.FC<SidebarProps> = ({ lastWord, lastLineText, onSuggestionSelect, selectedGenre, songMessage, deepAnalysisResult, lines }) => {
  const [activeTab, setActiveTab] = useState<'tools' | 'ideas' | 'chat'>('tools');
  const [rhymes, setRhymes] = useState<{perfect: string[], near: string[], slant: string[]}>({ perfect: [], near: [], slant: [] });
  const [rhymeBars, setRhymeBars] = useState<string[]>([]);
  const [rhymeType, setRhymeType] = useState<'perfect' | 'near' | 'slant'>('perfect');
  const [genreGuide, setGenreGuide] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [rhymeBarsLoading, setRhymeBarsLoading] = useState(false);
  const [analyzerLoading, setAnalyzerLoading] = useState(false);
  const [metaphorLoading, setMetaphorLoading] = useState(false);
  const [thematicLoading, setThematicLoading] = useState(false);
  const [syllableLoading, setSyllableLoading] = useState(false);
  const [manualWord, setManualWord] = useState('');
  
  // Bar Analyzer states
  const [pastedBars, setPastedBars] = useState('');
  const [analyzerResult, setAnalyzerResult] = useState<{analysis: string, suggestions: string[]} | null>(null);

  // Metaphor states
  const [metaphorTopic, setMetaphorTopic] = useState('');
  const [metaphors, setMetaphors] = useState<string[]>([]);

  // Thematic states
  const [mood, setMood] = useState('energetic');
  const [thematicIdeas, setThematicIdeas] = useState<string[]>([]);

  // Syllable states
  const [syllableText, setSyllableText] = useState('');
  const [syllableAnalysis, setSyllableAnalysis] = useState<{breakdown: string[], total: number, alternatives: {original: string, suggestions: string[]}[]} | null>(null);
  
  // Ideas tab
  const [scratchNotes, setScratchNotes] = useState('');
  const [transcribing, setTranscribing] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [sunoPrompt, setSunoPrompt] = useState('');
  const [isGeneratingSuno, setIsGeneratingSuno] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Chat tab
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState<{role: 'user' | 'model', text: string}[]>([]);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatCopySuccess, setChatCopySuccess] = useState(false);

  // Search tab states
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResult, setSearchResult] = useState<{text: string, sources: {title: string, uri: string}[]} | null>(null);

  const currentGenreConfig = GENRES.find(g => g.id === selectedGenre);

  const handleChat = async () => {
    if (!chatInput.trim()) return;
    const userMsg = chatInput;
    setChatInput('');
    
    // Format history for the API
    const apiHistory = chatHistory.map(msg => ({
      role: msg.role,
      parts: [{ text: msg.text }]
    }));
    
    setChatHistory(prev => [...prev, { role: 'user', text: userMsg }]);
    setChatLoading(true);
    try {
      const response = await songAssistantChat(apiHistory, userMsg);
      setChatHistory(prev => [...prev, { role: 'model', text: response }]);
    } catch (e) {
      console.error(e);
    } finally {
      setChatLoading(false);
    }
  };

  const handleExportLyrics = () => {
    const text = lines.map(l => l.text).join('\n');
    navigator.clipboard.writeText(text);
    setChatCopySuccess(true);
    setTimeout(() => setChatCopySuccess(false), 2000);
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setLoading(true);
    try {
      const result = await searchGroundingCheck(searchQuery);
      setSearchResult(result);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchRhymes = async (wordToSearch: string) => {
    const word = wordToSearch || manualWord || lastWord;
    if (!word) return;
    setLoading(true);
    try {
      const results = await getRhymes(word);
      setRhymes(results);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateThematic = async () => {
    setThematicLoading(true);
    try {
      const ideas = await generateThematicIdeas(selectedGenre, mood);
      setThematicIdeas(ideas);
    } catch (e) {
      console.error(e);
    } finally {
      setThematicLoading(false);
    }
  };

  const handleAnalyzeSyllables = async () => {
    if (!syllableText.trim()) return;
    setSyllableLoading(true);
    try {
      const result = await analyzeSyllables(syllableText);
      setSyllableAnalysis(result);
    } catch (e) {
      console.error(e);
    } finally {
      setSyllableLoading(false);
    }
  };

  const fetchRhymeBars = async () => {
    if (!lastLineText) return;
    setRhymeBarsLoading(true);
    try {
      const results = await generateRhymingOptions(lastLineText, selectedGenre, songMessage);
      setRhymeBars(results);
    } catch (e) {
      console.error(e);
    } finally {
      setRhymeBarsLoading(false);
    }
  };

  const handleAnalyzeAndExtend = async () => {
    if (!pastedBars.trim()) return;
    setAnalyzerLoading(true);
    try {
      const result = await analyzeAndExtendBars(pastedBars, selectedGenre, songMessage);
      setAnalyzerResult(result);
    } catch (e) {
      console.error(e);
    } finally {
      setAnalyzerLoading(false);
    }
  };

  const handleGenerateMetaphors = async () => {
    if (!metaphorTopic.trim()) return;
    setMetaphorLoading(true);
    try {
      const result = await generateMetaphors(metaphorTopic, selectedGenre, songMessage);
      // Split by newlines and clean up numbers/bullets
      const list = result.split('\n').filter(l => l.trim() !== '').map(l => l.replace(/^[\d\.\-\*]+\s*/, '').trim());
      setMetaphors(list);
    } catch (e) {
      console.error(e);
    } finally {
      setMetaphorLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setTranscribing(true);
    
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const base64 = (reader.result as string).split(',')[1];
        const text = await transcribeAudio(base64, file.type);
        setTranscription(text);
      } catch (err) {
        console.error(err);
      } finally {
        setTranscribing(false);
      }
    };
    reader.onerror = () => {
      console.error("Error reading file");
      setTranscribing(false);
    };
    reader.readAsDataURL(file);
  };

  const handleRhymeifyNotes = async () => {
    if (!scratchNotes.trim()) return;
    setLoading(true);
    try {
      const result = await rhymeifyNotes(scratchNotes, selectedGenre);
      setScratchNotes(result);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateSunoTags = async () => {
    if (!scratchNotes.trim()) return;
    setIsGeneratingSuno(true);
    try {
      const tags = await generateSunoPrompt(scratchNotes, selectedGenre);
      setSunoPrompt(tags);
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingSuno(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(sunoPrompt);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  useEffect(() => {
    setRhymes({ perfect: [], near: [], slant: [] });
    setRhymeBars([]);
    setAnalyzerResult(null);
    setMetaphors([]);
    setThematicIdeas([]);
    setSyllableAnalysis(null);
    const fetchGuide = async () => {
      setLoading(true);
      try {
        const guide = await getGenreStyleGuide(selectedGenre);
        setGenreGuide(guide);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchGuide();
  }, [selectedGenre]);

  return (
    <div className="w-full lg:w-96 flex flex-col bg-slate-900 border-l border-slate-800 h-full overflow-hidden shadow-2xl">
      <div className="flex border-b border-slate-800 p-2 gap-1">
        {(['tools', 'ideas', 'chat'] as const).map(tab => (
          <button 
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${activeTab === tab ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-6 scrollbar-thin">
        {activeTab === 'tools' ? (
          <>
            {deepAnalysisResult && (
              <div className="bg-indigo-950/30 p-4 rounded-xl border border-indigo-500/30 animate-in fade-in slide-in-from-top-2">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-black uppercase text-indigo-400 flex items-center gap-2">
                    <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></div>
                    Deep Thinking Critique
                  </h3>
                </div>
                <div className="text-[11px] text-slate-300 leading-relaxed whitespace-pre-wrap italic">
                  {deepAnalysisResult}
                </div>
              </div>
            )}

            <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700/50">
              <h3 className="text-xs font-bold uppercase text-slate-500 mb-3 flex items-center gap-2">
                Style Guide: {selectedGenre}
              </h3>
              <div className="space-y-3">
                <p className="text-xs text-slate-300">{currentGenreConfig?.structure}</p>
                <div className="flex flex-wrap gap-1">
                  {currentGenreConfig?.themes.map(t => (
                    <span key={t} className="px-1.5 py-0.5 bg-slate-700/50 rounded text-[9px] text-slate-400 border border-slate-700">{t}</span>
                  ))}
                </div>
                <div className="mt-4 pt-4 border-t border-slate-700/50">
                  <span className="text-[9px] font-bold text-indigo-400 uppercase">Pro Tip</span>
                  <p className="text-xs text-slate-400 italic mt-1 leading-relaxed">{genreGuide}</p>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-4 bg-slate-800/20 p-4 rounded-xl border border-slate-800">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-indigo-400 uppercase">Rhymes</h3>
                <div className="flex bg-slate-800 rounded-md p-0.5">
                  <button onClick={() => setRhymeType('perfect')} className={`px-2 py-0.5 text-[9px] rounded ${rhymeType === 'perfect' ? 'bg-indigo-600 text-white' : 'text-slate-500'}`}>Perfect</button>
                  <button onClick={() => setRhymeType('near')} className={`px-2 py-0.5 text-[9px] rounded ${rhymeType === 'near' ? 'bg-indigo-600 text-white' : 'text-slate-500'}`}>Near</button>
                  <button onClick={() => setRhymeType('slant')} className={`px-2 py-0.5 text-[9px] rounded ${rhymeType === 'slant' ? 'bg-indigo-600 text-white' : 'text-slate-500'}`}>Slant</button>
                </div>
              </div>
              <div className="flex gap-2">
                <input type="text" placeholder={lastWord || "Find rhymes..."} className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white" value={manualWord} onChange={(e) => setManualWord(e.target.value)}/>
                <button onClick={() => fetchRhymes('')} className="bg-indigo-600 p-2 rounded-lg"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg></button>
              </div>
              <div className="grid grid-cols-3 gap-1 max-h-40 overflow-y-auto">
                {rhymes[rhymeType]?.map((r, i) => (
                  <button key={i} onClick={() => onSuggestionSelect(r)} className="bg-slate-800 hover:bg-slate-700 p-1.5 rounded text-[10px] text-slate-300 border border-slate-700 transition-all">{r}</button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-4 bg-indigo-900/10 p-4 rounded-xl border border-indigo-500/20">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-indigo-400 uppercase">Rhyme Bars</h3>
                <button 
                  onClick={fetchRhymeBars} 
                  disabled={rhymeBarsLoading || !lastLineText}
                  className="text-[9px] font-black uppercase text-indigo-500 hover:text-indigo-400 disabled:opacity-50 transition-colors"
                >
                  {rhymeBarsLoading ? 'Thinking...' : 'Generate Options'}
                </button>
              </div>
              <p className="text-[9px] text-slate-500 italic">Rhyming with: "{lastLineText || '...'}"</p>
              <div className="space-y-2">
                {rhymeBars.map((bar, i) => (
                  <button 
                    key={i} 
                    onClick={() => onSuggestionSelect(bar)} 
                    className="w-full text-left bg-slate-800/50 hover:bg-slate-800 p-3 rounded-lg text-[11px] text-slate-200 border border-slate-700/50 transition-all hover:border-indigo-500/30"
                  >
                    {bar}
                  </button>
                ))}
                {rhymeBars.length === 0 && !rhymeBarsLoading && (
                  <div className="text-center py-4 border border-dashed border-slate-800 rounded-lg">
                    <p className="text-[10px] text-slate-600 uppercase tracking-widest">No bars generated</p>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-4 bg-slate-800/40 p-4 rounded-xl border border-slate-700/50">
              <h3 className="text-xs font-bold text-emerald-400 uppercase">Bar Analyzer & Extender</h3>
              <textarea 
                placeholder="Paste bars here to analyze rhyme scheme and get continuations..." 
                className="w-full h-24 bg-slate-900 border border-slate-700 rounded-lg p-3 text-[11px] text-white resize-none focus:ring-1 focus:ring-emerald-500 outline-none"
                value={pastedBars}
                onChange={(e) => setPastedBars(e.target.value)}
              />
              <button 
                onClick={handleAnalyzeAndExtend}
                disabled={analyzerLoading || !pastedBars.trim()}
                className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 py-2 rounded-lg text-[10px] font-black uppercase text-white transition-all active:scale-95"
              >
                {analyzerLoading ? 'Analyzing...' : 'Analyze & Suggest'}
              </button>
              
              {analyzerResult && (
                <div className="space-y-3 animate-in fade-in slide-in-from-top-2">
                  <div className="p-3 bg-black/20 rounded-lg border border-emerald-500/20">
                    <span className="text-[9px] font-bold text-emerald-500 uppercase">Analysis</span>
                    <p className="text-[10px] text-slate-300 mt-1 italic">{analyzerResult.analysis}</p>
                  </div>
                  <div className="space-y-1.5">
                    <span className="text-[9px] font-bold text-emerald-500 uppercase">Suggested Continuations</span>
                    {analyzerResult.suggestions.map((bar, i) => (
                      <button 
                        key={i} 
                        onClick={() => onSuggestionSelect(bar)} 
                        className="w-full text-left bg-slate-800/60 hover:bg-slate-700 p-2.5 rounded-lg text-[10px] text-slate-200 border border-slate-700 transition-all"
                      >
                        {bar}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-4 bg-purple-900/10 p-4 rounded-xl border border-purple-500/20">
              <h3 className="text-xs font-bold text-purple-400 uppercase">Metaphor Creator</h3>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  placeholder="Topic (e.g., 'heartbreak', 'city lights')..." 
                  className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:ring-1 focus:ring-purple-500 outline-none"
                  value={metaphorTopic}
                  onChange={(e) => setMetaphorTopic(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleGenerateMetaphors()}
                />
                <button 
                  onClick={handleGenerateMetaphors} 
                  disabled={metaphorLoading || !metaphorTopic.trim()}
                  className="bg-purple-600 hover:bg-purple-500 disabled:bg-slate-800 p-2 rounded-lg transition-all active:scale-95"
                >
                  {metaphorLoading ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  ) : (
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
                  )}
                </button>
              </div>
              {metaphors.length > 0 && (
                <div className="space-y-2 mt-2">
                  {metaphors.map((m, i) => (
                    <button 
                      key={i} 
                      onClick={() => onSuggestionSelect(m)} 
                      className="w-full text-left bg-slate-800/60 hover:bg-slate-700 p-2.5 rounded-lg text-[10px] text-slate-200 border border-slate-700 transition-all"
                    >
                      {m}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-4 bg-cyan-900/10 p-4 rounded-xl border border-cyan-500/20">
              <h3 className="text-xs font-bold text-cyan-400 uppercase">Syllable Lab</h3>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  placeholder="Analyze word/phrase..." 
                  className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:ring-1 focus:ring-cyan-500 outline-none"
                  value={syllableText}
                  onChange={(e) => setSyllableText(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAnalyzeSyllables()}
                />
                <button 
                  onClick={handleAnalyzeSyllables} 
                  disabled={syllableLoading || !syllableText.trim()}
                  className="bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 p-2 rounded-lg transition-all active:scale-95"
                >
                  {syllableLoading ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  ) : (
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"/></svg>
                  )}
                </button>
              </div>
              {syllableAnalysis && (
                <div className="space-y-3 mt-2 animate-in fade-in slide-in-from-top-2">
                  <div className="flex items-center justify-between bg-slate-800/50 p-2 rounded-lg border border-slate-700">
                    <div className="flex flex-wrap gap-1">
                      {syllableAnalysis.breakdown.map((b, i) => (
                        <span key={i} className="text-[10px] text-cyan-300 font-mono bg-cyan-900/30 px-1.5 py-0.5 rounded">{b}</span>
                      ))}
                    </div>
                    <span className="text-[10px] font-black text-slate-400 bg-slate-800 px-2 py-0.5 rounded-full border border-slate-700">{syllableAnalysis.total} total</span>
                  </div>
                  {syllableAnalysis.alternatives.length > 0 && (
                    <div className="space-y-2">
                      <span className="text-[9px] font-bold text-cyan-500 uppercase">Alternatives</span>
                      {syllableAnalysis.alternatives.map((alt, i) => (
                        <div key={i} className="text-[10px] text-slate-300">
                          <span className="text-slate-500 italic mr-2">{alt.original}:</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {alt.suggestions.map((s, j) => (
                              <button key={j} onClick={() => onSuggestionSelect(s.replace(/\s\(\d+\)$/, ''))} className="bg-slate-800 hover:bg-slate-700 px-2 py-1 rounded text-cyan-200 border border-slate-700 transition-all">{s}</button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-4 border-t border-slate-800 pt-6">
              <h3 className="text-xs font-bold text-pink-400 uppercase">Grounding Search</h3>
              <div className="flex gap-2">
                <input type="text" placeholder="Check fact or reference..." className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}/>
                <button onClick={handleSearch} className="bg-pink-600 p-2 rounded-lg transition-all active:scale-95"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg></button>
              </div>
              {searchResult && (
                <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl">
                  <p className="text-[11px] text-slate-300 mb-2">{searchResult.text}</p>
                  <div className="space-y-1">
                    {searchResult.sources.map((s, i) => (
                      <a key={i} href={s.uri} target="_blank" rel="noreferrer" className="block text-[9px] text-indigo-400 hover:underline truncate">🔗 {s.title}</a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </>
        ) : activeTab === 'ideas' ? (
          <>
            <div className="flex flex-col gap-4 bg-orange-900/10 p-4 rounded-xl border border-orange-500/20">
              <h3 className="text-xs font-bold text-orange-400 uppercase">Thematic Generator</h3>
              <div className="flex gap-2">
                <select 
                  value={mood} 
                  onChange={(e) => setMood(e.target.value)}
                  className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:ring-1 focus:ring-orange-500 outline-none"
                >
                  <option value="energetic">Energetic</option>
                  <option value="happy">Happy</option>
                  <option value="sad">Sad</option>
                  <option value="angry">Angry</option>
                  <option value="hopeful">Hopeful</option>
                  <option value="chill">Chill</option>
                  <option value="dark">Dark</option>
                  <option value="romantic">Romantic</option>
                </select>
                <button 
                  onClick={handleGenerateThematic} 
                  disabled={thematicLoading}
                  className="bg-orange-600 hover:bg-orange-500 disabled:bg-slate-800 p-2 rounded-lg transition-all active:scale-95"
                >
                  {thematicLoading ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  ) : (
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
                  )}
                </button>
              </div>
              {thematicIdeas.length > 0 && (
                <div className="space-y-2 mt-2 max-h-40 overflow-y-auto scrollbar-thin">
                  {thematicIdeas.map((idea, i) => (
                    <button 
                      key={i} 
                      onClick={() => onSuggestionSelect(idea)} 
                      className="w-full text-left bg-slate-800/60 hover:bg-slate-700 p-2.5 rounded-lg text-[10px] text-slate-200 border border-slate-700 transition-all"
                    >
                      {idea}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-4 bg-pink-900/10 p-4 rounded-xl border border-pink-900/20">
              <h3 className="text-xs font-bold text-pink-400 uppercase">Voice Transcribe</h3>
              <input type="file" ref={fileInputRef} className="hidden" accept="audio/*" onChange={handleFileUpload}/>
              <button onClick={() => fileInputRef.current?.click()} className="w-full bg-pink-600 py-3 rounded-xl text-[10px] font-black uppercase text-white transition-all flex items-center justify-center gap-2">
                {transcribing ? <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"/></svg>}
                Upload Note
              </button>
              {transcription && (
                <div className="text-[11px] text-slate-300 bg-slate-800 p-3 rounded-lg border border-slate-700">
                  {transcription}
                  <button onClick={() => onSuggestionSelect(transcription)} className="mt-2 w-full py-1.5 bg-indigo-600 rounded text-[9px] font-black uppercase">Add to Lyrics</button>
                </div>
              )}
            </div>
            
            <div className="flex flex-col gap-4 bg-slate-800/20 p-4 rounded-xl border border-slate-800">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-indigo-400 uppercase">Lyric Organizer</h3>
                {scratchNotes && (
                   <button 
                    onClick={() => onSuggestionSelect(scratchNotes)} 
                    className="text-[9px] font-black uppercase text-slate-500 hover:text-white transition-colors"
                  >
                    Sync Editor
                  </button>
                )}
              </div>
              <textarea 
                placeholder="Paste raw notes here... I'll structure them into verses and choruses." 
                className="w-full h-64 bg-slate-900 border border-slate-700 rounded-lg p-4 text-[11px] leading-relaxed text-white resize-none focus:ring-1 focus:ring-indigo-500 outline-none transition-all scrollbar-thin shadow-inner" 
                value={scratchNotes} 
                onChange={(e) => setScratchNotes(e.target.value)}
              />
              
              <div className="grid grid-cols-2 gap-2">
                <button 
                  onClick={handleRhymeifyNotes} 
                  disabled={loading || !scratchNotes.trim()}
                  className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 py-3 rounded-xl text-[10px] font-black uppercase text-white flex items-center justify-center gap-2 transition-all active:scale-95 shadow-xl shadow-indigo-600/20"
                >
                  {loading ? <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16m-7 6h7"/></svg>}
                  Structure
                </button>
                <button 
                  onClick={handleGenerateSunoTags} 
                  disabled={isGeneratingSuno || !scratchNotes.trim()}
                  className="bg-amber-600 hover:bg-amber-500 disabled:bg-slate-800 py-3 rounded-xl text-[10px] font-black uppercase text-white flex items-center justify-center gap-2 transition-all active:scale-95 shadow-xl shadow-amber-600/20"
                >
                  {isGeneratingSuno ? <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"/></svg>}
                  Suno Prompt
                </button>
              </div>

              {sunoPrompt && (
                <div className="mt-2 space-y-2 animate-in fade-in slide-in-from-bottom-3 duration-500">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-[9px] font-black text-amber-500 uppercase tracking-widest">Suno Prompt Box</span>
                    <button 
                      onClick={copyToClipboard} 
                      className={`text-[9px] font-black uppercase transition-colors ${copySuccess ? 'text-green-500' : 'text-slate-500 hover:text-white'}`}
                    >
                      {copySuccess ? 'Copied!' : 'Copy Prompt'}
                    </button>
                  </div>
                  <textarea 
                    readOnly
                    className="w-full h-32 bg-black/40 border border-amber-600/20 rounded-xl p-3 text-[10px] text-amber-100 font-mono leading-relaxed resize-none focus:outline-none"
                    value={sunoPrompt}
                  />
                  <p className="text-[8px] text-slate-600 text-center uppercase tracking-tight">Ready for Suno AI Music Generator</p>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex flex-col h-full gap-4">
             <div className="flex items-center justify-between px-2 pb-2 border-b border-slate-800">
                <span className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Song Assistant</span>
                <button 
                  onClick={handleExportLyrics}
                  className={`text-[9px] font-bold uppercase tracking-wider flex items-center gap-1 transition-colors ${chatCopySuccess ? 'text-emerald-400' : 'text-indigo-400 hover:text-indigo-300'}`}
                >
                  {chatCopySuccess ? (
                    <>
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
                      Copied!
                    </>
                  ) : (
                    <>
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg>
                      Copy Lyrics
                    </>
                  )}
                </button>
             </div>
             <div className="flex-1 space-y-4 overflow-y-auto pr-2 pb-4 scrollbar-thin">
                {chatHistory.length === 0 && (
                  <div className="text-center py-10 opacity-50">
                    <p className="text-xs italic text-slate-500">No messages yet. Ask me anything about your song!</p>
                  </div>
                )}
                {chatHistory.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] p-3 rounded-2xl text-[11px] leading-relaxed ${msg.role === 'user' ? 'bg-indigo-600 text-white rounded-br-none' : 'bg-slate-800 text-slate-200 rounded-bl-none border border-slate-700'}`}>
                      {msg.text}
                    </div>
                  </div>
                ))}
                {chatLoading && <div className="flex justify-start"><div className="bg-slate-800 p-3 rounded-2xl rounded-bl-none border border-slate-700 flex gap-1"><div className="w-1 h-1 bg-slate-500 rounded-full animate-bounce"></div><div className="w-1 h-1 bg-slate-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div><div className="w-1 h-1 bg-slate-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div></div></div>}
             </div>
             <div className="mt-auto pt-4 border-t border-slate-800 flex gap-2">
                <input 
                  type="text" 
                  value={chatInput} 
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleChat()}
                  placeholder="Ask Coach..." 
                  className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-xs text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                />
                <button onClick={handleChat} disabled={chatLoading} className="bg-indigo-600 p-2 rounded-xl active:scale-95 transition-all">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/></svg>
                </button>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Sidebar;
