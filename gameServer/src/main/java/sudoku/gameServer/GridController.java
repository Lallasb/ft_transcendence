package sudoku.gameServer;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;


import java.util.HashMap;

@RestController
public class GridController {
    private final GameStore store;
    public GridController(GameStore store) { this.store = store; }

    @PostMapping("/internal/games")
    public Map<String, Object> create(
		// @PathVariable String id,
			@RequestBody Map<String, Object> rqBody) {
		if (rqBody.get("level") == null)
			return Map.of("grid", 0);
		String		level = rqBody.get("level").toString();
		int			numPlayers = ((Number) rqBody.get("numPlayers")).intValue();
		// String[] players = (String[]) rqBody.get("playerIds");
		List<?> playerIds = (List<?>) rqBody.get("playerIds");
		String[] players = playerIds.toArray(String[]::new);
		// halima
		Game g = new Game(level, numPlayers, players);
        store.save(g);
        return Map.of("grid", g.OriginalGrid, "gameId", g.gameId);
		// return Map.of("grid", level);
    }

	@PostMapping("/internal/games/{id}/checkcell")
	public Map<String, Object> checkCell(
			@PathVariable String id,
			@RequestBody Map<String, Object> rqBody) {

		Game game = store.get(id);
		int row = ((Number) rqBody.get("row")).intValue();
		int column = ((Number) rqBody.get("column")).intValue();
		int value = ((Number) rqBody.get("val")).intValue();
		String player = (String) rqBody.get("playerId");
		if (game == null) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Game not found");
		}
		Play p = game.Players.get(player);
		if (player == null) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Game not found");
		}
		boolean valid = game.Solution[row][column] == value;
		if (!valid) {
			p.mistakes += 1; 
		} else {
			if (p.Grid[row][column] == 0) {
				p.Grid[row][column] = value;
				p.Clues += 1;
			}
		}
		boolean finished = (p.Clues == 81);
		return Map.of("valid", valid, "mistakes", p.mistakes, "grid", p.Grid, "finished", finished, "score", p.score);
	}

	@PostMapping("/internal/games/{id}/moves")
	public Map<String, Object> moves(
			@PathVariable String id,
			@RequestBody Map<String, Object> rqBody) {
		Game game = store.get(id);
		int row = ((Number) rqBody.get("row")).intValue();
		int column = ((Number) rqBody.get("column")).intValue();
		int value = ((Number) rqBody.get("val")).intValue();
		String player = (String) rqBody.get("playerId");
		if (game == null) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Game not found");
		}
		Play p = game.Players.get(player);
		if (player == null) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Game not found");
		}
		boolean valid = game.Solution[row][column] == value;
		if (!valid) {
			p.mistakes += 1; 
		} else {
			if (p.Grid[row][column] == 0) {
				p.Grid[row][column] = value;
				p.Clues += 1;
			}
		}
		boolean finished = (p.Clues == 81);
		if (finished)
			p.endTime = Instant.now();
		return Map.of("valid", valid, "mistakes", p.mistakes, "grid", p.Grid, "finished", finished, "winnerId", p.PlayerId);
	}
}