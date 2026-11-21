import { useCallback, useEffect, useState } from "react";
import { createPuzzle } from "../api/board";

const SIZE = 9;

// her we should  update the  board  by  an http  request

const toCells = (grid) =>
  grid.map((row) => row.map((value) => ({ value })));

const createCell = () => ({ value: 0 });
const createCells = () =>
  Array.from({ length: SIZE }, () =>
    Array.from({ length: SIZE }, createCell)
  );

const locate = (index) => [Math.floor(index / SIZE), index % SIZE];

export default function useBoard() {
  const [cells, setCells] = useState(createCells);
  const [sel, setSel] = useState(0);
  const [history, setHistory] = useState([]);

  const updateSelected = useCallback((value) => {
    setCells((current) => {
      
      const [row, column] = locate(sel);
      const cell = current[row]?.[column];
      if (!cell) return current;

      setHistory((previous) => [...previous, current]);

      return current.map((line, rowIndex) =>
        rowIndex !== row
          ? line
          : line.map((item, columnIndex) =>
              columnIndex === column
                ? { value }
                : item
            )
      );
    });
  }, [sel]);

  const reset = useCallback(() => {
    setCells(createCells());
    setSel(0);
    setHistory([]);
  }, []);

  const onUndo = useCallback(() => {
    setHistory((previous) => {
      const last = previous[previous.length - 1];
      if (!last) return previous;
      setCells(last);
      return previous.slice(0, -1);
    });
  }, []);

  const onErase = useCallback(() => updateSelected(0), [updateSelected]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadBoard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const newCells = await createPuzzle();
      setCells(toCells(newCells.grid));
      console.log(newCells);
      setHistory([]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadBoard(); }, [loadBoard]);
  
  return {
    cells,
    size: SIZE,
    sel,
    history,
    setSel,
    reset,
    onDigit: updateSelected,
    onUndo,
    onErase,
  };
}