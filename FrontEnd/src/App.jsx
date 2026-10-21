import { useState } from 'react';
import Navbar from './components/Navbar';
import Sodokucell from './components/SudokuCell';
import Chatbox from './components/ChatBox';
import Login from './components/Login';
import TutorialModal from './components/TutorialModal';
import { getTranslations } from './i18n';
import  LiveMatches  from  './components/LiveMatches'

export default function App() {
  const [user, setUser] = useState(null);
  const [gameMode, setGameMode] = useState('easy');
  const [theme, setTheme] = useState(() => localStorage.getItem('sudoku-theme') || 'dark');
  const [language, setLanguage] = useState(() => localStorage.getItem('sudoku-language') || 'en');
  const [dismissedTutorialKey, setDismissedTutorialKey] = useState(null);
  const t = getTranslations(language);

  const closeTutorial = () => {
    const tutorialKey = `suko-tutorial-seen:${user.username}`;
    localStorage.setItem(tutorialKey, 'true');
    setDismissedTutorialKey(tutorialKey);
  };
  const tutorialKey = user ? `suko-tutorial-seen:${user.username}` : null;
  const showTutorial = Boolean(
    user && dismissedTutorialKey !== tutorialKey && localStorage.getItem(tutorialKey) !== 'true',
  );

  const handleThemeChange = (nextTheme) => {
    setTheme(nextTheme);
    localStorage.setItem('sudoku-theme', nextTheme);
  };

  const handleLanguageChange = (nextLanguage) => {
    setLanguage(nextLanguage);
    localStorage.setItem('sudoku-language', nextLanguage);
  };

  if (!user) {
    return (
      <Login
        language={language}
        onLanguageChange={handleLanguageChange}
        onLoginSuccess={(userData) => setUser(userData || { username: 'Player' })}
      />
    );
  }

  return (
    <div dir={language === 'ar' ? 'rtl' : 'ltr'} className={`app-shell ${theme === 'light' ? 'app-light' : 'app-dark'} min-h-screen text-white flex flex-col font-sans`}>
      <Navbar
        user={user}
        onUserChange={setUser}
        theme={theme}
        onThemeChange={handleThemeChange}
        difficulty={gameMode}
        onDifficultyChange={setGameMode}
        onLogout={() => setUser(null)}
        language={language}
        onLanguageChange={handleLanguageChange}
        t={t}
      />

      <main className="game-layout flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col lg:flex-row gap-8 items-center lg:items-start justify-center">
        <section className="game-board-panel flex flex-col items-center gap-6 w-full lg:w-auto">
          <div className="game-card bg-gray-900 border border-gray-800 p-4 sm:p-6 rounded-2xl shadow-2xl flex flex-col items-center">
            <Sodokucell user={user} difficulty={gameMode} t={t} />
          </div>
        </section>
        <aside className="chat-lobby game-card w-full lg:w-80 h-96 lg:h-[540px] bg-gray-900 border border-gray-800 rounded-2xl shadow-xl flex flex-col overflow-hidden">
          <div className="chat-header bg-gray-800/80 px-4 py-3 border-b border-gray-700 font-bold text-sm text-cyan-400 flex items-center justify-between">
            <span>{t.matchLobbyChat}</span>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-400 font-normal">{t.live}</span>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            </div>
          </div>
          <Chatbox user={user} t={t} />
        </aside>
      </main>
      <footer className="app-footer">
        <div className="footer-brand">
          <strong>SUKO</strong>
          <span>{t.playImprove}</span>
        </div>
        <div className="footer-status">
          <span><span className="footer-status-dot"></span>{t.serversOnline}</span>
          <span>24 {t.playersOnline}</span>
          <span>v1.0.0</span>
        </div>
        <nav className="footer-links" aria-label="Footer navigation">
          <button type="button">{t.rules}</button>
          <button type="button">{t.howToPlay}</button>
          <button type="button">{t.support}</button>
          <button type="button">{t.privacy}</button>
        </nav>
      </footer>
      {showTutorial && <TutorialModal onClose={closeTutorial} t={t} />}
    </div>
  );
}
