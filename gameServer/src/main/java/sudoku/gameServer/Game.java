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
	int						LevelToInt(String lev) {
		for (int i = 0; i < 3; i++) {
			if (lev.equals(levels[i]))
				return (i + 1);
		}
		return (0);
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
	}
	Game() {
		SudokuGrid g = new SudokuGrid(1);
		OriginalGrid = g.grid;
		Solution = g.filledGrid;
        gameId = UUID.randomUUID().toString();
	}
}