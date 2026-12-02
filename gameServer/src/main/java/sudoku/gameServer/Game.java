package sudoku.gameServer;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

class Game {
	
	int[][]					OriginalGrid;
	String[]				levels = {"Easy", "Medium", "Hard"};
	int[][]					Solution;
	String					gameId;
	int						NumPlayers;
	Map<String, Play>		Players = new HashMap<>();
	String[]				playerIds;
	String[]				Rank;
	int[]					Scores;
	boolean					finished;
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
		int[]	scores = new int[NumPlayers];
		int[]	ranking = new int[NumPlayers];
		finished = true;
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
		Rank = playerIds.clone();
		scores = new int[NumPlayers];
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
	int 					RemovePlay(String player) {
		int n = PlayerIndex(player);
		if (n >= 0) {
			Players.remove(player);
			RemovePlayer(n);
			NumPlayers -= 1;
		}
		return NumPlayers;
	}
	Game(String level, int numPlayers, String[] players) {
		SudokuGrid g = new SudokuGrid(LevelToInt(level));
		NumPlayers = numPlayers;
		OriginalGrid = g.grid;
		playerIds = players.clone();
		for(int j = 0; j < NumPlayers; j++) {
			Play p = new Play(OriginalGrid, g.Clues, playerIds[j]);
			p.level = LevelToInt(level);
			Players.put(playerIds[j], p);
		}
		Solution = g.filledGrid;
        gameId = UUID.randomUUID().toString();
		finished = false;
	}
	Game() {
		SudokuGrid g = new SudokuGrid(1);
		OriginalGrid = g.grid;
		Solution = g.filledGrid;
        gameId = UUID.randomUUID().toString();
	}
}