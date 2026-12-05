import { useContext, useEffect, useMemo, useState } from "react";
import { I18n, useT } from "../i18n.jsx";
import { apiRequest } from "/src/api/client.js"; // adjust to where your function lives
import { Smile } from "lucide-react";

function getUserTimeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

export default function PageTitle({ user }) {
  const t = useT();
  const { lang } = useContext(I18n);
  const timeZone = useMemo(getUserTimeZone, []);
  const [offset, setOffset] = useState(0); // API time minus device time (ms)
  const [now, setNow] = useState(() => new Date());

  const dateFmt = useMemo(
    () =>
      new Intl.DateTimeFormat(lang, {
        timeZone,
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
    [timeZone, lang]
  );

  // Get the exact time for the user's timezone through apiRequest
  useEffect(() => {
    const controller = new AbortController();

    async function syncTime() {
      try {
        const data = await apiRequest(
          `https://worldtimeapi.org/api/timezone/${timeZone}`,
          { credentials: "omit", signal: controller.signal }
        );
        setOffset(data.unixtime * 1000 - Date.now());
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Time sync failed, using device clock:", err);
        }
      }
    }

    syncTime();
    return () => controller.abort();
  }, [timeZone]);

  // Refresh every minute so the date rolls over at midnight
  useEffect(() => {
    const update = () => setNow(new Date(Date.now() + offset));
    update();
    const id = setInterval(update, 60 * 1000);
    return () => clearInterval(id);
  }, [offset]);

  return (
    <section className="pb-5 pt-5">
      <p className="flex items-center justify-center text-[9px] font-medium uppercase tracking-wide text-muted">
        {dateFmt.format(now)}
        <span className="mx-1">/</span>
        {t("helloUser").replace("{name}", user?.name ?? t("soul"))}
        <Smile size={14} strokeWidth={2} className="ml-1 text-accent" />
      </p>
      <h1 className="mt-1.5 font-serif text-[30px] leading-tight">{t("title")}</h1>
      <p className="mt-2 text-[11px] text-muted">{t("subtitle")}</p>
    </section>
  );
}