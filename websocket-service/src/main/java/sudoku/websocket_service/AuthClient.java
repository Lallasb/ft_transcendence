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
										.uri(URI.create(userServiceUrl + "/internal/auth/me"))
										.GET();
		if (cookieHeader != null && !cookieHeader.isBlank())
			builder.header("COOKIE", cookieHeader);
		System.out.println("00000000000000000000000000000000000000000000000000000000000"+cookieHeader);

		return builder.build();
	}
	
	public HttpResponse<String> fetchWsUser(String userServiceUrl, String cookieHeader) throws IOException, InterruptedException
	{
		HttpRequest request = buildCookieRequest(userServiceUrl, cookieHeader);
		return httpClient.send(request, HttpResponse.BodyHandlers.ofString());
	}
}
