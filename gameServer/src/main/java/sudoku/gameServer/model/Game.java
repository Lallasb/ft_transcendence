package sudoku.gameServer.model;

import java.time.Duration;
import java.time.Instant;
import java.util.Arrays;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

import sudoku.gameServer.generator.SudokuGrid;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter

public class Game {
	
	int[][]					OriginalGrid;
	int 					level;
	String[]				levels = {"Easy", "Medium", "Hard"};
	int[][]					Solution;
	String					gameId;
	int						NumPlayers;
	Map<String, Play>		Players = new HashMap<>();
	String[]				playerIds;
	String[]				Rank;
	long[]					Scores;
	boolean					isMatch;
	boolean					finished;
	boolean					guest;
	boolean					recorded;
	volatile Instant		lastActivity = Instant.now();


	public String				GetPlayerId(int i) {
		if (i >= NumPlayers)
			return null;
		return playerIds[i];
	}
	public boolean				IsPlayer(String playerId) {
		for (int i = 0; i < NumPlayers; i++) {
			if (playerId.equals(playerIds[i]))
				return true;
		}
		return false;
	}
	public long					GetScore(String playerId) {
		Play p = Players.get(playerId);
		if (p == null)
			return 0;
		return p.GetScore();
	}
	public Duration				getTime(String playerId) {
		Play p = Players.get(playerId);
		if (p == null || !p.IsFinished())
			return Duration.ZERO;
		return p.getTime();
	}
	public boolean				IsWinner(String playerId) {
		if (Players.get(playerId) == null)
			return false;
		if (Players.get(playerId).IsAWin())
			return true;
		return false;
	}
	public String				getLevel() {
		return levels[level - 1];
	}
	public int					GetLevel() {
		return level;
	}
	int						LastPlayerStanding() {
		int i = 0;
		while (i < NumPlayers) {
			if (!Players.get(playerIds[i]).IsFinished())
				break;
			i++;
		}
		return i;
	}

	int unfinishedCount() {
		int ct = 0;
		for (int i = 0; i < NumPlayers; i++)
			if (!Players.get(playerIds[i]).IsFinished())
				ct++;
		return ct;
	}

	void resolveAfterLoss() {
		int left = unfinishedCount();
		if (left == 1 && isMatch)
			Players.get(playerIds[LastPlayerStanding()]).DefaultWin();
		if (left <= 1)
			CalculWinner();
	}

	public boolean SetMove(String player, int row, int col, int val) {
		Play p = Players.get(player);
		lastActivity = Instant.now();
		if (finished || p.IsFinished() || val == 0)
			return false;
		boolean valid = val == Solution[row][col];
		p.SetMove(row, col, val, valid);
		if (p.IsAWin())
			CalculWinner();
		else if (p.IsFinished())
			resolveAfterLoss();
		return valid;
	}

	public boolean RemovePlay(String player) {
		Play p = Players.get(player);
		lastActivity = Instant.now();
		if (!p.IsFinished())
			p.fail();
		resolveAfterLoss();
		return finished;
	}

	int						allPlayerFinished() {
		int i = 0;
		int ct = 0;
		while (i < NumPlayers) {
			if (Players.get(playerIds[i]).IsFinished())
				ct++;
			i++;
		}
		return ct;
	}
	int						LevelToInt(String lev) {
		for (int i = 0; i < 3; i++) {
			if (lev.equals(levels[i]))
				return (i + 1);
		}
		return (0);
	}
	int						PlayerIndex(String player) {
		for (int i = 0; i < NumPlayers; i++) {
			if (player.equals(playerIds[i]))
				return i;
		}
		return -1;
	}

	void CalculWinner() {
		finished = true;
		long[] scores = new long[NumPlayers];
		Integer[] ranking = new Integer[NumPlayers];
		for (int i = 0; i < NumPlayers; i++) {
			ranking[i] = i;
			scores[i] = Players.get(playerIds[i]).CalcScore();
		}
		Arrays.sort(ranking, (a, b) -> {
			Play pa = Players.get(playerIds[a]);
			Play pb = Players.get(playerIds[b]);
			if (pa.IsAWin() != pb.IsAWin())
				return pa.IsAWin() ? -1 : 1;
			if (scores[a] != scores[b])
				return Long.compare(scores[b], scores[a]);
			return Integer.compare(pa.GetMistakes(), pb.GetMistakes());
		});
		for (int i = 0; i < NumPlayers; i++) {
			Rank[i] = playerIds[ranking[i]];
			Scores[i] = scores[ranking[i]];
		}
	}

	public String GetWinnerId() {
		if (!finished || NumPlayers == 0)
			return "";
		Play p = Players.get(Rank[0]);
		return (p != null && p.IsAWin()) ? Rank[0] : "";
	}
	public Game(String level, int numPlayers, String[] players) {
		this.level = LevelToInt(level);
		recorded = false;
		SudokuGrid g = new SudokuGrid(this.level);
		NumPlayers = numPlayers;
		OriginalGrid = g.GetGrid();
		playerIds = players.clone();
		Rank = new String[NumPlayers];
		Scores = new long[NumPlayers];
		for(int j = 0; j < NumPlayers; j++) {
			Play p = new Play(OriginalGrid, g.GetClueCount(), playerIds[j]);
			p.level = LevelToInt(level);
			Players.put(playerIds[j], p);
			Rank[j] = "";
			Scores[j] = 0;
		}
		Solution = g.GetSolution();
        gameId = UUID.randomUUID().toString();
		finished = false;
		if (NumPlayers > 1)
			isMatch = true;
		if (NumPlayers == 1 && players[0].equals("0"))
			guest = true;
		else
			guest = false;
	}
}