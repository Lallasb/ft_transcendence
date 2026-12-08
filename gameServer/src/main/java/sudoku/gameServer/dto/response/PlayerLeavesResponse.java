package sudoku.gameServer.dto.response;

public record PlayerLeavesResponse (boolean GameFinished, String WinnerId) {
    
}
