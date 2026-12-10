package sudoku.gameServer.controller;

import org.springframework.web.bind.annotation.*;

import sudoku.gameServer.dto.request.*;
import sudoku.gameServer.dto.response.*;
import sudoku.gameServer.service.GameService;


@RestController
public class GridController {
	private final GameService gameService;
    public GridController(GameService gameService) { this.gameService = gameService; }

	@PostMapping("/internal/games")
	public CreateGameResponse create(
			@RequestBody CreateGameRequest rqBody) {
		return gameService.createGame(rqBody.level(),
					rqBody.numPlayers(), rqBody.playerIds());
    }

	@GetMapping("/internal/players/{playerId}/active-game")
	public PlayerGameResponse getGame(@PathVariable String playerId) {
		return gameService.getPlayerGame(playerId);
	}

	@GetMapping("/internal/games/{id}/progress")
	public ProgressResponse getMatchProgress(@PathVariable String id) {
		return gameService.getGameProgress(id);
	}

	@PostMapping("/internal/games/{id}/leave")
	public PlayerLeavesResponse leave(
			@PathVariable String id,
			@RequestBody LeaveRequest rqBody) {
		String player = rqBody.playerId();
		return gameService.leaveGame(id, player);
	}

	@GetMapping("/internal/games/{id}/ranking")
	public RankingResponse getMatchRank(@PathVariable String id) {
		return gameService.getRank(id);
	}

	@PostMapping("/internal/games/{id}/moves")
	public MoveResponse moves(
			@PathVariable String id,
			@RequestBody MoveRequest rqBody) {
		gameService.validateMove(rqBody);
		return gameService.playMove(id, rqBody.row(), 
			rqBody.column(), rqBody.val(), rqBody.playerId());
	}
}