package sudoku.gameServer.generator;

// import java.util.Random;
import java.util.ArrayList;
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
	void 		digitAreaFill(int[][] board, int[] candidates, int[] mask, int[][] digitAreas) {
		int numCand;
		int temp;
		int pos;
		for (int i = 0; i < 9; i++) {
			for (int j = 0; j < 9; j++) {
				if (board[i][j] != 0) {
				} else {
					numCand = candidates[i * 9 + j] >> 10;
					temp = candidates[i * 9 + j] - (numCand << 10);
					while (temp != 0) {
						pos = Integer.numberOfTrailingZeros(temp);
						temp = temp ^ (1 << pos);
						digitAreas[pos][i] += 1;
						digitAreas[pos][9 + j] += 1;
						digitAreas[pos][18 + (SquareIndex(i, j))] += 1;
					}
				}
			}
		}
	}
	int			HiddenSingles(int[][] board, int[] candidates, int[] mask) {
		int[][] digitAreas = new int[9][27];
		for (int k = 0; k < 9; k++)
			Arrays.fill(digitAreas[k], 0);
		digitAreaFill(board, candidates, mask, digitAreas);
		for (int d = 0; d < 9; d++) {
			for (int a = 0; a < 27; a++) {
				if (digitAreas[d][a] != 1)
					continue;
				int i = a < 9 ? a : 0;
				int j = ((a / 9) == 1) ? (a - 9) : 0;
				if (a / 9 == 2) {
					i = ((a - 18) / 3) * 3;
					j = ((a - 18) % 3) * 3;
				}
				for (int k = 0; k < 9; k++) {
					if (board[i][j] == 0 && ((candidates[i * 9 + j] & (1 << d)) != 0)) {
						board[i][j] = d + 1;
						candidates[(9 * i) + j] = (1 << 10) + (1 << (board[i][j] - 1));
						UpdateCadidates(board, candidates, i, j, board[i][j]);
						AddBitMask(mask, i, j, board[i][j]);
						return (1);
					}
					j = a < 9 ? (j + 1) : j;
					i = ((a / 9) == 1) ? (i + 1) : i;
					if (a / 9 == 2) {
						i = ((3 * (i / 3)) + ((k + 1) / 3));
						j = ((3 * (j / 3)) + ((k + 1) % 3));
					}
				}
			}
		}
		return 0;
	}
	void		FindAreaPositions(int[][] board, int[] candidates, int d, int a, ArrayList<int[]> list) {
		int i = a < 9 ? a : 0;
		int j = ((a / 9) == 1) ? (a - 9) : 0;
		if (a / 9 == 2) {
			i = ((a - 18) / 3) * 3;
			j = ((a - 18) % 3) * 3;
		}
		for (int k = 0; k < 9; k++) {
			if ((candidates[i * 9 + j] & 1 << d) != 0) {
				list.add(new int[]{i, j, SquareIndex(i, j)});
			}
			j = a < 9 ? (j + 1) : j;
			i = ((a / 9) == 1) ? (i + 1) : i;
			if (a / 9 == 2) {
				i = ((3 * (i / 3)) + ((k + 1) / 3));
				j = ((3 * (j / 3)) + ((k + 1) % 3));
			}
		}
	}
	boolean		SharedArea(ArrayList<int[]> list, int a) {
		boolean b = true;
		for (int i = 1; i < list.size(); i++) {
			b = b && list.get(i)[a] == list.get(i - 1)[a];
		}
		return b;
	}
	boolean		BelongToArea(int i, int j, int a) {
		if (a < 9 && i == a)
			return true;
		if (a / 9 == 1 && a - 9 == j)
			return true;
		if (a / 9 == 2 && SquareIndex(i, j) == a - 18)
			return true;
		return false;
	}
	void 		RemoveNotLockedCandidates(int[] candidates, int area1, int area2, int d) {
		int i = area1 < 9 ? area1 : 0;
		int j = ((area1 / 9) == 1) ? (area1 - 9) : 0;
		if (area1 / 9 == 2) {
			i = ((area1 - 18) / 3) * 3;
			j = ((area1 - 18) % 3) * 3;
		}
		for (int k = 0; k < 9; k++) {
			if (!BelongToArea(i, j, area2) && (candidates[i * 9 + j] & 1 << d) != 0) {
				candidates[i * 9 + j] = (candidates[i * 9 + j] ^ (1 << d)) - (1 << 10);
			}
			j = area1 < 9 ? (j + 1) : j;
			i = ((area1 / 9) == 1) ? (i + 1) : i;
			if (area1 / 9 == 2) {
				i = ((3 * (i / 3)) + ((k + 1) / 3));
				j = ((3 * (j / 3)) + ((k + 1) % 3));
			}
		}
	}
	int			LockedCandidates(int[][] board, int[] candidates, int[] mask) {
		int[][] digitAreas = new int[9][27];
		for (int k = 0; k < 9; k++)
			Arrays.fill(digitAreas[k], 0);
		digitAreaFill(board, candidates, mask, digitAreas);
		ArrayList<int[]> list = new ArrayList<int[]>();
		for (int d = 0; d < 9; d++) {
			for (int a = 0; a < 27; a++) {
				if (digitAreas[d][a] < 2 || digitAreas[d][a] > 3)
					continue;
				FindAreaPositions(board, candidates, d, a, list);
				if (a < 18) {
					if (!SharedArea(list, 2) || (digitAreas[d][list.get(0)[2] + 18] == list.size())) {
						list.clear();
						continue;
					}
					RemoveNotLockedCandidates(candidates, list.get(0)[2] + 18, a, d);
					// int ns = NakedSingles(board, candidates, mask);
					// if (ns != 0)
					// 	return ns;
					// return HiddenSingles(board, candidates, mask);
				} else {
					// FindAreaPositions(board, candidates, d, a, list);
					boolean l = SharedArea(list, 0);
					boolean c = SharedArea(list, 1); 
					if (!l && !c || (digitAreas[d][list.get(0)[l ? 0 : 1] + 9 * (l ? 0 : 1)] == list.size())) {
						list.clear();
						continue;
					}
					RemoveNotLockedCandidates(candidates, list.get(0)[l ? 0 : 1] + 9 * (l ? 0 : 1), a, d);
				}
				int ns = NakedSingles(board, candidates, mask);
				if (ns != 0)
					return ns;
				return HiddenSingles(board, candidates, mask);
			}
		}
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
		SolveGrid(board, mask, candidates);
	}
}