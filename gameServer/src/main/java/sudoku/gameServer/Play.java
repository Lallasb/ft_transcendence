package sudoku.gameServer;

import java.time.Instant;

public class Play {
    String  PlayerId;
    int[][] Grid = new int[9][9];
    int     mistakes;
    Instant startTime;
    Instant endTime;
    int     Clues;
    int     hints;
    int     score;
    Play(int[][] puzzle, int clues, String id) {
        for(int i = 0; i < 9; i++) {
            Grid[i] = puzzle[i].clone();
        }
        mistakes = 0;
        startTime = Instant.now();
        Clues = clues;
        hints = 0;
        score = 0;
    }
}
