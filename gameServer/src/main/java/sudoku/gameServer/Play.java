package sudoku.gameServer;

import java.time.Duration;
import java.time.Instant;

public class Play {
    String  PlayerId;
    int[][] Grid = new int[9][9];
    int     level;
    int     mistakes;
    Instant startTime;
    Instant endTime;
    int     Clues;
    int     hints;
    int     score;
    boolean finished;
    void 					IncrementClues(int row, int col, int val) {
		if (Grid[row][col] == 0) {
			Grid[row][col] = val;
			Clues += 1;
			if (Clues == 81) {
                endTime = Instant.now();
				finished = true;
                CalcScore();
            }
		}
	}
    int     CalcScore() {
        if (Clues != 81)
            return (Clues - mistakes - hints);
        Duration d = Duration.between(startTime, endTime);
        score = level * 1000;
        if (mistakes == 0 && hints == 0)
            score += 500;
        if (level == 1 && d.getSeconds() <= 180)
            score += 500;
        if (level == 2 && d.getSeconds() <= 360)
            score += 1000;
        if (level == 1 && d.getSeconds() <= 600)
            score += 2000;
        return score;
    }
    Play(int[][] puzzle, int clues, String id) {
        for(int i = 0; i < 9; i++) {
            Grid[i] = puzzle[i].clone();
        }
        PlayerId = id;
        mistakes = 0;
        startTime = Instant.now();
        Clues = clues;
        hints = 0;
        score = 0;
    }
}
