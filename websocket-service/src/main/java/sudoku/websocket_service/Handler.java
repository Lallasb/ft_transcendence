package sudoku.websocket_service;

import java.util.Map;
import java.util.Set;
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

	@Override
	public void afterConnectionEstablished(WebSocketSession session) throws Exception 
	{
		ctx.addSession(session);
		session.sendMessage(new TextMessage("{\"type\":\"CONNECTED\"}"));
		// System.out.println("sessions: " + ctx.sessionCount());
	}

	@Override
	public void afterConnectionClosed(WebSocketSession session, CloseStatus status) throws Exception
	{
		String disconnectedUserId = ctx.getUserIdBySessionId(session.getId());
		ctx.removeSession(session.getId());
		if (disconnectedUserId != null && !ctx.isUserStillConnected(disconnectedUserId))
			matchMaking.leaveQueue(disconnectedUserId);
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
			session.sendMessage(new TextMessage("{\"type\":\"ERROR\"}"));
			return;
		}
		
		String type = data.path("type").asText();

		switch (type) 
		{
			//-----------------------------------AUTH------------------------------------------------------
			case "AUTH":
				String token = data.path("token").asText();

				if (token.isBlank())
				{
					session.sendMessage(new TextMessage("{\"type\":\"ERROR\"}"));
					return;
				}
				// System.out.println("AUTH request recived");
				String userServiceUrl = "http://localhost:8081";
				var userResponse = authClient.fetchCurrentUser(userServiceUrl, token);
				if (userResponse.statusCode() != 200) 
				{
					System.out.println("auth http tatus: " + userResponse.statusCode());
					session.sendMessage(new TextMessage("{\"type\":\"ERROR\"}"));
					return ;
				}
				JsonNode user = mapper.readTree(userResponse.body());
				String userId = user.path("id").asText();
				if (userId.isBlank())
				{
					session.sendMessage(new TextMessage("{\"type\":\"ERROR\"}"));
					return ;	
				}
				ctx.setSesionUser(session.getId(), userId);
				session.sendMessage(new TextMessage("{\"type\":\"AUTH_OK\"}"));
				ctx.broadcastOnlineCount();
				break;

			//-----------------------------------------------ONLINE_COUNT_REQUEST----------------------------------------------
			case "ONLINE_COUNT_REQUEST":
				long count = ctx.onlineUserCount();
				session.sendMessage(new TextMessage("{\"type\":\"ONLINE_COUNT\",\"count\":" + count +"}"));
				break;
			// case "CREATE_MATCH":
			// 	var gameResponse = gameClient.createGame("http://localhost:8082");
			// 	if (gameResponse.statusCode() != 200)
			// 	{
			// 		System.out.println("auth http tatus: " + gameResponse.statusCode());
			// 		session.sendMessage(new TextMessage("{\"type\":\"ERROR\"}"));
			// 		return;
			// 	}
			// 	JsonNode game = mapper.readTree(gameResponse.body());
			// 	System.out.println("game id: " + game.path("gameId").asText());
			// 	break;

			//-----------------------------------------------QUEUE_JOIN----------------------------------------------
			case "QUEUE_JOIN":
				String userIdJoin = ctx.getUserIdBySessionId(session.getId());
				if (userIdJoin == null)
				{
					session.sendMessage(new TextMessage("{\"type\":\"ERROR\"}"));
					break;
				}
				// var joined = matchMaking.joinQueue(userIdJoin);
				if (matchMaking.joinQueue(userIdJoin))
				{
					session.sendMessage(new TextMessage("{\"type\":\"QUEUE_JOINED\"}"));
					var players = matchMaking.takePlayersForMatch();
					if (!players.isEmpty())
					{
						System.out.println("playres ready for match: " + players);
						var gameMatchResponse = gameClient.createMatch("http://localhost:8082", players);
						if (gameMatchResponse.statusCode() == 200) 
						{
							JsonNode gameMatch = mapper.readTree(gameMatchResponse.body());
							String gameId = gameMatch.path("gameId").asText();
							playerByGameId.put(gameId, Set.copyOf(players));
							// System.out.println("match game id: " + gameMatch.path("gameId").asText());
							String matchReadyMessage = mapper.writeValueAsString(Map.of(
													"type", "MATCH_READY",
													"gameId", gameMatch.path("gameId").asText(),
													"grid", gameMatch.path("grid")
							));
							ctx.sendToPlayers(players, new TextMessage(matchReadyMessage));
						}
						else
							System.out.println("game creatn failed: http " + gameMatchResponse.statusCode());
					}
				}
				else
					session.sendMessage(new TextMessage("{\"type\":\"ALREADY_QUEUED\"}"));
				break;

			//-----------------------------------------------QUEUE_LEAVE----------------------------------------------
			case "QUEUE_LEAVE": 
				String userIdLeave = ctx.getUserIdBySessionId(session.getId());
				if (userIdLeave == null)
				{
					session.sendMessage(new TextMessage("{\"type\":\"ERROR\"}"));
					break;
				}
				if (matchMaking.leaveQueue(userIdLeave))
					session.sendMessage(new TextMessage("{\"type\":\"QUEUE_LEFT\"}"));
				else
					session.sendMessage(new TextMessage("{\"type\":\"NOT_QUEUED\"}"));
				break;

			//-----------------------------------------------MOVE----------------------------------------------
			case "game.move":
				String playerId = ctx.getUserIdBySessionId(session.getId());
				String moveGameId = data.path("gameId").asString();
				Set<String> matchPlayres = playerByGameId.get(moveGameId);

				if (playerId == null || matchPlayres == null || !matchPlayres.contains(playerId))
				{
					session.sendMessage(new TextMessage("{\"type\":\"ERROR\"}"));
					break;
				}
				String moveJson = mapper.writeValueAsString(Map.of(
								"playerId", playerId,
								"row", data.path("row"),
								"column", data.path("col"),
								"val", data.path("value")
									));
				var moveResponse = gameClient.submitGame("http://localhost:8082", moveGameId, moveJson);
				if (moveResponse.statusCode() != 200) 
				{
					session.sendMessage(new TextMessage("{\"type\":\"ERROR\"}"));
					break;
				}
				JsonNode result = mapper.readTree(moveResponse.body());
				String moveResultMassege = mapper.writeValueAsString(Map.of(
											"type", "game.result",
											"gameId", moveGameId,
											"row", data.path("row"),
											"col", data.path("col"),
											"value", data.path("value"),
											"correct", result.path("valid"),
											"mistakes", result.path("mistakes")
											// "grid", result.path("grid")
										));	
				session.sendMessage(new TextMessage(moveResultMassege));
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
			default: 
				session.sendMessage(new TextMessage("{\"type\":\"ERROR\"}"));
				break;
		}
		// System.out.println(type);
	}
// ------------------------------------------------------------------------------------------------------

}
