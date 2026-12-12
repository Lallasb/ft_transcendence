package sudoku.api.security;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

public final class LoginGuard
{
	private static final RestClient restClient = RestClient.create();
	private static final String ME_URL = "http://user-service:8080/internal/auth/me";

	private LoginGuard() {}

	public static void requireLogin(String cookie)
	{
		if (cookie == null || !cookie.contains("jwt-token="))
			throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Login required");
		try {
			restClient.get()
					  .uri(ME_URL)
					  .header(HttpHeaders.COOKIE, cookie)
					  .retrieve()
					  .toBodilessEntity();
		} catch (HttpClientErrorException e) {
			throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Login required");
		}
	}
}