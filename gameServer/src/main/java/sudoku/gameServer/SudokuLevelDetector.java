package sudoku.gameServer;

public class SudokuLevelDetector {
	Solution	s = new Solution();
	int			ScoreSolve(int[][] board, int[] candidates, int[] mask) {
		int n = 1;
		int score = 0;
		while(n == 1) {
			if (s.NakedSingles(board, candidates, mask) == 1) {
				score += 1;
			} else if (s.HiddenSingles(board, candidates, mask) == 1) {
				score += 3;
			} else if (s.LockedPairs(board, candidates, mask) == 1) {
				score += 8;
			} else {
				n = 0;
			}
		}
		return score;
	}
    public int	SudokuLevelDetect(int[][] board) {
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
		int score = ScoreSolve(copyBoard, candidates, mask);
		if (!s.FilledGrid(mask))
			return (0);
        return (score);
    }
}
