import { tr } from "../i18n.jsx";

export default function OtherWindow()
{
  const lang = document.documentElement.lang;
  return (
    <div className="grid min-h-screen place-items-center p-4">
      <div className="rounded-2xl border border-line bg-card p-8 text-center shadow-2xl">
        <p className="mb-4 text-[18px]">{tr(lang, "otherWindow")}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="cursor-pointer rounded-md bg-ink px-5 py-2 text-[12px] text-paper"
        >
          {tr(lang, "playHere")}
        </button>
      </div>
    </div>
  );
}