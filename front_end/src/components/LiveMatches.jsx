
//static  matches
const MATCHES = [
  { a: ["J", "jilali", 24, true], b: ["J", "jilali", 18, false], left: "2:14" },
  { a: ["J", "jilali", 31, true], b: ["J", "jilali", 22, false], left: "1:08" },
  { a: ["J", "jilali", 41, true], b: ["J", "jilali", 29, false], left: "3:42" },
  { a: ["J", "jilali", 56, true], b: ["J", "jilali", 38, false], left: "0:57" },
];

import { useT } from "../i18n.jsx";

export function Player({ p: [tag, name, n, focused, rose] }) {
  return (
    <div className="flex-1">
      <div className="flex items-center gap-2 text-[11px]">
        <span className={`grid h-[22px] w-[22px] place-items-center rounded-full border text-[8px] font-medium ${focused ? "border-tint2 bg-tint text-accent" : "border-line bg-card"}`}>{tag}</span>
        {name}
      </div>
      <p className="mt-1.5 flex items-center gap-1.5 text-[8px] text-muted">
        <span className={`h-1 w-1 rounded-full ${focused ? (rose ? "bg-rose-400" : "bg-accent") : "bg-muted"}`} />
        {focused ? "Focused" : "Paused"} · {n}/81
      </p>
      <div className="mt-1 h-[3px] rounded bg-line">
        <div className={`h-full rounded ${focused ? (rose ? "bg-rose-400" : "bg-accent") : "bg-muted"}`} style={{ width: `${(n / 81) * 100}%` }} />
      </div>
    </div>
  );
}

export default function LiveMatches({ challenges = [], filled = 0 }) {
  const t = useT();
  const all = [
    ...challenges.map((c) => ({ a: ["ME", "You", filled, true], b: [c.name.slice(0, 2).toUpperCase(), c.name, c.p, true], left: "Live" })),
    ...MATCHES,
  ];
  return (
    <section className="mt-4">
      <div className="mb-2 flex items-center justify-between text-[9px]">
        <span className="uppercase tracking-wide text-muted">{t("live")}</span>
        <span className="font-medium text-accent"> {all.length} active</span>
      </div>
      <div className="space-y-2">
        {all.map((m) => (
          <article key={m.a[0] + m.b[1]} className="rounded-md border border-line bg-card p-3">
            <div className="flex justify-between text-[11px] font-medium">
              <h3>{m.a[1]} vs {m.b[1]}</h3>
              <span className="text-[9px] font-normal text-muted"> {m.left} left </span>
            </div>
            <div className="mt-2.5 flex items-center gap-3">
              <Player p={m.a} />
              <span className="text-[8px] text-muted"> vs </span>
              <Player p={m.b} />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
