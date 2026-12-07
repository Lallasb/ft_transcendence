package sudoku.gameServer.repository;


import sudoku.gameServer.entity.Player;

import org.springframework.data.jpa.repository.JpaRepository;

public interface PlayerRepository extends JpaRepository<Player, String> {
    long countByWinsGreaterThan(long wins);

    long countByWinsAndCumulativeScoreGreaterThan(long wins, long cumulativeScore);

    long countByWinsAndCumulativeScoreAndBestScoreGreaterThan(
            long wins, long cumulativeScore, long bestScore);

    long countByWinsAndCumulativeScoreAndBestScoreAndPlayerIdLessThan(
            long wins, long cumulativeScore, long bestScore, String playerId);
}