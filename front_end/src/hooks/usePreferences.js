import { useEffect, useState } from "react";
import useStoredState from "./useStoredState.js";

const RTL_LANG = ["ar"];

export default function usePreferences() {

  const [lang, setLang] = useStoredState("Guest-lang", "en");

  const [legacyDark, setLegacyDark] = useStoredState("Guest-dark", false);
  const [storedThemeMode, setStoredThemeMode] = useStoredState("Guest-theme-mode", null);
  const [systemDark, setSystemDark] = useState(() =>
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  );

  const [name, setName] = useState(null);

  const themeMode = ["system", "light", "dark"].includes(storedThemeMode)
    ? storedThemeMode
    : legacyDark
      ? "dark"
      : "light";
  const dark = themeMode === "system" ? systemDark : themeMode === "dark";

  const setThemeMode = (mode) => {
    if (!["system", "light", "dark"].includes(mode)) {
      throw new Error(`Unsupported theme mode: ${mode}`);
    }
    setStoredThemeMode(mode);
    setLegacyDark(mode === "system" ? systemDark : mode === "dark");
  };
  const setDark = (value) => setThemeMode(value ? "dark" : "light");

  useEffect(() => {

    const html = document.documentElement;
    html.classList.toggle("dark", Boolean(dark));
    html.lang = lang;
    html.dir = RTL_LANG.includes(lang) ? "rtl" : "ltr";

  }, [lang, dark]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const updateSystemTheme = (event) => {
      setSystemDark(event.matches);
      setLegacyDark(event.matches);
    };

    media.addEventListener("change", updateSystemTheme);
    return () => media.removeEventListener("change", updateSystemTheme);
  }, [setLegacyDark]);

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
