package sudoku.gameServer;

import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class GridController {
    private final GameStore store;
    public GridController(GameStore store) { this.store = store; }

    @PostMapping("/internal/games")
    public Map<String, Object> create() {
		Game g = new Game();
        store.save(g);
        return Map.of("grid", g.Grid, "gameId", g.gameId);
    }
}