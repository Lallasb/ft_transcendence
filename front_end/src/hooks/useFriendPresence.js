import { useEffect } from "react";
import { useWebSocket } from "../websocket/WebSocketContext.jsx";

export default function useFriendPresence(setFriends, setSelectedFriend, friendsLoaded = true) {
  const { send, subscribe, ready } = useWebSocket();

  useEffect(() => {
    const updateStatus = (userId, online) => {
      if (userId == null || typeof online !== "boolean") return;

      const updateFriend = (friend) =>
        String(friend.id) === String(userId) ? { ...friend, on: online } : friend;

      setFriends((friends) => friends.map(updateFriend));
      setSelectedFriend?.((friend) =>
        friend && String(friend.id) === String(userId)
          ? updateFriend(friend)
          : friend,
      );
    };

    const offStatus = subscribe("friend.status", ({ userId, online }) => {
      updateStatus(userId, online);
    });
    const offSnapshot = subscribe("FRIENDS_PRESENCE", ({ friends }) => {
      if (!Array.isArray(friends)) return;
      friends.forEach(({ userId, online }) => updateStatus(userId, online));
    });
    
    if (ready && friendsLoaded) send("FRIENDS_PRESENCE_REQUEST");

    return () => {
      offStatus();
      offSnapshot();
    };
  }, [send, subscribe, ready, friendsLoaded, setFriends, setSelectedFriend]);
}
