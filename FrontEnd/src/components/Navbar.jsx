import { useEffect, useRef, useState } from 'react';
import { api } from '../api/client';

const defaultAvatars = [
  'linear-gradient(135deg, #06b6d4, #2563eb)',
  'linear-gradient(135deg, #a855f7, #ec4899)',
  'linear-gradient(135deg, #10b981, #0f766e)',
];

const difficultyLevels = ['classic', 'easy', 'hard','extreme'];

export default function Navbar({
  user,
  onUserChange,
  theme,
  onThemeChange,
  difficulty,
  onDifficultyChange,
  onLogout,
  language,
  onLanguageChange,
  t,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [friendsOpen, setFriendsOpen] = useState(false);
  const [tournamentOpen, setTournamentOpen] = useState(false);
  const [selectedLeader, setSelectedLeader] = useState(null);
  const [friendRequests, setFriendRequests] = useState(() => new Set());
  const [profileStats, setProfileStats] = useState({ gamesPlayed: 0, joinedSince: '-', wins: 0, losses: 0 });
  const [friends, setFriends] = useState([]);
  const [tournamentLeaders, setTournamentLeaders] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState(12);
  const [time, setTime] = useState(new Date());
  const fileInputRef = useRef(null);

  useEffect(() => {
    Promise.all([api.getLeaderboard(), api.getFriends(), api.getProfile()])
      .then(([leaderboardResponse, friendsResponse, profile]) => {
        setTournamentLeaders(leaderboardResponse?.players || leaderboardResponse?.data || leaderboardResponse || []);
        setFriends(friendsResponse?.friends || friendsResponse?.data || friendsResponse || []);
        setProfileStats(profile.stats || profile);
      })
      .catch((requestError) => console.error('[Navbar data]', requestError.message));
  }, []);

  useEffect(() => {
    const users = window.setInterval(() => {
      setOnlineUsers((current) => Math.max(8, current + (Math.random() > 0.55 ? 1 : -1)));
    }, 7000);
    return () => {
      window.clearInterval(users);
    };
  }, []);

  const changeAvatar = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => onUserChange({ ...user, avatarUrl: reader.result });
    reader.readAsDataURL(file);
  };

  const avatarStyle = user.avatarUrl
    ? { backgroundImage: `url(${user.avatarUrl})` }
    : { background: defaultAvatars[user.username.length % defaultAvatars.length] };
  const topLeader = tournamentLeaders[0];

  const sendFriendRequest = (leaderName) => {
    setFriendRequests((current) => new Set(current).add(leaderName));
    api.sendFriendRequest(leaderName).catch((requestError) => console.error('[API friend request]', requestError.message));
  };

  const cycleDifficulty = () => {
    const currentIndex = difficultyLevels.indexOf(difficulty);
    const nextDifficulty = difficultyLevels[(currentIndex + 1) % difficultyLevels.length];
    onDifficultyChange(nextDifficulty);
  };

  return (
    <header className="app-navbar">
      <div className="navbar-inner">
        <span className="navbar-brand">SUKO</span>
        <div className="language-switcher app-language-switcher" aria-label={t.language}>
          {['en', 'fr', 'ar'].map((code) => (
            <button type="button" key={code} className={language === code ? 'language-active' : ''} onClick={() => onLanguageChange(code)}>
              {code === 'ar' ? 'ع' : code.toUpperCase()}
            </button>
          ))}
        </div>
        <div className="tournament-wrap">
          <button
            type="button"
            className="tournament-summary"
            onClick={() => setTournamentOpen((open) => !open)}
            aria-expanded={tournamentOpen}
          >
            <span className="tournament-trophy">🏆</span>
            <span className="tournament-title">{t.tournament}</span>
            <span className="tournament-leader">
              {topLeader ? `${topLeader.name} · ${topLeader.wins} wins ${topLeader.flag || ''}` : 'Loading...'}
            </span>
          </button>
          {tournamentOpen && (
            <div className="tournament-menu">
              <strong>{t.topPlayers}</strong>
              {tournamentLeaders.map((leader, index) => (
                <button
                  type="button"
                  className="leader-row"
                  key={leader.name}
                  onClick={() => setSelectedLeader(leader)}
                >
                  <span className="leader-rank">#{index + 1}</span>
                  <span className="leader-name">{leader.name}</span>
                  <span className="leader-country">{leader.flag} {leader.country}</span>
                  <strong>{leader.wins}</strong>
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="navbar-status">
          <span className="navbar-stat"><span className="online-dot"></span>{onlineUsers} online</span>
          <span className="navbar-stat navbar-clock">{time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          <button
            type="button"
            className="theme-toggle"
            onClick={() => onThemeChange(theme === 'dark' ? 'light' : 'dark')}
            aria-label={`Switch to ${theme === 'dark' ? t.light : t.dark} mode`}
          >
            {theme === 'dark' ? `☀ ${t.light}` : `☾ ${t.dark}`}
          </button>
          <div className="friends-menu-wrap">
            <button
              type="button"
              className="friends-trigger"
              onClick={() => setFriendsOpen((open) => !open)}
              aria-expanded={friendsOpen}
            >
              👥 <span className="friends-trigger-label">{t.friends}</span> <span className="friends-count">{friends.length}</span>
            </button>
            {friendsOpen && (
              <div className="friends-menu">
                <strong>{t.friendList}</strong>
                {friends.map((friend) => (
                  <div className="friend-row" key={friend.name}>
                    <span className={`friend-status ${friend.online ? 'friend-online' : ''}`}></span>
                    <span className="friend-name">{friend.name}</span>
                    <span className="friend-country">{friend.flag}</span>
                    <span className="friend-state">{friend.online ? t.online : t.offline}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="navbar-menu-wrap">
            <button type="button" className="profile-trigger" onClick={() => setMenuOpen((open) => !open)}>
              <span className="avatar avatar-small" style={avatarStyle}>{!user.avatarUrl && user.username[0].toUpperCase()}</span>
              <span className="profile-name">{user.username}</span>
              <span className="menu-chevron">{menuOpen ? '⌃' : '⌄'}</span>
            </button>
            {menuOpen && (
              <div className="profile-menu">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(true);
                    setMenuOpen(false);
                  }}
                >
                  👤 {t.userProfile}
                </button>
                <button type="button" onClick={cycleDifficulty}>⚙ {t.difficulty}: {difficulty}</button>
                <button type="button" onClick={onLogout}>↪ {t.logout}</button>
              </div>
            )}
          </div>
        </div>
      </div>
      <input ref={fileInputRef} className="hidden-file-input" type="file" accept="image/*" onChange={changeAvatar} />
      {selectedLeader && (
        <div className="leader-overlay" role="dialog" aria-modal="true" aria-labelledby="leader-profile-title">
          <div className="leader-screen">
            <button
              type="button"
              className="profile-close"
              onClick={() => setSelectedLeader(null)}
              aria-label="Close player profile"
            >
              ×
            </button>
            <div className="leader-screen-avatar">{selectedLeader.name[0]}</div>
            <span className="profile-kicker">TOURNAMENT PLAYER</span>
            <h2 id="leader-profile-title">{selectedLeader.name}</h2>
            <p className="leader-screen-country">{selectedLeader.flag} {selectedLeader.country}</p>
            <div className="leader-metadata">
              <div><span>🏆</span><strong>{selectedLeader.wins}</strong><small>Tournament wins</small></div>
              <div><span>🌍</span><strong>{selectedLeader.country}</strong><small>Country</small></div>
              <div><span>📊</span><strong>#{tournamentLeaders.findIndex((player) => player.name === selectedLeader.name) + 1}</strong><small>Leaderboard rank</small></div>
            </div>
            <button
              type="button"
              className="friend-request-button"
              onClick={() => sendFriendRequest(selectedLeader.name)}
              disabled={friendRequests.has(selectedLeader.name)}
            >
              {friendRequests.has(selectedLeader.name) ? '✓ Request Sent' : '➕ Send Friend Request'}
            </button>
          </div>
        </div>
      )}
      {profileOpen && (
        <div className="profile-overlay" role="dialog" aria-modal="true" aria-labelledby="profile-title">
          <div className="profile-screen">
            <button type="button" className="profile-close" onClick={() => setProfileOpen(false)} aria-label="Close profile">
              ×
            </button>
            <div className="profile-hero">
              <span className="avatar avatar-profile" style={avatarStyle}>
                {!user.avatarUrl && user.username[0].toUpperCase()}
              </span>
              <div>
                <span className="profile-kicker">PLAYER PROFILE</span>
                <h2 id="profile-title">{user.username}</h2>
                <p>Active Suko player</p>
              </div>
            </div>
            <div className="profile-actions">
              <button type="button" onClick={() => fileInputRef.current?.click()}>📷 Change Avatar</button>
            </div>
            <div className="profile-stats">
              <div className="profile-stat-card">
                <span>🎮</span>
                <strong>{profileStats.gamesPlayed}</strong>
                <small>Games Played</small>
              </div>
              <div className="profile-stat-card profile-stat-win">
                <span>🏆</span>
                <strong>{profileStats.wins}</strong>
                <small>Game Wins</small>
              </div>
              <div className="profile-stat-card profile-stat-loss">
                <span>💔</span>
                <strong>{profileStats.losses}</strong>
                <small>Game Losses</small>
              </div>
              <div className="profile-stat-card">
                <span>📅</span>
                <strong>{profileStats.joinedSince}</strong>
                <small>Joined Since</small>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
