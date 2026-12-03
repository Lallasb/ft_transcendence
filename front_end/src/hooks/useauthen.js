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
    setIsSubmitting(true);
    let user;
    try {
      user = isSignUp
        ? await authApi.signUp(form.username, form.email, form.password, form.answer)
        : await authApi.signIn(form.username, form.password);
    } catch (error) {
      if (error.status === 409) {
        setIsConflict(true);
        setError(error.message || "This username or email is already registered.");
      } else {
        setError(error.message || "Authentication failed.");
      }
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
    isConflict,
    isSubmitting,
  };
}
