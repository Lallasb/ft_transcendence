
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
    link : 'https://www.sudokuwiki.org/',
    desc: 'An illustrated reference for advanced solving. Explore wings, fish, colouring, and chains as your confidence grows.',
  },
];


const DEV = [
  {
    user: 'Moouhida',
    fav: 'Frontend dev',
    source_img: './src/public/imgs/moouhida.jpg',
    color: 'yellow',
  },
  {
    user: 'H-el-ahr',
    fav: 'Backend dev',
    source_img: './src/public/imgs/h-el-ahr.jpg',
    color: 'sky',
  },
  {
    user: 'Lasoubai',
    fav: 'Backend dev',
    source_img: './src/public/imgs/lasoubai.jpg',
    color: 'green',
  },
  {
    user: 'Sel-ghai',
    fav: 'Backend dev',
    source_img: './src/public/imgs/sel-ghai.jpg',
    color: 'yellow',
  },
]

const gradients = {
  yellow :   "from-yellow-500 via-yellow-300 to-transparent",
  sky: "from-sky-500 via-sky-300 to-transparent",
  green:  "from-green-500 via-green-300 to-transparent",
};   

export default function SudokuGuide() {
  return (
    <section className="w-full bg-[#F8F6F1] px-6 py-14 text-[#1E1E1C] sm:px-12 md:py-20">
      <div className="mx-auto max-w-6xl">
        <header className="mb-14">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#6E6C67]">
            BEYOND THE GRID / THE SUDOKU GUIDE
          </p>
          <h1 className="mt-2 font-serif text-3xl font-normal tracking-tight text-[#1A1A18] sm:text-4xl">
            A little practice. A clearer mind.
          </h1>
          <p className="mt-2.5 text-sm text-[#6B6964]">
            Learn the rules, build your hard-mode toolkit, and find your next good read.
          </p>
        </header>


        <div className="grid grid-cols-1 gap-12 md:grid-cols-3 md:gap-10">

          <div className="flex flex-col">
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#4C59B0]">
              01 / START HERE
            </span>
            <h2 className="mt-2.5 font-serif text-2xl font-normal text-[#1A1A18]">
              How Sudoku is played
            </h2>
            <hr className="my-5 border-t border-[#E4E1DA]" />

            <div className="space-y-6">
              {rules.map((item, idx) => (
                <div key={idx}>
                  <h3 className="text-[13px] font-semibold text-[#1E1E1C]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#6B6964]">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
            <hr className="my-6 border-t border-[#E4E1DA]" />
          </div>

          <div className="flex flex-col">
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#4C59B0]">
              02 / BUILD YOUR SKILLS
            </span>
            <h2 className="mt-2.5 font-serif text-2xl font-normal text-[#1A1A18]">
              Think through hard mode
            </h2>
            <hr className="my-5 border-t border-[#E4E1DA]" />

            <div className="space-y-6">
              {skills.map((skill) => (
                <div key={skill.num}>
                  <h3 className="text-[13px] font-semibold text-[#1E1E1C]">
                    <span className="mr-1.5 font-bold">{skill.num}</span>
                    {skill.title}
                  </h3>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#6B6964]">
                    {skill.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col">
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#4C59B0]">
              03 / KEEP LEARNING
            </span>
            <h2 className="mt-2.5 font-serif text-2xl font-normal text-[#1A1A18]">
              Books for your next level
            </h2>
            <hr className="my-5 border-t border-[#E4E1DA]" />

            <div className="divide-y divide-[#E4E1DA]">
              {books.map((book, idx) => (
                <div key={idx} className={idx === 0 ? 'pb-7' : 'pt-7'}>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#4C59B0]">
                    {book.tag}
                  </span>
                  <h3 className="mt-2 font-serif text-xl font-normal leading-snug text-[#1A1A18]">
                    {book.title}
                  </h3>
                  <a href={book.link} className="mt-1 text-[12px] text-blue-400 hover  hover:text-sky-500">
                    {book.author}
                  </a>
                  <p className="mt-3 text-[12.5px] leading-relaxed text-[#6B6964]">
                    {book.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <p className="my-10 flex justify-center pr-4 text-4xl font-serif text-red-200"> The devolopers </p>
      <div className="flex justify-center gap-4 ">
          {DEV.map((current) => (
            <div key={current.user} className="flex items-center gap-3">
                <img
                  src={current.source_img}
                  alt={current.user}
                  className={`h-12 w-12 rounded-full border border-${current.color}-300 hover:border-${current.color}-700 `}
                />
                <div>
                    <h3 className={`bg-gradient-to-r ${gradients[current.color]} bg-clip-text font-serif text-xl text-transparent`}>
                      {current.user}
                    </h3>   
                  <p className="text-gray-500">{current.fav}</p>
                </div>
            </div>
          ))}
        </div>
    </section>
  );
}