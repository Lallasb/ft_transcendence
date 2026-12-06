package sudoku.gameServer.dto.request;

public record MoveRequest(int row, int column, int val, String playerId) {
} 
