import { useT } from "../i18n.jsx";
import { Smile } from "lucide-react";

export default function PageTitle({ user }) {
  const t = useT();
  return (
    <section className="pb-5 pt-5">
      <p className="flex items-center justify-center text-[9px] font-medium uppercase tracking-wide text-muted">
        {t("welcomeUser").replace("{name}", user?.username ?? user?.name ?? t("soul"))}
        <Smile size={14} strokeWidth={2} className="ml-1 text-accent" />
      </p>
      <h1 className="mt-1.5 font-serif text-[30px] leading-tight">{t("title")}</h1>
      <p className="mt-2 text-[11px] text-muted">{t("subtitle")}</p>
    </section>
  );
}