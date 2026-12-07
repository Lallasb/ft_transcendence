
package sudoku.api;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;

import java.util.Map;


@RestController
@RequestMapping("/api/games")
@ApiResponses(value = { @ApiResponse(responseCode = "401", description = "Missing or invalid API key"),
                        @ApiResponse(responseCode = "429", description = "Rate limit exceeded"),
                        @ApiResponse(responseCode = "500", description = "Internal server error")})
public class PublicApiController 
{
    public record GameRequest(String level, int numPlayers, String[] playerIds) {}

    private final RestClient restClient = RestClient.create();
    private final String GAME_SERVICE_URL = "http://game-server:8080/internal/games";

    @Operation(summary = "Get all games")
    @ApiResponses(value = {
                @ApiResponse(responseCode = "200", description = "Games retrieved successfully")})
    @GetMapping
    public Map<?, ?> getAllGames() 
    {
        return restClient.get()
                        .uri(GAME_SERVICE_URL)
                        .retrieve()
                        .body(Map.class);
    }

    @Operation(summary = "Get a game by ID")
    @ApiResponses(value = { @ApiResponse(responseCode = "200", description = "Game retrieved successfully"),
                            @ApiResponse(responseCode = "404", description = "Game not found")})
    @GetMapping("/{id}")
    public String getGameById(@PathVariable int id) {
        return restClient.get()
                        .uri(GAME_SERVICE_URL + "/{id}", id)
                        .retrieve()
                        .body(String.class);
    }

    @Operation(summary = "Create a game")
    @ApiResponses(value = { @ApiResponse(responseCode = "201", description = "Game created successfully"),
                            @ApiResponse(responseCode = "400", description = "Invalid request")})
    @PostMapping
    public ResponseEntity<String> createGame(@RequestBody GameRequest request) 
    {
        return restClient.post()
                        .uri(GAME_SERVICE_URL)
                        .contentType(MediaType.APPLICATION_JSON)
                        .body(request)
                        .retrieve()
                        .toEntity(String.class);
    }

	@Operation(summary = "moves")
    @ApiResponses(value = { @ApiResponse(responseCode = "201", description = "Cell checked successfully"),
                            @ApiResponse(responseCode = "400", description = "Invalid request")})
	@PostMapping("/{id}/moves")
	public ResponseEntity<String> moves(@PathVariable String id, @RequestBody Map<String, Object> request) 
    {
        return restClient.post()
                        .uri(GAME_SERVICE_URL + "/{id}/moves", id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .body(request)
                        .retrieve()
                        .toEntity(String.class);
	}

    @Operation(summary = "Update a game by ID")
    @ApiResponses(value = { @ApiResponse(responseCode = "200", description = "Game updated successfully"),
                            @ApiResponse(responseCode = "400", description = "Invalid request"),
                            @ApiResponse(responseCode = "404", description = "Game not found")})
    @PutMapping("/{id}")
    public ResponseEntity<String> updateGame(@PathVariable int id, @RequestBody GameRequest request) 
    {
        return restClient.put()
                        .uri(GAME_SERVICE_URL + "/{id}", id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .body(request)
                        .retrieve()
                        .toEntity(String.class);
    }

    @Operation(summary = "Delete a game by ID")
    @ApiResponses(value = { @ApiResponse(responseCode = "200", description = "Game deleted successfully"),
                            @ApiResponse(responseCode = "404", description = "Game not found")})
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteGame( @PathVariable int id) 
    {
        return restClient.delete()
                        .uri(GAME_SERVICE_URL + "/{id}", id)
                        .retrieve()
                        .toEntity(String.class);
    }

}
