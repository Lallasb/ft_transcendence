import { useT } from "../i18n.jsx";

// her we can also include  the username of the user to welcome him
export default function PageTitle() {
  const t = useT();
  return (
    <section className="pb-5 pt-5">
      <p className="text-[9px] font-medium uppercase tracking-wide text-muted">
        Thursday, October 22, 2026 <span className="mx-1">/</span> Hello Mouaad Ouhida
      </p>
      <h1 className="mt-1.5 font-serif text-[30px] leading-tight">{t("title")}</h1>
      <p className="mt-2 text-[11px] text-muted">{t("subtitle")}</p>
    </section>
  );
}
