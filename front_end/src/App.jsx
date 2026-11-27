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
import useTimer from "./hooks/useTimer.js";
import usePreferences from "./hooks/usePreferences.js";
import useFriendChallenges from "./hooks/useFriendChallenges.js";
import useJournal from "./hooks/useJournal.js";
import useLeaderboard from "./hooks/useLeaderboard.js";
import useMatch from "./hooks/useMatch.js";
import { I18n, tr } from "./i18n.jsx";
import SudokuGuide from "./components/Buttom.jsx";
import { useGameSocket } from "./websocket/GameSocketContext.jsx";
import { getPuzzle } from "./api/puzzleApi.js";

export default function App() {
  const {
    grid,
    mistakes,
    sessionActive,
    gameCompleted,
    canUndo,
    sendMove,
    resetGame: resetSocketGame,
    undoMove,
    clearGame,
  } = useGameSocket();

  const prefs = usePreferences();

  const [user, setUser] = useState(null)

  const [view, setView] = useState("play");
  const [legalSection, setLegalSection] = useState("privacy");
  const [level, setLevel] = useState("Medium");
  const [levelLoading, setLevelLoading] = useState(false);
  const puzzleLoadStartedRef = useRef(false);

  const [authOpen, setAuthOpen] = useState(false);

  const [profile, setProfile] = useState(null);
  const [selectedCell, setSelectedCell] = useState(0);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);

  const timer = useTimer(0, true);
  const journal = useJournal(user);
  const leaderboard = useLeaderboard(user);

  /// that one  must be created  with team to see how things going
  const { invite } = useFriendChallenges();

  const resetGame = () => {
    resetSocketGame();
    setSelectedCell(0);
    timer.reset();
  };

  const finishGame = useCallback((result) => {
    journal.add(result).catch((error) => {
      console.error("Could not save match result", error);
    });
    clearGame();
    setSelectedCell(0);
    timer.resetAndPause();
  }, [journal.add, clearGame , timer.resetAndPause]);

  const match = useMatch({
    onStart: resetGame,
    onFinish: finishGame,
  });
  const matchPhase = match.match?.phase ?? "idle";

  ////////////////// the level  must  load  the  puzzle  on every  click  and paused  when the  game  started /////
  const changeLevel = useCallback(async (difficulty, force = false) => {
    if (
      sessionActive ||
      ["searching", "found", "live"].includes(matchPhase) ||
      levelLoading ||
      (!force && difficulty === level)
    ) return;

    setLevelLoading(true);
    try {
      const puzzle = await getPuzzle(difficulty);
      const initialGrid = puzzle.grid.map((row) =>
        row.map((value) =>
          value
            ? { value, status: "given", result: "correct" }
            : { value: "", status: "empty", result: "" },
        ),
      );

      resetSocketGame(initialGrid);
      setSelectedCell(0);
      timer.resetAndPause();
    } catch (error) {
      console.error("Could not load puzzle", error);
    } finally {

      setLevelLoading(false);
      setLevel(difficulty);
    }
  }, [sessionActive, matchPhase, levelLoading, level, resetSocketGame, timer.resetAndPause]);
  
////////////////////////////////////////////////////////////////////////////////////////////////////

  useEffect(() => {
    if (puzzleLoadStartedRef.current) return;
    puzzleLoadStartedRef.current = true;
    changeLevel("Medium", true);
  }, []);
//////////////////////////////////////////////////////////////////////////////////////////////////
  useEffect(() => {
    if (!gameCompleted) return;

    journal.add({
      id: `game-${Date.now()}`,
      at: new Date().toISOString(),
      level,
      secs: timer.seconds,
      result: "solved",
    }).catch((error) => {
      console.error("Could not save completed game", error);
    });
    clearGame();
    setSelectedCell(0);
    timer.resetAndPause();
  }, [gameCompleted, clearGame, journal.add, level, timer.seconds, timer.resetAndPause]);
/////////////////////////////////////////////////////////////////////////////////////////////////
  const confirm = (key) => window.confirm(tr(prefs.lang, key));
  const openAuth = () => setAuthOpen(true);
  const openLegal = (section) => {
    setLegalSection(section);
    setView("legal");
  };

  const restart = () => {
    if (!confirm("restartAsk")) return;
    if (matchPhase === "done") match.leave();
    resetGame();
  };

  const findMatch = () => {
    if (!user) return openAuth();
    const hasProgress = grid.some((row) => row.some((cell) => cell.value));
    if (hasProgress && !confirm("restartAsk")) return;
    match.start();
  };

  const flatCells = grid.flat();
  const filled = flatCells.filter((c) => c.value).length;
  const selectedDigit = flatCells[selectedCell]?.value ?? 0;
  //my score
  const me = {
    nick: leaderboard.standing?.nick,
    ...leaderboard.standing,
    score: leaderboard.standing?.score ?? 0,
  };

  const openProfile = (p, rank, self = false) => setProfile({ p, rank, self });
  const openMyProfile = () => {
    if (!user) return openAuth();
    openProfile(me, leaderboard.standing?.rank ?? 0, true);
  };

  const matchPanel =
    match.match && matchPhase !== "searching" ? (
      <MatchBar
        m={match.match}
        onPick={match.play}
      />
    ) : null;

  return (
    <I18n.Provider value={{ lang: prefs.lang }}>
      <div className="flex min-h-screen flex-col">
        { view !== "legal"&& <Header
          prefs={{ ...prefs, user, signOut: () => setUser(null), openAuth }}
          onInvite={invite}
          view={view}
          setView={setView}
          onProfile={openMyProfile}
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
              <PageTitle />
              <div className="grid gap-8 lg:grid-cols-[1.9fr_0.85fr_1fr]">
                <div>
                  <Board
                    cells={grid}
                    sel={selectedCell}
                    setSel={setSelectedCell}
                    level={level}
                    setLevel={changeLevel}
                    seconds={timer.seconds}
                    paused={timer.paused}
                    setPaused={timer.setPaused}
                    onRestart={restart}
                    mphase={matchPhase}
                    gameActive={sessionActive}
                    onFind={findMatch}
                    onLeave={match.leave}
                    above={matchPanel}
                    levelDisabled={
                      sessionActive ||
                      ["searching", "found", "live"].includes(matchPhase)
                    }
                    levelLoading={levelLoading}
                  />
                </div>
                <Controls
                //selected value so we can  highliht  the current number  that we  set in that cell 
                  selectedValue={selectedDigit}
                  filled={filled}
                  mistakes={mistakes}
                  gameActive={sessionActive}
                  canUndo={canUndo}
                  selectedLocked={
                    grid[Math.floor(selectedCell / 9)]?.[selectedCell % 9]?.status === "given" ||
                    grid[Math.floor(selectedCell / 9)]?.[selectedCell % 9]?.status === "correct"
                  }
                  onDigit={(value) => {
                    const row = Math.floor(selectedCell / 9);
                    const column = selectedCell % 9;
                    sendMove(row, column, value);
                  }}
                  onUndo={undoMove}
                  onErase={() => {
                    const row = Math.floor(selectedCell / 9);
                    const column = selectedCell % 9;
                    sendMove(row, column, "");
                  }}
                />
                <Aside
                  journal={journal.items}
                  winners={match.winners}
                  authenticated={Boolean(user)}
                  onSignIn={openAuth}
                />
              </div>
              <SudokuGuide/>
            </>
          )}
        </main>
        {view !== "legal" && (
          <Footer
            onOpenLegal={openLegal}
            themeMode={prefs.themeMode}
            onThemeChange={prefs.setThemeMode}
          />
        )}
        {profile && <ProfileModal {...profile} onClose={() => setProfile(null)} />}
        {authOpen && <AuthModal onClose={() => setAuthOpen(false)} />}
      </div>
    </I18n.Provider>
  );
}
