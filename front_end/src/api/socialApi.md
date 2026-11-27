# `socialApi.js` implementation

Connect user search, friendships, requests, messages, and friend challenges.

## Operations

- Search users by query.
- Load the authenticated user's friends with `GET /api/social/friends` (friend records include `id`, `name`, and `online`).
- Send a friend request.
- Load pending friend requests.
- Accept or decline a friend request.
- Load a conversation.
- Send a message.
- Send a match invitation to an online friend.

## Integration points

- Replace local users in `Searchbar.jsx`.
- Replace local requests in `Header.jsx` and `RequestFreinds.jsx`.
- Replace local friends and threads in `Messages.jsx`.
- Replace local challenge state in `useFriendChallenges.js`.
- Keep unread counts synchronized after messages are read.
- Show failures when a request, message, or invitation cannot be sent.
