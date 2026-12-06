import { useEffect, useState } from "react";
import useStoredState from "./useStoredState.js";

const RTL_LANG = ["ar"];

export default function usePreferences() {

  const [lang, setLang] = useStoredState("Guest-lang", "en");
  const [storedThemeMode, setStoredThemeMode] = useStoredState("Guest-theme-mode", null);
  const [name, setName] = useState(null);

  const themeMode = storedThemeMode === "dark" ? "dark" : "light";
  const dark = themeMode === "dark";

  const setThemeMode = (mode) => {
    if (mode !== "light" && mode !== "dark") {
      throw new Error(`Unsupported theme mode: ${mode}`);
    }
    setStoredThemeMode(mode);
  };
  const setDark = (value) => setThemeMode(value ? "dark" : "light");

  useEffect(() => {
    const html = document.documentElement;
    html.classList.toggle("dark", dark);
    html.lang = lang;
    html.dir = RTL_LANG.includes(lang) ? "rtl" : "ltr";
  }, [lang, dark]);

  return {
    lang,
    setLang,
    dark,
    setDark,
    themeMode,
    setThemeMode,
    name,
    setName,
  };

}
