import React, { useState, useEffect, useMemo } from 'react';
import questionsData from './questions.json';

const shuffle = (array, seed) => {
  let m = array.length, t, i;
  let currSeed = seed;
  const newArray = [...array];
  while (m) {
    i = Math.floor(Math.abs(Math.sin(currSeed++)) * 10000 % 1 * m--);
    t = newArray[m];
    newArray[m] = newArray[i];
    newArray[i] = t;
  }
  return newArray;
};

const App = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [isFinished, setIsFinished] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [startTime] = useState(() => {
    const saved = localStorage.getItem('prova_master_startTime');
    return saved ? parseInt(saved) : Date.now();
  });
  const [currentTime, setCurrentTime] = useState(Date.now());
  const [seed] = useState(() => {
    const saved = localStorage.getItem('prova_master_seed');
    if (saved) return parseInt(saved);
    const s = Math.floor(Math.random() * 1000000);
    localStorage.setItem('prova_master_seed', s.toString());
    return s;
  });

  const shuffledQuestions = useMemo(() => {
    let qs = [...questionsData];
    qs = shuffle(qs, seed);
    return qs.map(q => {
      if (q.type === 'MC' && q.options) {
        return { ...q, options: shuffle([...q.options], seed + 123) };
      }
      return q;
    });
  }, [seed]);

  useEffect(() => {
    const savedAnswers = localStorage.getItem('prova_master_answers');
    if (savedAnswers) setAnswers(JSON.parse(savedAnswers));
    const savedIndex = localStorage.getItem('prova_master_index');
    if (savedIndex) setCurrentIndex(parseInt(savedIndex));

    localStorage.setItem('prova_master_startTime', startTime.toString());

    const timer = setInterval(() => setCurrentTime(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    localStorage.setItem('prova_master_answers', JSON.stringify(answers));
    localStorage.setItem('prova_master_index', currentIndex.toString());
  }, [answers, currentIndex]);

  const handleAnswer = (id, val) => setAnswers(prev => ({ ...prev, [id]: val }));

  const calculateScore = () => {
    return shuffledQuestions.reduce((acc, q) => acc + (answers[q.id] === q.answer ? 1 : 0), 0);
  };

  const progress = ((currentIndex + 1) / shuffledQuestions.length) * 100;

  if (isFinished) {
    const score = calculateScore();
    const diff = Math.floor((currentTime - startTime) / 1000);
    const timeStr = `${Math.floor(diff/3600)}h ${Math.floor((diff%3600)/60)}m ${diff%60}s`;

    return (
      <div className={`min-h-screen p-4 md:p-8 ${darkMode ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-900'}`}>
        <div className="max-w-4xl mx-auto bg-white dark:bg-slate-800 rounded-3xl shadow-2xl p-8">
          <h1 className="text-3xl font-black mb-8 text-center">Resultado</h1>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
            <div className="bg-slate-50 dark:bg-slate-700 p-4 rounded-xl text-center">
              <p className="text-xs font-bold text-slate-400 uppercase">Acertos</p>
              <p className="text-2xl font-black">{score} / {shuffledQuestions.length}</p>
            </div>
            <div className="bg-slate-50 dark:bg-slate-700 p-4 rounded-xl text-center">
              <p className="text-xs font-bold text-slate-400 uppercase">Percentual</p>
              <p className="text-2xl font-black text-green-500">{(score/shuffledQuestions.length*100).toFixed(1)}%</p>
            </div>
            <div className="bg-slate-50 dark:bg-slate-700 p-4 rounded-xl text-center">
              <p className="text-xs font-bold text-slate-400 uppercase">Tempo</p>
              <p className="text-xl font-black">{timeStr}</p>
            </div>
          </div>
          <button onClick={() => { localStorage.clear(); window.location.reload(); }} className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold mb-10">Tentar Novamente</button>

          <div className="space-y-6">
            {shuffledQuestions.map((q, idx) => (
              <div key={q.id} className={`p-6 border-l-4 rounded-xl ${answers[q.id] === q.answer ? 'border-green-500 bg-green-50 dark:bg-green-900/10' : 'border-red-500 bg-red-50 dark:bg-red-900/10'}`}>
                <p className="text-xs font-bold text-slate-400 uppercase mb-2">{q.section} #{q.number}</p>
                <p className="font-bold mb-4">{q.text}</p>
                <div className="flex gap-4 text-sm mb-4">
                    <span>Sua: <b className={answers[q.id] === q.answer ? 'text-green-600' : 'text-red-600'}>{answers[q.id] || '---'}</b></span>
                    <span>Correta: <b className="text-blue-600">{q.answer}</b></span>
                </div>
                {q.explanation && <div className="p-3 bg-white dark:bg-slate-900 rounded text-xs">{q.explanation}</div>}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const currentQuestion = shuffledQuestions[currentIndex];

  return (
    <div className={`min-h-screen flex flex-col ${darkMode ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-900'}`}>
      <header className={`sticky top-0 z-20 px-4 py-3 border-b ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
        <div className="max-w-5xl mx-auto flex justify-between items-center">
            <h1 className="font-black text-blue-600">EDITAL MASTER</h1>
            <div className="flex items-center gap-4">
                <span className="text-sm font-bold">{currentIndex + 1} / {shuffledQuestions.length}</span>
                <button onClick={() => setDarkMode(!darkMode)}>{darkMode ? '☀️' : '🌙'}</button>
            </div>
        </div>
        <div className="absolute bottom-0 left-0 w-full h-1 bg-slate-100 dark:bg-slate-800">
            <div className="h-full bg-blue-500 transition-all duration-500" style={{width: `${progress}%`}}></div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto w-full p-4 md:p-8">
        <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-700 overflow-hidden">
            <div className="p-6 md:p-10">
                <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-600 text-[10px] font-black rounded uppercase mb-4 inline-block">{currentQuestion.section}</span>
                {currentQuestion.preamble && <div className="mb-6 p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl text-sm italic border-l-4 border-blue-500">{currentQuestion.preamble}</div>}
                {currentQuestion.image && <img src={currentQuestion.image} alt="Questão" className="mb-6 rounded-lg max-h-64 mx-auto" />}
                <h2 className="text-xl font-bold mb-10 leading-snug">{currentQuestion.text}</h2>

                <div className="grid gap-3">
                    {currentQuestion.type === 'TF' ? (
                        ['C', 'E'].map(val => (
                            <button key={val} onClick={() => handleAnswer(currentQuestion.id, val)} className={`p-5 text-left border-2 rounded-2xl font-bold ${answers[currentQuestion.id] === val ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-slate-100 dark:border-slate-700'}`}>
                                {val === 'C' ? 'CERTO' : 'ERRADO'}
                            </button>
                        ))
                    ) : (
                        currentQuestion.options.map(opt => (
                            <button key={opt.letter} onClick={() => handleAnswer(currentQuestion.id, opt.letter)} className={`p-5 text-left border-2 rounded-2xl flex gap-4 ${answers[currentQuestion.id] === opt.letter ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-slate-100 dark:border-slate-700'}`}>
                                <span className={`w-8 h-8 rounded flex items-center justify-center font-black ${answers[currentQuestion.id] === opt.letter ? 'bg-blue-500 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-400'}`}>{opt.letter}</span>
                                <span className="flex-1">{opt.text}</span>
                            </button>
                        ))
                    )}
                </div>
            </div>

            <div className="p-6 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-700 flex justify-between gap-4">
                <button onClick={() => setCurrentIndex(Math.max(0, currentIndex-1))} disabled={currentIndex===0} className="px-8 py-3 rounded-xl font-bold border-2 disabled:opacity-20">Anterior</button>
                {currentIndex < shuffledQuestions.length - 1 ?
                    <button onClick={() => setCurrentIndex(currentIndex+1)} className="px-8 py-3 bg-blue-600 text-white rounded-xl font-black">Próxima</button> :
                    <button onClick={() => setIsFinished(true)} className="px-8 py-3 bg-green-600 text-white rounded-xl font-black">Finalizar</button>
                }
            </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-1">
            {shuffledQuestions.map((q, idx) => (
                <button key={q.id} onClick={() => setCurrentIndex(idx)} className={`w-8 h-8 rounded-lg text-[10px] font-bold flex items-center justify-center ${currentIndex===idx ? 'bg-blue-600 text-white ring-2 ring-offset-2' : answers[q.id] ? 'bg-green-500 text-white' : 'bg-white dark:bg-slate-800 border'}`}>
                    {idx+1}
                </button>
            ))}
        </div>
      </main>
    </div>
  );
};

export default App;
