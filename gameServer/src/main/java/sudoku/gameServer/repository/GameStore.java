package sudoku.gameServer.repository;

import java.util.concurrent.*;
import java.util.Map;
import java.util.Iterator;
import org.springframework.stereotype.Component;

import sudoku.gameServer.model.Game;

@Component
public class GameStore {
    private final Map<String, Game> games = new ConcurrentHashMap<>();
    public void save(Game g) { games.put(g.getGameId(), g); }
    public void remove(Game g) { games.remove(g.getGameId(), g); }
    public Game get(String id) { return games.get(id); }
    public Game playersGame(String id) {
        Iterator<Map.Entry<String, Game>> iterator = games.entrySet().iterator();
        while (iterator.hasNext()) {
            Map.Entry<String, Game> entry = iterator.next();
            if (entry.getValue().IsPlayer(id))
                return entry.getValue();
        }
        return null;
    }
}