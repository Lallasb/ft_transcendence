import { useState } from 'react';
import { getTranslations, languages } from '../i18n';

// const API = 'https://localhost:80/api/auth';
const API = '/api/auth';
// i create  that variable for  baypass the authentification to see  my  compoenent update
const AUTHENTICATION_BYPASSED = false;
// const AUTHENTICATION_BYPASSED = true;


const SECURITY_QUESTIONS = [
  'Where were you born?',
  'What was the name of your first pet?',
  'What is your favorite book?',
  'What was the name of your first school?',
  'What is your favorite game?',
];

export default function Login({ language, onLanguageChange, onLoginSuccess }) {
  const t = getTranslations(language);
  const [isSignUp, setIsSignUp] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [securityQuestion, setSecurityQuestion] = useState('');
  const [securityAnswer, setSecurityAnswer] = useState('');
  const [error, setError] = useState('');
  const [focusedField, setFocusedField] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showProviders, setShowProviders] = useState(false);
  
  const robotMessage = {
    username: t.enterUsername,
    email: t.enterEmail,
    password: t.enterPassword,
    securityAnswer: 'Enter your security answer',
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

  async function authenticate(endpoint, body) {
    const response = await fetch(`${API}/${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.error || `Request failed (${response.status})`);
    }

    if (data.token) {
      localStorage.setItem('token', data.token);
    }
    return data;
  }

  const handleSubmit = async (e) => {

    e.preventDefault();
    if (!username.trim()|| !password.trim()|| (isSignUp && (!email.trim()|| !securityQuestion|| !securityAnswer.trim()))) {
        setError(t.requiredFields);
        return;
    }
    setError('');
    setIsSubmitting(true);
    try {
      if (AUTHENTICATION_BYPASSED) {
        // fak just  for  test
        onLoginSuccess({ username: username.trim() });
        return;
      }

      const credentials = isSignUp
        ? {
          email: email.trim(),
          password,
        }
        : { email: username.trim(), password };

      if (isSignUp) {
        await authenticate('signup', credentials);
      }
      await authenticate('login', credentials);
      onLoginSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
      return;
    } finally {
      setIsSubmitting(false);
    }
  };




  const handleProviderClick = (provider) => {
    setError(`${provider} authentication is not connected yet.`);
  };

  const switchAuthMode = (nextIsSignUp) => {
    setIsSignUp(nextIsSignUp);
    setShowProviders(false);
    setError('');
  };

  return (
    <div dir={language === 'ar' ? 'rtl' : 'ltr'} className="relative min-h-screen bg-[#0a0a0c] text-white flex items-center justify-center p-4 font-sans overflow-hidden login-background">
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

      <div className="login-cards-layout relative z-10">
        <img
          className="login-side-logo login-side-logo-left"
          src="/assets/sukokus-logo.png"
          alt=""
          aria-hidden="true"
        />
        <img
          className="login-side-logo login-side-logo-right"
          src="/assets/sukokus-logo.png"
          alt=""
          aria-hidden="true"
        />
        <div className="login-card auth-card max-w-md w-full bg-[#121216]/90 backdrop-blur-2xl border border-zinc-800/80 rounded-2xl shadow-2xl p-8 flex flex-col gap-6">
        <div key={isSignUp ? 'signup' : 'signin'} className="auth-switch-panel flex flex-col gap-6">
          <div className={`login-face-details ${focusedField === 'password' ? 'login-robot-eyes-closed' : ''}`}>
            <div className="robot-message" role="status" aria-live="polite">{robotMessage}</div>
            <div className="robot-face">
              <span className="robot-eye"></span>
              <span className="robot-eye"></span>
              <span className="robot-mouth"></span>
            </div>
          </div>

          <div className="text-center">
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

            {isSignUp && (
              <>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="security-question" className="text-xs font-medium text-zinc-300">
                    Security question
                  </label>
                  <select
                    id="security-question"
                    value={securityQuestion}
                    onChange={(e) => setSecurityQuestion(e.target.value)}
                    onFocus={() => setFocusedField('securityQuestion')}
                    onBlur={() => setFocusedField('')}
                    className="login-input bg-[#0a0a0c] border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white transition-all"
                  >
                    <option value="">Choose a question</option>
                    {SECURITY_QUESTIONS.map((question) => (
                      <option key={question} value={question}>{question}</option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="security-answer" className="text-xs font-medium text-zinc-300">
                    Security answer
                  </label>
                  <input
                    id="security-answer"
                    type="text"
                    value={securityAnswer}
                    onChange={(e) => setSecurityAnswer(e.target.value)}
                    onFocus={() => setFocusedField('securityAnswer')}
                    onBlur={() => setFocusedField('')}
                    placeholder="Your answer"
                    className="login-input bg-[#0a0a0c] border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-600 transition-all"
                  />
                </div>
              </>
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

          <div className="provider-access">
            <button
              type="button"
              className="provider-toggle"
              aria-expanded={showProviders}
              aria-controls="provider-options"
              onClick={() => setShowProviders((isVisible) => !isVisible)}
            >
              <span>{isSignUp ? 'Sign up with' : 'Sign in with'}</span>
              <span className="provider-toggle-icon" aria-hidden="true">{showProviders ? '−' : '+'}</span>
            </button>

            {showProviders && (
              <div id="provider-options" className="provider-options" aria-label={isSignUp ? 'Sign up providers' : 'Sign in providers'}>
                <button type="button" className="provider-option provider-option-github" onClick={() => handleProviderClick('GitHub')}>
                  <span className="provider-option-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <path d="M12 2C6.477 2 2 6.477 2 12c0 4.419 2.865 8.167 6.839 9.49.5.092.682-.217.682-.482 0-.237-.009-.866-.013-1.7-2.782.604-3.369-1.341-3.369-1.341-.455-1.157-1.11-1.465-1.11-1.465-.908-.621.069-.608.069-.608 1.004.071 1.532 1.03 1.532 1.03.892 1.529 2.341 1.087 2.91.831.091-.646.349-1.087.635-1.338-2.221-.253-4.555-1.111-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0 1 12 7.845a9.56 9.56 0 0 1 2.504.337c1.909-1.294 2.748-1.025 2.748-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.841-2.337 4.687-4.566 4.936.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.744 0 .267.18.578.688.48A10.002 10.002 0 0 0 22 12C22 6.477 17.523 2 12 2Z" />
                    </svg>
                  </span>
                  <span>GitHub</span>
                </button>
                <button type="button" className="provider-option provider-option-intra" onClick={() => handleProviderClick('42 Intra')}>
                  <span className="provider-option-icon" aria-hidden="true">
                    <svg viewBox="0 0 42 42">
                      <path d="M3 5h8v15h6V5h8v22H11v8H3v-8h8v-7H3V5Zm25 0h11v8l-7 7h7v11H28v-7h6v-1h-6v-7l6-7v-1h-6V5Z" />
                    </svg>
                  </span>
                  <span>42 Intra</span>
                </button>
              </div>
            )}
          </div>

          <div className="text-center text-xs text-zinc-400">
            {isSignUp ? (
              <p>
                {t.alreadyAccount}{' '}
                <button
                  type="button"
                  onClick={() => switchAuthMode(false)}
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
                  onClick={() => switchAuthMode(true)}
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
    </div>
  );
}