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

	public HttpRequest buildCookieRequest(String userServiceUrl, String cookieHeader)
	{
		HttpRequest.Builder builder = HttpRequest.newBuilder()
										.uri(URI.create(userServiceUrl + "/internal/auth/ws-identity"))
										.GET();
		if (cookieHeader != null && !cookieHeader.isBlank())
			builder.header("cookie", cookieHeader);

		return builder.build();
	}
	
	public HttpResponse<String> fetchWsIdentity(String userServiceUrl, String cookieHeader) throws IOException, InterruptedException
	{
		HttpRequest request = buildCookieRequest(userServiceUrl, cookieHeader);
		return httpClient.send(request, HttpResponse.BodyHandlers.ofString());
	}
}
