import { useCallback, useState } from "react";

const SIZE = 9;

// her we should  update the  board  by  an http  request

async  function  salma(){
  
}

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