package sudoku.websocket_service;

import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component 
public class GameClient 
{
	private final RestClient restClient = RestClient.create();

	public ResponseEntity<String> createMatch(String gameServiceUrl, List<String> playersId, String level)
	{
		return restClient.post()
						.uri(gameServiceUrl + "/internal/games")
						.contentType(MediaType.APPLICATION_JSON)
						.body(Map.of("level", level, "numPlayers", playersId.size(), "playerIds", playersId))
						.retrieve()
						.onStatus(HttpStatusCode::isError, (request, response) -> {})
						.toEntity(String.class);
	}

	public ResponseEntity<String> submitGame(String gameServiceUrl, String gameId, String moveJson) 
	{
		return  restClient.post()
						.uri(gameServiceUrl + "/internal/games/" + gameId + "/moves")
						.contentType(MediaType.APPLICATION_JSON)
						.body(moveJson)
						.retrieve()
						.onStatus(HttpStatusCode::isError, (request, response) -> {})
						.toEntity(String.class);
	}

	public ResponseEntity<String> getActiveGame(String gameServiceUrl, String playerId)
	{
		return restClient.get()
						.uri(gameServiceUrl + "/internal/players/" + playerId + "/active-game")
						.retrieve()
						.onStatus(HttpStatusCode::isError, (request, response) -> {})
						.toEntity(String.class);
	}

	public ResponseEntity<String> leaveGame(String gameServiceUrl, String gameId, String playerId)
	{
		return  restClient.post()
						.uri(gameServiceUrl + "/internal/games/" + gameId + "/leave")
						.contentType(MediaType.APPLICATION_JSON)
						.body(Map.of("playerId", playerId))
						.retrieve()
						.onStatus(HttpStatusCode::isError, (request, response) -> {})
						.toEntity(String.class);
	}

	public ResponseEntity<String> getGameProgress(String gameServiceUrl, String gameId)
	{
		return restClient.get()
						.uri(gameServiceUrl + "/internal/games/" + gameId + "/progress")
						.retrieve()
						.onStatus(HttpStatusCode::isError, (request, response)->{})
						.toEntity(String.class);
	}
}
