package sudoku.gameServer.controller;

import java.util.List;
import java.util.Map;
import java.util.HashMap;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import sudoku.gameServer.Game;
import sudoku.gameServer.GameStore;
import sudoku.gameServer.Play;


@RestController
public class GridController {
    private final GameStore store;
    public GridController(GameStore store) { this.store = store; }


	@PostMapping("/internal/games")
    public Map<String, Object> create(
			@RequestBody Map<String, Object> rqBody) {
		String		level = rqBody.get("level").toString();
		int			numPlayers = ((Number) rqBody.get("numPlayers")).intValue();
		List<?> playerIds = (List<?>) rqBody.get("playerIds");
		String[] players = playerIds.toArray(String[]::new);
		Game g = new Game(level, numPlayers, players);
        store.save(g);
        return Map.of("grid", g.GetOriginalGrid(), "gameId", g.GetGameId());
    }

	@GetMapping("/internal/games/{id}/{playerId}")
	public Map<String, Object> getGame(@PathVariable String id, @PathVariable String playerId) {
		Game game = store.get(id);
		if (game == null) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Game not found");
		}
		Play p = game.GetPlays().get(playerId);
		if (p == null) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Game not found");
		}
		return Map.of("grid", p.GetGrid(), "mistakes", p.GetMistakes(), "finished", p.IsFinished());
	}

	@GetMapping("/internal/games/{id}/progress")
	public Map<String, Object> getMatchProgress(@PathVariable String id) {
		Game game = store.get(id);
		if (game == null) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Game not found");
		}
		Map<String, Object> pl = new HashMap<>();
		for (int i = 0; i < game.GetNumPlayers(); i++) {
			Play p = game.GetPlays().get(game.GetPlayerId(i));
			pl.put(game.GetPlayerId(i), Map.of("clues", p.GetClueCount(), "mistakes", p.GetMistakes()));
		}
		return pl;
	}

	@PostMapping("/internal/games/{id}/leave")
	public Map<String, Object> leave(
			@PathVariable String id,
			@RequestBody Map<String, Object> rqBody) {
		Game game = store.get(id);
		if (game == null) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Game not found");
		}
		String player = (String) rqBody.get("playerId");
		int n = game.RemovePlay(player);
		if (n == 0)
			store.remove(game);
		return Map.of(player, "left");
	}

	@GetMapping("/internal/games/{id}/ranking")
	public Map<String, Object> getMatchRank(@PathVariable String id) {
		Game game = store.get(id);
		if (game == null) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Game not found");
		}
		if (!game.IsFinished())
			return Map.of(id, "game not finished");
		return Map.of("rank", game.GetRank(), "scores", game.GetScores());
	}

	@PostMapping("/internal/games/{id}/moves")
	public Map<String, Object> moves(
			@PathVariable String id,
			@RequestBody Map<String, Object> rqBody) {
		Game game = store.get(id);
		if (game == null) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Game not found");
		}
		int row = ((Number) rqBody.get("row")).intValue();
		int column = ((Number) rqBody.get("column")).intValue();
		int value = ((Number) rqBody.get("val")).intValue();
		String player = (String) rqBody.get("playerId");
		Play p = game.GetPlays().get(player);
		if (p == null) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Game not found");
		}
		// boolean valid = game.Solution[row][column] == value;
		// if (!valid) {
		// 	p.GetMistakes() += 1; 
		// } else {
		// 	p.IncrementClues(row, column, value);
		// 	if (p.IsFinished())
		// 		game.CalculWinner();
		// }
		boolean valid = game.SetMove(player, row, column, value);
		return Map.of("valid", valid, "mistakes", p.GetMistakes(), "grid", p.GetGrid(), "finished", p.IsFinished(), "winnerId", game.GetRank()[0]);
	}
}