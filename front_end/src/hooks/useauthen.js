import { useCallback, useState } from "react";
import { authApi } from "../api/authApi.js";
import { useT, useTError } from "../i18n.jsx";

const INITIAL_FORM = {
  username: "",
  email: "",
  password: "",
  question: "",
  answer: "",
};


const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateAuthForm(form, isSignUp) {
  const username = form.username;
  const password = form.password;

  if (!isSignUp) {
    if (!username.trim()) return "errLoginRequired";
    if (!password) return "errPasswordRequired";
    return "";
  }
  if (!username.trim()) return "errUsernameRequired";
  if (username.includes("@")) return "errUsernameAt";
  if (username.length > 30) return "errUsernameLength";
  if (!EMAIL_RE.test(form.email)) return "errEmailInvalid";
  if (password.length < 8 || password.length > 72) return "errPasswordLength";
  if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password) || !/[^a-zA-Z0-9]/.test(password))
    return "errPasswordRules";
  if (!form.question || !form.answer.trim()) return "securityQuestionAnswerRequired";
  return "";
}

export default function useAuthen({ onAuthenticated } = {}) {
  const t = useT();
  const tError = useTError();
  const [mode, setMode] = useState("in");
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState("");
  const [isConflict, setIsConflict] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSignUp = mode === "up";

  const setField = useCallback(
    (field) => (event) => {
      setForm((current) => ({
        ...current,
        [field]: event.target.value,
      }));
      setError("");
      setIsConflict(false);
    },
    [],
  );

  const changeMode = useCallback((nextMode) => {
    setMode(nextMode);
    setError("");
    setIsConflict(false);
  }, []);

  const handleSubmit = useCallback(async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    setError("");
    setIsConflict(false);
    
    const invalid = validateAuthForm(form, isSignUp);
    if (invalid) {
      setError(t(invalid));
      return;
    }

    setIsSubmitting(true);
    let user;
    try {
      user = isSignUp
        ? await authApi.signUp(
            form.username,
            form.email,
            form.password,
            form.question,
            form.answer,
          )
        : await authApi.signIn(form.username, form.password);
    } catch (error) {
      if (error.status === 409) {
        setIsConflict(true);
        setError(tError(error.message, "errUserExists"));
      } else {
        setError(tError(error.message, "authFailed"));
      }
      return;
    } finally {
      setIsSubmitting(false);
    }

    onAuthenticated?.(user);
  }, [form, isSignUp, isSubmitting, onAuthenticated, t, tError]);

  return {
    mode,
    setMode: changeMode,
    form,
    setField,
    handleSubmit,
    isSignUp,
    error,
    isConflict,
    isSubmitting,
  };
}
