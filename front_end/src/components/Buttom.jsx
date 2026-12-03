
const rules = [
  {
    title: 'One grid. Three simple rules.',
    desc: 'Fill the 9 × 9 grid with digits 1–9. Each row, each column, and each 3 × 3 box must contain every digit exactly once.',
  },
  {
    title: 'Keep the given numbers',
    desc: 'The starting clues stay fixed. For an empty square, check its row, column, and box to rule out digits already used.',
  },
  {
    title: 'Find a certain next move',
    desc: 'Begin with the fullest rows or boxes. Use pencil marks for possible digits, and place a number only when logic makes it certain.',
  },
];

const skills = [
  {
    num: '1',
    title: 'Scan & maintain candidates',
    desc: 'Scan rows, columns, and boxes methodically. Keep pencil marks accurate after every placement or elimination.',
  },
  {
    num: '2',
    title: 'Spot naked & hidden singles',
    desc: 'A naked single has one candidate left. A hidden single is the only place for a digit in a row, column, or box.',
  },
  {
    num: '3',
    title: 'Use pairs & locked candidates',
    desc: 'Two cells sharing the same two candidates reserve those digits. Candidates confined to a line within a box can eliminate others along that line.',
  },
  {
    num: '4',
    title: 'Learn patterns, not guesses',
    desc: 'When basics stall, study X-Wings and simple chains. Explain each elimination to yourself before making a move.',
  },
];

const books = [
  {
    tag: 'FOUNDATIONS → ADVANCED',
    title: 'Mastering Sudoku Week by Week',
    author: 'Paul Stephens',
    link: 'https://www.amazon.com/s?k=Paul+Stephens+Sudoku',
    desc: 'A structured, 52-step route from basic scanning to advanced techniques, with puzzles to test what you learn.',
  },
  {
    tag: 'DEEPER STRATEGY',
    title: 'The Logic of Sudoku',
    author: 'Andrew C. Stuart',
    link: 'https://www.sudokuwiki.org/',
    desc: 'An illustrated reference for advanced solving. Explore wings, fish, colouring, and chains as your confidence grows.',
  },
];


export default function SudokuGuide() {

  return (
    <section className="w-full bg-paper px-6 py-14 text-ink sm:px-12 md:py-20">
      <div className="mx-auto max-w-6xl">
        <header className="mb-14">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
            BEYOND THE GRID / THE SUDOKU GUIDE
          </p>
          <h1 className="mt-2 font-serif text-3xl font-normal tracking-tight text-ink sm:text-4xl">
            A little practice. A clearer mind.
          </h1>
          <p className="mt-2.5 text-sm text-muted">
            Learn the rules, build your hard-mode toolkit, and find your next good read.
          </p>
        </header>

        <div className="mb-14 grid gap-6 rounded-2xl border border-line bg-card p-5 md:grid-cols-[0.8fr_1.2fr] md:items-center md:p-8">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-accent">
              WATCH & LEARN
            </p>
            <h2 className="mt-2 font-serif text-2xl font-normal text-ink">
              Sudoku strategies for beginners
            </h2>
            <p className="mt-2 text-[12.5px] leading-relaxed text-muted">
              Learn practical ways to scan the grid and find your next certain move.
            </p>
          </div>
          <div className="aspect-video overflow-hidden rounded-xl bg-ink">
            <iframe
              className="h-full w-full"
              src="https://www.youtube-nocookie.com/embed/tIYk4uvnh9s"
              title="Sudoku Strategies for Beginners by MyLameAnimations"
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
              1 / START HERE
            </span>
            <h2 className="mt-2.5 font-serif text-2xl font-normal text-ink">
              How Sudoku is played
            </h2>
            <hr className="my-5 border-t border-line" />

            <div className="space-y-6">
              {rules.map((item, idx) => (
                <div key={idx}>
                  <h3 className="text-[13px] font-semibold text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
            <hr className="my-6 border-t border-line" />
          </div>

          <div className="flex flex-col">
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-accent">
              2 / BUILD YOUR SKILLS
            </span>
            <h2 className="mt-2.5 font-serif text-2xl font-normal text-ink">
              Think through hard mode
            </h2>
            <hr className="my-5 border-t border-line" />

            <div className="space-y-6">
              {skills.map((skill) => (
                <div key={skill.num}>
                  <h3 className="text-[13px] font-semibold text-ink">
                    <span className="mr-1.5 font-bold">{skill.num}</span>
                    {skill.title}
                  </h3>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">
                    {skill.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col">
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-accent">
              3 / KEEP LEARNING
            </span>
            <h2 className="mt-2.5 font-serif text-2xl font-normal text-ink">
              Books for your next level
            </h2>
            <hr className="my-5 border-t border-line" />

            <div className="divide-y divide-line">
              {books.map((book, idx) => (
                <div key={idx} className={idx === 0 ? 'pb-7' : 'pt-7'}>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-accent">
                    {book.tag}
                  </span>
                  <h3 className="mt-2 font-serif text-xl font-normal leading-snug text-ink">
                    {book.title}
                  </h3>
                  <a href={book.link} className="mt-1 text-[12px] text-accent hover:opacity-80">
                    {book.author}
                  </a>
                  <p className="mt-3 text-[12.5px] leading-relaxed text-muted">
                    {book.desc}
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