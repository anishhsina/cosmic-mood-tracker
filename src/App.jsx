import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Sparkles, Moon, Sun, Cloud, Zap, Heart, Coffee, Star, TrendingUp, Calendar, BarChart3, Trash2, Download } from 'lucide-react';

const STORAGE_KEY = 'cosmic_mood_history';

const App = () => {
  const [particles, setParticles] = useState([]);
  const [selectedMood, setSelectedMood] = useState(null);
  const [moodHistory, setMoodHistory] = useState([]);
  const [showAnimation, setShowAnimation] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [quote, setQuote] = useState('');

  const moods = [
    { id: 1, name: 'Happy', icon: Sun, color: 'from-yellow-400 to-orange-500', emoji: '😊', glow: 'shadow-yellow-500' },
    { id: 2, name: 'Calm', icon: Moon, color: 'from-blue-400 to-purple-500', emoji: '😌', glow: 'shadow-blue-500' },
    { id: 3, name: 'Energetic', icon: Zap, color: 'from-pink-400 to-red-500', emoji: '⚡', glow: 'shadow-pink-500' },
    { id: 4, name: 'Dreamy', icon: Cloud, color: 'from-purple-400 to-pink-500', emoji: '☁️', glow: 'shadow-purple-500' },
    { id: 5, name: 'Loved', icon: Heart, color: 'from-red-400 to-pink-500', emoji: '❤️', glow: 'shadow-red-500' },
    { id: 6, name: 'Focused', icon: Coffee, color: 'from-amber-600 to-yellow-500', emoji: '☕', glow: 'shadow-amber-500' },
  ];

  const moodQuotes = {
    Happy: "Happiness is not by chance, but by choice! ✨",
    Calm: "In the midst of chaos, find peace within. 🌙",
    Energetic: "Your energy introduces you before you speak! ⚡",
    Dreamy: "Dream big, sparkle more, shine bright! ☁️",
    Loved: "Love is the bridge between hearts. ❤️",
    Focused: "Focus is the gateway to greatness! ☕"
  };

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      setMoodHistory(parsed);
      calculateStreak(parsed);
    }
  }, []);

  useEffect(() => {
    if (moodHistory.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(moodHistory));
      calculateStreak(moodHistory);
    }
  }, [moodHistory]);

  useEffect(() => {
    const interval = setInterval(() => {
      setParticles(prev => {
        const newParticles = prev
          .map(p => ({ ...p, y: p.y - 2, opacity: p.opacity - 0.02 }))
          .filter(p => p.opacity > 0);
        
        if (Math.random() > 0.7) {
          newParticles.push({
            id: Date.now() + Math.random(),
            x: Math.random() * 100,
            y: 100,
            opacity: 1,
            size: Math.random() * 3 + 1
          });
        }
        
        return newParticles;
      });
    }, 50);

    return () => clearInterval(interval);
  }, []);

  const calculateStreak = useCallback((history) => {
    if (history.length === 0) {
      setCurrentStreak(0);
      return;
    }

    const today = new Date().toDateString();
    const uniqueDays = new Set(history.map(m => new Date(m.date).toDateString()));
    
    if (uniqueDays.has(today)) {
      setCurrentStreak(uniqueDays.size);
    } else {
      setCurrentStreak(uniqueDays.size);
    }
  }, []);

  const moodStats = useMemo(() => {
    const stats = {};
    moods.forEach(mood => {
      stats[mood.name] = moodHistory.filter(m => m.name === mood.name).length;
    });
    return stats;
  }, [moodHistory, moods]);

  const mostFrequentMood = useMemo(() => {
    if (moodHistory.length === 0) return null;
    const entries = Object.entries(moodStats);
    const max = Math.max(...entries.map(([, count]) => count));
    return entries.find(([, count]) => count === max)?.[0];
  }, [moodStats, moodHistory]);

  const launchMood = useCallback((mood) => {
    setSelectedMood(mood);
    setShowAnimation(true);
    setQuote(moodQuotes[mood.name]);
    
    const newMood = {
      ...mood,
      timestamp: new Date().toLocaleTimeString(),
      date: new Date().toISOString(),
      id: Date.now()
    };
    
    setMoodHistory(prev => [newMood, ...prev]);

    for (let i = 0; i < 30; i++) {
      setTimeout(() => {
        setParticles(prev => [...prev, {
          id: Date.now() + i + Math.random(),
          x: 50 + (Math.random() - 0.5) * 40,
          y: 50,
          opacity: 1,
          size: Math.random() * 4 + 2,
          color: mood.color
        }]);
      }, i * 30);
    }

    setTimeout(() => {
      setShowAnimation(false);
      setQuote('');
    }, 3000);
  }, [moodQuotes]);

  const clearHistory = useCallback(() => {
    if (window.confirm('Are you sure you want to clear all mood history?')) {
      setMoodHistory([]);
      localStorage.removeItem(STORAGE_KEY);
      setCurrentStreak(0);
    }
  }, []);

  const exportData = useCallback(() => {
    const dataStr = JSON.stringify(moodHistory, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mood-data-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }, [moodHistory]);

  const todaysMoods = useMemo(() => {
    const today = new Date().toDateString();
    return moodHistory.filter(m => new Date(m.date).toDateString() === today);
  }, [moodHistory]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-purple-900 to-black overflow-hidden relative">
      {particles.map(p => (
        <div
          key={p.id}
          className="absolute rounded-full bg-white pointer-events-none"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            opacity: p.opacity,
            transition: 'all 0.05s linear',
            boxShadow: '0 0 10px rgba(255,255,255,0.8)'
          }}
        />
      ))}

      <div className="absolute top-6 left-1/2 transform -translate-x-1/2 text-center z-10">
        <div className="flex items-center justify-center gap-3 mb-2">
          <Sparkles className="text-yellow-300 animate-pulse" size={32} />
          <h1 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400">
            Cosmic Mood
          </h1>
          <Sparkles className="text-yellow-300 animate-pulse" size={32} />
        </div>
        <p className="text-purple-300 text-lg">Launch your emotions into the universe</p>
        
        <div className="flex items-center justify-center gap-6 mt-4">
          <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/20">
            <TrendingUp className="text-green-400" size={20} />
            <span className="text-white font-bold">{currentStreak}</span>
            <span className="text-purple-300 text-sm">Day Streak</span>
          </div>
          
          <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/20">
            <Calendar className="text-blue-400" size={20} />
            <span className="text-white font-bold">{todaysMoods.length}</span>
            <span className="text-purple-300 text-sm">Today</span>
          </div>

          <button
            onClick={() => setShowStats(!showStats)}
            className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/20 hover:bg-white/20 transition-all"
          >
            <BarChart3 className="text-pink-400" size={20} />
            <span className="text-white text-sm">Stats</span>
          </button>
        </div>
      </div>

      {showAnimation && selectedMood && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-30 text-center">
          <div className="animate-bounce">
            <div className={`text-9xl bg-gradient-to-br ${selectedMood.color} bg-clip-text text-transparent mb-4`}>
              {selectedMood.emoji}
            </div>
          </div>
          {quote && (
            <div className="text-white text-2xl font-bold bg-black/50 backdrop-blur-md px-6 py-3 rounded-2xl border border-white/20 animate-pulse">
              {quote}
            </div>
          )}
        </div>
      )}

      {showStats && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-20 w-full max-w-md px-4">
          <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-8 border-2 border-white/30 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-3xl font-bold text-white">Your Stats</h2>
              <button
                onClick={() => setShowStats(false)}
                className="text-white/70 hover:text-white text-2xl"
              >
                ×
              </button>
            </div>

            {mostFrequentMood && (
              <div className="mb-6 p-4 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-2xl border border-white/20">
                <p className="text-purple-300 text-sm mb-1">Most Frequent Mood</p>
                <p className="text-white text-2xl font-bold">{mostFrequentMood}</p>
              </div>
            )}

            <div className="space-y-3 mb-6">
              {moods.map(mood => (
                <div key={mood.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{mood.emoji}</span>
                    <span className="text-white">{mood.name}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-32 h-2 bg-white/20 rounded-full overflow-hidden">
                      <div
                        className={`h-full bg-gradient-to-r ${mood.color} transition-all duration-500`}
                        style={{
                          width: `${(moodStats[mood.name] / Math.max(...Object.values(moodStats), 1)) * 100}%`
                        }}
                      />
                    </div>
                    <span className="text-white font-bold w-8 text-right">{moodStats[mood.name]}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <button
                onClick={exportData}
                disabled={moodHistory.length === 0}
                className="flex-1 flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-500 disabled:cursor-not-allowed text-white px-4 py-3 rounded-xl font-semibold transition-all"
              >
                <Download size={18} />
                Export
              </button>
              <button
                onClick={clearHistory}
                disabled={moodHistory.length === 0}
                className="flex-1 flex items-center justify-center gap-2 bg-red-500 hover:bg-red-600 disabled:bg-gray-500 disabled:cursor-not-allowed text-white px-4 py-3 rounded-xl font-semibold transition-all"
              >
                <Trash2 size={18} />
                Clear
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 mt-8">
        <div className="grid grid-cols-3 gap-6">
          {moods.map((mood) => {
            const Icon = mood.icon;
            const count = moodStats[mood.name] || 0;
            return (
              <button
                key={mood.id}
                onClick={() => launchMood(mood)}
                className={`group relative w-28 h-28 rounded-2xl bg-gradient-to-br ${mood.color} 
                  hover:scale-110 transform transition-all duration-300 
                  shadow-lg hover:shadow-2xl ${mood.glow} hover:shadow-xl
                  flex flex-col items-center justify-center gap-2
                  border-2 border-white/20 hover:border-white/40`}
              >
                <div className="absolute inset-0 bg-white/0 group-hover:bg-white/10 rounded-2xl transition-all duration-300" />
                <Icon className="text-white relative z-10" size={36} />
                <span className="text-white font-bold text-sm relative z-10">{mood.name}</span>
                <div className="absolute -top-2 -right-2 text-3xl group-hover:scale-125 transition-transform duration-300">
                  {mood.emoji}
                </div>
                {count > 0 && (
                  <div className="absolute -bottom-2 -right-2 bg-white text-purple-900 text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center border-2 border-purple-900">
                    {count}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {moodHistory.length > 0 && !showStats && (
        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 w-full max-w-2xl px-4">
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Star className="text-yellow-300" size={24} />
                <h2 className="text-2xl font-bold text-white">Mood Constellation</h2>
              </div>
              <span className="text-purple-300 text-sm">{moodHistory.length} total moods</span>
            </div>
            <div className="space-y-2 max-h-48 overflow-y-auto scrollbar-thin scrollbar-thumb-purple-500 scrollbar-track-transparent">
              {moodHistory.slice(0, 8).map((mood, index) => (
                <div
                  key={mood.id}
                  className={`flex items-center justify-between p-3 rounded-xl bg-gradient-to-r ${mood.color} bg-opacity-20
                    transform transition-all duration-500 backdrop-blur-sm border border-white/20`}
                  style={{
                    animation: `slideIn 0.5s ease-out ${index * 0.1}s both`
                  }}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{mood.emoji}</span>
                    <div>
                      <p className="text-white font-semibold">{mood.name}</p>
                      <p className="text-purple-200 text-sm">{mood.timestamp}</p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    {[...Array(5)].map((_, i) => (
                      <div
                        key={i}
                        className="w-2 h-2 rounded-full bg-white/50"
                        style={{
                          animation: `twinkle 1s ease-in-out ${i * 0.2}s infinite`
                        }}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(-50px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        
        @keyframes twinkle {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 1; }
        }

        .scrollbar-thin::-webkit-scrollbar {
          width: 6px;
        }
        
        .scrollbar-thumb-purple-500::-webkit-scrollbar-thumb {
          background-color: rgb(168, 85, 247);
          border-radius: 3px;
        }
        
        .scrollbar-track-transparent::-webkit-scrollbar-track {
          background-color: transparent;
        }
      `}</style>
    </div>
  );
};

export default App;