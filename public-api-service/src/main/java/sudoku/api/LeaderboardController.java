package sudoku.api;

import sudoku.api.PublicApiController;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;
import jakarta.servlet.http.HttpServletRequest;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;

@RestController 
@RequestMapping ("/api/leaderboard")
public class LeaderboardController 
{
	private final String USER_URL = "http://user-service:8080/internal/auth/users";
	private static final String LEADERBOARD_URL = "http://game-server:8080/internal/leaderboard";
	private final RestClient restClient = RestClient.create();

	public void checkPlayer(String id, HttpServletRequest http)
    {
        // if (http.getHeader("X-From-Site") != null)
        //     throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Only a guest can play here");
        if (id == null || !id.matches("[1-9][0-9]{0,17}"))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Player not found");
        try {
            restClient.get()
                      .uri(USER_URL + "/{id}", id)
                      .retrieve()
                      .toBodilessEntity();
        } catch (HttpClientErrorException.NotFound e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Player not found");
        }
	}

	@GetMapping ("/{id}")
	public ResponseEntity<String> getLeaderboard(@RequestParam(defaultValue = "10") int size, @PathVariable String id, HttpServletRequest http)
	{
		checkPlayer(id, http);
		return restClient.get()
						.uri(LEADERBOARD_URL + "?limit={size}", size)
						.retrieve()
						.toEntity(String.class);
	}
}
