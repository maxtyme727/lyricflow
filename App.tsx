
import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { LyricLine, WritingMethod, Genre } from './types';
import { WRITING_METHODS, GENRES, SONG_STRUCTURES } from './constants';
import { countSyllables } from './utils';
import Sidebar from './components/Sidebar';
import { suggestNextLine, analyzeStructure, generateFullBars, deepRhymeAnalysis, getLineSuggestions } from './geminiService';

const App: React.FC = () => {
  const [lines, setLines] = useState<LyricLine[]>([{ id: '1', text: '', syllables: 0 }]);
  const [currentMethod, setCurrentMethod] = useState<WritingMethod>('freestyle');
  const [currentGenre, setCurrentGenre] = useState<Genre>('hip-hop');
  const [songMessage, setSongMessage] = useState<string>('');
  const [isAiSuggesting, setIsAiSuggesting] = useState(false);
  const [isGeneratingBars, setIsGeneratingBars] = useState(false);
  const [isDeepAnalyzing, setIsDeepAnalyzing] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<string>('');
  const [deepResult, setDeepResult] = useState<string>('');
  const [activeSuggestionId, setActiveSuggestionId] = useState<string | null>(null);
  const [lineSuggestions, setLineSuggestions] = useState<string[]>([]);
  const [isFetchingSuggestions, setIsFetchingSuggestions] = useState(false);

  const applyStructure = (structureId: string) => {
    const structure = SONG_STRUCTURES.find(s => s.id === structureId);
    if (!structure) return;

    const newLines: LyricLine[] = [];
    structure.sections.forEach((section, index) => {
      newLines.push({
        id: Math.random().toString(36).substr(2, 9),
        text: section,
        syllables: 0
      });
      // Add an empty line for writing
      newLines.push({
        id: Math.random().toString(36).substr(2, 9),
        text: '',
        syllables: 0
      });
      // Add spacing unless it's the last section
      if (index < structure.sections.length - 1) {
         newLines.push({
          id: Math.random().toString(36).substr(2, 9),
          text: '',
          syllables: 0
        });
      }
    });

    if (lines.length === 1 && lines[0].text === '') {
      setLines(newLines);
    } else {
      if (window.confirm('Replace current lyrics with this structure? Cancel to append instead.')) {
        setLines(newLines);
      } else {
        setLines(prev => [...prev, ...newLines]);
      }
    }
  };

  useEffect(() => {
    setAnalysis('');
    setDeepResult('');
  }, [currentGenre]);

  const activeMethod = useMemo(() => 
    WRITING_METHODS.find(m => m.id === currentMethod) || WRITING_METHODS[0]
  , [currentMethod]);

  const handleLineChange = (id: string, text: string) => {
    setLines(prev => prev.map(line => 
      line.id === id ? { ...line, text, syllables: countSyllables(text) } : line
    ));
  };

  const addLine = () => {
    const newId = Math.random().toString(36).substr(2, 9);
    setLines(prev => [...prev, { id: newId, text: '', syllables: 0 }]);
  };

  const removeLine = (id: string) => {
    if (lines.length === 1) {
       setLines([{ id: '1', text: '', syllables: 0 }]);
       return;
    }
    setLines(prev => prev.filter(line => line.id !== id));
  };

  const lastLineText = useMemo(() => {
    const lastNonEmpty = [...lines].reverse().find(l => l.text.trim() !== '');
    return lastNonEmpty?.text || '';
  }, [lines]);

  const lastWord = useMemo(() => {
    const lastNonEmpty = [...lines].reverse().find(l => l.text.trim() !== '');
    if (!lastNonEmpty) return '';
    const words = lastNonEmpty.text.trim().split(/\s+/);
    return words[words.length - 1].replace(/[^a-zA-Z]/g, '').toLowerCase();
  }, [lines]);

  const handleAiSuggest = async () => {
    const fullText = lines.map(l => l.text).join('\n');
    if (!fullText.trim()) return;
    setIsAiSuggesting(true);
    try {
      const suggestion = await suggestNextLine(fullText, currentMethod, currentGenre, songMessage);
      const suggestedLines = suggestion.split('\n').filter(l => l.trim() !== '');
      setLines(prev => [
        ...prev,
        ...suggestedLines.map(text => ({
          id: Math.random().toString(36).substr(2, 9),
          text,
          syllables: countSyllables(text)
        }))
      ]);
    } catch (e) {
      console.error(e);
    } finally {
      setIsAiSuggesting(false);
    }
  };

  const handleGenerateBars = async () => {
    const fullText = lines.map(l => l.text).join('\n');
    setIsGeneratingBars(true);
    try {
      const suggestion = await generateFullBars(fullText, currentGenre, songMessage);
      const suggestedLines = suggestion.split('\n').filter(l => l.trim() !== '');
      setLines(prev => [
        ...prev,
        ...suggestedLines.map(text => ({
          id: Math.random().toString(36).substr(2, 9),
          text,
          syllables: countSyllables(text)
        }))
      ]);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingBars(false);
    }
  };

  const handleAnalyze = async () => {
    const fullText = lines.map(l => l.text).join('\n');
    if (!fullText.trim()) return;
    setIsAnalyzing(true);
    try {
      const result = await analyzeStructure(fullText);
      setAnalysis(result);
    } catch (e) {
      console.error(e);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDeepThink = async () => {
    const fullText = lines.map(l => l.text).join('\n');
    if (!fullText.trim()) return;
    setIsDeepAnalyzing(true);
    try {
      const result = await deepRhymeAnalysis(fullText, currentGenre, songMessage);
      setDeepResult(result);
    } catch (e) {
      console.error(e);
    } finally {
      setIsDeepAnalyzing(false);
    }
  };

  const lineGroups = useMemo(() => {
    const groups: LyricLine[][] = [];
    for (let i = 0; i < lines.length; i += 4) {
      groups.push(lines.slice(i, i + 4));
    }
    return groups;
  }, [lines]);

  const handleFetchLineSuggestions = async (lineId: string, text: string) => {
    if (!text.trim()) return;
    setActiveSuggestionId(lineId);
    setIsFetchingSuggestions(true);
    setLineSuggestions([]);
    
    // Get context (previous line)
    const lineIndex = lines.findIndex(l => l.id === lineId);
    const context = lineIndex > 0 ? lines[lineIndex - 1].text : '';

    try {
      const suggestions = await getLineSuggestions(text, currentGenre, context);
      setLineSuggestions(suggestions);
    } catch (e) {
      console.error(e);
    } finally {
      setIsFetchingSuggestions(false);
    }
  };

  const applyLineSuggestion = (lineId: string, newText: string) => {
    handleLineChange(lineId, newText);
    setActiveSuggestionId(null);
    setLineSuggestions([]);
  };

  const calculateFlowScore = (group: LyricLine[]) => {
    const counts = group.filter(l => l.text.trim() !== '').map(l => l.syllables);
    if (counts.length < 2) return null;
    const avg = counts.reduce((a, b) => a + b, 0) / counts.length;
    const variance = counts.reduce((a, b) => a + Math.pow(b - avg, 2), 0) / counts.length;
    return Math.max(0, 100 - (variance * 10));
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-slate-950 text-slate-100">
      <header className="flex items-center justify-between px-6 py-4 bg-slate-900/80 backdrop-blur-xl border-b border-white/5 z-20 shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="w-11 h-11 bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 rounded-2xl flex items-center justify-center font-black text-2xl shadow-xl shadow-indigo-500/20 transform hover:rotate-6 transition-transform cursor-pointer">
            LF
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tighter text-white leading-tight">LYRICFLOW</h1>
            <p className="text-[9px] text-slate-500 font-black uppercase tracking-[0.3em] opacity-80">AI Songwriter Pro</p>
          </div>
        </div>
        
        <div className="flex-1 max-w-xl mx-12">
           <div className="relative group">
              <input 
                type="text" 
                value={songMessage}
                onChange={(e) => setSongMessage(e.target.value)}
                placeholder="Core theme or story message..."
                className="w-full bg-slate-900/50 border border-white/10 rounded-2xl px-5 py-3 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all placeholder:text-slate-600"
              />
              <div className="absolute right-4 top-3 text-[10px] font-black text-slate-700 uppercase group-focus-within:text-indigo-500 transition-colors tracking-widest">Theme</div>
           </div>
        </div>

        <div className="flex items-center gap-4">
          <select 
            value={currentGenre} 
            onChange={(e) => setCurrentGenre(e.target.value as Genre)}
            className="bg-slate-900 border border-white/10 rounded-xl px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {GENRES.map(g => (
              <option key={g.id} value={g.id}>{g.name}</option>
            ))}
          </select>

          <select 
            onChange={(e) => applyStructure(e.target.value)}
            value=""
            className="bg-slate-900 border border-white/10 rounded-xl px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="" disabled>Structure Template</option>
            {SONG_STRUCTURES.map(s => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>

          <button 
            onClick={handleDeepThink}
            disabled={isDeepAnalyzing}
            className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest text-white shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50 transition-all active:scale-95 disabled:opacity-50"
          >
            {isDeepAnalyzing ? (
              <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/></svg>
            )}
            Deep Think
          </button>
        </div>
      </header>

      <main className="flex flex-1 overflow-hidden">
        <div className="flex-1 flex flex-col h-full overflow-y-auto bg-slate-950/50 scroll-smooth">
          <div className="sticky top-0 p-3 bg-slate-900/60 backdrop-blur-md border-b border-white/5 flex items-center justify-between z-10 px-8">
            <div className="flex gap-2">
              {WRITING_METHODS.map(m => (
                <button
                  key={m.id}
                  onClick={() => setCurrentMethod(m.id)}
                  className={`px-4 py-1.5 text-[9px] font-black uppercase tracking-wider rounded-lg transition-all ${
                    currentMethod === m.id 
                      ? 'bg-white/10 text-indigo-400 border border-indigo-500/30' 
                      : 'text-slate-500 hover:text-slate-300 border border-transparent'
                  }`}
                >
                  {m.name}
                </button>
              ))}
            </div>
            <div className="text-[10px] text-slate-600 font-mono font-bold tracking-widest uppercase">
              Grid View &bull; 4/4 Time
            </div>
          </div>

          <div className="max-w-4xl w-full mx-auto px-12 py-12 flex-1">
            {lineGroups.map((group, groupIdx) => {
              const flowScore = calculateFlowScore(group);
              return (
                <div key={groupIdx} className="mb-14 relative group/bar">
                  <div className="flex items-center justify-between mb-5 px-3">
                    <div className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-800 group-hover/bar:text-slate-700 transition-colors">
                      BAR BLOCK {(groupIdx + 1)}
                    </div>
                    {flowScore !== null && (
                      <div className="flex items-center gap-3 bg-slate-900/40 px-3 py-1.5 rounded-full border border-white/5">
                        <span className="text-[9px] font-black uppercase text-slate-500 tracking-wider">Flow consistency</span>
                        <div className="w-24 h-1 bg-slate-800 rounded-full overflow-hidden">
                          <div 
                            className={`h-full transition-all duration-700 ease-out ${flowScore > 85 ? 'bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.5)]' : flowScore > 60 ? 'bg-amber-400' : 'bg-rose-500'}`} 
                            style={{ width: `${flowScore}%` }}
                          />
                        </div>
                        <span className="text-[9px] font-mono text-slate-400">{Math.round(flowScore)}%</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="space-y-4 bg-slate-900/30 p-8 rounded-3xl border border-white/[0.03] backdrop-blur-sm group-hover/bar:border-white/10 transition-all duration-500">
                    {group.map((line, lineIdx) => (
                      <div key={line.id} className="group/line flex items-center gap-6">
                        <div className="w-14 text-right text-[10px] text-slate-800 font-mono font-black tracking-tighter group-focus-within/line:text-indigo-600 transition-colors">
                          {(groupIdx + 1)}.{ (lineIdx + 1) }
                        </div>
                        <div className="relative flex-1 group/input">
                          <input
                            type="text"
                            value={line.text}
                            onChange={(e) => handleLineChange(line.id, e.target.value)}
                            placeholder={lineIdx === 0 && groupIdx === 0 ? "Drop your opening bar..." : "Next bar..."}
                            className="w-full bg-transparent border-none outline-none text-xl md:text-2xl py-3 font-semibold text-slate-100 placeholder:text-slate-900 tracking-tight transition-all pr-8"
                          />
                          <button 
                            onClick={() => activeSuggestionId === line.id ? setActiveSuggestionId(null) : handleFetchLineSuggestions(line.id, line.text)}
                            className={`absolute right-0 top-1/2 -translate-y-1/2 p-1.5 rounded-lg transition-all ${activeSuggestionId === line.id ? 'text-indigo-400 bg-indigo-500/10' : 'text-slate-600 opacity-0 group-hover/input:opacity-100 hover:text-indigo-400 hover:bg-slate-800'}`}
                            title="Get AI Suggestions"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
                          </button>
                          <div className="absolute inset-x-0 bottom-0 h-px bg-slate-800/50 group-focus-within/line:bg-indigo-500 group-focus-within/line:h-[2px] shadow-indigo-500/50 transition-all duration-300"></div>
                          
                          {activeSuggestionId === line.id && (
                            <div className="absolute top-full left-0 z-50 mt-2 w-full bg-slate-900 border border-indigo-500/30 rounded-xl shadow-2xl p-3 animate-in fade-in slide-in-from-top-2">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-[9px] font-black uppercase text-indigo-400 tracking-widest">AI Improvements</span>
                                <button onClick={() => setActiveSuggestionId(null)} className="text-slate-500 hover:text-white"><svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg></button>
                              </div>
                              {isFetchingSuggestions ? (
                                <div className="flex justify-center py-4">
                                  <div className="w-4 h-4 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin"></div>
                                </div>
                              ) : (
                                <div className="space-y-1">
                                  {lineSuggestions.map((suggestion, i) => (
                                    <button
                                      key={i}
                                      onClick={() => applyLineSuggestion(line.id, suggestion)}
                                      className="w-full text-left p-2 rounded-lg hover:bg-indigo-500/10 text-slate-300 hover:text-white text-sm transition-colors flex items-center gap-2 group/sugg"
                                    >
                                      <span className="text-[9px] font-mono text-slate-600 group-hover/sugg:text-indigo-500 w-4">{i+1}.</span>
                                      {suggestion}
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                        <div className={`w-12 h-12 flex items-center justify-center text-[11px] font-mono font-black rounded-xl border transition-all duration-500 ${
                          line.syllables === 0 ? 'opacity-0 scale-75' :
                          line.syllables > 16 ? 'text-rose-400 bg-rose-400/10 border-rose-500/30 scale-110' : 
                          'text-indigo-400 bg-indigo-400/10 border-indigo-500/20'
                        }`}>
                          {line.syllables}
                        </div>
                        <button 
                          onClick={() => removeLine(line.id)}
                          className="opacity-0 group-hover/line:opacity-100 p-2 text-slate-700 hover:text-rose-500 hover:bg-rose-500/10 transition-all rounded-xl"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}

            <div className="mt-12 flex flex-wrap gap-4 pb-24">
              <button 
                onClick={addLine}
                className="flex items-center gap-3 px-8 py-4 bg-slate-900 hover:bg-slate-800 border border-white/5 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] text-white transition-all hover:scale-[1.02] active:scale-95 shadow-xl"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
                Next Bar
              </button>
              <button 
                onClick={handleGenerateBars}
                disabled={isGeneratingBars}
                className="flex items-center gap-3 px-8 py-4 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-900 disabled:text-slate-700 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] text-white transition-all shadow-2xl shadow-indigo-600/30 hover:scale-[1.02] active:scale-95"
              >
                {isGeneratingBars ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" /></svg>
                )}
                Auto-Fill 4 Bars
              </button>
              <button 
                onClick={handleAiSuggest}
                disabled={isAiSuggesting || !lines[0].text}
                className="flex items-center gap-3 px-8 py-4 bg-slate-900/50 hover:bg-slate-800 border border-white/5 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] text-slate-300 hover:text-white transition-all active:scale-95"
              >
                {isAiSuggesting ? "Cooking..." : "Fast Ghostwrite"}
              </button>
              <button 
                onClick={handleAnalyze}
                disabled={isAnalyzing || !lines[0].text}
                className="flex items-center gap-3 px-8 py-4 bg-slate-900/50 hover:bg-slate-800 border border-white/5 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] text-slate-300 hover:text-white transition-all active:scale-95"
              >
                {isAnalyzing ? "Auditing..." : "Audit Structure"}
              </button>
            </div>

            {analysis && (
              <div className="mt-16 p-8 bg-slate-900/60 rounded-3xl border border-white/5 relative shadow-inner animate-in fade-in zoom-in duration-500">
                <button onClick={() => setAnalysis('')} className="absolute top-6 right-6 text-slate-600 hover:text-rose-400 transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
                <h3 className="font-black text-indigo-400 text-xs uppercase tracking-[0.4em] mb-6">Structural Audit</h3>
                <div className="text-[13px] text-slate-400 whitespace-pre-wrap leading-loose font-medium italic">
                  {analysis}
                </div>
              </div>
            )}
          </div>
        </div>

        <Sidebar 
          lastWord={lastWord} 
          lastLineText={lastLineText}
          selectedGenre={currentGenre}
          songMessage={songMessage}
          deepAnalysisResult={deepResult}
          lines={lines}
          onSuggestionSelect={(content) => {
            const lastLineIdx = lines.length - 1;
            const lastLine = lines[lastLineIdx];
            if (content.includes('\n')) {
              const newLines = content.split('\n').filter(t => t.trim() !== '').map(text => ({
                id: Math.random().toString(36).substr(2, 9),
                text,
                syllables: countSyllables(text)
              }));
              setLines(prev => [...prev.slice(0, -1), ...newLines]);
            } else {
              handleLineChange(lastLine.id, lastLine.text + (lastLine.text ? ' ' : '') + content);
            }
          }}
        />
      </main>
      
      <footer className="px-8 py-4 bg-slate-900/90 backdrop-blur-xl border-t border-white/5 text-[10px] text-slate-600 flex justify-between items-center z-20">
        <div className="flex gap-8">
          <div className="flex items-center gap-3 group">
            <span className="font-black uppercase tracking-widest text-slate-700 group-hover:text-indigo-500 transition-colors">Total Bars:</span>
            <span className="text-slate-400 font-mono font-black">{Math.ceil(lines.length / 4)}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-black uppercase tracking-widest text-slate-700">Vocabulary:</span>
            <span className="text-slate-400 font-mono font-black">{new Set(lines.map(l => l.text.split(' ')).flat()).size} unique</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
           <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]"></div>
           <div className="uppercase tracking-[0.4em] font-black text-slate-800 text-[9px] hover:text-slate-600 cursor-default transition-colors">
             LYRICFLOW ENGINE v2.5 FAST-GROUNDED
           </div>
        </div>
        <div className="flex gap-6 font-black uppercase tracking-widest">
          <span className="hover:text-indigo-400 cursor-pointer transition-colors">Cloud Sync</span>
          <span className="hover:text-pink-400 cursor-pointer transition-colors">Export .LYRIC</span>
        </div>
      </footer>
    </div>
  );
};

export default App;
