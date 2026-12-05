package sudoku.websocket_service;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpResponse;
import java.util.List;
import java.util.Map;
import java.net.http.HttpRequest;

import tools.jackson.databind.json.JsonMapper;

import org.springframework.stereotype.Component;

@Component 
public class GameClient 
{
	private final HttpClient httpClient = HttpClient.newHttpClient();
	private final JsonMapper mapper = JsonMapper.builder().build();

	public HttpResponse<String> createMatch(String gameServiceUrl, List<String> playersId, String level) throws IOException, InterruptedException
	{
		// String requestBody = mapper.writeValueAsString(Map.of("playersId", playersId));
		String requestBody = mapper.writeValueAsString(Map.of(
								"level", level,
								"numPlayers", playersId.size(),
								"playerIds", playersId
							));
		HttpRequest request = HttpRequest.newBuilder()
								.uri(URI.create(gameServiceUrl + "/internal/games"))
								.header("Content-Type", "application/json")
								.POST(HttpRequest.BodyPublishers.ofString(requestBody))
								.build();
		return httpClient.send(request, HttpResponse.BodyHandlers.ofString());
	}

	public HttpResponse<String> submitGame(String gameServiceUrl, String gameId, String moveJson) throws IOException, InterruptedException
	{
		HttpRequest request = HttpRequest.newBuilder()
								.uri(URI.create(gameServiceUrl + "/internal/games/" + gameId + "/moves"))
								.header("Content-Type", "Application/json")
								.POST(HttpRequest.BodyPublishers.ofString(moveJson))
								.build();
		return httpClient.send(request, HttpResponse.BodyHandlers.ofString());
	}
}
