import { useEffect, useState } from 'react';
import { api } from '../api/client';

const defaultPuzzle = [
  [5, 3, '', '', 7, '', '', '', ''],
  [6, '', '', 1, 9, 5, '', '', ''],
  ['', 9, 8, '', '', '', '', 6, ''],
  [8, '', '', '', 6, '', '', '', 3],
  [4, '', '', 8, '', 3, '', '', 1],
  [7, '', '', '', 2, '', '', '', 6],
  ['', 6, '', '', '', '', 2, 8, ''],
  ['', '', '', 4, 1, 9, '', '', 5],
  ['', '', '', '', 8, '', '', 7, 9],
];

const defaultSolution = [
  [5, 3, 4, 6, 7, 8, 9, 1, 2],
  [6, 7, 2, 1, 9, 5, 3, 4, 8],
  [1, 9, 8, 3, 4, 2, 5, 6, 7],
  [8, 5, 9, 7, 6, 1, 4, 2, 3],
  [4, 2, 6, 8, 5, 3, 7, 9, 1],
  [7, 1, 3, 9, 2, 4, 8, 5, 6],
  [9, 6, 1, 5, 3, 7, 2, 8, 4],
  [2, 8, 7, 4, 1, 9, 6, 3, 5],
  [3, 4, 5, 2, 8, 6, 1, 7, 9],
];

const emptyBoard = (board) => board.map((row) => [...row]);

export default function SudokuCell({ user, difficulty }) {
  const [puzzle, setPuzzle] = useState(defaultPuzzle);
  const [solution, setSolution] = useState(defaultSolution);
  const [values, setValues] = useState(() => emptyBoard(defaultPuzzle));
  const [selectedCell, setSelectedCell] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isStarted, setIsStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [matchStatus, setMatchStatus] = useState('idle');
  const [opponentProgress, setOpponentProgress] = useState(0);
  const [friendPickerOpen, setFriendPickerOpen] = useState(false);
  const [opponentName, setOpponentName] = useState('PuzzleBot');
  const [matchId, setMatchId] = useState(null);
  const [isLoadingPuzzle, setIsLoadingPuzzle] = useState(true);
  const [friends, setFriends] = useState([]);
  const [message, setMessage] = useState('Select a cell, then choose a number.');
  const totalEditableCells = puzzle.flat().filter((cell) => cell === '').length;

  useEffect(() => {
    let active = true;
    const loadPuzzle = async () => {
      setIsLoadingPuzzle(true);
      try {
        const response = await api.getPuzzle(difficulty);
        const nextPuzzle = response?.puzzle || response?.grid || response?.data?.puzzle;
        const nextSolution = response?.solution || response?.data?.solution;
        if (!Array.isArray(nextPuzzle) || !Array.isArray(nextSolution)) throw new Error('The puzzle response is invalid.');
        if (!active) return;
        setPuzzle(nextPuzzle);
        setSolution(nextSolution);
        setValues(emptyBoard(nextPuzzle));
        setSecondsLeft(25 * 60);
        setGameOver(false);
        setMessage('Puzzle loaded. Press Start when you are ready.');
      } catch (requestError) {
        if (active) setMessage(`Unable to load puzzle: ${requestError.message}`);
      } finally {
        if (active) setIsLoadingPuzzle(false);
      }
    };
    loadPuzzle();
    return () => { active = false; };
  }, [difficulty]);

  useEffect(() => {
    let active = true;
    api.getFriends()
      .then((response) => {
        if (active) setFriends(response?.friends || response?.data || response || []);
      })
      .catch((requestError) => active && setMessage(`Unable to load friends: ${requestError.message}`));
    return () => { active = false; };
  }, []);
  useEffect(() => {
    if (!isStarted || secondsLeft === 0) return undefined;
    const timer = window.setInterval(() => {
      setSecondsLeft((current) => {
        if (current <= 1) {
          setIsStarted(false);
          setGameOver(true);
          setMessage('Time is up. Reset the game to try again.');
          return 0;
        }
        return current - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isStarted, secondsLeft]);

  useEffect(() => {
    if (!matchId || matchStatus !== 'playing') return undefined;
    const pollMatch = () => api.getMatch(matchId)
      .then((match) => {
        const progress = match.opponentProgress ?? match.opponent?.progress ?? 0;
        setOpponentProgress(progress);
        if (match.status === 'finished') {
          setMatchStatus('finished');
          setIsStarted(false);
          setMessage(match.winner === user.username ? 'You won the match!' : `${opponentName} completed the board first.`);
        }
      })
      .catch((requestError) => setMessage(`Match update failed: ${requestError.message}`));
    pollMatch();
    const interval = window.setInterval(pollMatch, 2000);
    return () => window.clearInterval(interval);
  }, [matchId, matchStatus, opponentName, user.username]);

  const formatTime = () => {
    const minutes = Math.floor(secondsLeft / 60).toString().padStart(2, '0');
    const seconds = (secondsLeft % 60).toString().padStart(2, '0');
    return `${minutes}:${seconds}`;
  };

  const updateSelectedCell = (value, allowStarting = false) => {
    if (!selectedCell || gameOver || (!isStarted && !allowStarting)) {
      if (!selectedCell) setMessage('Select an empty cell first.');
      return;
    }
    const { row, column } = selectedCell;
    if (puzzle[row][column] !== '') {
      setMessage('That cell is fixed. Select an empty cell.');
      return;
    }
    const nextValue = value === '' ? '' : String(value);
    const nextValues = values.map((line, rowIndex) =>
      rowIndex === row
        ? line.map((cell, columnIndex) => (columnIndex === column ? nextValue : cell))
        : line,
    );
    setValues(nextValues);
    const completed = nextValues.flat().filter((cell, index) => puzzle.flat()[index] === '' && cell !== '').length === totalEditableCells;
    if (matchId) {
      api.submitMove(matchId, { row, column, value: nextValue }).catch((requestError) => setMessage(`Move was not saved: ${requestError.message}`));
    }
    if (matchStatus === 'playing' && completed) {
      setMatchStatus('finished');
      setIsStarted(false);
    }
    setMessage(completed ? 'You completed the board first!' : nextValue ? 'Number added.' : 'Cell cleared.');
  };

  const handleNumberClick = (number) => {
    if (!selectedCell) {
      setMessage('Select an empty cell first.');
      return;
    }
    if (!isStarted) setIsStarted(true);
    updateSelectedCell(number, true);
  };

  const resetGame = () => {
    setValues(emptyBoard(puzzle));
    setSelectedCell(null);
    setSecondsLeft(25 * 60);
    setIsStarted(false);
    setGameOver(false);
    setMatchStatus('idle');
    setOpponentProgress(0);
    setMatchId(null);
    setMessage('Game reset. Press Start when you are ready.');
  };

  const findMatch = async () => {
    resetGame();
    setMatchStatus('searching');
    setMessage('Looking for an opponent...');
    try {
      const response = await api.createMatch({ puzzleDifficulty: difficulty });
      const match = response?.match || response?.data || response;
      setMatchId(match.id);
      setOpponentName(match.opponent?.username || match.opponentName || 'Opponent');
      setMatchStatus(match.status === 'playing' ? 'playing' : 'searching');
      setIsStarted(match.status === 'playing');
      setMessage(match.status === 'playing' ? 'Opponent found! Complete the board before them.' : 'Looking for an opponent...');
    } catch (requestError) {
      setMatchStatus('idle');
      setMessage(`Unable to find a match: ${requestError.message}`);
    }
  };

  const playWithFriend = async (friend) => {
    setFriendPickerOpen(false);
    resetGame();
    setOpponentName(friend.name);
    setMatchStatus('searching');
    setMessage(`Inviting ${friend.name}...`);
    try {
      const response = await api.createMatch({ puzzleDifficulty: difficulty, friendUsername: friend.name });
      const match = response?.match || response?.data || response;
      setMatchId(match.id);
      setMatchStatus(match.status || 'playing');
      setIsStarted(match.status === 'playing' || !match.status);
      setMessage(`Match started against ${friend.name}!`);
    } catch (requestError) {
      setMatchStatus('idle');
      setMessage(`Unable to invite ${friend.name}: ${requestError.message}`);
    }
  };

  const giveHint = () => {
    if (!selectedCell || !isStarted || gameOver) {
      setMessage('Start the game and select an empty cell first.');
      return;
    }
    const { row, column } = selectedCell;
    if (puzzle[row][column] !== '') return;
    updateSelectedCell(solution[row][column]);
    setMessage('Hint added.');
  };

  if (isLoadingPuzzle) return <div className="sudoku-game p-6">Loading puzzle...</div>;

  return (
    <div className="sudoku-game">
      <div className="sudoku-gamebar">
        <div>
          <span className="sudoku-label">TIME LEFT</span>
          <strong className={secondsLeft < 60 ? 'timer-warning' : ''}>{formatTime()}</strong>
        </div>
        <div className="sudoku-actions">
          <button type="button" className="sudoku-control-button find-match-button" onClick={findMatch} disabled={matchStatus === 'searching' || matchStatus === 'playing'}>
            {matchStatus === 'searching' ? 'Finding...' : '⚔ Find Match'}
          </button>
          <button
            type="button"
            className="sudoku-control-button friend-match-button"
            onClick={() => setFriendPickerOpen((open) => !open)}
            disabled={matchStatus === 'searching' || matchStatus === 'playing'}
          >
            👥 Play with Friend
          </button>
          <button type="button" className="sudoku-control-button" onClick={() => setIsStarted(true)} disabled={isStarted || gameOver || secondsLeft === 0}>
            {isStarted ? 'Running' : 'Start'}
          </button>
          <button type="button" className="sudoku-control-button" onClick={resetGame}>Reset</button>
        </div>

        {friendPickerOpen && (
          <div className="friend-picker">
            <strong>Choose a friend</strong>
            {friends.map((friend) => (
              <button type="button" key={friend.name} onClick={() => playWithFriend(friend)}>
                <span className={`friend-picker-dot ${friend.online ? 'online' : ''}`}></span>
                <span>{friend.name}</span>
                <small>{friend.online ? 'Online' : 'Offline'}</small>
              </button>
            ))}
          </div>
        )}

        {matchStatus === 'playing' || matchStatus === 'searching' ? (
          <div className="match-opponent-card">
            <span className="match-avatar">🤖</span>
            <div className="match-opponent-info">
              <strong>{matchStatus === 'searching' ? 'Searching for opponent...' : 'PuzzleBot opponent'}</strong>
              <span>{matchStatus === 'searching' ? 'Matching you with another player' : `${opponentProgress}/${totalEditableCells} cells completed`}</span>
            </div>
            <div className="match-progress"><span style={{ width: `${(opponentProgress / totalEditableCells) * 100}%` }} /></div>
          </div>
        ) : null}
      </div>

      <div className="sudoku-board-layout">
        <div className="sudoku-board grid grid-cols-9" aria-label="Sudoku board">
          {values.map((row, rowIndex) =>
            row.map((value, columnIndex) => {
              const fixed = puzzle[rowIndex][columnIndex] !== '';
              const entered = !fixed && value !== '';
              const selected = selectedCell?.row === rowIndex && selectedCell?.column === columnIndex;
              const blockStart = rowIndex % 3 === 0 && columnIndex % 3 === 0;
              return (
                <button
                  type="button"
                  key={`${rowIndex}-${columnIndex}`}
                  aria-label={`Row ${rowIndex + 1}, column ${columnIndex + 1}`}
                  className={`sudoku-cell h-10 w-10 sm:h-12 sm:w-12 text-center text-lg ${
                    fixed ? 'sudoku-fixed' : 'sudoku-editable'
                  } ${entered ? 'sudoku-entered' : ''} ${selected ? 'sudoku-selected' : ''} ${blockStart ? 'sudoku-block-start' : ''}`}
                  onClick={() => setSelectedCell({ row: rowIndex, column: columnIndex })}
                >
                  {value}
                </button>
              );
            }),
          )}
        </div>

        <div className="sudoku-tools">
          <div className="sudoku-number-pad" aria-label="Number pad">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((number) => (
              <button type="button" key={number} onClick={() => handleNumberClick(number)}>{number}</button>
            ))}
          </div>
          <div className="sudoku-secondary-actions">
            <button
              type="button"
              className="sudoku-control-button sudoku-icon-button"
              onClick={() => updateSelectedCell('')}
              aria-label="Delete selected number"
              title="Delete selected number"
            >
              🗑️
            </button>
            <button
              type="button"
              className="sudoku-control-button sudoku-icon-button"
              onClick={giveHint}
              aria-label="Get a hint"
              title="Get a hint"
            >
              💡
            </button>
          </div>
        </div>
      </div>
      <p className="sudoku-message">{message}</p>
    </div>
  );
}
