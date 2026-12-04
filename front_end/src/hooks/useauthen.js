import { useCallback, useState } from "react";
import { authApi } from "../api/authApi.js";

const INITIAL_FORM = {
  username: "",
  email: "",
  password: "",
  answer: "",
};

export default function useAuthen({ onAuthenticated } = {}) {
  const [mode, setMode] = useState("in");
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSignUp = mode === "up";

  const setField = useCallback(
    (field) => (event) => {
      setForm((current) => ({
        ...current,
        [field]: event.target.value,
      }));
      setError("");
    },
    [],
  );

  const changeMode = useCallback((nextMode) => {
    setMode(nextMode);
    setError("");
  }, []);

  const handleSubmit = useCallback(async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    setError("");
    setIsSubmitting(true);
    let user;
    try {
      user = isSignUp
        ? await authApi.signUp(form.username, form.email, form.password, form.answer)
        : await authApi.signIn(form.username, form.password);
    } catch (error) {
      setError(error.message || "Authentication failed.");
      return;
    } finally {
      setIsSubmitting(false);
    }

    onAuthenticated?.(user);
  }, [form, isSignUp, isSubmitting, onAuthenticated]);

  return {
    mode,
    setMode: changeMode,
    form,
    setField,
    handleSubmit,
    isSignUp,
    error,
    isSubmitting,
  };
}
