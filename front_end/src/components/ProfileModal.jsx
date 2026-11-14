import { useContext, useEffect } from "react";
import { X } from "lucide-react";
import Avatar from "./Avatar.jsx";
import { I18n, useT } from "../i18n.jsx";

const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;


export default function ProfileModal({ p, rank, self, onClose }) {
  const t = useT();
  const { lang } = useContext(I18n);
  useEffect(() => {
    const h = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);

  const stats = [
    ["played", p.played],
    ["wins", p.wins],
    ["losses", p.losses],
    ["winRate", `${Math.round((p.wins / Math.max(1, p.played)) * 100)}%`],
    ["minutes", Math.round(p.secs / 60).toLocaleString()],
    ["bestTime", mmss(p.best)],
  ];

  return (
    <div role="dialog" aria-modal="true" aria-label={p.nick} className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-ink/40 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="relative w-full max-w-[340px] rounded-2xl border border-line bg-card p-5 shadow-2xl">
        <button aria-label={t("close")} onClick={onClose} className="absolute end-3 top-3 cursor-pointer text-muted"><X size={14} /></button>
        <div className="flex items-center gap-3">
          <Avatar name={p.nick} size={52} />
          <div>
            <h2 className="font-serif text-[20px] leading-tight">{p.nick}</h2>
            <p className="mt-0.5 text-[10px] text-muted">
              {t("since").replace("{d}", new Date(p.joined).toLocaleDateString(lang, { month: "long", year: "numeric" }))}
            </p>
          </div>
        </div>
        <p className="mt-4 flex items-baseline justify-between border-y border-line py-2.5 text-[10px] text-muted">
          <span>{rank ? `${t("rank")} #${rank}` : ""}</span>
          <span><b className="mr-1 font-serif text-[18px] font-normal text-accent">{p.score.toLocaleString()}</b>{t("pts")}</span>
        </p>
        <dl className="mt-3 grid grid-cols-3 gap-y-4">
          {stats.map(([k, v]) => (
            <div key={k}>
              <dd className="font-serif text-[20px] leading-none tabular-nums">{v}</dd>
              <dt className="mt-1 text-[9px] text-muted">{t(k)}</dt>
            </div>
          ))}
        </dl>
        {self && <p className="mt-4 text-[9px] text-muted">{t("editNick")}</p>}
      </div>
    </div>
  );
}
