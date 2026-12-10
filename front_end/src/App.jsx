import { useCallback, useEffect, useRef, useState } from "react";
import Header from "./components/Header.jsx";
import PageTitle from "./components/PageTitle.jsx";
import Board from "./components/Board.jsx";
import Controls from "./components/Controls.jsx";
import Aside from "./components/Aside.jsx";
import Footer from "./components/Footer.jsx";
import PrivacyTerms from "./components/PrivacyTerms.jsx";
import MatchBar from "./components/MatchBar.jsx";
import Tournament from "./components/Tournament.jsx";
import ProfileModal from "./components/ProfileModal.jsx";
import AuthModal from "./components/AuthModal.jsx";
import GameResult from  "./components/GameResultCard.jsx"
import useTimer from "./hooks/useTimer.js";
import usePreferences from "./hooks/usePreferences.js";
import useJournal from "./hooks/useJournal.js";
import useLeaderboard from "./hooks/useLeaderboard.js";
import useMatch from "./hooks/useMatch.js";
import useGameActions from "./hooks/actions/useGameActions.js";
import useMatchActions from "./hooks/actions/useMatchActions.js";
import useProfileActions from "./hooks/actions/useProfileActions.js";
import usePuzzleActions from "./hooks/actions/usePuzzleActions.js";
import { I18n, tr } from "./i18n.jsx";
import SudokuGuide from "./components/Buttom.jsx";
import useGameSocket from "./hooks/useGameSocket.js";
import { authApi } from "./api/authApi.js";

export default function App() {

  const gameSocket = useGameSocket();
  const {grid,mistakes,sessionActive,gameCompleted,gameWon,canUndo,sendMove,
    request,
    resetGame: resetSocketGame,
    startGame,
    endSession,
    authenticate,
    undoMove,
    clearGame,
    gameError,
    gameExpired,
  } = gameSocket;

  const prefs = usePreferences();

  const [user, setUser] = useState(null);
  const [authResolved, setAuthResolved] = useState(false);
  const [view, setView] = useState("play");
  const [legalSection, setLegalSection] = useState("privacy");
  const [level, setLevel] = useState("Medium");
  const [levelLoading, setLevelLoading] = useState(false);
  const [puzzleError, setPuzzleError] = useState("");
  const [authOpen, setAuthOpen] = useState(false);

  const openAuth = useCallback(() => setAuthOpen(true), []);
  const [profile, setProfile] = useState(null);
  const [selectedCell, setSelectedCell] = useState(0);
  const [won,setwon] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);

  useEffect(() => {

    let cancelled = false;
    authApi.getSession()
      .then((sessionUser) => {
        if (cancelled) return;
        if (!sessionUser) {
          setUser(null);
          prefs.setName(null);
          setAuthResolved(true);
          return;
        }
        setUser(sessionUser);
        prefs.setName(sessionUser.username ?? null);
        setAuthResolved(true);
      })
      .catch((error) => {
        if (cancelled) return;
        if (error.status === 401 || error.status === 403) {
          setUser(null);
          prefs.setName(null);
          setAuthResolved(true);
        } else {
          console.error("Could not restore authentication session", error);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [prefs.setName]);

  const timer = useTimer(0, true);
  const timerSecondsRef = useRef(timer.seconds);
  timerSecondsRef.current = timer.seconds;
  const journal = useJournal(user);
  const leaderboard = useLeaderboard(user, authResolved);
  const {
    resetGame,
    finishGame,
    submitMove,
  } = useGameActions({
    selectedCell,
    sendMove,
    resetSocketGame,
    clearGame,
    setSelectedCell,
    resetTimer: timer.reset,
    pauseTimer: timer.resetAndPause,
    journal,
  });

  // Restore the timer and level with the server-provided game session.
  const restoreMatchView = useCallback(({ seconds, level: restoredLevel }) => {
    if (restoredLevel) setLevel(restoredLevel);
    if (seconds != null) {
      setSelectedCell(0);
      timer.restore(seconds);
    }
  }, [timer.restore]);

  const handleMatchStart = useCallback((message) => {
    if (message.level) setLevel(message.level);
    resetGame();
  }, [resetGame]);

  /// handle  match  is  finished from the server
  const handleMatchFinish = useCallback((result) => {
    const didWin = user?.id != null && result.winnerId != null &&
      String(user.id) === String(result.winnerId);
    setwon(didWin ? "won" : "lose");
    finishGame({
      ...result,
      id: result.matchId ?? result.gameId ?? `game-${Date.now()}`,
      at: new Date().toISOString(),
      level,
      secs: timerSecondsRef.current,
      result: didWin ? "won" : "lost",
    });
  }, [finishGame, level, user?.id]);

  const match = useMatch({
    gameSocket,
    onStart: handleMatchStart,
    onFinish: handleMatchFinish,
    onRestore: restoreMatchView,
    onSessionRestoreError: (error) => {
      setPuzzleError(error.message || "Could not restore the game session.");
    },
    authResolved,
    level,
    userId: user?.id,
    userName: user?.username ?? user?.name,
  });
  const matchPhase = match.match?.phase ?? "idle";
  const sessionResolved =
    authResolved && ["none", "restored", "missing"].includes(match.sessionStatus);

  // End the match after three mistakes.
  useEffect(() => {
    if (mistakes < 3 || matchPhase !== "live") return;
    setwon("lose");
    match.leave();
    finishGame({
      id: `game-${Date.now()}`,
      at: new Date().toISOString(),
      level,
      secs: timer.seconds,
      result: "lost",
    });
  }, [mistakes, matchPhase, match.leave, finishGame,]);

  const changeLevel = usePuzzleActions({
    sessionActive,
    matchPhase,
    sessionStatus: match.sessionStatus,
    levelLoading,
    level,
    setLevel,
    setLevelLoading,
    setPuzzleError,
    request,
    userId: user?.id,
    startGame,
    endSession,
    setSelectedCell,
    pauseTimer: timer.resetAndPause,
    resetTimer: timer.reset,
    setView,
    markSessionJoined: match.markSessionJoined,
    clearSessionJoined: match.clearSessionJoined,
  });

  const { restart, findMatch } = useMatchActions({
    match,
    matchPhase,
    sessionActive,
    grid,
    level,
    changeLevel,
    resetGame,
    lang: prefs.lang,
  });

  const pickMatchMode = useCallback((mode) => {
    if (user && !gameSocket.ready) return;
    if (!user) {
      if (mode === "solo") {
        if (!["none", "restored", "missing"].includes(match.sessionStatus)) return;
        if (matchPhase !== "idle") match.leave({ deferGameLeave: true });
        return changeLevel(level, true);
      }
      openAuth();
      return;
    }
    if (!["none", "restored", "missing"].includes(match.sessionStatus)) return;
    if (sessionActive) {
      match.clearSessionJoined();
      endSession();
    }
    return match.play(mode);
  }, [
    gameSocket.ready,
    match.sessionStatus,
    matchPhase,
    match.leave,
    match.play,
    user,
    openAuth,
    changeLevel,
    level,
    sessionActive,
    endSession,
  ]);
  
const chooseLevel = useCallback((difficulty) => {
    if (!sessionActive) {
      setLevel(difficulty);
      return;
    }
    if (difficulty !== level && !window.confirm(tr(prefs.lang, "restartAsk"))) 
       return;
    return changeLevel(difficulty);
  }, [sessionActive, level, setLevel, changeLevel, prefs.lang]);

  useEffect(() => {
    if (["none", "restored", "missing"].includes(match.sessionStatus)) {
      setPuzzleError("");
    }
  }, [match.sessionStatus]);

  const retryPuzzle = useCallback(() => {
    if (!authResolved) {
      window.location.reload();
      return;
    }
    if (match.sessionStatus === "error") {
      match.retrySession();
      return;
    }
    changeLevel(level, true);
  }, [authResolved, match.sessionStatus, match.retrySession, changeLevel, level]);

  
  useEffect(() => {
    if (gameExpired) changeLevel(level, true);
  }, [gameExpired]);

  useEffect(() => {
    if (!gameCompleted || matchPhase === "live") return;
    setwon(gameWon ? "won" : "lose");
    match.clearSessionJoined();
    journal.add({
      id: `game-${Date.now()}`,
      at: new Date().toISOString(),
      level,
      secs: timer.seconds,
      result: gameWon ? "solved" : "lost",
    }).catch((error) => {
      console.error("Could not save completed game", error);
    });
    if (matchPhase !== "live") 
        clearGame();
    setSelectedCell(0);
    timer.resetAndPause();
  }, [gameCompleted, gameWon, clearGame, journal.add, level, matchPhase, timer.seconds, timer.resetAndPause, match.clearSessionJoined]);

  const onSignedOut = useCallback(() => {
    match.leave({ deferGameLeave: true });
    match.clearSessionJoined();
    if (sessionActive) endSession();
    gameSocket.disconnect();
  }, [match.leave, sessionActive, endSession, gameSocket.disconnect]);

  const leaveGuestGame = useCallback(() => {
    if (!sessionActive || user) return;
    endSession();
    setSelectedCell(0);
    timer.resetAndPause();
  }, [sessionActive, user, endSession, timer.resetAndPause]);

  const { saveDisplayName, saveAvatar, signOut } = useProfileActions({
    setUser,
    setName: prefs.setName,
    onSignedOut,
  });
  
  const closeAuth = () => {
    setAuthOpen(false);
  };

  const openLegal = (section) => {
    setLegalSection(section);
    setView("legal");
  };

  const flatCells = grid.flat();
  const filled = flatCells.filter((cell) => cell.value).length;
  const selectedDigit = flatCells[selectedCell]?.value ?? 0;

  const me = {
    ...leaderboard.standing,
    playerId: user?.id ?? leaderboard.standing?.playerId ?? leaderboard.standing?.id,
    nick: leaderboard.standing?.nick ??
      leaderboard.standing?.username ??
      leaderboard.standing?.name ??
      user?.username ??
      tr(prefs.lang, "player"),
    score: leaderboard.standing?.score ?? 0,
    avatarUrl: user?.avatarUrl,
  };

  const openProfile = (p, rank, self = false) => setProfile({ p, rank, self });

  const matchPanel =
    match.match &&
    matchPhase !== "searching" &&
    match.match.mode !== "solo" ? (
      <MatchBar
        ff={filled}
        m={match.match}
        onPick={pickMatchMode}
      />
    ) : null;

  return (
    <I18n.Provider value={{ lang: prefs.lang }}>
      <div className="flex min-h-screen flex-col">
        { view !== "legal" && <Header
          prefs={{
            ...prefs,
            user,
            openAuth,
            saveName: saveDisplayName,
            signOut,
            saveAvatar,
          }}
          view={view}
          setView={setView}
          onProfile={() =>
            openProfile(me, leaderboard.standing?.rank ?? 0, true)
          }
        />
        }
        <main className="mx-auto w-full max-w-6xl flex-1 px-6">
          {view === "legal" ? (
            <PrivacyTerms
              initialSection={legalSection}
              onBack={() => setView("play")}
            />
          ) : view === "tournament" ? (
            <Tournament
              me={user ? me : null}
              players={leaderboard.players}
              standing={leaderboard.standing}
              loading={leaderboard.loading}
              error={leaderboard.error}
              onOpen={openProfile}
              onSignIn={openAuth}
            />
          ) : (
            <>
              <PageTitle user={user} />
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.9fr_0.85fr_1fr]">
                <div>
                  <Board
                    cells={grid}
                    sel={selectedCell}
                    setSel={setSelectedCell}
                    level={level}
                    setLevel={chooseLevel}
                    seconds={timer.seconds}
                    onRestart={restart}
                    mphase={matchPhase}
                    onFind={findMatch}
                    onLeave={match.leave}
                    guestGameActive={!user && sessionActive}
                    onLeaveGame={leaveGuestGame}
                    above={matchPanel}
                    matchDisabled={levelLoading || (!sessionResolved && matchPhase === "idle")}
                    levelDisabled={
                      !sessionResolved ||
                      (!user && sessionActive) ||
                      ["choosing", "searching", "live"].includes(matchPhase)
                    }
                    restartDisabled={
                      !sessionActive ||
                      levelLoading ||
                      (match.match?.phase === "live" && match.match.mode !== "solo")
                    }
                    levelLoading={levelLoading}
                    puzzleError={puzzleError}
                    gameError={gameError}
                    onRetryPuzzle={retryPuzzle}
                  />
                </div>
                <Controls
                  selectedValue={selectedDigit}
                  filled={filled}
                  mistakes={mistakes}
                  gameActive={sessionActive}
                  canUndo={canUndo}
                  selectedLocked={
                    grid[Math.floor(selectedCell / 9)]?.[selectedCell % 9]?.status === "given" ||
                    grid[Math.floor(selectedCell / 9)]?.[selectedCell % 9]?.status === "correct" ||
                    grid[Math.floor(selectedCell / 9)]?.[selectedCell % 9]?.status === "pending"
                  }
                  onDigit={submitMove}
                  onUndo={undoMove}
                  onErase={() => submitMove("")}
                />
                <Aside
                  journal={journal.items}
                  winners={match.winners}
                  authenticated={Boolean(user)}
                />
              </div>
              <SudokuGuide/>
            </>
          )}
        </main>
        {view !== "legal" && view !== "tournament" && (
          <Footer
            onOpenLegal={openLegal}
            themeMode={prefs.themeMode}
            onThemeChange={prefs.setThemeMode}
          />
        )}
        {profile && (
          <ProfileModal
            {...profile}
            onClose={() => setProfile(null)}
          />
        )}
        {authOpen && (
          <AuthModal
            onClose={closeAuth}
            onAuthenticated={(sessionUser) => {
              if (sessionActive) {
                match.clearSessionJoined();
                endSession();
              }
              setUser(sessionUser);
              prefs.setName(sessionUser.username ?? sessionUser.name ?? null);
              authenticate();
            }}
          />
        )}
        {won && <GameResult  gameresult={won} onBack={()=>(setwon(null))}/>}
      </div>
    </I18n.Provider>
  );
}