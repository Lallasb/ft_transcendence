package sudoku.gameServer.generator;

public class SudokuLevelDetector {
	Solution	s = new Solution();
	int[]			ScoreSolve(int[][] board, int[] candidates, int[] mask, int level) {
		int n = 1;
		int level1 = 0;
		int level2 = 0;
		int level3 = 0;
		while(n == 1) {
			n = s.NakedSingles(board, candidates, mask);
			if (n == -1) {
				return new int[]{0, 0, 0};
			}
			else if (n == 1)
				level1 += 1;
			else if (level > 0 && s.HiddenSingles(board, candidates, mask) == 1) {
				n = 1;
				level2 += 1;
			} else if (level > 1 && s.LockedCandidates(board, candidates, mask) == 1) {
				n = 1;
				level3 += 1;
			} else {
				n = 0;
			}
		}
		return new int[]{level1, level2, level3};
	}
    public int[]	SudokuLevelDetect(int[][] board, int level) {
        int[][]		copyBoard = new int[9][9];
		int[] mask = {0, 0, 0, 0, 0, 0, 0, 0, 0};
		int[] candidates = new int[81];
		for (int i = 0; i < 81; i++)
			candidates[i] = 511 + (9 << 10);
		for (int line = 0; line < 9; line++) {
			for (int column = 0; column < 9; column++) {
				copyBoard[line][column] = board[line][column];
				if (copyBoard[line][column] != 0) {
					s.AddBitMask(mask, line, column, copyBoard[line][column]);
					candidates[(9 * line) + column] = (1 << 10) + (1 << (copyBoard[line][column] - 1));
					s.UpdateCadidates(copyBoard, candidates, line, column, copyBoard[line][column]);
				}
			}
		}
		int[] score = ScoreSolve(copyBoard, candidates, mask, level);
		if (!s.FilledGrid(mask))
			return new int[]{0, 0, 0};
        return (score);
    }
}
