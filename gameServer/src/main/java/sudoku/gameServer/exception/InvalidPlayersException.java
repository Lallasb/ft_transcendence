package sudoku.gameServer.exception;

public class InvalidPlayersException extends InvalidGameRequestException {
    public InvalidPlayersException(String message) { super("playerIds", message); }
}