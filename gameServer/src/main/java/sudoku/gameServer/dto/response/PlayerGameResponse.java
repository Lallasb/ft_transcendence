package sudoku.gameServer.dto.response;

public record PlayerGameResponse(String gameId, String level, int[][] originalGrid, 
    int[][] grid, int mistakes, long time, String[] playerIds) {
}
