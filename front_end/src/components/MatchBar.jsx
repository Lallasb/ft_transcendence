import { Player } from "./LiveMatches.jsx";
import { useT } from "../i18n.jsx";

const tag = (name) =>
  name.split(/\s+/)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const fill = (text, values) =>
  Object.entries(values).reduce(
    (result, [key, value]) => result.replace(`{${key}}`, value),
    text,
  );

export default function MatchBar({
  m,
  name,
  filled,
  cells,
  onPick,
}) {
  const t = useT();

  if (m.phase === "found") {
    return (
      <section className="mb-3 rounded-md border border-line bg-card p-3">
        <p className="text-[11px] font-medium">
          {fill(t("foundOpp"), { n: m.opp })}
        </p>
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          {[
            ["coop", "withOpp", "withDesc"],
            ["vs", "againstOpp", "againstDesc"],
          ].map(([mode, titleKey, descriptionKey]) => (
            <button
              key={mode}
              onClick={() => onPick(mode)}
              className="cursor-pointer rounded-md border border-line p-2.5 text-start hover:border-accent hover:bg-tint"
            >
              <span className="block text-[11px] font-medium text-accent">
                {fill(t(titleKey), { n: m.opp })}
              </span>
              <span className="mt-1 block text-[9px] text-muted">
                {t(descriptionKey)}
              </span>
            </button>
          ))}
        </div>
      </section>
    );
  }

  const coop = m.mode === "coop";
  //the channel of the oponnent players
  const channel = m.channel ?? { joined: 1, capacity: 5 };
  const flatCells = cells.flat();
  
  const mine = flatCells.filter((cell) => cell.v && cell.by !== "opp").length;
  const theirs = flatCells.filter((cell) => cell.by === "opp").length;
  const players = m.players ?? [
    { name, moves: mine, color: "accent" },
    { name: m.opp, moves: theirs, color: "rose" },
  ];

  return (
    <section
      className="mb-3 rounded-md border border-line bg-card p-3"
      aria-live="polite"
    >
      {coop ? (
        <>
          <div className="flex items-center justify-between text-[11px] font-medium">
            <span>{t("opponentPlayers")}</span>
            <span className="text-[9px] font-normal text-muted">
              {fill(t("channelPlayers"), {
                joined: channel.joined,
                capacity: channel.capacity,
              })}
            </span>
          </div>
          <p className="mt-1 text-[9px] text-muted">{t("channelDesc")}</p>
          <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5">
            {players.map((player) => (
              <span
                key={player.name}
                className="flex min-w-0 items-center gap-1.5 text-[9px] text-muted"
              >
                <i
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                    player.color === "rose" ? "bg-rose-400" : "bg-accent"
                  }`}
                />
                <span className="truncate">{player.name}</span>
                <span className="shrink-0">
                  ·{" "}
                  {player.name === "You"
                    ? mine
                    : player.name === m.opp
                      ? theirs
                      : player.moves}
                </span>
              </span>
            ))}
          </div>
          <div className="mt-2 flex h-[3px] overflow-hidden rounded bg-line">
            <i
              className="bg-accent"
              style={{ width: `${mine / 0.81}%` }}
            />
            <i
              className="bg-rose-400"
              style={{ width: `${theirs / 0.81}%` }}
            />
          </div>
        </>
      ) : (
        <div className="flex items-center gap-3">
          <Player p={[tag(name), name, filled, true]} />
          <span className="text-[8px] text-muted">vs</span>
          <Player
            p={[tag(m.opp), m.opp, m.oppSet.length, m.phase === "live", true]}
          />
        </div>
      )}
      {m.feed.length > 0 && (
        <ul className="mt-2.5 space-y-0.5 border-t border-line pt-2 text-[9px] text-muted">
          {m.feed.map((e, k) => (
            <li
              key={`${e.i}-${k}`}
              className={`flex items-center gap-1.5 ${
                k ? "opacity-60" : ""
              }`}
            >
              <i
                className={`h-1 w-1 rounded-full ${
                  e.who === "you" ? "bg-accent" : "bg-rose-400"
                }`}
              />
              {fill(t(coop ? "movedV" : "moved"), {
                n: e.who === "you" ? t("you") : m.opp,
                v: e.v,
                r: Math.floor(e.i / 9) + 1,
                c: (e.i % 9) + 1,
              })}
            </li>
          ))}
        </ul>
      )}
      {m.phase === "done" && (
        <p className="mt-2 border-t border-line pt-2 text-center text-[11px] font-medium text-accent">
          {m.winner === "opp"
            ? fill(t("oppWon"), { n: m.opp })
            : t(m.winner === "team" ? "teamWon" : "youWon")}
        </p>
      )}
    </section>
  );
}
