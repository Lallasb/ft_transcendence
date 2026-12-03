import { useCallback, useEffect, useState } from "react";
import { journalApi } from "../api/journalApi.js";

export default function useJournal(user) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user) {
      setItems([]);
      setLoading(false);
      setError(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    journalApi.getJournal()
      .then((journal) => {
        if (cancelled) return;
        setItems(journal.items ?? journal.games ?? journal ?? []);
      })
      .catch((requestError) => {
        if (!cancelled) setError(requestError);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [user]);

  const add = useCallback(
    async (game) => {
      if (!user) return false;
      const saved = await journalApi.saveResult(game);
      setItems((current) => [saved, ...current]);
      return true;
    },
    [user],
  );

  return { items, loading, error, add };
}
