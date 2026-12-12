package sudoku.api.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClient;

import sudoku.api.security.LoginGuard;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;


@RestController 
@RequestMapping ("/api/leaderboard")
public class LeaderboardController 
{
	private static final String LEADERBOARD_URL = "http://game-server:8080/internal/leaderboard";
	private final RestClient restClient = RestClient.create();

	@GetMapping
	public ResponseEntity<String> getLeaderboard(@RequestParam(defaultValue = "10") int size,
												 @RequestHeader(value = "Cookie", required = false) String cookie)
	{
		LoginGuard.requireLogin(cookie);
		return restClient.get()
						.uri(LEADERBOARD_URL + "?limit={size}", size)
						.retrieve()
						.toEntity(String.class);
	}
}
