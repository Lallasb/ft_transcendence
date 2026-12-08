package sudoku.gameServer.service;

import java.util.ArrayList;

import java.util.List;
import org.springframework.stereotype.Service;

import sudoku.gameServer.model.Game;
import sudoku.gameServer.model.Play;
import sudoku.gameServer.repository.GameStore;
import sudoku.gameServer.dto.response.*;
import sudoku.gameServer.exception.*;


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

	public PlayerGameResponse	getPlayerGame(String playerId) {
		Game game = store.playersGame(playerId);
		if (game == null)
			throw new GameNotFoundException("Game for player " + playerId + " not found");
		Play p = findPlay(game, playerId);
		return new PlayerGameResponse(game.getGameId(), game.getLevel(), game.getOriginalGrid(), p.GetGrid(),
		p.GetMistakes(), p.getTime().toSeconds(), game.getPlayerIds());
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

	public RankingResponse	getRank(String gameId) {
		Game game = findGame(gameId);
		RankingResponse response = new RankingResponse(game.isFinished(), game.getRank(), game.getScores());
		return response;
	}

	public MoveResponse playMove(String gameId, int row, int column, int value, String player) {
		Game game = findGame(gameId);
		Play p = findPlay(game, player);
		synchronized (game) {
			boolean valid = game.SetMove(player, row, column, value);
			MoveResponse response = new MoveResponse(valid, p.GetMistakes(), p.GetGrid(),
					game.isFinished(), p.IsAWin(), game.GetWinnerId());
			finishIfOver(game);
			return response;
		}
	}

	public PlayerLeavesResponse leaveGame(String gameId, String playerId) {
		Game game = findGame(gameId);
		findPlay(game, playerId);
		synchronized (game) {
			game.RemovePlay(playerId);
			PlayerLeavesResponse r = new PlayerLeavesResponse(game.isFinished(), game.GetWinnerId());
			finishIfOver(game);
			return r;
		}
	}

	private void finishIfOver(Game game) {
		if (!game.isFinished() || game.isRecorded())
			return;
		game.setRecorded(true);
		if (!game.isGuest())
			statsService.saveMatch(game);
		store.remove(game);
	}
}
