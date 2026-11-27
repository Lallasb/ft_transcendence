package sudoku.gameServer;

import java.util.Map;
import java.util.UUID;

class Game {
	int[][]					OriginalGrid;
	int[][]					Solution;
	String					gameId;
	int						NumPlayers;
	Map<String, Play>		Players;
	String[]				playerIds;
	
	Game(String level, int numPlayers, String[] players) {
		SudokuGrid g = new SudokuGrid();
		NumPlayers = numPlayers;
		OriginalGrid = g.grid;
		playerIds = players.clone();
		for(int j = 0; j < NumPlayers; j++) {
			Play p = new Play(OriginalGrid, g.Clues, playerIds[j]);
			Players.put(playerIds[j], p);
		}
		Solution = g.filledGrid;
        gameId = UUID.randomUUID().toString();
	}
	Game() {
		SudokuGrid g = new SudokuGrid();
		OriginalGrid = g.grid;
		Solution = g.filledGrid;
        gameId = UUID.randomUUID().toString();
	}
}