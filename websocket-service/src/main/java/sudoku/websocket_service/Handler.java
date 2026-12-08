package sudoku.websocket_service;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.ScheduledFuture;
import java.util.concurrent.TimeUnit;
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
	// private final FriendClient friendClient;
	private final Map<String, Set<String>> playerByGameId = new ConcurrentHashMap<>();

	private record MoveRequest(String playerId, int row, int column, int val) {};

	private final ScheduledExecutorService scheduler = Executors.newSingleThreadScheduledExecutor();
	private final Map<String, ScheduledFuture<?>> pendingLeaves = new ConcurrentHashMap<>();

	private record GameSession(	String type, 
								String requestId, 
								String kind, 
								String gameId, 
								JsonNode initialGrid, 
								JsonNode grid, 
								int mistakes, 
								long elapsedSeconds, 
								String level, 
								String mode, 
								List<Map<String,Object>> players) {}

// ------------------------------------------afterConnectionEstablished-----------------------------------------------

	@Override
	public void afterConnectionEstablished(WebSocketSession session) throws Exception 
	{
		String userId = "guest_" + UUID.randomUUID();
		String identityType = "GUEST";
		String cookie = session.getHandshakeHeaders().getFirst("COOKIE");
		System.out.println("========== WEBSOCKET AUTH DEBUG ==========");
		System.out.println("Session ID: " + session.getId());
		System.out.println("Cookie received: " + (cookie != null));
		// System.out.println("Identity: " + identityType);
		// System.out.println("User ID: " + userId);
		// System.out.println("==========================================");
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

		// boolean wasOnline = ctx.isUserStillConnected(userId);
		ctx.addSession(session, userId, identityType);
		ScheduledFuture<?> pending = pendingLeaves.remove(userId);
		if (pending != null)
			pending.cancel(false);

		ctx.sendToSession(session, new TextMessage(mapper.writeValueAsString(Map.of(
																				"type", "CONNECTED", 
																				"userId", userId, 
																				"identityType", identityType))));
		ctx.broadcastOnlineCount();
		// if ("USER".equals(identityType))
		// {
		// 	var friendIds = friendClient.getFriendIds(userId);
		// 	var presence = friendIds.stream()
		// 							.map(id -> Map.of("userId", id, "online", ctx.isUserStillConnected(id)))
		// 							.toList();
		// 	ctx.sendToSession(session, new TextMessage(mapper.writeValueAsString(Map.of(
		// 												"type", "FRIENDS_PRESENCE", 
		// 												"friends", presence))));
		// 	if (!wasOnline) 
		// 	{
		// 		String statusJson = mapper.writeValueAsString(Map.of(
		// 											"type", "FRIEND_STATUS", 
		// 											"userId", userId, 
		// 											"online", true));
		// 		ctx.sendToPlayers(friendIds, new TextMessage(statusJson));
		// 	}
		// }
		System.out.println("========== PLAYER CONNECTED ==========");
		System.out.println("Session ID: " + session.getId());
		System.out.println("Player ID: " + userId);
		System.out.println("Identity: " + identityType);
		System.out.println("======================================");
	}

// ------------------------------------------afterConnectionClosed-----------------------------------------------
	@Override
	public void afterConnectionClosed(WebSocketSession session, CloseStatus status) throws Exception
	{
		String playerId = ctx.getUserIdBySessionId(session.getId());
		// boolean registeredUser = isRegistredUser(session);
		ctx.removeSession(session.getId());
		if (playerId != null && !ctx.isUserStillConnected(playerId))
		{
			matchMaking.leaveQueue(playerId);
			String gameId = findGameOf(playerId);
			if (gameId != null)
			{
				ScheduledFuture<?> task = scheduler.schedule(
														() 	-> 	{	pendingLeaves.remove(playerId);
																	if (ctx.isUserStillConnected(playerId))
																		return ;
																	try {
																		leaveMatch(gameId, playerId);
																	} catch (Exception e) {
																		System.out.println("grace leave failed: " + e.getMessage());
																	}
																},
														30,
														TimeUnit.SECONDS);
				pendingLeaves.put(playerId, task);
			}
			// if (registeredUser) 
			// {
			// 	// var friendIds = friendClient.getFriendIds(playerId);
			// 	String satusJson = mapper.writeValueAsString(Map.of(
			// 								"type", "FRIEND_STATUS", 
			// 								"userId", playerId, 
			// 								"online", false));
			// 	ctx.sendToPlayers(friendIds, new TextMessage(satusJson));
			// }
		}
		ctx.broadcastOnlineCount();
	}
// ---------------------------------------------isRegistredUser--------------------------------------
	private boolean isRegistredUser(WebSocketSession session)
	{
		return "USER".equals(ctx.getIdentityType(session.getId()));
	}

	private void leaveMatch(String leaveGameId, String playerId)
	{
		Set<String> leavePlayers = playerByGameId.get(leaveGameId);
		var leaveResponse = gameClient.leaveGame("http://game-server:8080", leaveGameId, playerId);
		if (leaveResponse.getStatusCode().value() != 200)
			return;
		JsonNode left = mapper.readTree(leaveResponse.getBody());
		String leaveWinnerId = left.path("WinnerId").asText("");
		if ( left.path("GameFinished").asBoolean(false) && !leaveWinnerId.isBlank() && leavePlayers != null && playerByGameId.remove(leaveGameId, leavePlayers)) 
		{
			String leaveinishMessage =  mapper.writeValueAsString(Map.of(
															"type", "MATCH_FINISHED", 
															"gameId", leaveGameId, 
															"winnerId", leaveWinnerId));
			ctx.sendToPlayers(leavePlayers, new TextMessage(leaveinishMessage));
		}
	}

	private String findGameOf(String playerId)
	{
		for (var entry : playerByGameId.entrySet())
		{
			if (entry.getValue().contains(playerId))
				return entry.getKey();
		}
		return null;
	}
	private void resumeMatch(WebSocketSession session, String playerId, String requestId) throws Exception
	{
		String none = mapper.writeValueAsString(Map.of("type", "game.session", "requestId", requestId, "kind", "none"));
		try {
			var res = gameClient.getActiveGame("http://game-server:8080", playerId);
			if (res.getStatusCode().value() != 200)
			{
				ctx.sendToSession(session, new TextMessage(none));
				return ;
			}
			JsonNode game = mapper.readTree(res.getBody());
			String gameId = game.path("gameId").asText("");
			if (gameId.isBlank())
			{
				ctx.sendToSession(session, new TextMessage(none));
				return ;
			}
			Set<String> ids = new HashSet<>();
			for (JsonNode id : game.path("playerIds"))
				ids.add(id.asText());
			playerByGameId.putIfAbsent(gameId, Set.copyOf(ids));
			int count = game.path("playerIds").size();
			String mode = count == 1 ? "solo": count == 2 ? "duo" : "trio";
			int givens = 0;
			for (JsonNode row : game.path("originalGrid"))
				for (JsonNode cell : row)
					if (cell.asInt() != 0)
						givens++;
			List<Map<String, Object>> players = new ArrayList<>();
			var progressRes = gameClient.getGameProgress("http://game-server:8080", gameId);
			if (progressRes.getStatusCode().value() == 200)
			{
				for (JsonNode p : mapper.readTree(progressRes.getBody()).path("players"))
				{
					String id = p.path("playerId").asText("");
					if (!id.isBlank() && !id.equals(playerId))
						players.add(Map.of("id", id, "progress", p.path("clues").asInt() - givens));
				}
			}

			GameSession gameSession = new GameSession(	"game.session",
														requestId, 
														count == 1 ? "solo" : "match", 
														gameId, 
														game.path("originalGrid"), 
														game.path("grid"), 
														game.path("mistakes").asInt(), 
														game.path("time").asLong(), 
														game.path("level").asText("Medium"), 
														mode, 
														players);
			ctx.sendToSession(session, new TextMessage(mapper.writeValueAsString(gameSession)));
		} catch (Exception e) {
			System.out.println("resume failed: " + e.getMessage());
			ctx.sendToSession(session, new TextMessage(none));
		}
	}

	private void sendGameError(WebSocketSession session, String requestId, String gameId, String code, String text) throws Exception
	{
		String errorMessage = mapper.writeValueAsString(Map.of(
														"type", "game.error", 
														"requestId", requestId, 
														"gameId", gameId, 
														"code", code, 
														"message", text));
		ctx.sendToSession(session, new TextMessage(errorMessage));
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
		String requestId = data.path("requestId").asText("");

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
			
								System.out.println("========== QUEUE DEBUG ==========");
				System.out.println("Session ID: " + session.getId());
				System.out.println("Player ID: " + playerId);
				System.out.println("Identity: " + ctx.getIdentityType(session.getId()));
				System.out.println("Level: " + level);
				System.out.println("Mode: " + mode);
				System.out.println("=================================");

				if (!isRegistredUser(session) || playerId == null || !Set.of("Easy", "Medium", "Hard").contains(level) || !Set.of("solo", "duo", "trio").contains(mode))
				{
					ctx.sendToSession(session,new TextMessage("{\"type\":\"ERROR\"}"));
					break;
				}

				if (matchMaking.joinQueue(playerId, level, mode))
				{
					ctx.sendToSession(session,new TextMessage("{\"type\":\"QUEUE_JOINED\"}"));
					var players = matchMaking.takePlayersForMatch(level, mode);
					System.out.println("========== MATCH PLAYERS ==========");
					System.out.println("Players IDs: " + players);
					System.out.println("Players count: " + players.size());
					System.out.println("===================================");
					if (!players.isEmpty())
					{
						var gameMatchResponse = gameClient.createMatch("http://game-server:8080", players, level);
						if (gameMatchResponse.getStatusCode().value() == 200) 
						{
							JsonNode gameMatch = mapper.readTree(gameMatchResponse.getBody());
							String gameId = gameMatch.path("gameId").asText();
							playerByGameId.put(gameId, Set.copyOf(players));

							System.out.println("========== MATCH CREATED ==========");
							System.out.println("Game ID: " + gameId);
							System.out.println("Players IDs: " + players);
							System.out.println("Players count: " + players.size());
							System.out.println("Level: " + level);
							System.out.println("Mode: " + mode);
							System.out.println("===================================");
							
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
					sendGameError(session, requestId, moveGameId, "GAME_NOT_FOUND", "Game not found.");
					break;
				}
				JsonNode row = data.path("row");
				JsonNode column = data.path("col");
				JsonNode val = data.path("value");
				if (!row.isInt() || !column.isInt() || !val.isInt()) 
				{
					sendGameError(session, requestId, moveGameId, "INVALID_MOVE", "Invalid move");
					break;
				}
				String moveJson = mapper.writeValueAsString(new MoveRequest(playerId, row.asInt(), column.asInt(), val.asInt()));
				var moveResponse = gameClient.submitGame("http://game-server:8080", moveGameId, moveJson);
				if (moveResponse.getStatusCode().value() != 200) 
				{
					sendGameError(session, requestId, moveGameId, moveResponse.getStatusCode().value() == 404 ? "GAME_NOT_FOUND" : "MOVE_FAILED" , "Could not submit the move.");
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
											"mistakes", result.path("mistakes").asInt(0),
											"finished",result.path("finished").asBoolean(),
											"win",result.path("win").asBoolean(),
											"requestId",requestId
											// "grid", result.path("grid")
										));	
				ctx.sendToSession(session,new TextMessage(moveResultMassege));
				Set<String> opponents = new HashSet<>(matchPlayres);
				opponents.remove(playerId);
				String opponentMoveMessage = mapper.writeValueAsString(Map.of(
																			"type", "game.opponent.move", 
																			"gameId", moveGameId, 
																			"playerId", playerId, 
																			"correct", result.path("valid").asBoolean()));
				ctx.sendToPlayers(opponents, new TextMessage(opponentMoveMessage));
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
			// ------------------------------------------------game.leave-----------------------------------------------
			case "game.leave":
				String leaveGameId = data.path("gameId").asText("");
				if (playerId == null || leaveGameId.isBlank())
					break;
				leaveMatch(leaveGameId, playerId);
				break;

			// ---------------------------------------------------game.start--------------------------------------------
			case "game.start":
				String startLevel = data.path("level").asText("");
				if (!isRegistredUser(session) || playerId == null || !Set.of("Easy", "Medium", "Hard").contains(startLevel))
				{
					sendGameError(session, requestId, "", "INVALID_REQUEST", "Could not start the game.");
					break;
				}
				var startResponse = gameClient.createMatch("http://game-server:8080", List.of(playerId), startLevel);
				if (startResponse.getStatusCode().value() != 200)
				{
					sendGameError(session, requestId, "", "START_FAILED", "Could not start the game.");
					break;
				}
				JsonNode statrted = mapper.readTree(startResponse.getBody());
				String StartGameId = statrted.path("gameId").asText("");
				playerByGameId.put(StartGameId, Set.of(playerId));
				String startMessage = mapper.writeValueAsString(Map.of(
																"type", "game.started", 
																"requestId", requestId,
																"gameId", StartGameId, 
																"grid", statrted.path("grid")));
				ctx.sendToSession(session, new TextMessage(startMessage));
				break;


			// ------------------------------------------------game.resume"-----------------------------------------------
			case "game.resume":
				resumeMatch(session, playerId, requestId);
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
			// case "FRIEND_REQUEST_SEND":
			// 	String requestToId = data.path("toId").asText("").strip();
			// 	if (!isRegistredUser(session) || playerId == null || requestToId.isEmpty() || playerId.equals(requestToId)) 
			// 	{
			// 		ctx.sendToSession(session, new TextMessage("{\"type\":\"ERROR\"}"));
			// 		break;
			// 	}
			// 	String sendRequestId = friendClient.sendRequest(playerId, requestToId);
			// 	if (sendRequestId == null || sendRequestId.isBlank()) 
			// 	{
			// 		ctx.sendToSession(session, new TextMessage("{\"type\":\"ERROR\"}"));
			// 		break;
			// 	}
			// 	if (ctx.isUserStillConnected(requestToId))	
			// 	{
			// 		String messageJson = mapper.writeValueAsString(Map.of(
			// 						"type", "FRIEND_REQUEST_RECEIVED", 
			// 						"requestId", sendRequestId,
			// 						"fromId", playerId));
			// 		ctx.sendToPlayers(Set.of(requestToId), new TextMessage(messageJson));
			// 	}
			// 	break;

			// -----------------------------------FRIEND_REQUEST_ACCEPT-----------------------------------------
			// case "FRIEND_REQUEST_ACCEPT":
			// 	String requestId = data.path("requestId").asText("").strip();

			// 	if (!isRegistredUser(session) || playerId == null || requestId.isEmpty()) 
			// 	{
			// 		ctx.sendToSession(session, new TextMessage("{\"type\":\"ERROR\"}"));
			// 		break;
			// 	}
			// 	var accepted = friendClient.acceptRequest(requestId, playerId);
			// 	var newFriends = Set.of(accepted, playerId);
			// 	String acceptedMessage = mapper.writeValueAsString(Map.of(
			// 								"type", "FRIEND_REQUEST_ACCEPTED", 
			// 								"requestId", requestId));
			// 	ctx.sendToPlayers(newFriends, new TextMessage(acceptedMessage));
			// 	break;

			// -----------------------------------FRIEND_REQUEST_DECLINE-----------------------------------------
			// case "FRIEND_REQUEST_DECLINE":
			// 	String declineRequestId = data.path("requestId").asText("").strip();

			// 	if (!isRegistredUser(session) || playerId == null || declineRequestId.isEmpty()) 
			// 	{
			// 		ctx.sendToSession(session, new TextMessage("{\"type\":\"ERROR\"}"));
			// 		break;
			// 	}
			// 	String decline = friendClient.declineRequest(declineRequestId, playerId);
			// 	var oldFriends = Set.of(decline, playerId);
			// 	String declinedMessage = mapper.writeValueAsString(Map.of(
			// 								"type", "FRIEND_REQUEST_DECLINED", 
			// 								"requestId", declineRequestId));
			// 	ctx.sendToPlayers(oldFriends, new TextMessage(declinedMessage));
			// 	break;
			// -------------------------------------------chat.message------------------------------------
			// case "chat.message":
			// 	String toId = data.path("toId").asText("").strip();
			// 	String text = data.path("text").asText("").strip();

			// 	if (!isRegistredUser(session) || playerId == null || toId.isEmpty() || text.isEmpty() || playerId.equals(toId) || !friendClient.areFriends(playerId, toId)) 
			// 	{
			// 		ctx.sendToSession(session, new TextMessage("{\"type\":\"ERROR\"}"));
			// 		break;
			// 	}
			// 	String messageTosend = mapper.writeValueAsString(Map.of(
			// 						"type", "chat.message", 
			// 						"fromId", playerId, 
			// 						"text", text, 
			// 						"at", System.currentTimeMillis()));
			// 	ctx.sendToPlayers(Set.of(toId), new TextMessage(messageTosend));
			// 	break;

			//-----------------------------------------------ERROR----------------------------------------------
			default: 
				ctx.sendToSession(session,new TextMessage("{\"type\":\"UNSUPPORTED\",\"requestType\":\"" + type + "\"}"));
				break;
		}
	}
// ------------------------------------------------------------------------------------------------------

}
