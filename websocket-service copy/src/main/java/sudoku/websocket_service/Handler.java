package sudoku.websocket_service;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

// import org.springframework.boot.jackson.autoconfigure.JacksonProperties.Json;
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
	private final Map<String, Set<String>> playerByGameId = new ConcurrentHashMap<>();

	private record MoveRequest(String playerId, int row, int column, int val) {};
	private record FriendRequest(String fromId, String toId) {};
	private final Map<String,FriendRequest> friendRequests = new ConcurrentHashMap<>();
	private final Set<Set<String>> friendships = ConcurrentHashMap.newKeySet();

	@Override
	public void afterConnectionEstablished(WebSocketSession session) throws Exception 
	{
		ctx.addSession(session);
		ctx.sendToSession(session,new TextMessage("{\"type\":\"CONNECTED\"}"));
		// System.out.println("sessions: " + ctx.sessionCount());
	}

	@Override
	public void afterConnectionClosed(WebSocketSession session, CloseStatus status) throws Exception
	{
		String playerId = ctx.getUserIdBySessionId(session.getId());
		ctx.removeSession(session.getId());
		if (playerId != null && !ctx.isUserStillConnected(playerId))
			matchMaking.leaveQueue(playerId);
		ctx.broadcastOnlineCount();
		// System.out.println(ctx.sessionCount());
		// System.out.println(ctx.onlineUserCount());
	}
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
			//-----------------------------------AUTH------------------------------------------------------
			case "AUTH":
				String token = data.path("token").asText();

				if (token.isBlank())
				{
					ctx.sendToSession(session,new TextMessage("{\"type\":\"ERROR\"}"));
					return;
				}

				String userServiceUrl = "http://user-service:8080";
				var userResponse = authClient.fetchCurrentUser(userServiceUrl, token);

				if (userResponse.statusCode() != 200) 
				{
					System.out.println("auth http tatus: " + userResponse.statusCode());
					ctx.sendToSession(session,new TextMessage("{\"type\":\"ERROR\"}"));
					return ;
				}

				JsonNode user = mapper.readTree(userResponse.body());
				String userId = user.path("id").asText();

				if (userId.isBlank())
				{
					ctx.sendToSession(session,new TextMessage("{\"type\":\"ERROR\"}"));
					return ;	
				}
				ctx.setSesionUser(session.getId(), userId);
				ctx.sendToSession(session,new TextMessage("{\"type\":\"AUTH_OK\"}"));
				ctx.broadcastOnlineCount();
				break;

			//-----------------------------------------------ONLINE_COUNT_REQUEST----------------------------------------------
			case "ONLINE_COUNT_REQUEST":
				long count = ctx.onlineUserCount();
				ctx.sendToSession(session,new TextMessage("{\"type\":\"ONLINE_COUNT\",\"count\":" + count +"}"));
				break;
			// case "CREATE_MATCH":
			// 	var gameResponse = gameClient.createGame("http://localhost:8082");
			// 	if (gameResponse.statusCode() != 200)
			// 	{
			// 		System.out.println("auth http tatus: " + gameResponse.statusCode());
			// 		ctx.sendToSession(session,new TextMessage("{\"type\":\"ERROR\"}"));
			// 		return;
			// 	}
			// 	JsonNode game = mapper.readTree(gameResponse.body());
			// 	System.out.println("game id: " + game.path("gameId").asText());
			// 	break;

			//-----------------------------------------------QUEUE_JOIN----------------------------------------------
			case "QUEUE_JOIN":
				if (playerId == null)
				{
					ctx.sendToSession(session,new TextMessage("{\"type\":\"ERROR\"}"));
					break;
				}
				String mode = data.path("mode").asText("");
				if (!matchMaking.supportsMode(mode))
				{
					ctx.sendToSession(session,new TextMessage("{\"type\":\"ERROR\",\"message\":\"Choose solo, duo, or trio.\"}"));
					break;
				}
				var joined = matchMaking.joinQueue(playerId, mode);
				if (!joined.accepted())
				{
					ctx.sendToSession(session,new TextMessage("{\"type\":\"ALREADY_QUEUED\"}"));
					break;
				}
				ctx.sendToSession(session,new TextMessage("{\"type\":\"QUEUE_JOINED\"}"));
				if (!joined.players().isEmpty())
					createMatch(joined.players(), mode);
				break;

			//-----------------------------------------------QUEUE_LEAVE----------------------------------------------
			case "QUEUE_LEAVE": 
				if (playerId == null)
				{
					ctx.sendToSession(session,new TextMessage("{\"type\":\"ERROR\"}"));
					break;
				}
				if (matchMaking.leaveQueue(playerId))
					ctx.sendToSession(session,new TextMessage("{\"type\":\"QUEUE_LEFT\"}"));
				else
					ctx.sendToSession(session,new TextMessage("{\"type\":\"NOT_QUEUED\"}"));
				break;

			case "game.leave":
				String leavingGameId = data.path("gameId").asText("");
				Set<String> leavingPlayers = playerByGameId.get(leavingGameId);
				if (playerId != null && leavingPlayers != null && leavingPlayers.contains(playerId)
						&& playerByGameId.remove(leavingGameId, leavingPlayers))
				{
					String leftMessage = mapper.writeValueAsString(Map.of(
							"type", "MATCH_CANCELLED",
							"gameId", leavingGameId,
							"playerId", playerId));
					ctx.sendToPlayers(leavingPlayers, new TextMessage(leftMessage));
				}
				break;

			//-----------------------------------------------MOVE----------------------------------------------
			case "game.move":
				String moveGameId = data.path("gameId").asString();
				Set<String> matchPlayres = playerByGameId.get(moveGameId);
					// 
				System.out.println("MOVE received: " + data);
				if (playerId == null || matchPlayres == null || !matchPlayres.contains(playerId))
				{
					ctx.sendToSession(session,new TextMessage("{\"type\":\"ERROR\"}"));
					break;
				}
				// String moveJson = mapper.writeValueAsString(Map.of(
				// 				"playerId", playerId,
				// 				"row", data.path("row"),
				// 				"column", data.path("col"),
				// 				"val", data.path("value")
				// 					));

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
				// 
				System.out.println("MOVE HTTP " + moveResponse.statusCode() + " | body: " + moveResponse.body());
				if (moveResponse.statusCode() != 200) 
				{
					ctx.sendToSession(session,new TextMessage("{\"type\":\"salma ERROR\"}"));
					break;
				}
				JsonNode result = mapper.readTree(moveResponse.body());
				String moveResultMassege = mapper.writeValueAsString(Map.of(
											"type", "game.result",
											"gameId", moveGameId,
											"row", data.path("row"),
											"col", data.path("col"),
											"value", data.path("value"),
											"playerId", playerId,
											"correct", result.path("valid"),
											"mistakes", result.path("mistakes")
											// "grid", result.path("grid")
										));	
				ctx.sendToSession(session,new TextMessage(moveResultMassege));
				String progressMessage = mapper.writeValueAsString(Map.of(
											"type", "game.opponent.move",
											"gameId", moveGameId,
											"playerId", playerId,
											"correct", result.path("valid").asBoolean(false)
										));
				ctx.sendToPlayersExcept(matchPlayres, playerId, new TextMessage(progressMessage));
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

			//-----------------------------------------------ERROR----------------------------------------------
			case "match.chat":
				String gameId = data.path("gameId").asText("");
				String chatText = data.path("text").asText("").strip();
				Set<String> chatlayers = playerByGameId.get(gameId);

				if (playerId == null || chatlayers == null || !chatlayers.contains(playerId) || chatText.isEmpty() || chatText.length() > 500) 
				{
					ctx.sendToSession(session,new TextMessage("{\"type\":\"ERROR\"}"));
					break ;
				}
				String matchMessage = mapper.writeValueAsString(Map.of(
										"type", "match.chat", 
										"gameId", gameId, 
										"fromId", playerId, 
										"text", chatText, 
										"at", System.currentTimeMillis()));
				ctx.sendToPlayers(chatlayers, new TextMessage(matchMessage));
				break;

			// -----------------------------------------FRIEND_REQUEST_SEND--------------------------------------
			case "FRIEND_REQUEST_SEND":
				String requestToId = data.path("toId").asText("").strip();
				if (playerId == null || requestToId.isEmpty() || playerId.equals(requestToId) || !ctx.isUserStillConnected(requestToId)) 
				{
					ctx.sendToSession(session, new TextMessage("{\"type\":\"ERROR\"}"));
					break;
				}
				String friendRequestId = UUID.randomUUID().toString();
				friendRequests.put(friendRequestId, new FriendRequest(playerId, requestToId));
				String messageJson = mapper.writeValueAsString(Map.of(
									"type", "FRIEND_REQUEST_RECEIVED", 
									"requestId", friendRequestId, 
									"fromId", playerId));
				ctx.sendToPlayers(Set.of(requestToId), new TextMessage(messageJson));
				break;

			// -----------------------------------FRIEND_REQUEST_ACCEPT-----------------------------------------
			case "FRIEND_REQUEST_ACCEPT":
				String acceptedRequestId = data.path("requestId").asText("").strip();
				FriendRequest friendRequest = friendRequests.get(acceptedRequestId);

				if (friendRequest== null || !friendRequest.toId().equals(playerId) || !friendRequests.remove(acceptedRequestId, friendRequest)) 
				{
					ctx.sendToSession(session, new TextMessage("{\"type\":\"ERROR\"}"));
					break;
				}
				Set<String> newFriends = Set.of(friendRequest.fromId(), friendRequest.toId());
				friendships.add(newFriends);

				String messageAcceptFriendship = mapper.writeValueAsString(Map.of(
											"type", "FRIEND_REQUEST_ACCEPTED", 
											"requestId", acceptedRequestId, 
											"fromId", friendRequest.fromId(),
											"toId", friendRequest.toId()));
				ctx.sendToPlayers(newFriends, new TextMessage(messageAcceptFriendship));
				break;
			// -------------------------------------------chat.message------------------------------------
			case "chat.message":
				String toId = data.path("toId").asText("").strip();
				String text = data.path("text").asText("").strip();

				if (playerId == null || toId.isEmpty() || text.isEmpty() || playerId.equals(toId) || !friendships.contains(Set.of(playerId, toId))) 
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
		// System.out.println(type);
	}
// ------------------------------------------------------------------------------------------------------

	private void createMatch(List<String> players, String mode)
	{
		try
		{
			var response = gameClient.createMatch("http://game-server:8080", players);
			if (response.statusCode() != 200)
			{
				notifyMatchError(players, "Could not create the match.");
				return;
			}

			JsonNode game = mapper.readTree(response.body());
			String gameId = game.path("gameId").asText("");
			JsonNode grid = game.path("grid");
			if (gameId.isBlank() || !grid.isArray() || grid.size() != 9)
			{
				notifyMatchError(players, "The game server returned an invalid puzzle.");
				return;
			}

			int initialProgress = 0;
			for (JsonNode row : grid)
				for (JsonNode cell : row)
					if (cell.asInt() != 0)
						initialProgress++;

			List<Map<String, Object>> playerStates = new ArrayList<>();
			for (int i = 0; i < players.size(); i++)
				playerStates.add(Map.of(
						"id", players.get(i),
						"name", "Player " + (i + 1),
						"progress", initialProgress));

			playerByGameId.put(gameId, Set.copyOf(players));
			String ready = mapper.writeValueAsString(Map.of(
					"type", "MATCH_READY",
					"gameId", gameId,
					"mode", mode,
					"grid", grid,
					"initialProgress", initialProgress,
					"players", playerStates));
			ctx.sendToPlayers(players, new TextMessage(ready));
		}
		catch (InterruptedException e)
		{
			Thread.currentThread().interrupt();
			notifyMatchError(players, "Match creation was interrupted.");
		}
		catch (IOException e)
		{
			notifyMatchError(players, "Could not read the game server response.");
		}
	}

	private void notifyMatchError(List<String> players, String message)
	{
		String error = mapper.writeValueAsString(Map.of(
				"type", "ERROR",
				"message", message));
		ctx.sendToPlayers(players, new TextMessage(error));
	}

}
