package sudoku.gameServer.dto.request;

public record CreateGameRequest(String level, int numPlayers, String[] playerIds) {
} 
