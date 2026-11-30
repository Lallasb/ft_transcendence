import { ArrowLeft, ShieldCheck, ScrollText } from "lucide-react";
import { useState } from "react";

const sections = {
  privacy: {
    label: "Privacy policy",
    icon: ShieldCheck,
    title: "Your privacy matters",
    intro:
      "This policy explains how LatinSquares may handle information when you play Sudoku, use social features, or visit the leaderboard.",
    topics: [
      {
        title: "Information and gameplay",
        body:
          "Depending on the features you use, information may include account and profile details, game results, leaderboard activity, and messages or friend interactions. Game settings such as language and display preferences may be stored in your browser.",
      },
      {
        title: "How information is used",
        body:
          "Information is used to provide and maintain the game, remember your preferences, support multiplayer and social features, display rankings, and protect the service from misuse.",
      },
      {
        title: "What other players can see",
        body:
          "Your display name, profile details you choose to share, and leaderboard or match activity may be visible to other players when you use community features. Avoid including sensitive information in a public profile or messages.",
      },
      {
        title: "Storage, sharing, and retention",
        body:
          "Information may be processed by the systems needed to operate the game and may be retained for as long as needed for those purposes, security, or legal obligations. Information may be shared with service providers that support the game or disclosed when required by law or to protect the service and its users. The deployed service's actual providers and sharing practices should be documented here before launch.",
      },
      {
        title: "Your choices and this build",
        body:
          "You can choose what profile information to provide and may stop using social features at any time. In this current build, sign-in forms are placeholders and do not submit credentials. The information actually collected may change as the service develops; this page should be updated to match the deployed service before public launch.",
      },
    ],
  },
  terms: {
    label: "Terms of service",
    icon: ScrollText,
    title: "Play fair. Have fun.",
    intro:
      "By using LatinSquares, you agree to use the game respectfully and in line with these terms.",
    topics: [
      {
        title: "Using the service",
        body:
          "LatinSquares provides Sudoku gameplay and related features such as matches, profiles, and rankings. You must use the service lawfully and must not disrupt gameplay, interfere with other players, or attempt to access systems or accounts without authorization.",
      },
      {
        title: "Accounts and community",
        body:
          "You are responsible for activity associated with your account and for keeping any account details secure. Do not impersonate others, harass players, or share content that is unlawful or violates another person's rights.",
      },
      {
        title: "Availability and changes",
        body:
          "Features may change, be temporarily unavailable, or be removed as the game is maintained and improved. We may update these terms; continued use after an update means you accept the revised terms, where permitted by applicable law.",
      },
      {
        title: "Ownership and responsibility",
        body:
          "The game and its materials are provided for personal, non-commercial entertainment unless we say otherwise. The service is provided as available and, to the extent allowed by law, without guarantees that it will always be uninterrupted or error-free.",
      },
      {
        title: "Questions",
        body:
          "For questions about these terms or the privacy policy, contact the team through the official project support channel. Do not rely on this page as legal advice; adapt it to the service, jurisdiction, and practices before release.",
      },
    ],
  },
};

export default function PrivacyTerms({ initialSection = "privacy", onBack }) {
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
        Back to the game
      </button>

      <div className="rounded-2xl border border-line bg-card p-6 shadow-sm sm:p-10">
        <div className="mb-7 flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-xl bg-tint text-accent">
            <Icon size={21} aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
              LatinSquares · Last updated November 26, 2026
            </p>
            <h1 id="legal-title" className="mt-1 font-serif text-3xl">
              {section.label}
            </h1>
          </div>
        </div>

        <div className="mb-8 flex gap-2 border-b border-line" role="tablist" aria-label="Legal information">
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
              {item.label}
            </button>
          ))}
        </div>

        <div
          id="legal-content"
          role="tabpanel"
          aria-labelledby={`${activeSection}-tab`}
          className="space-y-6"
        >
          <p className="max-w-3xl leading-7 text-muted">{section.intro}</p>
          <div className="divide-y divide-line">
            {section.topics.map((topic) => (
              <article key={topic.title} className="py-5 first:pt-1 last:pb-1">
                <h2 className="font-semibold">{topic.title}</h2>
                <p className="mt-2 leading-7 text-muted">{topic.body}</p>
              </article>
            ))}
          </div>
          <p className="rounded-lg bg-tint px-4 py-3 text-xs leading-5 text-muted">
            This page is an informational draft, not legal advice. Review it against
            the actual service and applicable laws before publishing.
          </p>
        </div>
      </div>
    </section>
  );
}
