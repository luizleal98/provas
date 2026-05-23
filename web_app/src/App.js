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
  const [studyMode, setStudyMode] = useState(false); // false = Simulado, true = Estudo Ativo
  const [focusMode, setFocusMode] = useState(false);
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
    const savedStudyMode = localStorage.getItem('prova_master_studyMode');
    if (savedStudyMode) setStudyMode(savedStudyMode === 'true');
    const savedDarkMode = localStorage.getItem('prova_master_darkMode');
    if (savedDarkMode) setDarkMode(savedDarkMode === 'true');

    localStorage.setItem('prova_master_startTime', startTime.toString());

    const timer = setInterval(() => setCurrentTime(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    localStorage.setItem('prova_master_answers', JSON.stringify(answers));
    localStorage.setItem('prova_master_index', currentIndex.toString());
    localStorage.setItem('prova_master_studyMode', studyMode.toString());
    localStorage.setItem('prova_master_darkMode', darkMode.toString());
  }, [answers, currentIndex, studyMode, darkMode]);

  const handleAnswer = (id, val) => {
    if (isFinished) return;
    setAnswers(prev => ({ ...prev, [id]: val }));
  };

  const calculateScore = () => {
    return shuffledQuestions.reduce((acc, q) => acc + (answers[q.id] === q.answer ? 1 : 0), 0);
  };

  const progress = ((currentIndex + 1) / shuffledQuestions.length) * 100;

  if (isFinished) {
    const score = calculateScore();
    const total = shuffledQuestions.length;
    const percent = ((score / total) * 100).toFixed(1);
    const diff = Math.floor((currentTime - startTime) / 1000);
    const h = Math.floor(diff / 3600);
    const m = Math.floor((diff % 3600) / 60);
    const s = diff % 60;
    const timeStr = `${h > 0 ? h + 'h ' : ''}${m}m ${s}s`;

    return (
      <div className={`min-h-screen p-4 md:p-8 transition-colors duration-500 ${darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-200 text-slate-950'}`}>
        <div className="max-w-4xl mx-auto bg-white dark:bg-slate-900 rounded-[3.5rem] shadow-2xl overflow-hidden border-4 border-white dark:border-slate-800">
          <div className="bg-blue-900 p-12 text-white text-center">
            <h1 className="text-5xl font-black mb-4 tracking-tighter uppercase">Desempenho Final</h1>
            <p className="text-xl opacity-90 font-bold">Simulado concluído com sucesso!</p>
          </div>

          <div className="p-8 md:p-16">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
              <div className="bg-blue-900 p-10 rounded-[2.5rem] text-white shadow-xl">
                <p className="text-xs font-black text-white/70 uppercase tracking-widest mb-4">Pontuação Geral</p>
                <p className="text-6xl font-black">{score} <span className="text-2xl text-white/50">/ {total}</span></p>
              </div>
              <div className="bg-green-800 p-10 rounded-[2.5rem] text-white shadow-xl">
                <p className="text-xs font-black text-white/70 uppercase tracking-widest mb-4">Aproveitamento</p>
                <p className="text-6xl font-black">{percent}%</p>
              </div>
            </div>

            <button
              onClick={() => { localStorage.clear(); window.location.reload(); }}
              className="w-full py-8 bg-slate-950 dark:bg-white dark:text-slate-950 text-white rounded-[2.5rem] font-black text-3xl shadow-2xl hover:scale-[1.02] active:scale-[0.98] transition-all mb-20 uppercase tracking-tighter"
            >
              Recomeçar Simulado
            </button>

            <h3 className="text-4xl font-black mb-12 border-b-8 border-slate-200 dark:border-slate-800 pb-6 uppercase tracking-tighter text-slate-950 dark:text-white">Análise Detalhada</h3>
            <div className="space-y-10">
              {shuffledQuestions.map((q, idx) => {
                const isCorrect = answers[q.id] === q.answer;
                return (
                  <div key={q.id} className={`p-10 rounded-[3rem] border-4 transition-all shadow-lg ${isCorrect ? 'border-green-600 bg-white dark:bg-slate-800' : 'border-red-600 bg-white dark:bg-slate-800'}`}>
                    <div className="flex justify-between items-start mb-8">
                      <span className="px-5 py-1.5 bg-slate-300 dark:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-black rounded-full uppercase tracking-widest">{q.section}</span>
                      <span className={`px-6 py-1.5 rounded-full text-xs font-black uppercase tracking-widest ${isCorrect ? 'bg-green-800 text-white' : 'bg-red-800 text-white'}`}>
                        {isCorrect ? '✓ Correto' : '❌ Incorreto'}
                      </span>
                    </div>
                    <p className="text-2xl font-black mb-10 leading-tight text-slate-950 dark:text-white">{q.text}</p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                      <div className="p-6 bg-slate-50 dark:bg-slate-900 rounded-[2rem] border-2 border-slate-200 dark:border-slate-800">
                        <p className="text-xs font-black text-slate-700 dark:text-slate-400 uppercase tracking-widest mb-3">Sua Resposta</p>
                        <p className={`text-3xl font-black ${isCorrect ? 'text-green-800' : 'text-red-800'}`}>{answers[q.id] || 'NÃO RESPONDIDA'}</p>
                      </div>
                      <div className="p-6 bg-blue-50 dark:bg-blue-900/20 rounded-[2rem] border-2 border-blue-200 dark:border-blue-800/50">
                        <p className="text-xs font-black text-blue-800 dark:text-blue-400 uppercase tracking-widest mb-3">Gabarito Oficial</p>
                        <p className="text-3xl font-black text-blue-900 dark:text-blue-400">{q.answer}</p>
                      </div>
                    </div>

                    {q.explanation && (
                      <div className="p-8 bg-blue-900 text-white rounded-[2.5rem] border-4 border-white/10 shadow-inner">
                        <p className="text-xs font-black text-white/60 uppercase tracking-widest mb-4 border-b border-white/20 pb-2">Fundamentação Técnica</p>
                        <p className="text-xl font-bold leading-relaxed italic">{q.explanation}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const currentQuestion = shuffledQuestions[currentIndex];
  const userAnswer = answers[currentQuestion.id];
  const isCorrect = userAnswer === currentQuestion.answer;
  const hasAnswered = !!userAnswer;

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-500 ${darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-200 text-slate-950'}`}>
      <header className={`sticky top-0 z-30 px-6 py-6 border-b-4 backdrop-blur-md transition-colors ${darkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-white/90 border-slate-300'}`}>
        <div className="max-w-6xl mx-auto flex justify-between items-center">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                    <span className="text-white font-black text-xl">E</span>
                </div>
                <h1 className="font-black text-2xl tracking-tighter hidden md:block">EDITAL<span className="text-blue-600">MASTER</span></h1>
            </div>

            <div className="flex items-center gap-4">
                <div className="hidden sm:flex flex-col items-end mr-4">
                    <span className="text-[10px] font-black uppercase text-slate-600 dark:text-slate-400 tracking-widest mb-1">ESTUDO ATIVO</span>
                    <button
                      onClick={() => setStudyMode(!studyMode)}
                      className={`px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all shadow-lg ${studyMode ? 'bg-amber-600 text-white' : 'bg-blue-700 text-white'}`}
                    >
                      {studyMode ? 'CORREÇÃO EM TEMPO REAL' : 'MODO SIMULADO'}
                    </button>
                </div>
                <button
                  onClick={() => setDarkMode(!darkMode)}
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center border-4 transition-all shadow-md ${darkMode ? 'border-slate-700 bg-slate-800 text-yellow-400' : 'border-slate-300 bg-slate-50 text-slate-900'}`}
                >
                  <span className="text-2xl">{darkMode ? '☀️' : '🌙'}</span>
                </button>
            </div>
        </div>
        <div className="absolute bottom-0 left-0 w-full h-2.5 bg-slate-300 dark:bg-slate-800">
            <div className="h-full bg-blue-700 transition-all duration-700 ease-out shadow-[0_0_15px_rgba(30,58,138,0.5)]" style={{width: `${progress}%`}}></div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 p-4 md:p-10">
        <div className={`lg:col-span-8 space-y-8 ${focusMode ? 'lg:col-span-12' : ''}`}>
            <div className="bg-white dark:bg-slate-900 rounded-[3.5rem] shadow-2xl border-4 border-white dark:border-slate-800 overflow-hidden">
                <div className="p-8 md:p-16">
                    <div className="flex justify-between items-center mb-12">
                        <span className="px-6 py-2 bg-blue-900 text-white text-xs font-black rounded-full uppercase tracking-widest shadow-lg">{currentQuestion.section}</span>
                        <span className="text-xl font-black text-slate-700 dark:text-slate-400 uppercase tracking-tighter">ITEM {currentIndex + 1} / {shuffledQuestions.length}</span>
                    </div>

                    {currentQuestion.preamble && (
                        <div className="mb-12 p-10 bg-slate-100 dark:bg-slate-800/60 rounded-[2.5rem] text-xl font-bold italic border-l-[12px] border-blue-800 text-slate-900 dark:text-slate-200 leading-relaxed shadow-inner">
                            {currentQuestion.preamble}
                        </div>
                    )}

                    {currentQuestion.image && (
                        <div className="mb-10 group relative overflow-hidden rounded-3xl border-2 border-slate-100 dark:border-slate-800">
                             <img src={currentQuestion.image} alt="Questão" className="w-full h-auto object-contain max-h-[500px] transform transition-transform group-hover:scale-105" />
                        </div>
                    )}

                    <h2 className="text-4xl md:text-5xl font-black mb-16 leading-[1.1] text-slate-950 dark:text-white tracking-tighter">
                        <span className="text-blue-800 dark:text-blue-400 mr-4">#{currentQuestion.number}</span>
                        {currentQuestion.text}
                    </h2>

                    <div className="grid gap-6">
                        {currentQuestion.type === 'TF' ? (
                            ['C', 'E'].map(val => {
                                const isSelected = userAnswer === val;
                                const isFinalCorrect = val === currentQuestion.answer;
                                const showCorrect = studyMode && hasAnswered && isFinalCorrect;
                                const showWrong = studyMode && hasAnswered && isSelected && !isCorrect;

                                return (
                                    <button
                                        key={val}
                                        onClick={() => handleAnswer(currentQuestion.id, val)}
                                        disabled={studyMode && hasAnswered}
                                        className={`group relative p-8 text-left border-4 rounded-[2.5rem] font-black text-3xl transition-all shadow-xl active:scale-95 ${
                                            isSelected ? (studyMode ? (isCorrect ? 'border-green-800 bg-green-800 text-white' : 'border-red-800 bg-red-800 text-white') : 'border-blue-900 bg-blue-900 text-white') :
                                            'border-slate-300 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white hover:border-blue-800'
                                        } ${showCorrect && !isSelected ? 'border-green-700 bg-green-50 dark:bg-green-900/30 text-green-900 dark:text-green-400 animate-pulse' : ''}`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <span>{val === 'C' ? 'CERTO' : 'ERRADO'}</span>
                                            {isSelected && !studyMode && <div className="w-5 h-5 bg-white rounded-full shadow-lg"></div>}
                                        </div>
                                    </button>
                                );
                            })
                        ) : (
                            currentQuestion.options.map(opt => {
                                const isSelected = userAnswer === opt.letter;
                                const isFinalCorrect = opt.letter === currentQuestion.answer;
                                const showCorrect = studyMode && hasAnswered && isFinalCorrect;
                                const showWrong = studyMode && hasAnswered && isSelected && !isCorrect;

                                return (
                                    <button
                                        key={opt.letter}
                                        onClick={() => handleAnswer(currentQuestion.id, opt.letter)}
                                        disabled={studyMode && hasAnswered}
                                        className={`group flex items-start gap-8 p-8 text-left border-4 rounded-[2.5rem] transition-all shadow-xl active:scale-95 ${
                                            isSelected ? (studyMode ? (isCorrect ? 'border-green-800 bg-green-800 text-white' : 'border-red-800 bg-red-800 text-white') : 'border-blue-900 bg-blue-900 text-white') :
                                            'border-slate-300 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-950 dark:text-white hover:border-blue-800'
                                        } ${showCorrect && !isSelected ? 'border-green-800 bg-green-800 text-white animate-pulse' : ''}`}
                                    >
                                        <span className={`w-14 h-12 shrink-0 rounded-2xl flex items-center justify-center font-black text-2xl shadow-lg transition-all ${
                                            isSelected ? 'bg-white text-blue-900' : 'bg-slate-300 dark:bg-slate-700 text-slate-900 dark:text-white group-hover:bg-blue-800 group-hover:text-white group-hover:rotate-6'
                                        }`}>
                                            {opt.letter}
                                        </span>
                                        <span className="text-2xl font-black leading-tight pt-1">{opt.text}</span>
                                    </button>
                                );
                            })
                        )}
                    </div>

                    {studyMode && hasAnswered && (
                        <div className={`mt-16 p-10 rounded-[3rem] shadow-2xl animate-in fade-in slide-in-from-bottom-10 duration-700 ${isCorrect ? 'bg-green-800 text-white' : 'bg-red-800 text-white'}`}>
                            <div className="flex items-center gap-4 mb-6">
                                <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-2xl">
                                    {isCorrect ? '✓' : '❌'}
                                </div>
                                <span className="text-2xl font-black uppercase tracking-widest">
                                    {isCorrect ? 'Excelente!' : 'Ops, Incorreto'}
                                </span>
                            </div>
                            <div className="bg-black/20 p-8 rounded-[2rem] border-4 border-white/10 shadow-inner">
                                <p className="text-xs font-black uppercase tracking-widest mb-4 opacity-70 border-b border-white/20 pb-2">Fundamentação Técnica</p>
                                <p className="text-xl font-bold leading-relaxed italic">
                                    {currentQuestion.explanation || "Nenhuma explicação adicional disponível para esta questão."}
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                <div className="p-10 bg-slate-100 dark:bg-slate-900/80 border-t-8 border-slate-300 dark:border-slate-800 flex justify-between items-center gap-6">
                    <button
                        onClick={() => setCurrentIndex(Math.max(0, currentIndex-1))}
                        disabled={currentIndex===0}
                        className="px-12 py-6 rounded-[2rem] font-black text-xl border-4 border-slate-600 dark:border-slate-400 bg-white dark:bg-slate-800 text-slate-950 dark:text-white disabled:opacity-30 hover:bg-slate-200 transition-all shadow-xl active:scale-95 uppercase tracking-tighter"
                    >
                        Anterior
                    </button>

                    <div className="flex gap-6">
                        <button
                            onClick={() => setFocusMode(!focusMode)}
                            className="hidden md:flex w-16 h-16 items-center justify-center rounded-[2rem] border-4 border-slate-600 dark:border-slate-400 bg-white dark:bg-slate-800 text-2xl shadow-xl hover:scale-110 active:scale-90 transition-all"
                            title="Modo Foco"
                        >
                            {focusMode ? '🗗' : '🗖'}
                        </button>

                        {currentIndex < shuffledQuestions.length - 1 ? (
                            <button
                                onClick={() => setCurrentIndex(currentIndex+1)}
                                className="px-16 py-6 bg-blue-900 text-white rounded-[2rem] font-black text-2xl shadow-[0_15px_30px_rgba(30,58,138,0.5)] hover:scale-105 active:scale-95 transition-all uppercase tracking-tighter"
                            >
                                Próxima
                            </button>
                        ) : (
                            <button
                                onClick={() => setIsFinished(true)}
                                className="px-16 py-6 bg-green-800 text-white rounded-[2rem] font-black text-2xl shadow-[0_15px_30px_rgba(21,128,61,0.5)] hover:scale-105 active:scale-95 transition-all uppercase tracking-tighter"
                            >
                                Finalizar Prova
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>

        {!focusMode && (
            <div className="lg:col-span-4 space-y-8">
                <div className="bg-white dark:bg-slate-900 rounded-[3.5rem] p-10 shadow-2xl border-4 border-white dark:border-slate-800 sticky top-32">
                    <div className="flex justify-between items-end mb-10 border-b-4 border-slate-200 dark:border-slate-800 pb-6">
                        <h3 className="text-2xl font-black tracking-tighter uppercase text-slate-950 dark:text-white">Mapa da Prova</h3>
                        <span className="text-xs font-black text-slate-600 dark:text-slate-400 uppercase tracking-widest">{shuffledQuestions.length} Itens</span>
                    </div>

                    <div className="grid grid-cols-6 sm:grid-cols-8 lg:grid-cols-5 gap-3 max-h-[550px] overflow-y-auto pr-3 custom-scrollbar">
                        {shuffledQuestions.map((q, idx) => {
                          const hasAnswer = !!answers[q.id];
                          const isCurrent = currentIndex === idx;
                          return (
                            <button
                                key={q.id}
                                onClick={() => setCurrentIndex(idx)}
                                className={`aspect-square rounded-2xl text-xs font-black flex items-center justify-center border-4 transition-all ${
                                    isCurrent ? 'bg-blue-900 text-white border-blue-900 shadow-xl scale-110 z-10' :
                                    hasAnswer ? (studyMode ? (answers[q.id] === q.answer ? 'bg-green-800 text-white border-green-800 shadow-lg' : 'bg-red-800 text-white border-red-800 shadow-lg') : 'bg-green-800 text-white border-green-800 shadow-lg') :
                                    'bg-slate-300 dark:bg-slate-800 border-slate-300 dark:border-slate-800 text-slate-700 dark:text-slate-400 hover:border-blue-900 hover:text-blue-900'
                                }`}
                            >
                                {idx+1}
                            </button>
                          );
                        })}
                    </div>

                    <div className="mt-10 pt-10 border-t-4 border-slate-200 dark:border-slate-800 space-y-6">
                        <div className="flex justify-between items-center text-sm font-black uppercase tracking-widest text-slate-700 dark:text-slate-300">
                            <span>Concluído</span>
                            <span className="text-2xl text-slate-950 dark:text-white">{Object.keys(answers).length} / {shuffledQuestions.length}</span>
                        </div>
                        <div className="w-full h-6 bg-slate-300 dark:bg-slate-800 rounded-full overflow-hidden border-4 border-white dark:border-slate-700 shadow-inner">
                            <div className="h-full bg-gradient-to-r from-blue-900 via-blue-700 to-green-800 transition-all duration-1000 shadow-xl" style={{width: `${(Object.keys(answers).length/shuffledQuestions.length)*100}%`}}></div>
                        </div>
                    </div>
                </div>
            </div>
        )}
      </main>
    </div>
  );
};

export default App;
