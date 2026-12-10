package sudoku.websocket_service;

import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component 
public class AuthClient 
{
	private final RestClient restClient = RestClient.create();
	private final String userServiceUrl = "http://user-service:8080";
	
	public ResponseEntity<String> fetchWsUser(String cookieHeader)
	{
		return restClient.get()
						.uri(userServiceUrl + "/internal/auth/me")
						.header(HttpHeaders.COOKIE, cookieHeader)
						.retrieve()
						.toEntity(String.class);
	}
}
