package sudoku.gameServer;

import java.util.concurrent.*;
import java.util.Map;
import org.springframework.stereotype.Component;   

@Component
public class GameStore {
    private final Map<String, Game> games = new ConcurrentHashMap<>();
    public void save(Game g) { games.put(g.gameId, g); }
    public void remove(Game g) { games.remove(g.gameId, g); }
    public Game get(String id) { return games.get(id); }
}