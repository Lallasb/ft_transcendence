
import { useT } from "../i18n.jsx";

const rules = [
  ["guideRuleOneTitle", "guideRuleOne"],
  ["guideRuleTwoTitle", "guideRuleTwo"],
  ["guideRuleThreeTitle", "guideRuleThree"],
];

const skills = [
  ["1", "guideSkillOneTitle", "guideSkillOne"],
  ["2", "guideSkillTwoTitle", "guideSkillTwo"],
  ["3", "guideSkillThreeTitle", "guideSkillThree"],
  ["4", "guideSkillFourTitle", "guideSkillFour"],
];

const books = [
  {
    tag: "guideTagFoundations",
    title: "guideBookOneTitle",
    author: 'Paul Stephens',
    link: 'https://www.amazon.com/s?k=Paul+Stephens+Sudoku',
    desc: "guideBookOneDescription",
  },
  {
    tag: "guideTagStrategy",
    title: "guideBookTwoTitle",
    author: 'Andrew C. Stuart',
    link: 'https://www.sudokuwiki.org/',
    desc: "guideBookTwoDescription",
  },
];


export default function SudokuGuide() {
  const t = useT();
  return (
    <section className="w-full bg-paper px-6 py-14 text-ink sm:px-12 md:py-20">
      <div className="mx-auto max-w-6xl">
        <header className="mb-14">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
            {t("guideEyebrow")}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-normal tracking-tight text-ink sm:text-4xl">
            {t("guideTitle")}
          </h1>
          <p className="mt-2.5 text-sm text-muted">
            {t("guideSubtitle")}
          </p>
        </header>

        <div className="mb-14 grid gap-6 rounded-2xl border border-line bg-card p-5 md:grid-cols-[0.8fr_1.2fr] md:items-center md:p-8">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-accent">
              {t("guideWatch")}
            </p>
            <h2 className="mt-2 font-serif text-2xl font-normal text-ink">
              {t("guideVideoTitle")}
            </h2>
            <p className="mt-2 text-[12.5px] leading-relaxed text-muted">
              {t("guideVideoDescription")}
            </p>
          </div>
          <div className="aspect-video overflow-hidden rounded-xl bg-ink">
            <iframe
              className="h-full w-full"
              src="https://www.youtube-nocookie.com/embed/tIYk4uvnh9s"
              title={t("guideVideoAlt")}
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-12 md:grid-cols-3 md:gap-10">

          <div className="flex flex-col">
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-accent">
              {t("guideStart")}
            </span>
            <h2 className="mt-2.5 font-serif text-2xl font-normal text-ink">
              {t("guideRulesTitle")}
            </h2>
            <hr className="my-5 border-t border-line" />

            <div className="space-y-6">
              {rules.map(([title, desc]) => (
                <div key={title}>
                  <h3 className="text-[13px] font-semibold text-ink">
                    {t(title)}
                  </h3>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">
                    {t(desc)}
                  </p>
                </div>
              ))}
            </div>
            <hr className="my-6 border-t border-line" />
          </div>

          <div className="flex flex-col">
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-accent">
              {t("guideSkills")}
            </span>
            <h2 className="mt-2.5 font-serif text-2xl font-normal text-ink">
              {t("guideSkillsTitle")}
            </h2>
            <hr className="my-5 border-t border-line" />

            <div className="space-y-6">
              {skills.map(([num, title, desc]) => (
                <div key={num}>
                  <h3 className="text-[13px] font-semibold text-ink">
                    <span className="mr-1.5 font-bold">{num}</span>
                    {t(title)}
                  </h3>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">
                    {t(desc)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col">
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-accent">
              {t("guideLearn")}
            </span>
            <h2 className="mt-2.5 font-serif text-2xl font-normal text-ink">
              {t("guideBooksTitle")}
            </h2>
            <hr className="my-5 border-t border-line" />

            <div className="divide-y divide-line">
              {books.map((book, idx) => (
                <div key={idx} className={idx === 0 ? 'pb-7' : 'pt-7'}>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-accent">
                    {t(book.tag)}
                  </span>
                  <h3 className="mt-2 font-serif text-xl font-normal leading-snug text-ink">
                    {t(book.title)}
                  </h3>
                  <a href={book.link} className="mt-1 text-[12px] text-accent hover:opacity-80">
                    {book.author}
                  </a>
                  <p className="mt-3 text-[12.5px] leading-relaxed text-muted">
                    {t(book.desc)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}