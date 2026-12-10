package sudoku.gameServer.exception;

public class InvalidMoveException extends InvalidGameRequestException {
    public InvalidMoveException(String field, String message) { super(field, message); }
}