package sudoku.gameServer;
import java.util.UUID;

class Game {
	int[][] Grid;
	int[][] Solution;
	String	gameId;
	int		mistakes;
	int		hints;
	Game() {
		SudokuGrid g = new SudokuGrid();
		Grid = g.grid;
		Solution = g.filledGrid;
		mistakes = 0;
		hints = 0; 
        gameId = UUID.randomUUID().toString();
	}
}