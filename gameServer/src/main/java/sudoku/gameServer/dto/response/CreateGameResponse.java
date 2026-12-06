package sudoku.gameServer.dto.response;

public record CreateGameResponse(int[][] grid, String gameId) {
}
