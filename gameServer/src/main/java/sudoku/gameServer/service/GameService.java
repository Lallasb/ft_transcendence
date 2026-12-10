package sudoku.gameServer.service;

import java.util.ArrayList;

import java.util.List;
import java.util.Set;
import java.util.HashSet;
import org.springframework.stereotype.Service;

import sudoku.gameServer.model.Game;
import sudoku.gameServer.model.Play;
import sudoku.gameServer.repository.GameStore;
import sudoku.gameServer.dto.response.*;
import sudoku.gameServer.dto.request.*;
import sudoku.gameServer.exception.*;


@Service 
public class GameService {
    private final GameStore     store;
    private final StatsService  statsService;
	private static final List<String> LEVELS = List.of("Easy", "Medium", "Hard");
	private static final int MAX_PLAYERS = 3;
	private static final String GUEST_ID = "0";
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

	public void validateMove(MoveRequest r) {
		if (r.row() == null || r.row() < 0 || r.row() > 8)
			throw new InvalidMoveException("row", "row must be between 0 and 8");
		if (r.column() == null || r.column() < 0 || r.column() > 8)
			throw new InvalidMoveException("column", "column must be between 0 and 8");
		if (r.val() == null || r.val() < 1 || r.val() > 9)
			throw new InvalidMoveException("val", "val must be between 1 and 9");
		if (r.playerId() == null || r.playerId().isBlank())
			throw new InvalidMoveException("playerId", "playerId is required");
	}

	private void validateCreateRequest(String level, int numPlayers, String[] players) {
		if (level == null || !LEVELS.contains(level))
			throw new InvalidLevelException("level must be one of " + LEVELS);
		if (numPlayers < 1 || numPlayers > MAX_PLAYERS)
			throw new InvalidPlayerCountException("numPlayers must be between 1 and " + MAX_PLAYERS);
		if (players == null || players.length != numPlayers)
			throw new InvalidPlayersException("playerIds must contain exactly " + numPlayers + " ids");
		Set<String> seen = new HashSet<>();
		for (String id : players) {
			if (id == null || id.isBlank())
				throw new InvalidPlayersException("playerIds must not contain empty ids");
			if (!seen.add(id))
				throw new InvalidPlayersException("playerIds must not contain duplicates");
			if (numPlayers > 1 && id.equals(GUEST_ID))
				throw new InvalidPlayersException("the guest id is only allowed in a solo game");
		}
	}

	public CreateGameResponse	createGame(String level, int numPlayers, String[] players) {
		validateCreateRequest(level, numPlayers, players);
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
