package sudoku.gameServer.exception;

public class InvalidLevelException extends InvalidGameRequestException {
    public InvalidLevelException(String message) { super("level", message); }
}