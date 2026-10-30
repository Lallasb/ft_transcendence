package sudoku.gameServer;

import java.util.Random;
import java.util.Arrays;

class			Solution {
	boolean			FilledGrid(int[] mask) {
		int size = 0;
		for (int i = 0; i < 9; i++) {
			if (mask[i] != 511)
				return (false);
		}
		return (true);
	}
	int			SquareIndex(int line, int column) {
		return (((line / 3) * 3) + (column / 3));
	}
	void		AddBitMask(int[][] mask, int l, int c, int val) {
		int sq = SquareIndex(l, c);
		mask[0][l] = mask[0][l] | (1 << (val - 1));
		mask[1][c] = mask[1][c] | (1 << (val - 1));
		mask[2][sq] = mask[2][sq]  | (1 << (val - 1));
	}
	void		RemoveBitMask(int[][] mask, int l, int c, int val) {
		int sq = SquareIndex(l, c);
		mask[0][l] = mask[0][l] ^ (1 << (val - 1));
		mask[1][c] = mask[1][c] ^ (1 << (val - 1));
		mask[2][sq] = mask[2][sq]  ^ (1 << (val - 1));
	}
	boolean		ValidCell(int[][] mask, int l, int c, int val) {
		int sq = SquareIndex(l, c);
		if ((mask[0][l] & (1 << (val - 1))) != 0)
			return (false);
		if ((mask[1][c] & (1 << (val - 1))) != 0)
			return (false);
		if ((mask[2][sq] & (1 << (val - 1))) != 0)
			return (false);
		return (true);
	}
	void	SolveGrid(int[][] board, int[][] mask, int[][] candidates) {
		if (FilledGrid(mask[0]))
			return;
		Random r = new Random();
		int i = 0;
		int j = 0;
		int val = 1;
		while (board[i][j] != 0) {
			i = r.nextInt(9);
			j = r.nextInt(9);
		}
		while (val <= 9) {
			if (ValidCell(mask, i, j, val)) {
				board[i][j] = val;
				AddBitMask(mask, i, j, val);
				SolveGrid(board, mask, candidates);
				if (FilledGrid(mask[0]))
					return;
				board[i][j] = 0;
				RemoveBitMask(mask, i, j, val);
			}
			val++;
		}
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
					board[i][j] = Log2(candidates[i][j]) + 1;
					UpdateCadidates(candidates, i, j, board[i][j]);
					AddBitMask(mask, i, j, board[i][j]);
					return (1);
				} else {

				}
			}
		}
		return (0);
	}
	// int			EliminateLoneCandidates(char[][] board, int[][] candidates, int[][] mask) {
	// 	// int		sq_i;
	// 	// int		sq_j;
	// 	boolean	o;
	// 	int		ret = 0;
	// 	for (int i = 0; i < 9; i++) {
	// 		for (int j = 0; j < 9; j++) {
	// 			for (int k = 0; k < 9; k++) {
	// 				if (board[i][j] != '.' && (candidates[i][j] & (1 << k)) != 0) {
	// 					o = false;
	// 					for (int l = 0; l < 9; l++) {
	// 						// sq_i = ((3 * (i / 3)) + (l / 3));
	// 						// sq_j = ((3 * (j / 3)) + (l % 3));
	// 						if (board[i][l] == '.' && l != j && ((candidates[i][l] & (1 << k)) != 0)) {
	// 							o = true;
	// 							break;
	// 						}
	// 						// if (board[l][j] == '.' && l != i && ((candidates[l][j] & (1 << k)) != 0)){
	// 						// 	o = true;
	// 						// 	break;
	// 						// }
	// 						// if (board[sq_i][sq_j] == '.' && sq_i != i && sq_j != j && ((candidates[sq_i][sq_j] & (1 << k)) != 0)) {
	// 						// 	o = true;
	// 						// 	break;
	// 						// }
	// 					}
	// 					if (!o) {
	// 						board[i][j] = (char)(k + 49);
	// 						UpdateCadidates(candidates, i, j, board[i][j] - 48);
	// 						AddBitMask(mask, i, j, board[i][j] - 48);
	// 						ret = 1;
	// 					}
	// 				}
	// 			}
	// 		}
	// 	}
	// 	return (ret);
	// }
    public void solveSudoku(int[][] board) {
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
				if (board[line][column] != 0) {
					AddBitMask(mask, line, column, board[line][column]);
					candidates[line][column] = 1 << (board[line][column] - 1);
					UpdateCadidates(candidates, line, column, board[line][column]);
				}
			}
		}
		while (EliminateEasyCandidates(board, candidates, mask) == 1) {}
		// EliminateLoneCandidates(board, candidates, mask);
		// for (int[] row : candidates)
		// 	System.out.println(java.util.Arrays.toString(row));
		SolveGrid(board, mask, candidates);
    }
	// public static void main(String[] args) {
	// 	// char[][] board = {
	// 	// 	{'5','3','.','.','7','.','.','.','.'},
	// 	// 	{'6','.','.','1','9','5','.','.','.'},
	// 	// 	{'.','9','8','.','.','.','.','6','.'},
	// 	// 	{'8','.','.','.','6','.','.','.','3'},
	// 	// 	{'4','.','.','8','.','3','.','.','1'},
	// 	// 	{'7','.','.','.','2','.','.','.','6'},
	// 	// 	{'.','6','.','.','.','.','2','8','.'},
	// 	// 	{'.','.','.','4','1','9','.','.','5'},
	// 	// 	{'.','.','.','.','8','.','.','7','9'}
	// 	// };
	// 	char[][] board = {
	// 		{'.','.','9','7','4','8','.','.','.'},
	// 		{'7','.','.','.','.','.','.','.','.'},
	// 		{'.','2','.','1','.','9','.','.','.'},
	// 		{'.','.','7','.','.','.','2','4','.'},
	// 		{'.','6','4','.','1','.','5','9','.'},
	// 		{'.','9','8','.','.','.','3','.','.'},
	// 		{'.','.','.','8','.','3','.','2','.'},
	// 		{'.','.','.','.','.','.','.','.','6'},
	// 		{'.','.','.','2','7','5','9','.','.'}
	// 	};
	// 	// char[][] board = {
	// 	// 	{'.','.','.','2','.','.','.','6','3'},
	// 	// 	{'3','.','.','.','.','5','4','.','1'},
	// 	// 	{'.','.','1','.','.','3','9','8','.'},
	// 	// 	{'.','.','.','.','.','.','.','9','.'},
	// 	// 	{'.','.','.','5','3','8','.','.','.'},
	// 	// 	{'.','3','.','.','.','.','.','.','.'},
	// 	// 	{'.','2','6','3','.','.','5','.','.'},
	// 	// 	{'5','.','3','7','.','.','.','.','8'},
	// 	// 	{'4','7','.','.','.','1','.','.','.'}
	// 	// };
	// 	for (char[] row : board)
	// 		System.out.println(java.util.Arrays.toString(row));
	// 	System.out.println("Solution");
	// 	Solution s = new Solution();
	// 	s.solveSudoku(board);

	// 	for (char[] row : board)
	// 		System.out.println(java.util.Arrays.toString(row));
	// }
}