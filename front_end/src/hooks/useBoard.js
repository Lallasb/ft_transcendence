import { useCallback, useState } from "react";

const SIZE = 9;

//lmouhim ay  cell khass ikoun 3ndha  xwya dail  metada  o "atay" why? tal mn ba3d
const createCell = () => ({ v: 0, by: null, notes: [] });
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
                ? { ...item, v: value, by: value ? "me" : null }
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
  
  const placeOpponentDigit = useCallback((index, value) => {
    const [row, column] = locate(index);
    setCells((current) =>
      current.map((line, rowIndex) =>
        rowIndex !== row
          ? line
          : line.map((item, columnIndex) =>
              columnIndex === column
                ? { ...item, v: value, by: value ? "opp" : null }
                : item
            )
      )
    );
  }, []);

  return {
    cells,
    size: SIZE,
    sel,
    setSel,
    reset,
    onDigit: updateSelected,
    onUndo,
    onErase,
    placeOpponentDigit,
  };
}