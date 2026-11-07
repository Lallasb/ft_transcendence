import { useEffect, useMemo, useState } from 'react';
import { createGame } from '../api/games';
import { checkCell } from '../api/games';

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

export default function SudokuCell({ user, difficulty, t }) {

  const playerName = user?.username || 'Player';
  const gameDifficulty = difficulty || 'classic';
  const emptyBoard = () => Array.from({ length: 9 }, () => Array(9).fill(''));

  const [puzzle] = useState(emptyBoard);
  const [values, setValues] = useState(emptyBoard);
  const	[gameId, setGameId] = useState(0);
  const [previousValues, setPreviousValues] = useState(null);
  const [mistakes, setMistakes] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedCell, setSelectedCell] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isStarted, setIsStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [gameOverDismissed, setGameOverDismissed] = useState(false);
  const [matchStatus, setMatchStatus] = useState('idle');
  const [opponentProgress, setOpponentProgress] = useState(0);
  const [friendPickerOpen, setFriendPickerOpen] = useState(false);
  const [matchId, setMatchId] = useState(null);
  const [friends] = useState([]);
  const [message, setMessage] = useState('');
  const [playerXp, setPlayerXp] = useState(() => {
    const saved = Number(localStorage.getItem(`suko-xp:${playerName}`));
    return Number.isFinite(saved) ? saved : 0;
  });
  const [winAwarded, setWinAwarded] = useState(false);
  const totalEditableCells = 81;
  const rewardByDifficulty = {
    easy: 20,
    medium: 50,
    hard: 80,
    expert: 100,
    classic: 20,
    extreme: 100,
  };
  const reward = rewardByDifficulty[gameDifficulty] || rewardByDifficulty.easy;
  const playerLevel = Math.floor(playerXp / 100) + 1;
  const playerLevelProgress = playerXp % 100;
  const opponentLevel = 67;
  const playerProgress = useMemo(
    () => values.flat().filter((value) => value !== '').length,
    [values],
  );

  useEffect(() => {
    if (!isStarted || secondsLeft === 0) return undefined;
    const timer = window.setInterval(() => {
      setSecondsLeft((current) => {
        if (current <= 1) {
          setIsStarted(false);
          setGameOver(true);
          setMessage(t.timeUp);
          return 0;
        }
        return current - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isStarted, secondsLeft, t.timeUp]);

  useEffect(() => {
    if (!matchId || matchStatus !== 'playing') return undefined;
    const interval = window.setInterval(() => {
      setOpponentProgress((current) => Math.min(current + 1, totalEditableCells));
    }, 4000);
    return () => window.clearInterval(interval);
  }, [matchId, matchStatus, totalEditableCells]);

  const formatTime = () => {
    const minutes = Math.floor(secondsLeft / 60).toString().padStart(2, '0');
    const seconds = (secondsLeft % 60).toString().padStart(2, '0');
    return `${minutes}:${seconds}`;
  };

  const updateSelectedCell = async (value, allowStarting = false) => {
    if (!selectedCell || gameOver || isSubmitting || (!isStarted && !allowStarting)) {
      if (!selectedCell) setMessage(t.selectEmptyCell);
      return;
    }
    const { row, column } = selectedCell;
    if (puzzle[row][column] !== '') {
      setMessage(t.fixedCell);
      return;
    }
    const nextValue = value === '' ? '' : String(value);
	const check = await checkCell(gameId, row, column, value);
    // const incorrect = nextValue !== '' && nextValue !== String(defaultSolution[row][column]);
	const incorrect = !check.valid;
	// console.log(incorrect);
    const nextMistakes = mistakes + (incorrect ? 1 : 0);
    const nextValues = values.map((line, rowIndex) =>
      rowIndex === row
        ? line.map((cell, columnIndex) => (columnIndex === column ? nextValue : cell))
        : line,
    );
    setPreviousValues(values);
    setValues(nextValues);
    setMistakes(nextMistakes);
    const completed = nextValues.every((line, rowIndex) =>
      line.every((cell, columnIndex) => cell === String(defaultSolution[rowIndex][columnIndex])),
    );
    if (incorrect && nextMistakes >= 3) {
      setIsStarted(false);
      setGameOver(true);
      setGameOverDismissed(false);
      setMatchStatus(matchStatus === 'playing' ? 'finished' : matchStatus);
      setMessage(t.gameOverMistakes);
      return;
    }
    if (matchStatus === 'playing' && completed) {
      setMatchStatus('finished');
      setIsStarted(false);
    }
    if (completed) {
      setIsSubmitting(true);
      setIsSubmitting(false);
      if (!winAwarded) {
        const nextXp = playerXp + reward;
        setPlayerXp(nextXp);
        localStorage.setItem(`suko-xp:${playerName}`, String(nextXp));
        setWinAwarded(true);
      }
      setMessage(`${t.boardComplete} +${reward}% ${t.xp}`);
    } else {
      setMessage(nextValue ? t.numberAdded : t.cellCleared);
    }
  };

  const handleNumberClick = (number) => {
    if (!selectedCell) {
      setMessage(t.selectEmptyCell);
      return;
    }
    if (!isStarted) setIsStarted(true);
    updateSelectedCell(number, true);
  };

  const resetGame = () => {
    if (!puzzle || isSubmitting) return;
    setValues(emptyBoard());
    setPreviousValues(null);
    setMistakes(0);
    setHintsUsed(0);
    setSelectedCell(null);
    setSecondsLeft(25 * 60);
    setIsStarted(false);
    setGameOver(false);
    setGameOverDismissed(false);
    setMatchStatus('idle');
    setOpponentProgress(0);
    setMatchId(null);
    setFriendPickerOpen(false);
    setWinAwarded(false);
    setMessage(t.gameReset);
  };

  const startGame = async () => {
    if (gameOver) {
      setValues(emptyBoard());
      setPreviousValues(null);
      setMistakes(0);
      setHintsUsed(0);
      setSecondsLeft(25 * 60);
      setGameOver(false);
      setGameOverDismissed(false);
      setWinAwarded(false);
    }
	try {
		const game = await createGame('classic');
		// console.log('game.gameId');
		const grid = game.grid.map(row => row.map(c => (c === 0 ? '' : String(c))));
		// setPuzzle(grid);
		setValues(grid);
		setGameId(game.gameId);
		console.log(game.gameId);
		setIsStarted(true);
		setMessage(t.startPlaying);
	} catch (error) {
		console.error(error); 
		setMessage('Could not reach the server');
	}
  };

  const findMatch = async () => {
    resetGame();
    setMatchStatus('searching');
    setMessage(t.lookingForOpponent);
    setMatchId('local-match');
    setMatchStatus('playing');
    setIsStarted(true);
    setMessage(t.opponentFound);
  };

  const playWithFriend = async (friend) => {
    setFriendPickerOpen(false);
    resetGame();
    setMatchStatus('searching');
    setMessage(`${t.inviting} ${friend.name}...`);
    setMatchId('local-friend-match');
    setMatchStatus('playing');
    setIsStarted(true);
    setMessage(`${t.matchStarted} ${friend.name}!`);
  };

  const giveHint = () => {
    if (!selectedCell || !isStarted || gameOver) {
      setMessage(t.startAndSelect);
      return;
    }
    if (hintsUsed >= 3) {
      setMessage(t.hintsLimit);
      return;
    }
    const { row, column } = selectedCell;
    if (puzzle[row][column] !== '' || values[row][column] !== '') {
      setMessage(t.selectEmptyCell);
      return;
    }
    setHintsUsed((current) => current + 1);
    setMessage(`${t.hintNumber} ${defaultSolution[row][column]} (${hintsUsed + 1}/3)`);
  };

  const undoLastMove = () => {
    if (!previousValues || gameOver || isSubmitting) return;
    setValues(previousValues);
    setPreviousValues(null);
    setMessage(t.cellCleared);
  };

  return (
    <div className="sudoku-game">
      <div className="sudoku-gamebar">
        <div className="sudoku-actions">
          <button
            type="button"
            className="sudoku-control-button start-game-button"
            onClick={startGame}
            disabled={isStarted || matchStatus !== 'idle'}
          >
            {t.startPlaying}
          </button>
          <button type="button" className="sudoku-control-button find-match-button" onClick={findMatch} disabled={matchStatus === 'searching' || matchStatus === 'playing'}>
            {matchStatus === 'searching' ? t.finding : `⚔ ${t.findMatch}`}
          </button>
          <button
            type="button"
            className="sudoku-control-button friend-match-button"
            onClick={() => setFriendPickerOpen((open) => !open)}
            disabled={matchStatus === 'searching' || matchStatus === 'playing'}
          >
            👥 {t.playWithFriend}
          </button>
          <button type="button" className="sudoku-control-button" onClick={resetGame} disabled={isSubmitting}>{t.reset}</button>
                  {isStarted && matchStatus === 'idle' && (
          <div className="solo-timer">
            <span className="sudoku-label">{t.timeLeft}</span>
            <strong className={secondsLeft < 60 ? 'timer-warning' : ''}>{formatTime()}</strong>
          </div>
        )}
        </div>


        {friendPickerOpen && (
          <div className="friend-picker">
            <strong>{t.chooseFriend}</strong>
            {friends.map((friend) => (
              <button type="button" key={friend.name} onClick={() => playWithFriend(friend)}>
                <span className={`friend-picker-dot ${friend.online ? 'online' : ''}`}></span>
                <span>{friend.name}</span>
                <small>{friend.online ? t.online : t.offline}</small>
              </button>
            ))}
          </div>
        )}

        {(matchStatus === 'playing' || matchStatus === 'searching') && (
          <div className="match-players" aria-label={t.matchScoreboard}>
            <div className="match-player-card match-player-you">
              <span className="match-avatar">🙂</span>
              <div className="match-opponent-info">
              <strong>{playerName} <em>{t.you}</em></strong>
              <span className="player-level-badge">{t.level} {playerLevel}</span>
              <span>{playerProgress}/{totalEditableCells} {t.cellsSolved}</span>
            </div>
            <div className="match-progress"><span style={{ width: `${(playerProgress / totalEditableCells) * 100}%` }} /></div>
            <div className="level-progress" title={`${playerLevelProgress}% ${t.toNextLevel}`}>
              <span style={{ width: `${playerLevelProgress}%` }} />
            </div>
            </div>
            <div className="match-time">
              <span className="sudoku-label">{t.timeLeft}</span>
              <strong className={secondsLeft < 60 ? 'timer-warning' : ''}>{formatTime()}</strong>
            </div>
            <div className="match-player-card opponent-progress-card" key={opponentProgress}>
            <span className="match-avatar">🤖</span>
            <div className="match-opponent-info">
              <strong>{matchStatus === 'searching' ? t.searching : t.puzzleBot}</strong>
              <span className="player-level-badge">{t.level} {opponentLevel}</span>
              <span>{matchStatus === 'searching' ? t.matchingPlayer : `${opponentProgress}/${totalEditableCells} ${t.cellsSolved}`}</span>
            </div>
            <div className="match-progress"><span style={{ width: `${(opponentProgress / totalEditableCells) * 100}%` }} /></div>
            <div className="level-progress"><span style={{ width: '67%' }} /></div>
            </div>
          </div>
        )}
          </div>

      <div className="sudoku-board-layout">
        <div
          className="sudoku-board grid grid-cols-9"
          aria-label={`${gameDifficulty} Sudoku board for ${playerName}`}
        >
          {values.map((row, rowIndex) =>
            row.map((value, columnIndex) => {
              const fixed = puzzle[rowIndex][columnIndex] !== '';
              const entered = !fixed && value !== '';
              const selected = selectedCell?.row === rowIndex && selectedCell?.column === columnIndex;
              const selectedValue = selectedCell ? values[selectedCell.row][selectedCell.column] : '';
              const sharesUnit = selectedCell && (
                selectedCell.row === rowIndex
                || selectedCell.column === columnIndex
                || (
                  Math.floor(selectedCell.row / 3) === Math.floor(rowIndex / 3)
                  && Math.floor(selectedCell.column / 3) === Math.floor(columnIndex / 3)
                )
              );
              const sameNumber = Boolean(selectedValue && value && value === selectedValue);
              const conflicting = Boolean(
                value
                && values.some((line, index) => index === rowIndex && line.some((cell, cellIndex) => cell === value && cellIndex !== columnIndex))
                || value
                && values.some((line, index) => index !== rowIndex && line[columnIndex] === value)
                || value
                && values.some((line, boxRow) =>
                  line.some((cell, boxColumn) =>
                    Math.floor(boxRow / 3) === Math.floor(rowIndex / 3)
                    && Math.floor(boxColumn / 3) === Math.floor(columnIndex / 3)
                    && (boxRow !== rowIndex || boxColumn !== columnIndex)
                    && cell === value
                  )
                )
              );
              const blockBoundary = [
                rowIndex % 3 === 0 ? 'sudoku-block-top' : '',
                rowIndex === 8 ? 'sudoku-block-bottom' : '',
                columnIndex % 3 === 0 ? 'sudoku-block-left' : '',
                columnIndex === 8 ? 'sudoku-block-right' : '',
              ].join(' ');
              return (
                <button
                  type="button"
                  key={`${rowIndex}-${columnIndex}`}
                  aria-label={`Row ${rowIndex + 1}, column ${columnIndex + 1}`}
                  className={`sudoku-cell h-10 w-10 sm:h-12 sm:w-12 text-center text-lg ${
                    fixed ? 'sudoku-fixed' : 'sudoku-editable'
                  } ${entered ? 'sudoku-entered' : ''} ${conflicting ? 'sudoku-conflicting' : ''} ${
                    selected ? 'sudoku-selected' : ''
                  } ${sharesUnit ? 'sudoku-related' : ''} ${sameNumber ? 'sudoku-same-number' : ''} ${blockBoundary}`}
                  onClick={() => setSelectedCell({ row: rowIndex, column: columnIndex })}
                >
                  {value}
                </button>
              );
            }),
          )}
        </div>

        <div className="sudoku-tools">
          <div className={`mistakes-counter ${mistakes === 3 ? 'mistakes-limit' : ''}`} role="status">
            {t.mistakes}: <strong>{mistakes}/3</strong>
          </div>
          <div className="sudoku-number-pad" aria-label={t.numberPad}>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((number) => (
              <button type="button" key={number} onClick={() => handleNumberClick(number)}>{number}</button>
            ))}
          </div>
          <div className="sudoku-secondary-actions">
            <button
              type="button"
              className="sudoku-icon-button sudoku-toolbar-button"
              onClick={undoLastMove}
              aria-label="Undo last move"
              title="Undo last move"
              disabled={!previousValues || gameOver || isSubmitting}
            >
              ↶
            </button>
            <button
              type="button"
              className="sudoku-icon-button sudoku-toolbar-button"
              onClick={() => updateSelectedCell('')}
              aria-label={t.deleteNumber}
              title={t.deleteNumber}
              disabled={!selectedCell || gameOver || isSubmitting}
            >
              ⌫
            </button>
            <button
              type="button"
              className="sudoku-icon-button sudoku-toolbar-button sudoku-notes-button"
              aria-label="Notes mode is off"
              title="Notes mode is off"
              disabled
            >
              <span>✎</span>
              <small>OFF</small>
            </button>
            <button
              type="button"
              className="sudoku-icon-button sudoku-toolbar-button"
              onClick={giveHint}
              aria-label={t.getHint}
              title={t.getHint}
              disabled={hintsUsed >= 3 || gameOver || isSubmitting}
            >
              💡
            </button>
          </div>
        </div>
      </div>
      <p className="sudoku-message">{message}</p>
      {gameOver && mistakes >= 3 && !gameOverDismissed && (
        <div
          className="sudoku-game-over-overlay"
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) setGameOverDismissed(true);
          }}
        >
          <div className="sudoku-game-over" role="alert" aria-modal="true">
            <div className="sakura-sad-crop" aria-hidden="true">
              <img src="/assets/sakura-game-over.png" alt="" />
            </div>
            <div className="sudoku-game-over-copy">
              <h2>{t.gameOverTitle}</h2>
              <p>{t.gameOverMotivation}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
