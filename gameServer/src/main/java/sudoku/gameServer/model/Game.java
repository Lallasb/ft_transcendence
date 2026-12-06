package sudoku.gameServer.model;

import java.time.Duration;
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
	boolean					finished;

	// public getters
	// public int[][]				GetOriginalGrid() {
	// 	return OriginalGrid;
	// }
	// public String				GetGameId() {
	// 	return gameId;
	// }
	// public int					GetNumPlayers() {
	// 	return NumPlayers;
	// }
	// public Map<String, Play>	GetPlays() {
	// 	return Players;
	// }
	public String				GetPlayerId(int i) {
		if (i >= NumPlayers)
			return null;
		return playerIds[i];
	}
	// public boolean				IsFinished() {
	// 	return finished;
	// }
	// public String[]				GetRank() {
	// 	return Rank;
	// }
	public long					GetScore(String playerId) {
		Play p = Players.get(playerId);
		if (p == null || !p.IsFinished())
			return 0;
		return p.GetScore();
	}
	// public long[]				GetScores() {
	// 	return Scores;
	// }
	// public int					GetLevel() {
	// 	return level;
	// }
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

	public boolean			SetMove(String player, int row, int col, int val) {
		if (val == 0)
			return true;
		boolean	valid = val == Solution[row][col];
		Play p = Players.get(player);
		p.SetMove(row, col, val, valid);
		if (p.IsFinished() && p.IsAWin())
			CalculWinner();
		return valid;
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
	void					CalculWinner() {
		finished = true;
		if (NumPlayers == 1)
			return ;
		long[]	scores = new long[NumPlayers];
		int[]	ranking = new int[NumPlayers];
		for (int i = 0; i < NumPlayers; i++) {
			ranking[i] = i;
			scores[i] = Players.get(playerIds[i]).CalcScore();
		}
		if (NumPlayers > 1 && scores[0] < scores[1])
			ranking[0] = 1;ranking[1] = 0;
		if (NumPlayers == 2 && scores[1] < scores[2]) {
			ranking[1] = 2;ranking[2] = 1;
			if (scores[0] < scores[1])
				ranking[0] = 1;ranking[1] = 0;
		}
		scores = new long[NumPlayers];
		for (int i = 0; i < NumPlayers; i++) {
			Rank[i] = playerIds[ranking[i]];
			Scores[i] = scores[ranking[i]];
		}
	} 					
	void 					RemovePlayer(int i) {
		String[] newArr = new String[NumPlayers - 1];
		System.arraycopy(playerIds, 0, newArr, 0, i);
		System.arraycopy(playerIds, i + 1, newArr, i, NumPlayers - i - 1);
		playerIds = newArr;
	}
	public int 					RemovePlay(String player) {
		int n = PlayerIndex(player);
		if (n >= 0) {
			Players.remove(player);
			RemovePlayer(n);
			NumPlayers -= 1;
		}
		return NumPlayers;
	}
	public Game(String level, int numPlayers, String[] players) {
		this.level = LevelToInt(level);
		SudokuGrid g = new SudokuGrid(this.level);
		NumPlayers = numPlayers;
		OriginalGrid = g.GetGrid();
		playerIds = players.clone();
		for(int j = 0; j < NumPlayers; j++) {
			Play p = new Play(OriginalGrid, g.GetClueCount(), playerIds[j]);
			p.level = LevelToInt(level);
			Players.put(playerIds[j], p);
		}
		Solution = g.GetSolution();
		Rank = new String[]{""};
        gameId = UUID.randomUUID().toString();
		finished = false;
	}
	Game() {
		SudokuGrid g = new SudokuGrid(1);
		OriginalGrid = g.GetGrid();
		Solution = g.GetSolution();
        gameId = UUID.randomUUID().toString();
	}
}