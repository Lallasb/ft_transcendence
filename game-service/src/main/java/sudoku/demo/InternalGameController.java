
package sudoku.demo;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/internal/games")
public class InternalGameController {

    private final GameRepository gameRepository;

    public InternalGameController(GameRepository gameRepository) {
        this.gameRepository = gameRepository;
    }

    @GetMapping
    public Map<Integer, String> getAllGames() {
        return gameRepository.findAll().stream()
                .collect(Collectors.toMap(
                        Game::getId,
                        Game::getName,
                        (first, second) -> first,
                        LinkedHashMap::new
                ));
    }

    @GetMapping("/{id}")
    public String getGame(@PathVariable int id) {
        Game game = gameRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Game Not Found"));

        return game.getName();
    }


    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public String createGame(@RequestBody GameRequest request) 
    {
        Game game = new Game(request.name());
        Game savedGame = gameRepository.save(game);
        return "Created Game ID: " + savedGame.getId();
    }



    @PutMapping("/{id}")
    public String updateGame(@PathVariable int id, @RequestBody GameRequest request)
    {
        Game game = gameRepository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Game Not Found"));

        game.setName(request.name());
        gameRepository.save(game);

        return "Updated Game ID: " + id;
    }


    @DeleteMapping("/{id}")
    public String deleteGame(@PathVariable int id) {
        Game game = gameRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Game Not Found"));

        gameRepository.delete(game);

        return "Deleted Game ID: " + id;
    }
}
