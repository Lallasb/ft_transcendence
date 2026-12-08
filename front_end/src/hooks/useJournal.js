import { useCallback, useEffect, useState } from "react";
import { journalApi } from "../api/journalApi.js";

const journalKey = (user) =>
  user ? `latin-squares-journal:${user.id ?? user.username}` : null;

export default function useJournal(user) {
  const [items, setItems] = useState([]);
  const key = journalKey(user);

  useEffect(() => {
    if (!key) {
      setItems([]);
      return;
    }

    try {
      setItems(JSON.parse(localStorage.getItem(key) || "[]").slice(0, 5));
    } catch {
      setItems([]);
    }
  }, [key]);

  const add = useCallback(async (game) => {
    if (!key) return false;

    const updated = [game, ...items].slice(0, 5);
    localStorage.setItem(key, JSON.stringify(updated));
    setItems(updated);
    await journalApi.saveResult(game);
    return true;
  }, [items, key]);

  return { items, add };
}
