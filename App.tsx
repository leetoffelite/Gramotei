
import React, { useState, useEffect, useCallback } from 'react';
import { AppView, StudentLevel, WordOfTheDay, TelegramUser } from './types';
import Layout from './components/Layout';
import SpellChecker from './components/SpellChecker';
import Quiz from './components/Quiz';
import ChatTutor from './components/ChatTutor';
import Dashboard from './components/Dashboard';
import { generateWordOfTheDay } from './services/gemini';

// Компонент для виджета Telegram
const TelegramLoginWidget: React.FC<{ onAuth: (user: TelegramUser) => void }> = ({ onAuth }) => {
  const containerRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Очищаем контейнер перед добавлением
    if (containerRef.current) {
      containerRef.current.innerHTML = '';
    }

    // Создаем скрипт виджета
    const script = document.createElement('script');
    script.src = "https://telegram.org/js/telegram-widget.js?22";
    script.setAttribute('data-telegram-login', "sample_bot"); // ЗАМЕНИТЕ на вашего бота в BotFather
    script.setAttribute('data-size', 'large');
    script.setAttribute('data-radius', '15');
    script.setAttribute('data-onauth', 'onTelegramAuth(user)');
    script.setAttribute('data-request-access', 'write');
    script.async = true;

    // Глобальная функция обратного вызова для Telegram
    (window as any).onTelegramAuth = (user: TelegramUser) => {
      onAuth(user);
    };

    containerRef.current?.appendChild(script);
  }, [onAuth]);

  return <div ref={containerRef} className="flex justify-center py-4"></div>;
};

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>('home');
  const [isDark, setIsDark] = useState(() => localStorage.getItem('theme') === 'dark');
  const [streak, setStreak] = useState(() => Number(localStorage.getItem('streak') || 0));
  const [xp, setXp] = useState(() => Number(localStorage.getItem('xp') || 0));
  const [level, setLevel] = useState<StudentLevel>(() => (localStorage.getItem('studentLevel') as StudentLevel) || 'middle');
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(() => localStorage.getItem('isSubscribed') === 'true');
  const [selectedTopic, setSelectedTopic] = useState('');
  const [wordDay, setWordDay] = useState<WordOfTheDay | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [user, setUser] = useState<TelegramUser | null>(() => {
    const saved = localStorage.getItem('tgUser');
    return saved ? JSON.parse(saved) : null;
  });

  // Обновление времени
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Генерация слова дня при каждом обновлении/загрузке
  useEffect(() => {
    const fetchWord = async () => {
      const word = await generateWordOfTheDay();
      setWordDay(word);
    };
    fetchWord();
  }, []);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  useEffect(() => {
    localStorage.setItem('studentLevel', level);
  }, [level]);

  const addXp = (amount: number) => {
    const newXp = xp + amount;
    setXp(newXp);
    localStorage.setItem('xp', String(newXp));
  };

  const toggleTheme = () => setIsDark(!isDark);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.includes('@')) {
      setSubscribed(true);
      localStorage.setItem('isSubscribed', 'true');
      setEmail('');
    }
  };

  const handleTelegramAuth = useCallback((userData: TelegramUser) => {
    setUser(userData);
    localStorage.setItem('tgUser', JSON.stringify(userData));
    // При входе дарим 50 XP
    addXp(50);
  }, [xp]);

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('tgUser');
  };

  const renderView = () => {
    switch(currentView) {
      case 'home':
        return (
          <div className="space-y-20 animate-in fade-in duration-700">
            {/* Hero Section */}
            <div className="relative text-center max-w-4xl mx-auto space-y-10 py-16">
              <div className="glow-bg top-0 left-1/2 -translate-x-1/2 w-[30rem] h-[30rem] bg-indigo-500/10 rounded-full"></div>
              
              <div className="flex justify-center mb-6">
                 <div className="px-6 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full text-sm font-bold shadow-sm flex items-center gap-3">
                   <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                   <span className="text-slate-700 dark:text-slate-300">
                    {currentTime.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })} • {currentTime.toLocaleTimeString('ru-RU')}
                   </span>
                 </div>
              </div>

              <h1 className="text-7xl md:text-9xl font-serif text-slate-900 dark:text-white leading-[0.9] font-black tracking-tighter">
                Искусство <br/><span className="text-indigo-600 dark:text-indigo-400 italic">твоей</span> речи
              </h1>
              <p className="text-2xl md:text-3xl text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                Интеллектуальный помощник для уровня <span className="text-indigo-600 dark:text-indigo-400 font-black border-b-4 border-indigo-200 dark:border-indigo-800 uppercase">
                  {level === 'elementary' ? 'Начальный' : level === 'middle' ? 'Средний' : level === 'high' ? 'Старший' : 'Профи'}
                </span>
              </p>
              
              <div className="flex flex-wrap justify-center gap-6 pt-4">
                <button 
                  onClick={() => setCurrentView('checker')}
                  className="group relative px-12 py-6 bg-indigo-600 text-white rounded-[2.5rem] font-black text-xl shadow-glow-indigo hover:bg-indigo-700 hover:-translate-y-2 transition-all active:scale-95"
                >
                  Проверить текст
                </button>
                <button 
                  onClick={() => setCurrentView('library')}
                  className="px-12 py-6 bg-white dark:bg-slate-900 text-slate-900 dark:text-white border-2 border-slate-200 dark:border-slate-800 rounded-[2.5rem] font-black text-xl hover:shadow-2xl transition-all"
                >
                  Все тренажеры
                </button>
              </div>
            </div>

            {/* Word of the Day */}
            <div className="grid lg:grid-cols-5 gap-10">
              <div className="lg:col-span-3 bg-white dark:bg-slate-900 rounded-[3.5rem] p-12 border border-slate-100 dark:border-slate-800 shadow-xl relative overflow-hidden group">
                {wordDay ? (
                  <div className="flex flex-col h-full animate-in fade-in duration-1000">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/5 rounded-full -mr-10 -mt-10 group-hover:scale-150 transition-transform"></div>
                    <div className="flex items-center justify-between mb-8">
                      <span className="text-xs font-black uppercase tracking-[0.3em] text-indigo-600 dark:text-indigo-400">Слово текущей сессии</span>
                      <span className="text-slate-400 text-sm font-bold">Обновлено только что</span>
                    </div>
                    <h3 className="text-6xl font-serif font-black text-slate-900 dark:text-white mb-6 tracking-tight">{wordDay.word}</h3>
                    <p className="text-2xl text-slate-700 dark:text-slate-200 font-medium mb-10 leading-relaxed">{wordDay.meaning}</p>
                    <div className="mt-auto grid md:grid-cols-2 gap-8 pt-10 border-t border-slate-50 dark:border-slate-800">
                      <div>
                        <h4 className="text-xs font-black uppercase text-slate-400 mb-2">Пример</h4>
                        <p className="italic text-slate-600 dark:text-slate-400">«{wordDay.example}»</p>
                      </div>
                      <div>
                        <h4 className="text-xs font-black uppercase text-slate-400 mb-2">Этимология</h4>
                        <p className="text-slate-600 dark:text-slate-400">{wordDay.etymology}</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full min-h-[350px] space-y-4">
                    <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-slate-400 font-bold animate-pulse">ИИ подбирает слово...</p>
                  </div>
                )}
              </div>

              {/* Newsletter / Daily Task */}
              <div className="lg:col-span-2 space-y-8">
                <div className="bg-indigo-600 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden h-full flex flex-col justify-center">
                  <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-white/10 rounded-full blur-3xl"></div>
                  {subscribed ? (
                    <div className="space-y-6 text-center animate-in zoom-in">
                      <div className="text-5xl mb-4">✨</div>
                      <h3 className="text-3xl font-black">Подписка активна</h3>
                      <p className="text-indigo-100 text-lg">Вы будете получать правила и интересные предложения на почту. Спасибо за доверие!</p>
                      <button 
                        onClick={() => { localStorage.removeItem('isSubscribed'); setSubscribed(false); }}
                        className="text-xs uppercase font-black opacity-50 hover:opacity-100 transition-opacity underline"
                      >
                        Отписаться
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-6 relative z-10">
                      <h3 className="text-3xl font-black">Ежедневная <br/>порция знаний</h3>
                      <p className="text-indigo-100 text-lg">Правило дня, тест и немного полезной рекламы. Будьте в курсе обновлений.</p>
                      <form onSubmit={handleSubscribe} className="space-y-3">
                        <input 
                          type="email" 
                          placeholder="Твой email" 
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full px-6 py-4 bg-white/10 border border-white/20 rounded-2xl text-white placeholder:text-white/50 outline-none focus:bg-white/20 transition-all"
                        />
                        <button type="submit" className="w-full py-4 bg-white text-indigo-600 rounded-2xl font-black shadow-xl hover:scale-105 transition-all">
                          Подписаться
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      case 'library':
        return <Quiz level={level} onComplete={(score) => addXp(score * 20)} />;
      case 'quiz': 
        return <Quiz level={level} onComplete={(score) => addXp(score * 20)} initialTopic={selectedTopic} />;
      case 'checker': 
        return <SpellChecker level={level} onAction={() => addXp(5)} />;
      case 'tutor': 
        return <ChatTutor level={level} />;
      case 'stats': 
        return <Dashboard xp={xp} streak={streak} />;
      case 'profile':
        return (
          <div className="max-w-2xl mx-auto py-20 space-y-12 animate-in fade-in slide-in-from-bottom-10">
            <h2 className="text-5xl font-serif font-black text-slate-900 dark:text-white text-center">Профиль ученика</h2>
            <div className="bg-white dark:bg-slate-900 rounded-[3rem] p-12 border border-slate-100 dark:border-slate-800 shadow-2xl text-center">
              {user ? (
                <div className="space-y-8">
                  {user.photo_url ? (
                    <img src={user.photo_url} alt="User" className="w-24 h-24 rounded-full mx-auto border-4 border-indigo-600 shadow-lg" />
                  ) : (
                    <div className="w-24 h-24 bg-indigo-600 rounded-full mx-auto flex items-center justify-center text-3xl text-white font-black">
                      {user.first_name[0]}
                    </div>
                  )}
                  <div>
                    <h3 className="text-3xl font-black text-slate-900 dark:text-white">{user.first_name} {user.last_name || ''}</h3>
                    <p className="text-slate-500 font-bold">@{user.username || 'gramotey_user'}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-slate-900 dark:text-white">
                    <div className="p-6 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700">
                       <p className="text-[10px] font-black uppercase text-slate-400 mb-1">Опыт</p>
                       <p className="text-2xl font-black text-indigo-600">{xp} XP</p>
                    </div>
                    <div className="p-6 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700">
                       <p className="text-[10px] font-black uppercase text-slate-400 mb-1">Уровень ИИ</p>
                       <p className="text-2xl font-black text-orange-500">{Math.floor(xp / 100) + 1}</p>
                    </div>
                  </div>
                  <button 
                    onClick={handleLogout}
                    className="w-full py-4 border-2 border-slate-200 dark:border-slate-800 text-slate-400 rounded-2xl font-bold hover:bg-rose-50 dark:hover:bg-rose-900/20 hover:text-rose-500 transition-all"
                  >
                    Выйти из системы
                  </button>
                </div>
              ) : (
                <div className="space-y-10">
                  <div className="w-24 h-24 bg-slate-100 dark:bg-slate-800 rounded-full mx-auto flex items-center justify-center text-4xl">
                    👋
                  </div>
                  <div className="space-y-4">
                    <h3 className="text-2xl font-black text-slate-900 dark:text-white">Авторизация</h3>
                    <p className="text-slate-500 dark:text-slate-400">Используйте Telegram, чтобы сохранять свои достижения и соревноваться с другими.</p>
                  </div>
                  
                  {/* Реальный виджет Telegram */}
                  <TelegramLoginWidget onAuth={handleTelegramAuth} />

                  <div className="pt-4">
                    <button 
                      onClick={() => handleTelegramAuth({
                        id: 0, 
                        first_name: "Гость", 
                        username: "guest", 
                        auth_date: Date.now(), 
                        hash: ""
                      })}
                      className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline"
                    >
                      Продолжить как гость (демо)
                    </button>
                  </div>

                  <p className="text-[10px] text-slate-400 uppercase font-black">Вход безопасен и осуществляется через официальный API Telegram</p>
                </div>
              )}
            </div>
          </div>
        );
      default: return <Dashboard xp={xp} streak={streak} />;
    }
  };

  return (
    <Layout 
      activeView={currentView} 
      setView={setCurrentView} 
      isDark={isDark} 
      toggleTheme={toggleTheme} 
      xp={xp} 
      streak={streak}
      level={level}
      setLevel={setLevel}
      user={user}
    >
      {renderView()}
    </Layout>
  );
};

export default App;
