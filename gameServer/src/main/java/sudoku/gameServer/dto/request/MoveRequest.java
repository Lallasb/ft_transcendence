package sudoku.gameServer.dto.request;

public record MoveRequest(Integer row, Integer column, Integer val, String playerId) {}
