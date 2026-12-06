package sudoku.gameServer.service;

import org.springframework.stereotype.Service;
import sudoku.gameServer.model.Game;
import sudoku.gameServer.model.Play;
import sudoku.gameServer.repository.GameStore;

@Service 
public class GameService {
    private final GameStore store;
    public GameService(GameStore store) { this.store = store; }


}
