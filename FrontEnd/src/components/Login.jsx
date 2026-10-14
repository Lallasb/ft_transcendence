import { useState } from 'react';
import { getTranslations, languages } from '../i18n';
import { api, normalizeAuthResponse } from '../api/client';

export default function Login({ language, onLanguageChange, onLoginSuccess }) {
  const t = getTranslations(language);
  const [isSignUp, setIsSignUp] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [focusedField, setFocusedField] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const robotMessage = {
    username: t.enterUsername,
    email: t.enterEmail,
    password: t.enterPassword
  }[focusedField] || (isSignUp ? t.createProfile : t.welcomeBack);
  const fallingNumbers = [
    { value: 7, left: '4%', delay: '-2s', duration: '4s' },
    { value: 3, left: '12%', delay: '-7s', duration: '8s' },
    { value: 9, left: '22%', delay: '-4s', duration: '4s' },
    { value: 1, left: '31%', delay: '-10s', duration: '16s' },
    { value: 6, left: '42%', delay: '-1s', duration: '5s' },
    { value: 4, left: '52%', delay: '-8s', duration: '6s' },
    { value: 8, left: '63%', delay: '-5s', duration: '7s' },
    { value: 2, left: '73%', delay: '-11s', duration: '8s' },
    { value: 5, left: '84%', delay: '-3s', duration: '9s' },
    { value: 9, left: '94%', delay: '-9s', duration: '9s'}
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim() || (isSignUp && !email.trim())) {
      setError(t.requiredFields);
      return;
    }
    setError('');
    setIsSubmitting(true);
    try {
      const response = isSignUp
        ? await api.register({ username: username.trim(), email: email.trim(), password })
        : await api.login({ username: username.trim(), password });
      const authenticatedUser = normalizeAuthResponse(response);
      localStorage.setItem('token', authenticatedUser.token);
      localStorage.setItem('username', authenticatedUser.username);
      onLoginSuccess(authenticatedUser);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div dir={language === 'ar' ? 'rtl' : 'ltr'} className="relative min-h-screen bg-[#0a0a0c] text-white flex items-center justify-center p-4 font-sans overflow-hidden login-background">
      <div className="login-orb login-orb-two " aria-hidden="true"></div>
      <div className="login-orb login-orb-three" aria-hidden="true"></div>
      <div className="login-grid" aria-hidden="true"></div>
      <div className="falling-numbers" aria-hidden="true">
        {fallingNumbers.map(({ value, left, delay, duration }, index) => (
          <span
            className="falling-number"
            key={`${value}-${index}`}
            style={{ left, animationDelay: delay, animationDuration: duration }}
          >
            {value}
          </span>
        ))}
      </div>

      <div className="language-switcher" aria-label={t.language}>
        {languages.map((item) => (
          <button
            type="button"
            key={item.code}
            className={language === item.code ? 'language-active' : ''}
            onClick={() => onLanguageChange(item.code)}
            aria-pressed={language === item.code}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="login-card relative z-10 max-w-md w-full bg-[#121216]/90 backdrop-blur-2xl border border-zinc-800/80 rounded-2xl shadow-2xl p-8 flex flex-col gap-6">
        <div className={`login-face-details ${focusedField === 'password' ? 'login-robot-eyes-closed' : ''}`}>
          <div className="robot-message" role="status" aria-live="polite">{robotMessage}</div>
          <div className="robot-face">
            <span className="robot-eye"></span>
            <span className="robot-eye"></span>
            <span className="robot-mouth"></span>
          </div>
        </div>

        <div key={isSignUp ? 'signup' : 'signin'} className="auth-switch-panel flex flex-col gap-6">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-white tracking-tight">
              SUKO
            </h1>
            <p className="text-zinc-400 text-sm mt-1.5">
              {isSignUp ? t.createProfile : t.credentials}
            </p>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs p-3 rounded-lg text-center font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-zinc-300">{t.username}</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                onFocus={() => setFocusedField('username')}
                onBlur={() => setFocusedField('')}
                placeholder="e.g., mouaad"
                className="login-input bg-[#0a0a0c] border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-600 transition-all"
              />
            </div>

            {isSignUp && (
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-zinc-300">{t.email}</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onFocus={() => setFocusedField('email')}
                  onBlur={() => setFocusedField('')}
                  placeholder="mouaad@student.1337.ma"
                  className="login-input bg-[#0a0a0c] border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-600 transition-all"
                />
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-zinc-300">{t.password}</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onFocus={() => setFocusedField('password')}
                onBlur={() => setFocusedField('')}
                placeholder="••••••••"
                className="login-input bg-[#0a0a0c] border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-600 transition-all"
              />
            </div>

            <button
              type="submit"
              className="login-submit-button mt-2 w-full bg-white text-zinc-950 font-semibold text-sm py-3 rounded-xl shadow-md transition-all cursor-pointer"
            >
              {isSubmitting ? 'Connecting...' : (isSignUp ? t.createAccount : t.signIn)}
            </button>
          </form>

          <div className="text-center text-xs text-zinc-400">
            {isSignUp ? (
              <p>
                {t.alreadyAccount}{' '}
                <button
                  type="button"
                  onClick={() => { setIsSignUp(false); setError(''); }}
                  className="auth-link text-white font-medium cursor-pointer"
                >
                  {t.signIn}
                </button>
              </p>
            ) : (
              <p>
                {t.noAccount}{' '}
                <button
                  type="button"
                  onClick={() => { setIsSignUp(true); setError(''); }}
                  className="auth-link signup-link text-zinc-950 font-semibold cursor-pointer"
                >
                  {t.signUp}
                </button>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}