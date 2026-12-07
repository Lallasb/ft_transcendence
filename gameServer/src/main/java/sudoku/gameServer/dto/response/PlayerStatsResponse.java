package sudoku.gameServer.dto.response;

public record PlayerStatsResponse(String playerId, long rank, long wins,
                                  long bestScore, long cumulativeScore,
                                  Long easyBestTimeMs, Long mediumBestTimeMs, Long hardBestTimeMs) {}
