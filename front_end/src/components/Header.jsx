import { useState } from "react";
import { Settings } from "lucide-react";
import Avatar from "./Avatar.jsx";
import Pop from "./Pop.jsx";
import Messages from "./Messages.jsx";
import Searchbar from "./Searchbar.jsx";
import FriendRequestIcon from "./RequestFreinds.jsx";
import { LANGS, useT } from "../i18n.jsx";

const chip = (on) => `cursor-pointer rounded border px-2.5 py-1.5 ${on ? "border-accent bg-tint text-accent" : "border-line"}`;

function SettingsMenu({ p }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [savingName, setSavingName] = useState(false);
  const [error, setError] = useState("");

  const saveName = async () => {
    setError("");
    setSavingName(true);
    try {
      await p.saveName(p.name);
    } catch (saveError) {
      setError(saveError.message || "Could not save your profile.");
    } finally {
      setSavingName(false);
    }
  };

  const signOut = async () => {
    setError("");
    try {
      await p.signOut();
    } catch (signOutError) {
      setError(signOutError.message || "Could not sign out.");
    }
  };

  return (
    <Pop
      open={open} setOpen={setOpen} label={t("settingsBtn")}
      icon={<Settings size={16} strokeWidth={1.5} />}
    >
      <p className="mb-3 font-medium">{t("settingsBtn")}</p>
      <label className="mb-3 block text-muted">
        {t("name")}
        <input value={p.name} onChange={(e) => p.setName(e.target.value)} className="mt-1 w-full rounded border border-line bg-paper px-2 py-1.5 text-ink outline-none focus:border-accent" />
      </label>
      <button
        type="button"
        onClick={saveName}
        disabled={savingName}
        className="mb-3 w-full cursor-pointer rounded border border-line px-2.5 py-2 text-start disabled:cursor-wait disabled:opacity-50"
      >
        {savingName ? "Saving…" : "Save name"}
      </button>
      {error && (
        <p role="alert" className="mb-2 text-[10px] text-rose-400">
          {error}
        </p>
      )}
      <p className="mb-1 text-muted">{t("language")}</p>
      <div className="mb-3 flex gap-1.5">
        {LANGS.map(([k, label]) => (
          <button key={k} onClick={() => p.setLang(k)} className={chip(p.lang === k)}>{label}</button>
        ))}
      </div>
      {p.user ? (
        <button onClick={signOut} className="mt-2 w-full cursor-pointer rounded border border-line px-2.5 py-2 text-start">{t("signout")} · {p.user.username}</button>
      ) : (
        <button onClick={p.openAuth} className="mt-2 w-full cursor-pointer rounded bg-accent px-2.5 py-2 text-white">{t("signin")}</button>
      )}
    </Pop>
  );
}

function ProfileButton({ name, onClick }) {
  const t = useT();
  return (
    <button aria-label={t("profileBtn")} title={t("profileBtn")} onClick={onClick} className="cursor-pointer">
      <Avatar name={name} size={24} />
    </button>
  );
}

export default function Header({ prefs, onInvite, setLevel, notice, dismissNotice, view, setView, onProfile }) {
  const t = useT();
  
  const style = !prefs.name ? "w-full h-max-[50px] flex justify-center bg-accent group-hover:text-blue-500 ":"border-b border-line rounded-[25px] bg-sky-100 mt-2"
  
  return (
    <header className={style}>
          { !prefs.name ? (
            <button 
              onClick={prefs.openAuth}
              className="cursor-pointer rounded-md bg-accent px-3 py-1.5 text-[12px] font-medium text-white flex hover:text-red-300">
              {t("signing")}
            </button>)
            : 
          ( <div className="mx-auto flex min-h-[52px] max-w-6xl flex-wrap items-center gap-3 px-6 py-2">
            <ProfileButton name={prefs.name} onClick={onProfile} />
            <nav className="flex items-center gap-3 text-[13px]">
              {[["play", "play"], ["tournament", "tournament"]].map(([v, k]) => (
                <button key={v} onClick={() => setView(v)} className={`cursor-pointer ${view === v ? "font-medium text-accent" : "text-muted"}`}>{t(k)}</button>
              ))}
            </nav>
            <Searchbar />
            <div className="order-3 flex w-full shrink-0 items-center justify-end gap-5 text-muted sm:order-none sm:ms-auto sm:w-auto">
        
              <FriendRequestIcon user={prefs.user} />
              <Messages
                onInvite={onInvite}
                setLevel={setLevel}
                user={prefs.user}
                notice={notice}
                dismissNotice={dismissNotice}
              />
              <SettingsMenu p={prefs} />
            </div>
          </div> )}
    </header>
  );
}
