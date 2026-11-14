const TINTS = [
  "bg-accent/20 text-accent",
  "bg-rose-400/20 text-rose-500",
  "bg-amber-400/20 text-amber-600",
  "bg-emerald-400/20 text-emerald-600",
  "bg-sky-400/20 text-sky-600",
];

export default function Avatar({ name, size = 28 }) {
  // make different  bg color  for  every  avatar ,yeah we have the  abiliyty  to add  more bg  in arra above 
  const tint = TINTS[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % TINTS.length];
  const letters = (name.match(/[A-Z0-9]/g) ?? [name[0] ?? "?"]).slice(0, 2).join("").toUpperCase();
  return (
    <span className={`grid shrink-0 place-items-center rounded-full font-medium ${tint}`}
     style={{ width: size, height: size, fontSize: size * 0.38 }}>
      {letters}
    </span>
  );
}
