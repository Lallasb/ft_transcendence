package sudoku.gameServer.model;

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
    long     score;
    boolean finished;
    boolean win;

    // public getters
    public int[][]          GetGrid() {
        return Grid;
    }
    public int              GetMistakes() {
        return mistakes;
    }
    public boolean          IsFinished() {
        return finished;
    }
    public boolean          IsAWin() {
        return win;
    }
    public int              GetClueCount() {
        return Clues;
    }
    public long             GetScore() {
        return score;
    }
    public Duration         getTime() {
        if (!finished) {
            Duration n = Duration.between(startTime, Instant.now());
            return n;
        }
        Duration d = Duration.between(startTime, endTime);
        return d;
    }

    void 					IncrementClues(int row, int col, int val) {
        Grid[row][col] = val;
        Clues += 1;
        if (Clues == 81) {
            endTime = Instant.now();
            finished = true;
            win = true;
            CalcScore();
        }
	}
    long                     CalcScore() {
        if (mistakes == 3)
            return 0;
        if (Clues != 81)
            return (Clues - mistakes);
        Duration d = Duration.between(startTime, endTime);
        score = level * 1000;
        if (mistakes == 0)
            score += 500;
        if (level == 1 && d.getSeconds() <= 180)
            score += 500;
        if (level == 2 && d.getSeconds() <= 360)
            score += 1000;
        if (level == 1 && d.getSeconds() <= 600)
            score += 2000;
        return score;
    }
    public boolean SetMove(int row, int col, int val, boolean valid) {
        if (Grid[row][col] != 0)
            return finished;
        if (valid) {
            IncrementClues(row, col, val);
        } else {
            mistakes++;
            if (mistakes >= 3) {
                finished = true;
                win = false;
            }
        }
        return finished;
    }
    Play(int[][] puzzle, int clues, String id) {
        for(int i = 0; i < 9; i++) {
            Grid[i] = puzzle[i].clone();
        }
        finished = false;
        PlayerId = id;
        mistakes = 0;
        startTime = Instant.now();
        Clues = clues;
        hints = 0;
        score = 0;
    }
}
