package sudoku.gameServer.dto.response;

public record PlayerGameResponse(int[][] grid, int mistakes, boolean finished) {
}
