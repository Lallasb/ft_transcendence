package sudoku.api.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClient;

import sudoku.api.security.LoginGuard;

@RestController 
@RequestMapping ("/api/players")
public class PlayerStatsController 
{
	private final RestClient restClient = RestClient.create();
	private static final String playerStatsUrl = "http://game-server:8080/internal/players";
	
	@GetMapping ("/{playerId}/stats")
	public ResponseEntity<String> getPlayerStats(@PathVariable String playerId,
												 @RequestHeader(value = "Cookie", required = false) String cookie,
												 @RequestHeader(value = "X-From-Site", required = false) String fromSite)
	{
		if (fromSite != null)
			LoginGuard.requireLogin(cookie);
		return restClient.get()
						 .uri(playerStatsUrl + "/{playerId}/stats", playerId)
						 .retrieve()
						 .toEntity(String.class);
	}
}
