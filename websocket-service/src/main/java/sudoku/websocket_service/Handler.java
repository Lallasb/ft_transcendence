package sudoku.websocket_service;

import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import lombok.RequiredArgsConstructor;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

@Component 
@RequiredArgsConstructor 
public class Handler extends TextWebSocketHandler
{
	private final JsonMapper mapper = JsonMapper.builder().build();
	private final WebSocketContext ctx;
	private final AuthClient authClient;
	private final GameClient gameClient;
	private final MatchMaking matchMaking;
	private final FriendClient friendClient;
	private final Map<String, Set<String>> playerByGameId = new ConcurrentHashMap<>();

	private record MoveRequest(String playerId, int row, int column, int val) {};

// ------------------------------------------afterConnectionEstablished-----------------------------------------------

	@Override
	public void afterConnectionEstablished(WebSocketSession session) throws Exception 
	{
		ctx.addSession(session);
		String userId = "guest_" + UUID.randomUUID();
		String identityType = "GUEST";
		String cookie = session.getHandshakeHeaders().getFirst("COOKIE");
		if (cookie != null && !cookie.isBlank()) 
		{
			try {
				var res = authClient.fetchWsUser("http://user-service:8080", cookie);
				if (res.getStatusCode().value() == 200) 
				{
					JsonNode body = mapper.readTree(res.getBody());
					String id = body.path("id").asText("");
					if (!id.isBlank()) 
					{
						userId = id;
						identityType = "USER";
					}

				}
			} catch (Exception e) {
				System.out.println("auth chek skipped, keep GUEST: " + e.getMessage());
			}	
		}

		boolean wasOnline = ctx.isUserStillConnected(userId);
		ctx.setSesionUser(session.getId(), userId);
		ctx.setIdentityType(session.getId(), identityType);
		ctx.sendToSession(session, new TextMessage(mapper.writeValueAsString(Map.of(
																				"type", "CONNECTED", 
																				"userId", userId, 
																				"identityType", identityType))));
		ctx.broadcastOnlineCount();
		if ("USER".equals(identityType))
		{
			var friendIds = friendClient.getFriendIds(userId);
			var presence = friendIds.stream()
									.map(id -> Map.of("userId", id, "online", ctx.isUserStillConnected(id)))
									.toList();
			ctx.sendToSession(session, new TextMessage(mapper.writeValueAsString(Map.of(
														"type", "FRIENDS_PRESENCE", 
														"friends", presence))));
			if (!wasOnline) 
			{
				String statusJson = mapper.writeValueAsString(Map.of(
													"type", "FRIEND_STATUS", 
													"userId", userId, 
													"online", true));
				ctx.sendToPlayers(friendIds, new TextMessage(statusJson));
			}
		}
	}

// ------------------------------------------afterConnectionClosed-----------------------------------------------
	@Override
	public void afterConnectionClosed(WebSocketSession session, CloseStatus status) throws Exception
	{
		String playerId = ctx.getUserIdBySessionId(session.getId());
		boolean registeredUser = isRegistredUser(session);
		ctx.removeSession(session.getId());
		if (playerId != null && !ctx.isUserStillConnected(playerId))
		{
			matchMaking.leaveQueue(playerId);
			if (registeredUser) 
			{
				var friendIds = friendClient.getFriendIds(playerId);
				String satusJson = mapper.writeValueAsString(Map.of(
											"type", "FRIEND_STATUS", 
											"userId", playerId, 
											"online", false));
				ctx.sendToPlayers(friendIds, new TextMessage(satusJson));
			}
		}
		ctx.broadcastOnlineCount();
	}
// ---------------------------------------------isRegistredUser--------------------------------------
	private boolean isRegistredUser(WebSocketSession session)
	{
		return "USER".equals(ctx.getIdentityType(session.getId()));
	}

	// private void notifyFriends(List<String> friendIds, String playerId, boolean online)
	// {

	// }

// ----------------------------------------------handleTextMessage------------------------------------------------------
	@Override
	protected void handleTextMessage(WebSocketSession session, TextMessage message) throws Exception 
	{

		JsonNode data;
		try {
			data = mapper.readTree(message.getPayload());
			
		} catch (Exception e) {
			ctx.sendToSession(session,new TextMessage("{\"type\":\"ERROR\"}"));
			return;
		}
		
		String type = data.path("type").asText();
		
		String playerId = ctx.getUserIdBySessionId(session.getId());

		switch (type) 
		{
			//-----------------------------------------------ONLINE_COUNT_REQUEST----------------------------------------------
			case "ONLINE_COUNT_REQUEST":
				long count = ctx.onlineUserCount();
				ctx.sendToSession(session,new TextMessage("{\"type\":\"ONLINE_COUNT\",\"count\":" + count +"}"));
				break;

			//-----------------------------------------------QUEUE_JOIN----------------------------------------------
			case "QUEUE_JOIN":
				String level = data.path("level").asText("");
				String mode = data.path("mode").asText("");
			
				if (!isRegistredUser(session) || playerId == null || !Set.of("Easy", "Medium", "Hard").contains(level) || !Set.of("solo", "duo", "trio").contains(mode))
				{
					ctx.sendToSession(session,new TextMessage("{\"type\":\"ERROR\"}"));
					break;
				}
				if (matchMaking.joinQueue(playerId, level, mode))
				{
					ctx.sendToSession(session,new TextMessage("{\"type\":\"QUEUE_JOINED\"}"));
					var players = matchMaking.takePlayersForMatch(level, mode);
					if (!players.isEmpty())
					{
						var gameMatchResponse = gameClient.createMatch("http://game-server:8080", players, level);
						if (gameMatchResponse.getStatusCode().value() == 200) 
						{
							JsonNode gameMatch = mapper.readTree(gameMatchResponse.getBody());
							String gameId = gameMatch.path("gameId").asText();
							playerByGameId.put(gameId, Set.copyOf(players));
							String matchReadyMessage = mapper.writeValueAsString(Map.of(
													"type", "MATCH_READY",
													"gameId", gameMatch.path("gameId").asText(),
													"grid", gameMatch.path("grid")
							));
							ctx.sendToPlayers(players, new TextMessage(matchReadyMessage));
						}
						else
							System.out.println("game creatn failed: http " + gameMatchResponse.getStatusCode().value());
					}
				}
				else
					ctx.sendToSession(session,new TextMessage("{\"type\":\"ALREADY_QUEUED\"}"));
				break;

			//-----------------------------------------------QUEUE_LEAVE----------------------------------------------
			case "QUEUE_LEAVE": 
				if (playerId == null || !isRegistredUser(session))
				{
					ctx.sendToSession(session,new TextMessage("{\"type\":\"ERROR\"}"));
					break;
				}
				if (matchMaking.leaveQueue(playerId))
					ctx.sendToSession(session,new TextMessage("{\"type\":\"QUEUE_LEFT\"}"));
				else
					ctx.sendToSession(session,new TextMessage("{\"type\":\"NOT_QUEUED\"}"));
				break;

			//-----------------------------------------------MOVE----------------------------------------------
			case "game.move":
				String moveGameId = data.path("gameId").asText("");
				Set<String> matchPlayres = playerByGameId.get(moveGameId);
				if (playerId == null || matchPlayres == null || !matchPlayres.contains(playerId))
				{
					ctx.sendToSession(session,new TextMessage("{\"type\":\"ERROR\"}"));
					break;
				}
				JsonNode row = data.path("row");
				JsonNode column = data.path("col");
				JsonNode val = data.path("value");
				if (!row.isInt() || !column.isInt() || !val.isInt()) 
				{
					ctx.sendToSession(session, new TextMessage("{\"type\":\"ERROR\"}"));
					break;
				}
				String moveJson = mapper.writeValueAsString(new MoveRequest(playerId, row.asInt(), column.asInt(), val.asInt()));
				var moveResponse = gameClient.submitGame("http://game-server:8080", moveGameId, moveJson);
				if (moveResponse.getStatusCode().value() != 200) 
				{
					ctx.sendToSession(session,new TextMessage("{\"type\":\"ERROR\"}"));
					break;
				}
				JsonNode result = mapper.readTree(moveResponse.getBody());
				String moveResultMassege = mapper.writeValueAsString(Map.of(
											"type", "game.result",
											"gameId", moveGameId,
											"row", row.asInt(),
											"col", column.asInt(),
											"value", val.asInt(),
											"correct", result.path("valid").asBoolean(false),
											"mistakes", result.path("mistakes").asInt(0)
											// "grid", result.path("grid")
										));	
				ctx.sendToSession(session,new TextMessage(moveResultMassege));
				if (result.path("finished").asBoolean(false)) 
				{
					String winnerId = result.path("winnerId").asText("");
					if (!winnerId.isBlank() && playerByGameId.remove(moveGameId, matchPlayres)) 
					{
						String matchFinishMessage = mapper.writeValueAsString(Map.of(
												"type", "MATCH_FINISHED", 
												"gameId", moveGameId, 
												"winnerId", winnerId));
						ctx.sendToPlayers(matchPlayres, new TextMessage(matchFinishMessage));
					}	
				}
				break;

			//-----------------------------------------------match.chat----------------------------------------------
			// case "match.chat":
			// 	String gameId = data.path("gameId").asText("");
			// 	String chatText = data.path("text").asText("").strip();
			// 	Set<String> chatlayers = playerByGameId.get(gameId);

			// 	if (!isRegistredUser(session) || playerId == null || chatlayers == null || !chatlayers.contains(playerId) || chatText.isEmpty() || chatText.length() > 500) 
			// 	{
			// 		ctx.sendToSession(session,new TextMessage("{\"type\":\"ERROR\"}"));
			// 		break ;
			// 	}
			// 	String matchMessage = mapper.writeValueAsString(Map.of(
			// 							"type", "match.chat", 
			// 							"gameId", gameId, 
			// 							"fromId", playerId, 
			// 							"text", chatText, 
			// 							"at", System.currentTimeMillis()));
			// 	ctx.sendToPlayers(chatlayers, new TextMessage(matchMessage));
			// 	break;

			// -----------------------------------------FRIEND_REQUEST_SEND--------------------------------------
			case "FRIEND_REQUEST_SEND":
				String requestToId = data.path("toId").asText("").strip();
				if (!isRegistredUser(session) || playerId == null || requestToId.isEmpty() || playerId.equals(requestToId)) 
				{
					ctx.sendToSession(session, new TextMessage("{\"type\":\"ERROR\"}"));
					break;
				}
				String sendRequestId = friendClient.sendRequest(playerId, requestToId);
				if (sendRequestId == null || sendRequestId.isBlank()) 
				{
					ctx.sendToSession(session, new TextMessage("{\"type\":\"ERROR\"}"));
					break;
				}
				if (ctx.isUserStillConnected(requestToId))	
				{
					String messageJson = mapper.writeValueAsString(Map.of(
									"type", "FRIEND_REQUEST_RECEIVED", 
									"requestId", sendRequestId,
									"fromId", playerId));
					ctx.sendToPlayers(Set.of(requestToId), new TextMessage(messageJson));
				}
				break;

			// -----------------------------------FRIEND_REQUEST_ACCEPT-----------------------------------------
			case "FRIEND_REQUEST_ACCEPT":
				String requestId = data.path("requestId").asText("").strip();

				if (!isRegistredUser(session) || playerId == null || requestId.isEmpty()) 
				{
					ctx.sendToSession(session, new TextMessage("{\"type\":\"ERROR\"}"));
					break;
				}
				var accepted = friendClient.acceptRequest(requestId, playerId);
				var newFriends = Set.of(accepted, playerId);
				String acceptedMessage = mapper.writeValueAsString(Map.of(
											"type", "FRIEND_REQUEST_ACCEPTED", 
											"requestId", requestId));
				ctx.sendToPlayers(newFriends, new TextMessage(acceptedMessage));
				break;

			// -----------------------------------FRIEND_REQUEST_DECLINE-----------------------------------------
			case "FRIEND_REQUEST_DECLINE":
				String declineRequestId = data.path("requestId").asText("").strip();

				if (!isRegistredUser(session) || playerId == null || declineRequestId.isEmpty()) 
				{
					ctx.sendToSession(session, new TextMessage("{\"type\":\"ERROR\"}"));
					break;
				}
				String decline = friendClient.declineRequest(declineRequestId, playerId);
				var oldFriends = Set.of(decline, playerId);
				String declinedMessage = mapper.writeValueAsString(Map.of(
											"type", "FRIEND_REQUEST_DECLINED", 
											"requestId", declineRequestId));
				ctx.sendToPlayers(oldFriends, new TextMessage(declinedMessage));
				break;
			// -------------------------------------------chat.message------------------------------------
			case "chat.message":
				String toId = data.path("toId").asText("").strip();
				String text = data.path("text").asText("").strip();

				if (!isRegistredUser(session) || playerId == null || toId.isEmpty() || text.isEmpty() || playerId.equals(toId) || !friendClient.areFriends(playerId, toId)) 
				{
					ctx.sendToSession(session, new TextMessage("{\"type\":\"ERROR\"}"));
					break;
				}
				String messageTosend = mapper.writeValueAsString(Map.of(
									"type", "chat.message", 
									"fromId", playerId, 
									"text", text, 
									"at", System.currentTimeMillis()));
				ctx.sendToPlayers(Set.of(toId), new TextMessage(messageTosend));
				break;

			//-----------------------------------------------ERROR----------------------------------------------
			default: 
				ctx.sendToSession(session,new TextMessage("{\"type\":\"ERROR\"}"));
				break;
		}
	}
// ------------------------------------------------------------------------------------------------------

}
