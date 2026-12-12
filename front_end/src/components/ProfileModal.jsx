import { useContext, useEffect, useState } from "react";
import { ArrowLeft, UserRound, UserRoundMinus, X } from "lucide-react";
import Avatar from "./Avatar.jsx";
import { I18n, tr, useT, useTError } from "../i18n.jsx";
import { socialApi } from "../api/socialApi.js";
import { playerApi } from "../api/playerApi.js";
import useFriendPresence from "../hooks/useFriendPresence.js";

const formatStat = (value) => {
  if (value == null || value === "") return "0";
  const number = Number(value);
  return Number.isFinite(number) ? number.toLocaleString() : "0";
};

function formatDuration(ms) {
  const total = Math.max(0, Math.floor(ms ?? 0));

  const minutes = Math.floor(total / 60000);
  const seconds = Math.floor((total % 60000) / 1000);

  return `${String(minutes).padStart(2, "0")}:` +
         `${String(seconds).padStart(2, "0")}`;
}

export default function ProfileModal({ p, rank, self, onClose }) {
  const t = useT();
  const tError = useTError();
  const { lang } = useContext(I18n);
  const [friends, setFriends] = useState([]);
  const [friendsLoading, setFriendsLoading] = useState(false);
  const [friendsLoaded, setFriendsLoaded] = useState(false);
  const [friendsError, setFriendsError] = useState("");
  const [removingFriendId, setRemovingFriendId] = useState(null);
  const [selectedFriend, setSelectedFriend] = useState(null);
  const [playerStats, setPlayerStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState("");
  const profile = selectedFriend ?? p ?? {};
  const playerId = profile.playerId ?? profile.id;
  const displayName = profile.nick ?? profile.username ?? profile.name ?? t("player");

  useFriendPresence(setFriends, setSelectedFriend, friendsLoaded);

  useEffect(() => {
    if (playerId == null) {
      setPlayerStats(null);
      setStatsLoading(false);
      setStatsError("");
      return;
    }

    let cancelled = false;
    setPlayerStats(null);
    setStatsLoading(true);
    setStatsError("");
    playerApi.getStats(playerId)
      .then((stats) => {
        if (!cancelled) setPlayerStats(stats);
      })
      .catch((error) => {
        if (!cancelled) setStatsError(tError(error.message, "playerStatsLoadFailed"));
      })
      .finally(() => {
        if (!cancelled) setStatsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [playerId, t]);

  useEffect(() => {
    const h = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);

  useEffect(() => {
    if (!self) {
      setFriends([]);
      setFriendsError("");
      setFriendsLoaded(false);
      return;
    }

    let cancelled = false;
    setFriendsLoading(true);
    setFriendsLoaded(false);
    setFriendsError("");
    socialApi.getFriends()
      .then((response) => {
        const items = Array.isArray(response) ? response : response?.friends;
        if (!Array.isArray(items)) {
          throw new Error(tr(lang, "unexpectedFriendsResponse"));
        }

        if (!cancelled) {
          setFriends(items.map((friend) => ({
            ...friend,
            name: friend.name ?? friend.username ?? (`${friend.firstName ?? ""} ${friend.lastName ?? ""}`.trim() || t("player")),
            on: Boolean(friend.online ?? friend.on),
          })));
          setFriendsLoaded(true);
        }
      })
      .catch((error) => {
        if (!cancelled) setFriendsError(tError(error.message, "friendsLoadFailed"));
      })
      .finally(() => {
        if (!cancelled) setFriendsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [self, lang, t]);

  const removeFriend = async (friend) => {
    if (!window.confirm(t("unfriendQuestion").replace("{name}", friend.name))) return;

    setRemovingFriendId(friend.id);
    setFriendsError("");
    try {
      await socialApi.removeFriend(friend.id);
      setFriends((current) => current.filter((item) => item.id !== friend.id));
      setSelectedFriend((current) => current?.id === friend.id ? null : current);
    } catch (error) {
      setFriendsError(tError(error.message, "friendRemoveFailed"));
    } finally {
      setRemovingFriendId(null);
    }
  };

  const joined = profile.joined ? new Date(profile.joined) : null;
  const joinedLabel = joined && !Number.isNaN(joined.getTime())
    ? joined.toLocaleDateString(lang, { month: "long", year: "numeric" })
    : null;
  const stats = [
    ["wins", formatStat(playerStats?.wins)],
    ["bestScore", formatStat(playerStats?.bestScore)],
    ["easyBestTimeMs", formatDuration(playerStats?.easyBestTimeMs)],
    ["mediumBestTimeMs", formatDuration(playerStats?.mediumBestTimeMs)],
    ["hardBestTimeMs", formatDuration(playerStats?.hardBestTimeMs)],
  ];
  const profileRank = playerStats?.rank ?? profile.rank ?? rank;

  return (
    <div role="dialog" aria-modal="true" aria-label={displayName} className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-ink/40 p-4 backdrop-blur-sm" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="relative w-full max-w-[340px] rounded-2xl border border-line bg-card p-5 shadow-2xl">
        <button aria-label={t("close")} onClick={onClose} className="absolute end-3 top-3 cursor-pointer text-muted"><X size={14} /></button>
        {selectedFriend && (
          <button
            type="button"
            onClick={() => setSelectedFriend(null)}
            className="mb-3 flex cursor-pointer items-center gap-1 text-[10px] text-accent"
          >
            <ArrowLeft size={12} />
            {t("backToProfile")}
          </button>
        )}
        <div className="flex items-center gap-3">
          <Avatar src={profile.avatarUrl} name={displayName} size={52} />
          <div>
            <h2 className="font-serif text-[20px] leading-tight">{displayName}</h2>
            {joinedLabel && (
              <p className="mt-0.5 text-[10px] text-muted">
                {t("since").replace("{d}", joinedLabel)}
              </p>
            )}
            {selectedFriend && (
              <p className="mt-0.5 text-[10px] text-muted">
                {selectedFriend.on ? t("online") : t("offline")}
              </p>
            )}
          </div>
        </div>
        <p className="mt-4 flex items-baseline justify-between border-y border-line py-2.5 text-[10px] text-muted">
          <span>{profileRank ? `${t("rank")} #${formatStat(profileRank)}` : ""}</span>
          <span><b className="mr-1 font-serif text-[18px] font-normal text-accent">{formatStat(playerStats?.cumulativeScore)}</b>{t("cumulativeScore")}</span>
        </p>
        {statsLoading && <p className="mt-3 text-[10px] text-muted"> {t("loadingPlayerStats")} </p>}
        {statsError && <p role="alert" className="mt-3 text-[10px] text-rose-400">{statsError} </p>}
        <dl className="mt-3 grid grid-cols-3 gap-y-4">
          {stats.map(([k, v]) => (
            <div key={k}>
              <dd className="font-serif text-[20px] leading-none tabular-nums">{v}</dd>
              <dt className="mt-1 text-[9px] text-muted">{t(k)}</dt>
            </div>
          ))}
        </dl>
        {/* {self && <p className="mt-4 text-[9px] text-muted">{t("editNick")}</p>} */}
        {self && (
          <section className="mt-5 border-t border-line pt-4">
            <h3 className="mb-2 flex items-center gap-1.5 text-[11px] font-medium">
              <UserRound size={13} />
              {t("friends")}
            </h3>
            {friendsError && <p role="alert" className="mb-2 text-[10px] text-rose-400">{friendsError}</p>}
            {friendsLoading ? (
              <p className="py-2 text-[10px] text-muted">{t("loadingFriends")}</p>
            ) : friends.length === 0 && !friendsError ? (
              <p className="py-2 text-[10px] text-muted">{t("noFriends")}</p>
            ) : (
              <ul className="max-h-40 space-y-1 overflow-y-auto">
                {friends.map((friend) => (
                  <li key={friend.id} className="flex items-center gap-2 rounded-md px-1 py-1.5 hover:bg-tint">
                    <span className="relative shrink-0">
                      <Avatar src={friend.avatarUrl} name={friend.name} size={25} />
                      <span
                        className={`absolute -bottom-0.5 -end-0.5 h-2 w-2 rounded-full border border-card ${
                          friend.on ? "bg-emerald-500" : "bg-gray-400"
                        }`}
                        title={friend.on ? t("online") : t("offline")}
                        aria-label={friend.on ? t("online") : t("offline")}
                      />
                    </span>
                    <span className="min-w-0 flex-1 truncate text-[10px]">{friend.name}</span>
                    <button
                      type="button"
                      onClick={() => setSelectedFriend(friend)}
                      className="cursor-pointer rounded px-2 py-1 text-[9px] text-accent hover:bg-tint2"
                    >
                      {t("openProfile")}
                    </button>
                    <button
                      type="button"
                      disabled={removingFriendId === friend.id}
                      onClick={() => removeFriend(friend)}
                      aria-label={t("unfriend").replace("{name}", friend.name)}
                      title={t("unfriend").replace("{name}", friend.name)}
                      className="grid h-7 w-7 cursor-pointer place-items-center rounded text-rose-500 hover:bg-rose-500/10 disabled:cursor-wait disabled:opacity-50"
                    >
                      <UserRoundMinus size={13} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
