const TINTS = [
  "bg-accent/20 text-accent",
  "bg-accent-soft text-accent",
  "bg-tint text-ink",
  "bg-tint2 text-ink",
  "bg-paper text-accent",
];

export default function Avatar({ name, size = 28 }) {
  const displayName = String(name ?? "");
  const tint = TINTS[[...displayName].reduce((a, c) => a + c.charCodeAt(0), 0) % TINTS.length];
  const letters = (displayName.match(/[A-Z0-9]/g) ?? [displayName[0] ?? "?"]).slice(0, 2).join("").toUpperCase();
  return (
    <span className={`grid shrink-0 place-items-center rounded-full font-medium ${tint}`}
     style={{ width: size, height: size, fontSize: size * 0.38 }}>
      {letters}
    </span>
  );
}
