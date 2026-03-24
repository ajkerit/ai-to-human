
import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, 
  Zap, 
  Copy, 
  Check, 
  RefreshCw, 
  BarChart3, 
  Info, 
  ArrowRight,
  Sparkles,
  FileText,
  AlertCircle
} from 'lucide-react';
import { getStats, calculateScores, getGradeLevelDescription, ReadabilityScores } from './lib/readability';
import { optimizeReadability } from './services/gemini';

export default function App() {
  const [inputText, setInputText] = useState('');
  const [optimizedText, setOptimizedText] = useState('');
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [targetGrade, setTargetGrade] = useState('8th Grade');

  const inputStats = useMemo(() => getStats(inputText), [inputText]);
  const inputScores = useMemo(() => calculateScores(inputStats), [inputStats]);

  const optimizedStats = useMemo(() => getStats(optimizedText), [optimizedText]);
  const optimizedScores = useMemo(() => calculateScores(optimizedStats), [optimizedStats]);

  const handleOptimize = async () => {
    if (!inputText.trim()) return;
    
    setIsOptimizing(true);
    setError(null);
    try {
      const result = await optimizeReadability(inputText, targetGrade);
      setOptimizedText(result);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(optimizedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const ScoreCard = ({ title, score, target, description }: { title: string, score: number, target?: number, description: string }) => {
    const isGood = target ? score <= target : score <= 10;
    return (
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
        <div className="flex justify-between items-start mb-2">
          <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{title}</h4>
          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${isGood ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
            {score}
          </span>
        </div>
        <p className="text-sm font-medium text-slate-800">{description}</p>
      </div>
    );
  };

  const ComparisonSection = ({ label, text, scores, stats }: { label: string, text: string, scores: ReadabilityScores, stats: any }) => (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          {label === 'Original' ? <FileText className="w-5 h-5 text-slate-400" /> : <Sparkles className="w-5 h-5 text-indigo-500" />}
          {label}
        </h3>
        <div className="text-xs text-slate-500 font-mono">
          {stats.wordCount} words • {stats.sentenceCount} sentences
        </div>
      </div>
      
      <div className="flex-1 min-h-[300px] bg-slate-50 rounded-2xl border border-slate-200 p-6 mb-6 overflow-auto">
        <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
          {text || <span className="text-slate-400 italic">No text provided yet...</span>}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <ScoreCard 
          title="Flesch-Kincaid" 
          score={scores.fleschKincaid} 
          description={getGradeLevelDescription(scores.fleschKincaid)}
        />
        <ScoreCard 
          title="Gunning Fog" 
          score={scores.gunningFog} 
          description={`Index: ${scores.gunningFog}`}
        />
        <ScoreCard 
          title="ARI" 
          score={scores.ari} 
          description={`Level: ${scores.ari}`}
        />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">Readability<span className="text-indigo-600">AI</span></h1>
          </div>
          <div className="flex items-center gap-4">
            <select 
              value={targetGrade}
              onChange={(e) => setTargetGrade(e.target.value)}
              className="text-sm border-slate-200 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 bg-slate-50 px-3 py-1.5 outline-none border"
            >
              <option>5th Grade</option>
              <option>8th Grade</option>
              <option>10th Grade</option>
              <option>12th Grade</option>
              <option>College</option>
            </select>
            <button 
              onClick={handleOptimize}
              disabled={isOptimizing || !inputText.trim()}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 shadow-sm"
            >
              {isOptimizing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              Optimize
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Input Area */}
        <section className="mb-12">
          <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-200 overflow-hidden">
            <div className="p-1">
              <textarea
                placeholder="Paste your complex article or text here..."
                className="w-full min-h-[200px] p-8 text-lg text-slate-800 placeholder:text-slate-400 focus:outline-none resize-none"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
              />
            </div>
            <div className="bg-slate-50 px-8 py-4 border-t border-slate-100 flex items-center justify-between">
              <div className="flex gap-6">
                <div className="flex flex-col">
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Words</span>
                  <span className="text-sm font-mono font-bold text-slate-700">{inputStats.wordCount}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Sentences</span>
                  <span className="text-sm font-mono font-bold text-slate-700">{inputStats.sentenceCount}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Grade Level</span>
                  <span className="text-sm font-mono font-bold text-indigo-600">{inputScores.fleschKincaid}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 text-slate-500 text-xs italic">
                <Info className="w-3 h-3" />
                AI will optimize for {targetGrade} level
              </div>
            </div>
          </div>
        </section>

        {/* Error Message */}
        <AnimatePresence>
          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mb-8 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 text-red-700"
            >
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <p className="text-sm font-medium">{error}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Comparison Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-12 items-start">
          {/* Before */}
          <ComparisonSection 
            label="Original" 
            text={inputText} 
            scores={inputScores} 
            stats={inputStats} 
          />

          {/* After */}
          <div className="relative">
            <ComparisonSection 
              label="Optimized" 
              text={optimizedText} 
              scores={optimizedScores} 
              stats={optimizedStats} 
            />
            
            {optimizedText && (
              <div className="absolute top-0 right-0">
                <button 
                  onClick={handleCopy}
                  className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors shadow-sm"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                  {copied ? 'Copied!' : 'Copy Text'}
                </button>
              </div>
            )}

            {isOptimizing && (
              <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] rounded-2xl flex flex-col items-center justify-center z-20">
                <div className="bg-white p-8 rounded-3xl shadow-2xl border border-slate-100 flex flex-col items-center gap-4">
                  <div className="relative">
                    <div className="w-12 h-12 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
                    <Sparkles className="w-5 h-5 text-indigo-600 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                  </div>
                  <div className="text-center">
                    <p className="font-bold text-slate-800">AI is Rewriting...</p>
                    <p className="text-xs text-slate-500 mt-1">Simplifying structure & vocabulary</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Analytics Dashboard */}
        <section className="mt-16 pt-16 border-t border-slate-200">
          <div className="flex items-center gap-3 mb-8">
            <BarChart3 className="w-6 h-6 text-indigo-600" />
            <h2 className="text-2xl font-bold text-slate-800">Detailed Analytics</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <h4 className="text-sm font-bold text-slate-400 uppercase mb-4">SMOG Index</h4>
              <div className="flex items-end gap-2">
                <span className="text-3xl font-bold text-slate-800">{optimizedScores.smog}</span>
                <span className="text-xs text-slate-500 mb-1">vs {inputScores.smog}</span>
              </div>
              <p className="text-xs text-slate-500 mt-2">Measures years of education needed to understand text.</p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <h4 className="text-sm font-bold text-slate-400 uppercase mb-4">Coleman-Liau</h4>
              <div className="flex items-end gap-2">
                <span className="text-3xl font-bold text-slate-800">{optimizedScores.colemanLiau}</span>
                <span className="text-xs text-slate-500 mb-1">vs {inputScores.colemanLiau}</span>
              </div>
              <p className="text-xs text-slate-500 mt-2">Relies on characters instead of syllables per word.</p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <h4 className="text-sm font-bold text-slate-400 uppercase mb-4">Complex Words</h4>
              <div className="flex items-end gap-2">
                <span className="text-3xl font-bold text-slate-800">{optimizedStats.complexWordCount}</span>
                <span className="text-xs text-slate-500 mb-1">vs {inputStats.complexWordCount}</span>
              </div>
              <p className="text-xs text-slate-500 mt-2">Words with 3 or more syllables.</p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <h4 className="text-sm font-bold text-slate-400 uppercase mb-4">Avg. Sentence</h4>
              <div className="flex items-end gap-2">
                <span className="text-3xl font-bold text-slate-800">
                  {optimizedStats.wordCount > 0 ? (optimizedStats.wordCount / optimizedStats.sentenceCount).toFixed(1) : 0}
                </span>
                <span className="text-xs text-slate-500 mb-1">words</span>
              </div>
              <p className="text-xs text-slate-500 mt-2">Shorter sentences significantly improve clarity.</p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="mt-24 bg-slate-900 text-slate-400 py-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-6">
            <Zap className="w-5 h-5 text-indigo-400" />
            <span className="text-lg font-bold text-white">ReadabilityAI</span>
          </div>
          <p className="text-sm max-w-md mx-auto mb-8">
            Empowering clear communication through advanced AI analysis and linguistic optimization.
          </p>
          <div className="text-xs border-t border-slate-800 pt-8">
            © 2026 ReadabilityAI. Powered by Gemini.
          </div>
        </div>
      </footer>
    </div>
  );
}
