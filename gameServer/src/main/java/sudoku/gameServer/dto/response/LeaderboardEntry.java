package sudoku.gameServer.dto.response;

public record LeaderboardEntry(int rank, String playerId, long wins,
                               long bestScore, long cumulativeScore) {}
