package sudoku.gameServer.dto.response;

public record PlayerGameResponse(int[][] grid, int clues, int mistakes, long time, boolean finished) {
}
