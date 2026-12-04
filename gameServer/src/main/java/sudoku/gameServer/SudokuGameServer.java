package sudoku.gameServer;

import java.util.Random;
// import java.util.Arrays;

class SudokuGrid {
	int[][] filledGrid = {
		{0, 0, 0, 0, 0, 0, 0, 0, 0},
		{0, 0, 0, 0, 0, 0, 0, 0, 0},
		{0, 0, 0, 0, 0, 0, 0, 0, 0},
		{0, 0, 0, 0, 0, 0, 0, 0, 0},
		{0, 0, 0, 0, 0, 0, 0, 0, 0},
		{0, 0, 0, 0, 0, 0, 0, 0, 0},
		{0, 0, 0, 0, 0, 0, 0, 0, 0},
		{0, 0, 0, 0, 0, 0, 0, 0, 0},
		{0, 0, 0, 0, 0, 0, 0, 0, 0}
	};
	int[][] grid = new int[9][9];
	int	Clues;
	Random rand = new Random();
	void	ShuffleArray(int[] array) {
		for (int i = array.length - 1; i > 0; i--) {
			int index = rand.nextInt(i + 1);
			int temp = array[index];
			array[index] = array[i];
			array[i] = temp;
		}
	}
	void	FillRandomDiagonalCells() {
		int[] array = {1, 2, 3, 4, 5, 6, 7, 8, 9};
		ShuffleArray(array);
		for (int i = 0; i < 9; i++) {
			filledGrid[i / 3][i % 3] = array[i];
		}
		ShuffleArray(array);
		for (int i = 0; i < 9; i++) {
			filledGrid[i / 3 + 3][i % 3 + 3] = array[i];
		}
		ShuffleArray(array);
		for (int i = 0; i < 9; i++) {
			filledGrid[i / 3 + 6][i % 3 + 6] = array[i];
		}
	}
	void	CopyGrid() {
		for (int i = 0; i < 9; i++) {
			for (int j = 0; j < 9; j++) {
				grid[i][j] = filledGrid[i][j];
			}
		}
	}
	int[]	RemoveCells(int level) {
		SudokuLevelDetector es = new SudokuLevelDetector();
		int i;
		int j;
		int temp;

		int[] order = new int[81];
		for (int k = 0; k < 81; k++)
			order[k] = k;
		ShuffleArray(order);
		int[] minClues = {40, 32, 25}; 
		int clues = 81;
		int[] score = new int[]{0,0,0};
		int ct = 0;
		while (ct < 81) {
			ct = 0;
			for (int k = 0; k < 81; k++) {
				i = order[k] / 9;
				j = order[k] % 9;
				if (grid[i][j] == 0) {
					ct++;
					continue;
				}
				temp = grid[i][j];
				grid[i][j] = 0;
				score = es.SudokuLevelDetect(grid, level - 1);
				if (score[0] == 0) {
					ct++;
					grid[i][j] = temp;
				}
				else {
					clues--;
					if (clues <= minClues[level - 1]) break;
				}
			}
			if (clues <= minClues[level - 1]) break;
		}
		Clues = clues;
		return score;
	}
	SudokuGrid(int level) {
		FillRandomDiagonalCells();
		Solution s = new Solution();
		s.solveSudoku(filledGrid);
		int[] score = new int[]{0,0,0};
		while (score[level - 1] == 0) {
			CopyGrid();
			score = RemoveCells(level);
		}
	}
}

public class SudokuGameServer {
	static String GridToJson (int[][] grid) {
		StringBuilder str = new StringBuilder("[");
		for (int i = 0; i < 9; i++) {
			str.append("[");
			for (int j = 0; j < 9; j++) {
				str.append(grid[i][j]);
				if (j != 8) str.append(",");
			}
			str.append("]");
		}
		str.append("]");
		return str.toString();
	}
	static String toJson(SudokuGrid sg) {
		StringBuilder str = new StringBuilder("{");
		str.append("\"Grid\":");
		str.append(GridToJson(sg.grid));
		str.append(",\"FilledGrid\":");
		str.append(GridToJson(sg.filledGrid));
		str.append("}");
		return str.toString();
	}
    // public static void main(String[] args) throws Exception {
	// 	SudokuGrid g = new SudokuGrid(3);
	// 	System.out.println(toJson(g));
	// }
}