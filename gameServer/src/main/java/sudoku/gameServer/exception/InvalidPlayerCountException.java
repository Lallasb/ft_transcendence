package sudoku.gameServer.exception;

public class InvalidPlayerCountException extends InvalidGameRequestException {
    public InvalidPlayerCountException(String message) { super("numPlayers", message); }
}