import com.sun.net.httpserver.HttpServer;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.Random;
import java.util.Arrays;

class SudokuGrid {
	int[][] grid = {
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
	int[][] filledGrid = new int[9][9];
	void	ShuffleArray(int[] array) {
		Random rand = new Random();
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
			grid[i / 3][i % 3] = array[i];
		}
		ShuffleArray(array);
		for (int i = 0; i < 9; i++) {
			grid[i / 3 + 3][i % 3 + 3] = array[i];
		}
		ShuffleArray(array);
		for (int i = 0; i < 9; i++) {
			grid[i / 3 + 6][i % 3 + 6] = array[i];
		}
	}
	void	CopyGrid() {
		for (int i = 0; i < 9; i++) {
			for (int j = 0; j < 9; j++) {
				filledGrid[i][j] = grid[i][j];
			}
		}
	}
	void	RemoveEasyCells() {
		EasySolver es = new EasySolver();
		int[] lines = {0, 1, 2, 3, 4, 5, 6, 7, 8};
		int[] columns = {0, 1, 2, 3, 4, 5, 6, 7, 8};
		ShuffleArray(lines);
		ShuffleArray(columns);
		for (int i = 0; i < 9; i++) {
			grid[lines[i]][columns[i]] = 0;
		}
		int n = 81;
		int i;
		int j;
		int temp;

		int[] order = new int[81];
		for (int k = 0; k < 81; k++)
			order[k] = k;
		ShuffleArray(order);

		int clues = 81 - 9;

		for (int k = 0; k < 81 && clues > 40; k++) {
			i = order[k] / 9;
			j = order[k] % 9;
			if (grid[i][j] == 0)
				continue;
			temp = grid[i][j];
			grid[i][j] = 0;
			if (es.EasySolve(grid) != 1)
				grid[i][j] = temp;
			else
				clues--;
		}
		// Random rand = new Random();
        // while (n > 45) {
        //     i = rand.nextInt(9);
        //     j = rand.nextInt(9);
        //     if (grid[i][j] == 0)
        //         continue;
        //     temp = grid[i][j];
        //     grid[i][j] = 0;
        //     if (es.EasySolve(grid) != 1)
        //         grid[i][j] = temp;
        //     // else
        //         n--;
        // }
	}
	SudokuGrid() {
		FillRandomDiagonalCells();
		Solution s = new Solution();
		s.solveSudoku(grid);
		CopyGrid();
		RemoveEasyCells();
	}
}

public class SudokuGridMaker {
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
    public static void main(String[] args) throws Exception {
        // int port = Integer.parseInt(System.getenv().getOrDefault("PORT", "8084"));
        // HttpServer server = HttpServer.create(new InetSocketAddress(port), 0);

        // server.createContext("/grid", exchange -> {
        //     if (!"GET".equals(exchange.getRequestMethod())) {
        //         exchange.sendResponseHeaders(405, -1);
        //         return;
        //     }
        //     SudokuGrid g = new SudokuGrid();
        //     byte[] body = toJson(g).getBytes(StandardCharsets.UTF_8);
        //     exchange.getResponseHeaders().set("Content-Type", "application/json");
        //     exchange.sendResponseHeaders(200, body.length);
        //     exchange.getResponseBody().write(body);
        //     exchange.close();
        // });

        // server.setExecutor(java.util.concurrent.Executors.newFixedThreadPool(4));
        // server.start();
		SudokuGrid g = new SudokuGrid();
		// System.out.println(toJson(g));
		// for (int i = 0; i < 9; i++) {
		// 	for (int j = 0; j < 9; j++) {
		// 		System.out.print(g.grid[i][j] + " ");
		// 	}
		// 	System.out.println();
		// }
		// System.out.println();
		// for (int i = 0; i < 9; i++) {
		// 	for (int j = 0; j < 9; j++) {
		// 		System.out.print(g.filledGrid[i][j] + " ");
		// 	}
		// 	System.out.println();
		// }
	}
}