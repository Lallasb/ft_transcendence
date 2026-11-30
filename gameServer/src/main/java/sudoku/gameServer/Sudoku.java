package sudoku.gameServer;

// import java.util.Random;
import java.util.Arrays;

class			Solution {
	boolean			FilledGrid(int[] mask) {
		for (int i = 0; i < 9; i++) {
			if (mask[i] != 511)
				return (false);
		}
		return (true);
	}
	int			SquareIndex(int line, int column) {
		return (((line / 3) * 3) + (column / 3));
	}
	void		AddBitMask(int[] mask, int l, int c, int val) {
		mask[l] = mask[l] | (1 << (val - 1));
	}
	void		RemoveBitMask(int[] mask, int l, int c, int val) {
		mask[l] = mask[l] ^ (1 << (val - 1));
	}
	void 	GetLeastCandidateCell(int[] candidates, int[][] board, int[] ij) {
		int min = 9;
		for (int i = 0; i < 81; i++) {
			if (board[i / 9][i % 9] == 0 && (candidates[i] >> 10) < min) {
				min = candidates[i] >> 10;
				ij[0] = i / 9;
				ij[1] = i % 9;
			}
		}
	}
	void	SolveGrid(int[][] board, int[] mask, int[] candidates) {
		if (FilledGrid(mask))
			return;
		int[] ij = {0,0};
		int val = 1;
		GetLeastCandidateCell(candidates, board, ij);
		while (val <= 9) {
			if ((candidates[ij[0] * 9 + ij[1]] & (1 << (val - 1))) != 0) {
				board[ij[0]][ij[1]] = val;
				int[] cp = candidates.clone();
				cp[ij[0] * 9 + ij[1]] = 1 << (val - 1) + - (1 << 10);
				UpdateCadidates(board, cp, ij[0], ij[1], val);
				AddBitMask(mask, ij[0], ij[1], val);
				SolveGrid(board, mask, cp);
				if (FilledGrid(mask)) {
					candidates = cp.clone();
					return;
				}
				board[ij[0]][ij[1]] = 0;
				RemoveBitMask(mask, ij[0], ij[1], val);
			}
			val++;
		}
	}
	int			Log2(int n) {
		int cnt = 0;
        while (n > 0) {
            n = n >> 1;
            cnt++;
        }
        return cnt;
	}
	void		UpdateCadidates(int[][] board, int[] candidates, int line, int column, int val) {
		int sq_i;
		int sq_j;
		for (int i = 0; i < 9; i++) {
			sq_i = ((3 * (line / 3)) + (i / 3));
			sq_j = ((3 * (column / 3)) + (i % 3));
			if (board[line][i] == 0 && ((candidates[line * 9 + i] & (1 << (val - 1))) != 0)) {
				candidates[line * 9 + i] = (candidates[line * 9 + i] ^ (1 << (val - 1))) - (1 << 10);
			}
			if (board[i][column] == 0 && ((candidates[i * 9 + column] & (1 << (val - 1))) != 0))
				candidates[i * 9 + column] = (candidates[i * 9 + column] ^ (1 << (val - 1))) - (1 << 10);
			if (board[sq_i][sq_j] == 0 && ((candidates[sq_i * 9 + sq_j] & (1 << (val - 1))) != 0)) {
				candidates[sq_i * 9 + sq_j] = (candidates[sq_i * 9 + sq_j] ^ (1 << (val - 1))) - (1 << 10);
			}
		}
	}
	int			NakedSingles(int[][] board, int[] candidates, int[] mask) {
		for (int i = 0; i < 9; i++) {
			for (int j = 0; j < 9; j++) {
				if ((candidates[i * 9 + j] >> 10) == 0) {
					return (-1);
				}
				if (((candidates[i * 9 + j] >> 10) == 1) && board[i][j] == 0) {
					board[i][j] = Log2(candidates[i * 9 + j] - (1 << 10));
					UpdateCadidates(board, candidates, i, j, board[i][j]);
					AddBitMask(mask, i, j, board[i][j]);
					return (1);
				} 
			}
		}
		return (0);
	}
	int			HiddenSingles(int[][] board, int[] candidates, int[] mask) {
		int numCand;
		int temp;
		int pos;
		int[][] digitAreas = new int[9][27];
		for (int k = 0; k < 9; k++)
			Arrays.fill(digitAreas[k], 0);
		for (int i = 0; i < 9; i++) {
			for (int j = 0; j < 9; j++) {
				if (board[i][j] != 0) {
				} else {
					numCand = candidates[i * 9 + j] >> 10;
					temp = candidates[i * 9 + j] - (numCand << 10);
					while (numCand > 0) {
						pos = Integer.numberOfTrailingZeros(temp);
						temp = temp >> pos;
						numCand--;
						digitAreas[pos][i] += 1;
						digitAreas[pos][9 + j] += 1;
						digitAreas[pos][18 + (SquareIndex(i, j))] += 1;
					}
				}
			}
		}
		for (int d = 0; d < 9; d++) {
			for (int a = 0; a < 27; a++) {
				if (digitAreas[d][a] != 1)
					continue;
				int i = 0;
				int j = 0;
				if (a < 9)
					i = a;
				else if (a < 18)
					j = a - 9;
				else {
					i = ((a - 18) / 3) * 3;
					j = ((a - 18) % 3) * 3;
				}
				for (int k = 0; k < 9; k++) {
					if (board[i][j] == 0 && ((candidates[i * 9 + j] & (1 << d)) != 0)) {
						numCand = candidates[i * 9 + j] >> 10;
						board[i][j] = Log2(candidates[i * 9 + j] - (numCand << 10));
						candidates[(9 * i) + j] = (1 << 10) + (1 << (board[i][j] - 1));
						UpdateCadidates(board, candidates, i, j, board[i][j]);
						AddBitMask(mask, i, j, board[i][j]);
						return (1);
					}
					if (a / 9 == 0)
						j++;
					else if (a / 9 == 1)
						i++;
					else {
						i = ((3 * (i / 3)) + (k / 3));
						j = ((3 * (j / 3)) + (k % 3));
					}
				}
			}
		}
		return 0;
	}
	int			LockedPairs(int[][] board, int[] candidates, int[] mask) {
		return 0;
	}
	public void solveSudoku(int[][] board) {
		int[] mask = {0, 0, 0, 0, 0, 0, 0, 0, 0};
		int[] candidates = new int[81];
		for (int i = 0; i < 81; i++) 
			candidates[i] = 511 + (9 << 10);
		for (int line = 0; line < 9; line++) {
			for (int column = 0; column < 9; column++) {
				if (board[line][column] != 0) {
					AddBitMask(mask, line, column, board[line][column]);
					candidates[(9 * line) + column] = (1 << 10) + (1 << (board[line][column] - 1));
					UpdateCadidates(board, candidates, line, column, board[line][column]);
				}
			}
		}
		while (NakedSingles(board, candidates, mask) == 1) {}
		// System.out.println(java.util.Arrays.toString(candidates));
		SolveGrid(board, mask, candidates);
	}
}