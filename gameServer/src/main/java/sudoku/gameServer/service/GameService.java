package sudoku.gameServer.service;

import org.springframework.http.HttpStatus;
// import org.springframework.http.HttpStatus;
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

    public  MoveResponse playMove(String gameId, int row, int column, int value, String player) {
        Game game = store.get(gameId);
		if (game == null)
			throw new GameNotFoundException("Game " + gameId + " not found");
		Play p = game.getPlayers().get(player);
		if (p == null)
			throw new PlayerNotInGameException("Player " + player + " not in game");
		boolean valid = game.SetMove(player, row, column, value);
        MoveResponse response = new MoveResponse(valid, p.GetMistakes(), p.GetGrid(), p.IsFinished(), p.IsAWin(), game.getRank()[0]);
        if (game.isFinished() && !game.isGuest())
            statsService.saveMatch(game);
		return response;
    }
}
