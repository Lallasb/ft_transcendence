package sudoku.gameServer.controller;

import java.util.List;
import java.util.Map;
import java.util.ArrayList;
import java.util.HashMap;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import sudoku.gameServer.dto.request.*;
import sudoku.gameServer.dto.response.*;
import sudoku.gameServer.model.Game;
import sudoku.gameServer.model.Play;
import sudoku.gameServer.repository.GameStore;


@RestController
public class GridController {
    private final GameStore store;
    public GridController(GameStore store) { this.store = store; }


	@PostMapping("/internal/games")
	public CreateGameResponse create(
			@RequestBody CreateGameRequest rqBody) {
		String		level = rqBody.level();
		int			numPlayers = rqBody.numPlayers();
		String[] players = rqBody.playerIds();
		Game g = new Game(level, numPlayers, players);
        store.save(g);
		CreateGameResponse r = new CreateGameResponse(g.getOriginalGrid(), g.getGameId());
		return r;
    }

	@GetMapping("/internal/games/{id}/{playerId}")
	public PlayerGameResponse getGame(@PathVariable String id, @PathVariable String playerId) {
		Game game = store.get(id);
		if (game == null) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Game not found");
		}
		Play p = game.getPlayers().get(playerId);
		if (p == null) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Game not found");
		}
		PlayerGameResponse r = new PlayerGameResponse(p.GetGrid(), p.GetMistakes(), p.IsFinished());
		return r;
	}

	@GetMapping("/internal/games/{id}/progress")
	public ProgressResponse getMatchProgress(@PathVariable String id) {
		Game game = store.get(id);
		if (game == null) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Game not found");
		}
		List<PlayerProgress> pl = new ArrayList<>();
		for (int i = 0; i < game.getNumPlayers(); i++) {
			Play play = game.getPlayers().get(game.GetPlayerId(i));
			PlayerProgress p = new PlayerProgress(game.GetPlayerId(i), play.GetClueCount(), play.GetMistakes());
			pl.add(p);
		}
		ProgressResponse r = new ProgressResponse(pl);
		return r;
	}

	@PostMapping("/internal/games/{id}/leave")
	public Map<String, Object> leave(
			@PathVariable String id,
			@RequestBody LeaveRequest rqBody) {
		Game game = store.get(id);
		if (game == null) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Game not found");
		}
		String player = rqBody.playerId();
		int n = game.RemovePlay(player);
		if (n == 0)
			store.remove(game);
		return Map.of(player, "left");
	}

	@GetMapping("/internal/games/{id}/ranking")
	public RankingResponse getMatchRank(@PathVariable String id) {
		Game game = store.get(id);
		if (game == null) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Game not found");
		}
		if (!game.isFinished())
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Rank not found");
		RankingResponse response = new RankingResponse(game.getRank(), game.getScores());
		return response;
	}

	@PostMapping("/internal/games/{id}/moves")
	public MoveResponse moves(
			@PathVariable String id,
			@RequestBody MoveRequest rqBody) {
		Game game = store.get(id);
		if (game == null) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Game not found");
		}
		int row = rqBody.row();
		int column = rqBody.column();
		int value = rqBody.val();
		String player = rqBody.playerId();
		Play p = game.getPlayers().get(player);
		if (p == null) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Game not found");
		}
		boolean valid = game.SetMove(player, row, column, value);
		MoveResponse response = new MoveResponse(valid, p.GetMistakes(), p.GetGrid(), p.IsFinished(), p.IsAWin(), game.getRank()[0]);
		return response;
	}
}