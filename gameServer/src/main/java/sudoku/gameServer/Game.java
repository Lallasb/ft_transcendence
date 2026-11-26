package sudoku.gameServer;
import java.util.UUID;

class Game {
	int[][] OriginalGrid;
	int[][] Grid = new int[9][9];
	int[][] Solution;
	String	gameId;
	int		mistakes;
	int		hints;
	int		clues;
	String	playerId;
	Game() {
		SudokuGrid g = new SudokuGrid();
		OriginalGrid = g.grid;
		for (int i = 0; i < 9; i++) {
			Grid[i] = OriginalGrid[i].clone();
		}
		Solution = g.filledGrid;
		mistakes = 0;
		hints = 0;
		clues = g.Clues;
        gameId = UUID.randomUUID().toString();
	}
	Game(String player) {
		SudokuGrid g = new SudokuGrid();
		Grid = g.grid;
		Solution = g.filledGrid;
		mistakes = 0;
		hints = 0;
		clues = g.Clues;
        gameId = UUID.randomUUID().toString();
		playerId = player;
	}
}