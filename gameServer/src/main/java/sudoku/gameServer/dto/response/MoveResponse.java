package sudoku.gameServer.dto.response;

public record MoveResponse(boolean valid, int mistakes, int[][] grid, boolean finished, boolean win, String winnerId) {
}
