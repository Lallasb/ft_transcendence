import { useRef, useState } from "react";
import { LogIn, Settings } from "lucide-react";
import Avatar from "./Avatar.jsx";
import Pop from "./Pop.jsx";
import Messages from "./Messages.jsx";
import Searchbar from "./Searchbar.jsx";
import FriendRequestIcon from "./RequestFreinds.jsx";
import { LANGS, useT, useTError } from "../i18n.jsx";
import useAvatar from "../hooks/useAvatar.js";

const chip = (on) => `cursor-pointer rounded border px-2.5 py-1.5 ${on ? "border-accent bg-tint text-accent" : "border-line"}`;

function SettingsMenu({ ss,p }) {
  const t = useT();
  const tError = useTError();
  const [open, setOpen] = useState(false);
  const [savingName, setSavingName] = useState(false);
  const [error, setError] = useState("");
  const avatarInputRef = useRef(null);
  const {
    uploading: uploadingAvatar,
    error: avatarError,
    upload: uploadAvatar,
    clearError: clearAvatarError,
  } = useAvatar(p.saveAvatar);

  const saveName = async () => {
    setError("");
    setSavingName(true);
    try {
      await p.saveName(p.name);
    } catch (saveError) {
      setError(tError(saveError.message, "saveProfileFailed"));
    } finally {
      setSavingName(false);
    }
  };

  const signOut = async () => {
    setError("");
    try {
      await p.signOut();
    } catch (signOutError) {
      setError(tError(signOutError.message, "signOutFailed"));
    }
    ss("play");
  };

  const selectAvatar = async (event) => {
    clearAvatarError();
    await uploadAvatar(event.target.files?.[0]);
    event.target.value = "";
  };

  return (
    <Pop
      open={open} setOpen={setOpen} label={t("settingsBtn")}
      icon={<Settings size={16} strokeWidth={1.5} />}
    >
      <p className="mb-3 font-medium">{t("settingsBtn")}</p>
      <label className="mb-3 block text-muted">
        {t("name")}
        <input maxLength={30} value={p.name} onChange={(e) => p.setName(e.target.value)} className="mt-1 w-full rounded border border-line bg-paper px-2 py-1.5 text-ink outline-none focus:border-accent" />
      </label>
      <button
        type="button"
        onClick={saveName}
        disabled={savingName}
        className="mb-3 w-full cursor-pointer rounded border border-line px-2.5 py-2 text-start disabled:cursor-wait disabled:opacity-50"
      >
        {savingName ? t("saving") : t("saveName")}
      </button>
      {p.user && (
        <div className="mb-3 border-t border-line pt-3">
          <p className="mb-2 text-muted">{t("avatar")}</p>
          <div className="flex items-center gap-2">
            <Avatar
              src={p.user.avatarUrl}
              name={p.name}
              size={40}
            />
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/png,image/jpeg"
              onChange={selectAvatar}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => avatarInputRef.current?.click()}
              disabled={uploadingAvatar}
              className="cursor-pointer rounded border border-line px-2.5 py-2 text-start disabled:cursor-wait disabled:opacity-50"
            >
              {uploadingAvatar ? t("uploadingAvatar") : t("changeAvatar")}
            </button>
          </div>
          {avatarError && (
            <p role="alert" className="mt-2 text-[10px] text-rose-400">
              {tError(avatarError, "avatarUploadFailed")}
            </p>
          )}
        </div>
      )}
      <p className="mb-1 text-muted">{t("language")}</p>
      <div className="mb-3 flex gap-1.5">
        {LANGS.map(([k, label]) => (
          <button key={k} onClick={() => p.setLang(k)} className={chip(p.lang === k)}>{label}</button>
        ))}
      </div>
      {p.user && (
        <button onClick={signOut} className="mt-2 w-full cursor-pointer rounded border border-line px-2.5 py-2 text-start">{t("signout")} · {p.user.username}</button>
      )}
      
    </Pop>
  );
}

function ProfileButton({ name, avatarUrl, onClick }) {
  const t = useT();
  return (
    <button
      aria-label={t("profileBtn")}
      title={t("profileBtn")}
      onClick={onClick}
      className="rounded-full border border-line bg-card p-1 shadow-sm transition hover:border-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <Avatar src={avatarUrl} name={name} size={28} />
    </button>
  );
}

export default function Header({ prefs, view, setView, onProfile }) {
  const t = useT();

  return (
    <header className="relative isolate z-40 w-full border border-line bg-card shadow-sm shadow-accent/5">
      <button
        type="button"
        onClick={() => setView("play")}
        aria-label={t("title")}
        title={t("title")}
        className="absolute start-0 top-0 z-20 grid h-14 w-14 cursor-pointer place-items-center transition-opacity hover:opacity-80 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent/50"
      >
        <img src="/imgs/sudoku-logo.png" alt="" className="size-10 object-contain" />
      </button>
      {prefs.user ? (
        <div className="relative z-10 mx-auto flex min-h-14 w-full max-w-6xl flex-wrap items-center gap-x-4 gap-y-3 ps-14 pe-4 py-2 sm:ps-14 sm:pe-6">
          <div className="flex shrink-0 items-center gap-3">
            <ProfileButton name={prefs.name} avatarUrl={prefs.user.avatarUrl} onClick={onProfile} />
            <nav className="flex items-center gap-1 text-[13px]">
              {[["play", "play"], ["tournament", "tournament"]].map(([v, k]) => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  aria-current={view === v ? "page" : undefined}
                  className={`cursor-pointer rounded-lg px-3 py-2 transition-colors ${
                    view === v
                      ? "bg-accent/10 font-medium text-accent"
                      : "text-muted hover:bg-paper hover:text-ink"
                  }`}
                >
                  {t(k)}
                </button>
              ))}
            </nav>
          </div>

          <div className="order-3 min-w-0 w-full sm:order-none sm:min-w-[180px] sm:flex-1">
            <Searchbar />
          </div>

          <div className="order-2 ms-auto flex shrink-0 items-center gap-2 text-muted sm:order-none">
            <FriendRequestIcon user={prefs.user} />
            <Messages user={prefs.user} />
            <SettingsMenu  ss={setView} p={prefs} />
          </div>
        </div>
      ) : (
        <div className="relative z-10 flex min-h-14 items-center justify-center px-4 py-2 sm:px-6">
          <button
            type="button"
            onClick={prefs.openAuth}
            aria-label={t("signin")}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-paper shadow-md shadow-accent/20 transition hover:-translate-y-0.5 hover:bg-ink/90 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <LogIn size={16} aria-hidden="true" />
            {t("signin")}
          </button>
        </div>
      )}
    </header>
  );
}
