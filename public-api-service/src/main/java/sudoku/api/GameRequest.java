
package sudoku.api;

public record GameRequest(String level, int numPlayers, String[] playerIds) {
}
