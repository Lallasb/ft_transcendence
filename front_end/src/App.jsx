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
import FriendChallengeDialog from "./components/FriendChallengeDialog.jsx";
import useTimer from "./hooks/useTimer.js";
import usePreferences from "./hooks/usePreferences.js";
import useFriendChallenges from "./hooks/useFriendChallenges.js";
import useJournal from "./hooks/useJournal.js";
import useLeaderboard from "./hooks/useLeaderboard.js";
import useMatch from "./hooks/useMatch.js";
import useGameActions from "./hooks/actions/useGameActions.js";
import useMatchActions from "./hooks/actions/useMatchActions.js";
import useProfileActions from "./hooks/actions/useProfileActions.js";
import usePuzzleActions from "./hooks/actions/usePuzzleActions.js";
import { I18n } from "./i18n.jsx";
import SudokuGuide from "./components/Buttom.jsx";
import { useGameSocket } from "./websocket/GameSocketContext.jsx";
import { authApi } from "./api/authApi.js";

export default function App() {

  const {grid,mistakes,sessionActive,gameCompleted,canUndo,sendMove,
    resetGame: resetSocketGame,
    undoMove,
    clearGame,
  } = useGameSocket();

  const prefs = usePreferences();

  const [user, setUser] = useState(null);
  const [view, setView] = useState("play");
  const [legalSection, setLegalSection] = useState("privacy");
  const [level, setLevel] = useState("Medium");
  const [levelLoading, setLevelLoading] = useState(false);
  const [filled, setFilled] = useState(0);
  const initialFilledRef = useRef(0);
  const progressHistoryRef = useRef([]);
  const puzzleLoadStartedRef = useRef(false);
  
  const [authOpen, setAuthOpen] = useState(
    () => window.location.pathname === "/login",
  );
  const openAuth = useCallback(() => setAuthOpen(true), []);
  const [profile, setProfile] = useState(null);
  const [selectedCell, setSelectedCell] = useState(0);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);

/////////////////restore  the session if refrech
  useEffect(() => {

    let cancelled = false;
    authApi.getSession()
      .then((sessionUser) => {
        if (cancelled) return;
        setUser(sessionUser);
        prefs.setName(sessionUser.username ?? null);
      })
      .catch((error) => {
        if (cancelled) return;
        if (error.status === 401) {
          setUser(null);
          prefs.setName(null);
        } else {
          console.error("Could not restore authentication session", error);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [prefs.setName]);

  const timer = useTimer(0, true);
  const journal = useJournal(user);
  const leaderboard = useLeaderboard(user);
  const {
    resetGame,
    finishGame,
    submitProgressMove,
    undoProgressMove,
  } = useGameActions({
    grid,
    selectedCell,
    sendMove,
    undoMove,
    resetSocketGame,
    clearGame,
    initialFilledRef,
    progressHistoryRef,
    setFilled,
    setSelectedCell,
    resetTimer: timer.reset,
    pauseTimer: timer.resetAndPause,
    journal,
  });

  const match = useMatch({
    onStart: resetGame,
    onFinish: finishGame,
    userId: user?.id,
    userName: user?.username ?? user?.name,
  });
  const matchPhase = match.match?.phase ?? "idle";

  // End the match after three mistakes.
  useEffect(() => {
    if (mistakes < 3 || matchPhase !== "live") return;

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
    levelLoading,
    level,
    setLevel,
    setLevelLoading,
    resetSocketGame,
    initialFilledRef,
    progressHistoryRef,
    setFilled,
    setSelectedCell,
    resetAndPauseTimer: timer.resetAndPause,
    setView,
  });

  const challenge = useFriendChallenges({ onStart: changeLevel });
  const { restart, findMatch } = useMatchActions({
    match,
    matchPhase,
    user,
    grid,
    resetGame,
    lang: prefs.lang,
    openAuth,
  });

  useEffect(() => {
    if (puzzleLoadStartedRef.current) return;
    puzzleLoadStartedRef.current = true;
    changeLevel("Medium", true);
  }, [changeLevel]);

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
    if (matchPhase !== "live") clearGame();
    setSelectedCell(0);
    timer.resetAndPause();
  }, [gameCompleted, clearGame, journal.add, level, matchPhase, timer.seconds, timer.resetAndPause]);

  const { saveDisplayName, signOut } = useProfileActions({
    setUser,
    setName: prefs.setName,
  });
  
  const closeAuth = () => {
    if (window.location.pathname === "/login") {
      window.history.replaceState(null, "overwite the login", "/");
    }
    setAuthOpen(false);
  };

  const openLegal = (section) => {
    setLegalSection(section);
    setView("legal");
  };

  const flatCells = grid.flat();
  const selectedDigit = flatCells[selectedCell]?.value ?? 0;

  const me = {
    ...leaderboard.standing,
    nick: leaderboard.standing?.nick ?? user?.username ?? "Player",
    score: leaderboard.standing?.score ?? 0,
  };

  const openProfile = (p, rank, self = false) => setProfile({ p, rank, self });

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
        { view !== "legal" && <Header
          prefs={{
            ...prefs,
            user,
            openAuth,
            saveName: saveDisplayName,
            signOut,
          }}
          onInvite={challenge.invite}
          setLevel={setLevel}
          notice={challenge.notice}
          dismissNotice={challenge.dismissNotice}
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
                      ["choosing", "searching", "live"].includes(matchPhase)
                    }
                    levelLoading={levelLoading}
                  />
                </div>
                <Controls
                //selected value so we can  highliht  the current number  that we  set in that cell 
                  selectedValue={selectedDigit}
                  filled={filled}
                  onFilledChange={setFilled}
                  mistakes={mistakes}
                  gameActive={sessionActive}
                  canUndo={canUndo}
                  selectedLocked={
                    grid[Math.floor(selectedCell / 9)]?.[selectedCell % 9]?.status === "given" ||
                    grid[Math.floor(selectedCell / 9)]?.[selectedCell % 9]?.status === "correct"
                  }
                  onDigit={submitProgressMove}
                  onUndo={undoProgressMove}
                  onErase={() => submitProgressMove("")}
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
        {view !== "legal" && (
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
              setUser(sessionUser);
              prefs.setName(sessionUser.username ?? sessionUser.name ?? null);
            }}
          />
        )}
        <FriendChallengeDialog
          challenge={challenge.challenge}
          onChooseLevel={challenge.chooseLevel}
          onClose={challenge.cancel}
        />
      </div>
    </I18n.Provider>
  );
}
