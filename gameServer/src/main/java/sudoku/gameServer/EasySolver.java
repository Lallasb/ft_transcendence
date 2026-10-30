package sudoku.gameServer;

class EasySolver {
	boolean			FilledGrid(int[] mask) {
		int size = 0;
		for (int i = 0; i < 9; i++) {
			if (mask[i] != 511)
				return (false);
		}
		return (true);
	}
    int			CountSetBits(int n)
    {
        int cnt = 0;
        while (n > 0) {
            n = n & (n - 1);
            cnt++;
        }
        return cnt;
    }
	int			Log2(int n) {
		int cnt = 0;
        while (n > 0) {
            n = n >> 1;
            cnt++;
        }
        return cnt;
	}
    void		UpdateCadidates(int[][] candidates, int line, int column, int val) {
		int sq_i;
		int sq_j;
		for (int i = 0; i < 9; i++) {
			sq_i = ((3 * (line / 3)) + (i / 3));
			sq_j = ((3 * (column / 3)) + (i % 3));
			if (i != column && ((candidates[line][i] & (1 << (val - 1))) != 0))
				candidates[line][i] = candidates[line][i] ^ (1 << (val - 1));
			if (i != line && ((candidates[i][column] & (1 << (val - 1))) != 0))
				candidates[i][column] = candidates[i][column] ^ (1 << (val - 1));
			if (sq_i != line && sq_j != column && ((candidates[sq_i][sq_j] & (1 << (val - 1))) != 0)) {
				candidates[sq_i][sq_j] = candidates[sq_i][sq_j] ^ (1 << (val - 1));
			}
		}
	}
    int			EliminateEasyCandidates(int[][] board, int[][] candidates, int[][] mask) {
		for (int i = 0; i < 9; i++) {
			for (int j = 0; j < 9; j++) {
				if (CountSetBits(candidates[i][j]) == 0)
					return (-1);
				if (CountSetBits(candidates[i][j]) == 1 && board[i][j] == 0) {
					board[i][j] = Log2(candidates[i][j]);
					UpdateCadidates(candidates, i, j, board[i][j]);
					AddBitMask(mask, i, j, board[i][j]);
					return (1);
				} else {

				}
			}
		}
		return (0);
	}
	void		AddBitMask(int[][] mask, int l, int c, int val) {
		int sq = ((l / 3) * 3) + (c / 3);
		mask[0][l] = mask[0][l] | (1 << (val - 1));
		mask[1][c] = mask[1][c] | (1 << (val - 1));
		mask[2][sq] = mask[2][sq]  | (1 << (val - 1));
	}
    public int EasySolve (int[][] board) {
		int[][] copyBoard = new int[9][9];
		int[][] mask = {
			{0, 0, 0, 0, 0, 0, 0, 0, 0},
			{0, 0, 0, 0, 0, 0, 0, 0, 0},
			{0, 0, 0, 0, 0, 0, 0, 0, 0}
		};
		int[][] candidates = {
			{511, 511, 511, 511, 511, 511, 511, 511, 511},
			{511, 511, 511, 511, 511, 511, 511, 511, 511},
			{511, 511, 511, 511, 511, 511, 511, 511, 511},
			{511, 511, 511, 511, 511, 511, 511, 511, 511},
			{511, 511, 511, 511, 511, 511, 511, 511, 511},
			{511, 511, 511, 511, 511, 511, 511, 511, 511},
			{511, 511, 511, 511, 511, 511, 511, 511, 511},
			{511, 511, 511, 511, 511, 511, 511, 511, 511},
			{511, 511, 511, 511, 511, 511, 511, 511, 511}
		};
		for (int line = 0; line < 9; line++) {
			for (int column = 0; column < 9; column++) {
				copyBoard[line][column] = board[line][column];
				if (board[line][column] != 0) {
					AddBitMask(mask, line, column, board[line][column]);
					candidates[line][column] = 1 << (board[line][column] - 1);
					UpdateCadidates(candidates, line, column, board[line][column]);
				}
			}
		}
		while (EliminateEasyCandidates(copyBoard, candidates, mask) == 1) {}
		if (!FilledGrid(mask[0]))
			return (0);
        return (1);
    }
}