package sudoku.websocket_service;

import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component 
public class AuthClient 
{
	private final RestClient restClient = RestClient.create();
	
	public ResponseEntity<String> fetchWsUser(String userServiceUrl, String cookieHeader)
	{
		return restClient.get()
						.uri(userServiceUrl + "/internal/auth/me")
						.header(HttpHeaders.COOKIE, cookieHeader)
						.retrieve()
						.toEntity(String.class);
	}
}
