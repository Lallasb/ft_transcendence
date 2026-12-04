package sudoku.websocket_service;

import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.io.IOException;
import java.net.URI;

import org.springframework.stereotype.Component;

@Component 
public class AuthClient 
{
	private final HttpClient httpClient = HttpClient.newHttpClient();

	private HttpRequest buildRequest(String userServiceUrl, String token)
	{
		return HttpRequest.newBuilder()
						.uri(URI.create(userServiceUrl + "/internal/auth/me"))
						.header("Authorization", "Bearer "+ token)
						.GET()
						.build();
	}

	public HttpResponse<String> fetchCurrentUser(String userServiceUrl, String token) throws IOException, InterruptedException
	{
		HttpRequest request = buildRequest(userServiceUrl, token);
		return httpClient.send(request, HttpResponse.BodyHandlers.ofString());
	}
	
}
