package sudoku.gameServer.dto.response;

public record RankingResponse(boolean finished, String[] rank, long[] scores) {}

