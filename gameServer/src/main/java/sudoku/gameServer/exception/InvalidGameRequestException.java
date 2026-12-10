package sudoku.gameServer.exception;

public abstract class InvalidGameRequestException extends RuntimeException {
    private final String field;
    protected InvalidGameRequestException(String field, String message) {
        super(message);
        this.field = field;
    }
    public String getField() { return field; }
}