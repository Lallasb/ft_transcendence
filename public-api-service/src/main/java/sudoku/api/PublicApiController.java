
package sudoku.api;

import org.springframework.http.HttpEntity;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.client.HttpStatusCodeException;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;

import java.util.Map;

@RestController
@RequestMapping("/api/games")
public class PublicApiController {

    private final RestTemplate restTemplate = new RestTemplate();

    private final String GAME_SERVICE_URL =
            "http://game-server:8080/internal/games";

    @Operation(summary = "Get all games")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Games retrieved successfully"),
        @ApiResponse(responseCode = "401", description = "Missing or invalid API key"),
        @ApiResponse(responseCode = "429", description = "Rate limit exceeded"),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @GetMapping
    public Map<?, ?> getAllGames() {
        return restTemplate.getForObject(
                GAME_SERVICE_URL, Map.class);
    }

    @Operation(summary = "Get a game by ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Game retrieved successfully"),
        @ApiResponse(responseCode = "401", description = "Missing or invalid API key"),
        @ApiResponse(responseCode = "404", description = "Game not found"),
        @ApiResponse(responseCode = "429", description = "Rate limit exceeded"),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @GetMapping("/{id}")
    public String getGameById(@PathVariable int id) {
        return restTemplate.getForObject(
                GAME_SERVICE_URL + "/" + id, String.class);
    }

    @Operation(summary = "Create a game")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Game created successfully"),
        @ApiResponse(responseCode = "400", description = "Invalid request"),
        @ApiResponse(responseCode = "401", description = "Missing or invalid API key"),
        @ApiResponse(responseCode = "429", description = "Rate limit exceeded"),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @PostMapping
    public ResponseEntity<String> createGame(
            @RequestBody GameRequest request) {

        ResponseEntity<String> response =
                restTemplate.postForEntity(
                        GAME_SERVICE_URL,
                        request,
                        String.class);

        return ResponseEntity
                .status(response.getStatusCode())
                .body(response.getBody());
    }

	@Operation(summary = "moves")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Cell checked successfully"),
        @ApiResponse(responseCode = "400", description = "Invalid request"),
        @ApiResponse(responseCode = "401", description = "Missing or invalid API key"),
        @ApiResponse(responseCode = "429", description = "Rate limit exceeded"),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
	@PostMapping("/{id}/moves")
	public ResponseEntity<String> moves(@PathVariable String id, @RequestBody Map<String, Object> request) 
    {
		ResponseEntity<String> response = restTemplate.postForEntity(
				GAME_SERVICE_URL + "/" + id + "/moves",
				request,
				String.class);

		return ResponseEntity.status(response.getStatusCode()).body(response.getBody());
	}

    @Operation(summary = "Update a game by ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Game updated successfully"),
        @ApiResponse(responseCode = "400", description = "Invalid request"),
        @ApiResponse(responseCode = "401", description = "Missing or invalid API key"),
        @ApiResponse(responseCode = "404", description = "Game not found"),
        @ApiResponse(responseCode = "429", description = "Rate limit exceeded"),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @PutMapping("/{id}")
    public ResponseEntity<String> updateGame(
            @PathVariable int id,
            @RequestBody GameRequest request) {

        ResponseEntity<String> response =
                restTemplate.exchange(
                        GAME_SERVICE_URL + "/" + id,
                        org.springframework.http.HttpMethod.PUT,
                        new HttpEntity<>(request),
                        String.class);

        return ResponseEntity
                .status(response.getStatusCode())
                .body(response.getBody());
    }

    @Operation(summary = "Delete a game by ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Game deleted successfully"),
        @ApiResponse(responseCode = "401", description = "Missing or invalid API key"),
        @ApiResponse(responseCode = "404", description = "Game not found"),
        @ApiResponse(responseCode = "429", description = "Rate limit exceeded"),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteGame(
            @PathVariable int id) {

        ResponseEntity<String> response =
                restTemplate.exchange(
                        GAME_SERVICE_URL + "/" + id,
                        org.springframework.http.HttpMethod.DELETE,
                        HttpEntity.EMPTY,
                        String.class);

        return ResponseEntity
                .status(response.getStatusCode())
                .body(response.getBody());
    }

    @ExceptionHandler(HttpStatusCodeException.class)
    public ResponseEntity<String> handleGameServiceError(
            HttpStatusCodeException ex) {

        return ResponseEntity
                .status(ex.getStatusCode())
                .body(ex.getResponseBodyAsString());
    }
}
