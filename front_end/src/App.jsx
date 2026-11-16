import { useState } from "react";
import Header from "./components/Header.jsx";
import PageTitle from "./components/PageTitle.jsx";
import Board from "./components/Board.jsx";
import LiveMatches from "./components/LiveMatches.jsx";
import Controls from "./components/Controls.jsx";
import Aside from "./components/Aside.jsx";
import Footer from "./components/Footer.jsx";
import MatchBar from "./components/MatchBar.jsx";
import Tournament from "./components/Tournament.jsx";
import ProfileModal from "./components/ProfileModal.jsx";
import AuthModal from "./components/AuthModal.jsx";
import useTimer from "./hooks/useTimer.js";
import useBoard from "./hooks/useBoard.js";
import usePreferences from "./hooks/usePreferences.js";
import useStoredState from "./hooks/useStoredState.js";
import useFriendChallenges from "./hooks/useFriendChallenges.js";
import useJournal from "./hooks/useJournal.js";
import useMatch from "./hooks/useMatch.js";
import { PLAYERS } from "./leaderboard.js";
import { I18n, tr } from "./i18n.jsx";
import SudokuGuide from "./components/buttom.jsx";

const score = ({ wins, losses }) => wins * 3 - losses;

export default function App() {
  const prefs = usePreferences();
  const [user, setUser] = useStoredState("guest-user", null);
  const [view, setView] = useState("play");
  const [level, setLevel] = useState("Medium");
  const [authOpen, setAuthOpen] = useState(false);
  const [profile, setProfile] = useState(null);
  // the useboard are a fucntion  that return  an object  that conataint the  hooks  we can can catch and update the user input  nside  the puzzle
  const board = useBoard();

  const timer = useTimer();
  
  const journal = useJournal();

  const { challenges, invite } = useFriendChallenges();

  const resetGame = () => {
    board.reset();
    timer.reset();
  };

  const match = useMatch({ onStart: resetGame });
  const matchPhase = match.m?.phase ?? "idle";

  const confirm = (key) => window.confirm(tr(prefs.lang, key));
  const openAuth = () => setAuthOpen(true);

  const restart = () => {
    if (!confirm("restartAsk")) return;
    if (matchPhase === "done") match.leave();
    resetGame();
  };

  const findMatch = () => {
    if (!user) return openAuth();
    const hasProgress = board.cells.some((row) => row.some((cell) => cell.v));
    if (hasProgress && !confirm("restartAsk")) return;
    match.start();
  };

  const flatCells = board.cells.flat();
  const filled = flatCells.filter((c) => c.v).length;
  const selectedDigit = flatCells[board.sel]?.v ?? 0;
  const stats = journal.stats;
  const me = { nick: prefs.name, ...stats, score: score(stats) };

  const openProfile = (p, rank, self = false) => setProfile({ p, rank, self });
  const openMyProfile = () => {
    if (!user) return openAuth();
    openProfile(me, 1 + PLAYERS.filter((p) => p.score > me.score).length, true);
  };

  const matchPanel =
    match.m && matchPhase !== "searching" ? (
      <MatchBar
        m={match.m}
        name={prefs.name}
        filled={filled}
        cells={board.cells}
        onPick={match.play}
      />
    ) : null;

  return (
    <I18n.Provider value={{ lang: prefs.lang }}>
      <div className="flex min-h-screen flex-col">
        <Header
          prefs={{ ...prefs, user, signOut: () => setUser(null), openAuth }}
          onInvite={invite}
          view={view}
          setView={setView}
          onProfile={openMyProfile}
        />

        <main className="mx-auto w-full max-w-6xl flex-1 px-6">
          {view === "tournament" ? (
            <Tournament me={user ? me : null} onOpen={openProfile} onSignIn={openAuth} />
          ) : (
            <>
              <PageTitle />
              <div className="grid gap-8 lg:grid-cols-[1.9fr_0.85fr_1fr]">
                <div>
                  <Board
                    cells={board.cells}
                    sel={board.sel}
                    setSel={board.setSel}
                    level={level}
                    setLevel={setLevel}
                    seconds={timer.seconds}
                    paused={timer.paused}
                    setPaused={timer.setPaused}
                    onRestart={restart}
                    mphase={matchPhase}
                    onFind={findMatch}
                    onLeave={match.leave}
                    oppLast={matchPhase === "live" ? match.m.last : -1}
                    above={matchPanel}
                  />
                  <LiveMatches challenges={challenges} filled={filled} />
                </div>
                <Controls
                  sv={selectedDigit}
                  filled={filled}
                  onDigit={board.onDigit}
                  onUndo={board.onUndo}
                  onErase={board.onErase}
                />
                <Aside journal={journal.items} solved={stats.wins} />
              </div>
              
            </>
          )}
        </main>
        <SudokuGuide/>
        <Footer />
        {profile && <ProfileModal {...profile} onClose={() => setProfile(null)} />}
        {authOpen && <AuthModal onClose={() => setAuthOpen(false)} />}
      </div>
    </I18n.Provider>
  );
}
