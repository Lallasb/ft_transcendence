import { useCallback, useState } from "react";

export default function useJournal() {
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState({ joined: 0, played: 0, wins: 0, losses: 0, secs: 0, best: 0 });

  // the data may gone after the refresh we need to make an integration in her
  const add = useCallback((game) => {
    setItems((current) => [{ ...game, id: Date.now() }, ...current]);
    setStats((current) => ({
      ...current,
      played: current.played + 1,
      joined: current.joined + 1,
      wins: current.wins + (game.result === "lost" ? 0 : 1),
      losses: current.losses + (game.result === "lost" ? 1 : 0),
      secs: current.secs + (game.secs ?? 0),
    }));
  }, []);

  return { items, stats, add };
}
