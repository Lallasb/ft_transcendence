import { useEffect } from "react";
import useStoredState from "./useStoredState.js";

const RTL_LANG = ["ar"];

export default function usePreferences() {

  const [lang, setLang] = useStoredState("Guest-lang", "en");

  const [dark, setDark] = useStoredState("Guest-dark", false);

  const [name, setName] = useStoredState("Guest-name", "jilali");

  useEffect(() => {

    const html = document.documentElement;
    html.classList.toggle("dark", Boolean(dark));
    html.lang = lang;
    html.dir = RTL_LANG.includes(lang) ? "rtl" : "ltr";

  }, [lang, dark]);

  return { lang, setLang, dark, setDark, name, setName };

}
