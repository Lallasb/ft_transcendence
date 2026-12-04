import { ArrowLeft, ShieldCheck, ScrollText } from "lucide-react";
import { useState } from "react";
import { useT } from "../i18n.jsx";

const sections = {
  privacy: {
    label: "privacy",
    icon: ShieldCheck,
    title: "privacyTitle",
    intro: "privacyIntro",
    topics: [
      ["privacyTopicOne", "privacyBodyOne"],
      ["privacyTopicTwo", "privacyBodyTwo"],
      ["privacyTopicThree", "privacyBodyThree"],
      ["privacyTopicFour", "privacyBodyFour"],
      ["privacyTopicFive", "privacyBodyFive"],
    ],
  },
  terms: {
    label: "terms",
    icon: ScrollText,
    title: "termsTitle",
    intro: "termsIntro",
    topics: [
      ["termsTopicOne", "termsBodyOne"],
      ["termsTopicTwo", "termsBodyTwo"],
      ["termsTopicThree", "termsBodyThree"],
      ["termsTopicFour", "termsBodyFour"],
      ["termsTopicFive", "termsBodyFive"],
    ],
  },
};

export default function PrivacyTerms({ initialSection = "privacy", onBack }) {
  const t = useT();
  const [activeSection, setActiveSection] = useState(
    sections[initialSection] ? initialSection : "privacy",
  );
  const section = sections[activeSection];
  const Icon = section.icon;

  return (
    <section className="mx-auto max-w-4xl py-10 sm:py-14" aria-labelledby="legal-title">
      <button
        type="button"
        onClick={onBack}
        className="mb-8 inline-flex cursor-pointer items-center gap-2 text-sm text-muted transition hover:text-accent"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        {t("legalBack")}
      </button>

      <div className="rounded-2xl border border-line bg-card p-6 shadow-sm sm:p-10">
        <div className="mb-7 flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-xl bg-tint text-accent">
            <Icon size={21} aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
              {t("legalUpdated")}
            </p>
            <h1 id="legal-title" className="mt-1 font-serif text-3xl">
              {t(section.title)}
            </h1>
          </div>
        </div>

        <div className="mb-8 flex gap-2 border-b border-line" role="tablist" aria-label={t("legalInformation")}>
          {Object.entries(sections).map(([key, item]) => (
            <button
              key={key}
              id={`${key}-tab`}
              type="button"
              role="tab"
              aria-selected={activeSection === key}
              aria-controls="legal-content"
              onClick={() => setActiveSection(key)}
              className={`cursor-pointer border-b-2 px-3 py-2.5 text-sm transition ${
                activeSection === key
                  ? "border-accent font-medium text-accent"
                  : "border-transparent text-muted hover:text-ink"
              }`}
            >
              {t(item.label)}
            </button>
          ))}
        </div>

        <div
          id="legal-content"
          role="tabpanel"
          aria-labelledby={`${activeSection}-tab`}
          className="space-y-6"
        >
          <p className="max-w-3xl leading-7 text-muted">{t(section.intro)}</p>
          <div className="divide-y divide-line">
            {section.topics.map(([title, body]) => (
              <article key={title} className="py-5 first:pt-1 last:pb-1">
                <h2 className="font-semibold">{t(title)}</h2>
                <p className="mt-2 leading-7 text-muted">{t(body)}</p>
              </article>
            ))}
          </div>
          <p className="rounded-lg bg-tint px-4 py-3 text-xs leading-5 text-muted">
            {t("legalDisclaimer")}
          </p>
        </div>
      </div>
    </section>
  );
}
