package sudoku.gameServer.service;

import java.util.ArrayList;

import org.springframework.http.HttpStatus;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import sudoku.gameServer.model.Game;
import sudoku.gameServer.model.Play;
import sudoku.gameServer.repository.GameStore;
import sudoku.gameServer.dto.response.*;
import sudoku.gameServer.exception.*;

/*
Looking up the game in the store
	Service

"Game not found" / "player not found" checks
	Service throws a domain exception; a global handler turns it into a 404

"If no players are left, remove the game"
	Service (business rule)

"If the game isn't finished, don't give the ranking"
	Service (business rule)

Looping over players to build the progress summary
	Service
    
Deciding who the winner is after a move
	Service

Building the response Map
	Controller (via typed response objects)

GameStore itself
	Repository layer

*/

@Service 
public class GameService {
    private final GameStore     store;
    private final StatsService  statsService;
    public GameService(GameStore store, StatsService  statsService) { 
        this.store = store;
        this.statsService = statsService;
    }

	private Game findGame(String gameId) {
		Game game = store.get(gameId);
		if (game == null)
			throw new GameNotFoundException("Game " + gameId + " not found");
		return game;
	}
	private Play findPlay(Game game, String playerId) {
		Play p = game.getPlayers().get(playerId);
		if (p == null)
			throw new PlayerNotInGameException("Player " + playerId + " not in game");
		return p;
	}

	public CreateGameResponse	createGame(String level, int numPlayers, String[] players) {
		Game g = new Game(level, numPlayers, players);
        store.save(g);
		return new CreateGameResponse(g.getOriginalGrid(), g.getGameId());
	}

	public PlayerGameResponse	getPlayerGame(String gameId, String playerId) {
		Game game = findGame(gameId);
		Play p = findPlay(game, playerId);
		return new PlayerGameResponse(p.GetGrid(), p.GetMistakes(), p.IsFinished());
	}

	public ProgressResponse		getGameProgress(String gameId) {
		Game game = findGame(gameId);
		List<PlayerProgress> pl = new ArrayList<>();
		for (int i = 0; i < game.getNumPlayers(); i++) {
			Play play = game.getPlayers().get(game.GetPlayerId(i));
			PlayerProgress p = new PlayerProgress(game.GetPlayerId(i), play.GetClueCount(), play.GetMistakes());
			pl.add(p);
		}
		ProgressResponse r = new ProgressResponse(pl);
		return r;
	}

	public PlayerLeavesResponse	leaveGame(String gameId, String playerId) {
		Game game = findGame(gameId);
		findPlay(game, playerId);
		int n = game.RemovePlay(playerId);
		boolean pl = true;
		boolean gm = false;
		if (n == 0) {
			store.remove(game);
			gm = true;
		}
		return new PlayerLeavesResponse(pl, gm);
	}

	public RankingResponse	getRank(String gameId) {
		Game game = findGame(gameId);
		RankingResponse response = new RankingResponse(game.isFinished(), game.getRank(), game.getScores());
		return response;
	}

    public MoveResponse		playMove(String gameId, int row, int column, int value, String player) {
        Game game = findGame(gameId);
		boolean wasFinished = game.isFinished();
		Play p = findPlay(game, player);
		boolean valid = game.SetMove(player, row, column, value);
        MoveResponse response = new MoveResponse(valid, p.GetMistakes(), p.GetGrid(), game.isFinished(), p.IsAWin(), game.getRank()[0]);
        if (!wasFinished && game.isFinished() && !game.isGuest())
            statsService.saveMatch(game);
		return response;
    }
}
