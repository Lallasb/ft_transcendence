package sudoku.gameServer.service;

import java.util.ArrayList;
import java.util.List;
import java.time.Duration;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.stereotype.Service;

import lombok.RequiredArgsConstructor;

import sudoku.gameServer.dto.response.LeaderboardEntry;
import sudoku.gameServer.dto.response.LeaderboardResponse;
import sudoku.gameServer.dto.response.PlayerStatsResponse;
import sudoku.gameServer.exception.PlayerNotFoundException;
import sudoku.gameServer.entity.Player;
import sudoku.gameServer.model.Game;
import sudoku.gameServer.repository.PlayerRepository;


@Service
@RequiredArgsConstructor 
public class StatsService {
    private final PlayerRepository playerRepository;

    private static boolean isBetter(Duration candidate, Duration current) {
        return candidate != null && (current == null || candidate.compareTo(current) < 0);
    }

    @Transactional
    public void saveMatch(Game game) {
        for (int i = 0; i < game.getNumPlayers(); i++) {
            String id = game.GetPlayerId(i);
            Player player = playerRepository.findById(id).orElseGet(() -> new Player(id));
            int level = game.GetLevel();
            long score = game.GetScore(id);
            player.addToCumulativeScore(score);
            if (game.IsWinner(id)) {
                player.addToWins();
                if (player.getBestScore() < score)
                    player.setBestScore(score);

                Duration time = game.getTime(id);
                switch (level) {
                    case 1 -> { if (isBetter(time, player.getEasyBestTime()))   player.setEasyBestTime(time); }
                    case 2 -> { if (isBetter(time, player.getMediumBestTime())) player.setMediumBestTime(time); }
                    case 3 -> { if (isBetter(time, player.getHardBestTime()))   player.setHardBestTime(time); }
                }
            }
            playerRepository.save(player);
        }
    }

    private static final int MAX_LIMIT = 100;

    @Transactional(readOnly = true)
    public LeaderboardResponse getLeaderboard(int limit) {
        int safeLimit = Math.max(1, Math.min(limit, MAX_LIMIT));

        Sort order = Sort.by(
            Sort.Order.desc("wins"),
            Sort.Order.desc("cumulativeScore"),
            Sort.Order.desc("bestScore"),
            Sort.Order.asc("playerId"));

        List<Player> top = playerRepository
            .findAll(PageRequest.of(0, safeLimit, order))
            .getContent();

        List<LeaderboardEntry> entries = new ArrayList<>();
        for (int i = 0; i < top.size(); i++) {
            Player p = top.get(i);
            entries.add(new LeaderboardEntry(i + 1, p.getPlayerId(), p.getWins(),
                                            p.getBestScore(), p.getCumulativeScore()));
        }
        return new LeaderboardResponse(entries);
    }

    private long rankOf(Player p) {
        long w = p.getWins(), cs = p.getCumulativeScore(), bs = p.getBestScore();
        String id = p.getPlayerId();

        long ahead = playerRepository.countByWinsGreaterThan(w)
            + playerRepository.countByWinsAndCumulativeScoreGreaterThan(w, cs)
            + playerRepository.countByWinsAndCumulativeScoreAndBestScoreGreaterThan(w, cs, bs)
            + playerRepository.countByWinsAndCumulativeScoreAndBestScoreAndPlayerIdLessThan(w, cs, bs, id);

        long rank = ahead + 1;
        return rank;
    }

    @Transactional(readOnly = true)
    public PlayerStatsResponse getPlayerStats(String playerId) {
        Player p = playerRepository.findById(playerId)
            .orElseThrow(() -> new PlayerNotFoundException("Player " + playerId + " not found"));

        long rank = rankOf(p);
        Duration d;
        long best_easy = 0;
        d = p.getEasyBestTime();
        if (d != null)
            best_easy = d.toMillis();
        long best_medium = 0;
        d = p.getMediumBestTime();
        if (d != null)
            best_medium = d.toMillis();
        long best_hard = 0;
        d = p.getHardBestTime();
        if (d != null)
            best_hard = d.toMillis();
        return new PlayerStatsResponse(p.getPlayerId(), rank, p.getWins(),
            p.getBestScore(), p.getCumulativeScore(),
            best_easy, best_medium, best_hard);
    }
}
