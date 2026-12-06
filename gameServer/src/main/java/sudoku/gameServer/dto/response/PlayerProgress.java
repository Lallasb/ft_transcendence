package sudoku.gameServer.dto.response;

public record PlayerProgress(String playerId, int clues, int mistakes) {}
