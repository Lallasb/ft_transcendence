import { useCallback, useEffect, useState } from "react";
import { createPuzzle, checkCell } from "../api/board";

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

export default function useBoard(level) {
  const [board, setBoard] = useState(createCells);
  const [cells, setCells] = useState(createCells);
  const [sel, setSel] = useState(0);
  const [history, setHistory] = useState([]);
  const [gameId, setGameId] = useState('');
  const [mistakes, setMistakes] = useState(0);

  const updateSelected = useCallback( async (value) => {
    const [row, column] = locate(sel);
    const cell = cells[row]?.[column];
    const originCell = cell;
    if (!cell || cell.value * value !== 0 || (value == 0 && originCell.value != 0)) return;
    if (value !== 0) {
      const check = await checkCell(row, column, value, gameId);
      setMistakes(check.mistakes);
      console.log(mistakes);
      if (!check.valid) return;
    }
    setCells((current) => {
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
  }, [sel, cells, gameId, mistakes]);

  const reset = useCallback(() => {
    setCells(board);
    console.log(board);
    setSel(0);
    setHistory([]);
  }, [board]);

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
      const newCells = await createPuzzle(level);
      setCells(toCells(newCells.grid));
      setBoard(toCells(newCells.grid));
      setGameId(newCells.gameId);
      setHistory([]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadBoard(); }, [loadBoard]);
  
  return {
    board,
    cells,
    size: SIZE,
    sel,
    mistakes,
    history,
    setSel,
    reset,
    onDigit: updateSelected,
    onUndo,
    onErase,
  };
}