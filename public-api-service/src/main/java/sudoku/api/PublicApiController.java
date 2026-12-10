
package sudoku.api;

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
import jakarta.servlet.http.HttpServletRequest;

import java.util.Map;


@RestController
@RequestMapping("/api/games")
@ApiResponses(value = { @ApiResponse(responseCode = "401", description = "Missing or invalid API key"),
                        @ApiResponse(responseCode = "429", description = "Rate limit exceeded"),
                        @ApiResponse(responseCode = "500", description = "Internal server error")})

public class PublicApiController 
{
    public record GameRequest(String level, int numPlayers, String[] playerIds) {}
    public record MoveRequest(int row, int column, int val, String playerId) {}

    private final RestClient restClient = RestClient.create();
    private final String GAME_SERVICE_URL = "http://game-server:8080/internal/games";
    private final String USER_URL = "http://user-service:8080/internal/auth/users";

    private void checkPlayer(String id, HttpServletRequest http)
    {
        if ("0".equals(id))
            return ;
        if (http.getHeader("X-From-Site") != null)
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Only a guest can play here");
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


    // -------------------------------------------------Create a game-------------------------------------------
    
    @Operation(summary = "Create a game")
    @ApiResponses(value = { @ApiResponse(responseCode = "200", description = "Game created successfully"),
                            @ApiResponse(responseCode = "400", description = "Invalid request")})
                            
    @PostMapping
    public ResponseEntity<String> createGame(@RequestBody GameRequest request, HttpServletRequest http) 
    {
        if (request.playerIds() != null)
            for (String id : request.playerIds())
                checkPlayer(id, http);
        return restClient.post()
                        .uri(GAME_SERVICE_URL)
                        .contentType(MediaType.APPLICATION_JSON)
                        .body(request)
                        .retrieve()
                        .toEntity(String.class);
    }


    // -------------------------------------------------Get the ranking of a game-------------------------------------------

    @Operation(summary = "Get the ranking of a game")
    @ApiResponses(value = { @ApiResponse(responseCode = "200", description = "Ranking retrieved successfully"),
                            @ApiResponse(responseCode = "404", description = "Game not found")})

    @GetMapping("/{id}/ranking")
    public ResponseEntity<String> getRanking(@PathVariable String id) 
    {
        return restClient.get()
                        .uri(GAME_SERVICE_URL + "/{id}/ranking", id)
                        .retrieve()
                        .toEntity(String.class);
    }


    // -------------------------------------------------Get players progress in a game-------------------------------------------

    @Operation(summary = "Get players progress in a game")
    @ApiResponses(value = { @ApiResponse(responseCode = "200", description = "Progress retrieved successfully"),
                            @ApiResponse(responseCode = "404", description = "Game not found")})

    @GetMapping("/{id}")
    public ResponseEntity<String> getGameById(@PathVariable String id) 
    {
        return restClient.get()
                        .uri(GAME_SERVICE_URL + "/{id}/progress", id)
                        .retrieve()
                        .toEntity(String.class);
    }


    // -------------------------------------------------Play a move (set a cell value-------------------------------------------

	@Operation(summary = "Play a move (set a cell value)")
    @ApiResponses(value = { @ApiResponse(responseCode = "200", description = "Cell checked successfully"),
                            @ApiResponse(responseCode = "400", description = "Invalid request")})

	@PutMapping("/{id}/moves")
	public ResponseEntity<String> moves(@PathVariable String id, @RequestBody MoveRequest request, HttpServletRequest http) 
    {
        checkPlayer(request.playerId(), http);
        return restClient.post()
                        .uri(GAME_SERVICE_URL + "/{id}/moves", id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .body(request)
                        .retrieve()
                        .toEntity(String.class);
	}

    
    // -------------------------------------------------Leave a game (remove a player)-------------------------------------------
    
    @Operation(summary = "Leave a game (remove a player)")
    @ApiResponses(value = { @ApiResponse(responseCode = "200", description = "Player left the game"),
                            @ApiResponse(responseCode = "404", description = "Game not found")})

    @DeleteMapping("/{id}")
    public ResponseEntity<String> leaveGame( @PathVariable String id, @RequestParam(defaultValue = "0") String playerId, HttpServletRequest http) 
    {
        checkPlayer(playerId, http);
        return restClient.post()
                        .uri(GAME_SERVICE_URL + "/{id}/leave", id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .body(Map.of("playerId", playerId))
                        .retrieve()
                        .toEntity(String.class);
    }

    
    // @Operation(summary = "Update a game by ID")
    // @ApiResponses(value = { @ApiResponse(responseCode = "200", description = "Game updated successfully"),
    //                         @ApiResponse(responseCode = "400", description = "Invalid request"),
    //                         @ApiResponse(responseCode = "404", description = "Game not found")})
    // @PutMapping("/{id}")
    // public ResponseEntity<String> updateGame(@PathVariable int id, @RequestBody GameRequest request) 
    // {
    //     return restClient.put()
    //                     .uri(GAME_SERVICE_URL + "/{id}", id)
    //                     .contentType(MediaType.APPLICATION_JSON)
    //                     .body(request)
    //                     .retrieve()
    //                     .toEntity(String.class);
    // }
}
