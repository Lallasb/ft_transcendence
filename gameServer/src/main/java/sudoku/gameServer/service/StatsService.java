package sudoku.gameServer.service;

import org.springframework.stereotype.Service;
import lombok.RequiredArgsConstructor;
import sudoku.gameServer.entity.Player;
import sudoku.gameServer.model.Game;
import sudoku.gameServer.repository.PlayerRepository;


@Service
@RequiredArgsConstructor 
public class StatsService {
    private final PlayerRepository playerRepository;

    public void saveMatch(Game game) {
        for (int i = 0; i < game.getNumPlayers(); i++) {
            String id = game.GetPlayerId(i);
            Player player = playerRepository.findById(id).orElseGet(() -> new Player(id));
            int level = game.getLevel();
            long score = game.GetScore(id);
            player.addToCumulativeScore(score);
            if (game.IsWinner(id)) {
                player.addToWins();;
                if (player.getBestScore() < score)
                    player.setBestScore(score);
                if (level == 1 && game.getTime(id).compareTo(player.getEasyBestTime()) < 0)
                    player.setEasyBestTime(game.getTime(id));
                if (level == 2 && game.getTime(id).compareTo(player.getMediumBestTime()) < 0)
                    player.setMediumBestTime(game.getTime(id));
                if (level == 3 && game.getTime(id).compareTo(player.getHardBestTime()) < 0)
                    player.setHardBestTime(game.getTime(id));
            }
            playerRepository.save(player);
        }
    }
}
