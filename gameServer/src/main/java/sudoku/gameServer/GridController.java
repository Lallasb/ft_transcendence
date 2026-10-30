package sudoku.gameServer;

import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class GridController {

	@GetMapping("/grid")
	public Map<String, int[][]> grid() {
		SudokuGrid g = new SudokuGrid();
		return Map.of("Grid", g.grid, "FilledGrid", g.filledGrid);
	}
}