import { useEffect } from "react";
import { useT } from "../i18n.jsx";
import useAuthen from "../hooks/useauthen.js";

const SECURITY_QUESTIONS = [
  ["FIRST_PET", "securityQuestionPet"],
  ["FIRST_SCHOOL", "securityQuestionSchool"],
  ["BIRTH_CITY", "securityQuestionCity"],
];

const Field = ({ label, ...p }) => (
  <label className="block text-[10px] text-muted">
    {label}
    <input
      maxLength={60}
      {...p}
      className="mt-1 w-full rounded-md border border-line bg-paper px-2.5 py-2 text-[12px] text-ink outline-none focus:border-accent"
    />
  </label>
);

export default function AuthModal({ onClose, onAuthenticated }) {
  const t = useT();

  const {
    mode,
    setMode,
    form,
    setField,
    handleSubmit,
    isSignUp,
    error,
    isConflict,
    isSubmitting,
  } = useAuthen({
    onAuthenticated: (user) => {
      onAuthenticated?.(user);
      onClose();
    },
  });

  useEffect(() => {
    const h = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t("welcome")}
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-ink/40 p-4 backdrop-blur-[4px]"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-[340px] rounded-2xl border-2 border-ink/60 bg-card p-5 shadow-2xl">
        <p className="text-center font-serif text-[16px]"> {t("welcome")} </p>
        <div className="mt-3 grid grid-cols-2 rounded-md bg-tint p-0.5 text-[11px]">
          {[
            ["in", "signin"],
            ["up", "signup"],
          ].map(([nextMode, key]) => (
            <button
              type="button"
              key={nextMode}
              onClick={() => setMode(nextMode)}
              disabled={isSubmitting}
              className={`cursor-pointer rounded py-1.5 ${
                mode === nextMode
                  ? "bg-card font-medium shadow-[0_0_0_1px_var(--color-line)]"
                  : "text-muted"
              }`}
            >
              {t(key)}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3" noValidate>
          <Field
            label={t(isSignUp ? "username" : "usernameOrEmail")}
            placeholder={t(isSignUp ? "usernamePlaceholder" : "usernameOrEmailPlaceholder")}
            value={form.username}
            onChange={setField("username")}
            autoComplete="username"
            autoFocus
          />
          {isSignUp && (
            <Field
              label={t("email")}
              placeholder={t("emailPlaceholder")}
              type="email"
              value={form.email}
              onChange={setField("email")}
              autoComplete="email"
            />
          )}
          <Field
            label={t("password")}
            placeholder={t("passwordPlaceholder")}
            type="password"
            value={form.password}
            onChange={setField("password")}
            autoComplete={isSignUp ? "new-password" : "current-password"}
          />
          {isSignUp && (
            <>
              <label className="block text-[10px] text-muted">
                {t("securityQuestion")}
                <select
                  value={form.question}
                  onChange={setField("question")}
                  className="mt-1 w-full rounded-md border border-line bg-paper px-2.5 py-2 text-[12px] text-ink outline-none focus:border-accent"
                >
                  <option value="">{t("selectSecurityQuestion")}</option>
                  {SECURITY_QUESTIONS.map(([value, label]) => (
                    <option key={value} value={value}>{t(label)}</option>
                  ))}
                </select>
              </label>
              <Field
                label={t("secret")}
                placeholder={t("secretPlaceholder")}
                value={form.answer}
                onChange={setField("answer")}
              />
            </>
          )}
          {isConflict && (
            <div role="alert" className="rounded-md bg-rose-500/10 px-2.5 py-2 text-[11px] text-rose-500">
              <p>{error}</p>
              <button
                type="button"
                onClick={() => setMode("in")}
                className="mt-1 cursor-pointer font-medium underline"
              >
                {t("switchToSignIn")}
              </button>
            </div>
          )}
          {error && (
            <p role="alert" className="rounded-md bg-rose-500/10 px-2.5 py-2 text-[11px] text-rose-500">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full cursor-pointer rounded-md bg-ink py-2 text-[12px] font-medium text-paper disabled:cursor-wait disabled:opacity-60"
          >
            {isSubmitting
              ? t("pleaseWait")
              : isSignUp
                ? t("signup")
                : t("signin")}
          </button>
        </form>
      </div>
    </div>
  );
}
