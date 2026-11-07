package sudoku.gameServer;

import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class GridController {
	@PostMapping("/internal/games")
	public Map<String, Object> grid() {
		SudokuGrid g = new SudokuGrid();
		return Map.of("grid", g.grid, "gameId", "1");
	}
}