package sudoku.gameServer.model;

import java.time.Duration;
import java.time.Instant;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter

public class Play {
    String  PlayerId;
    int[][] Grid = new int[9][9];
    int     level;
    int     mistakes;
    Instant startTime;
    Instant endTime;
    int     initialClues;
    int     Clues;
    long     score;
    boolean finished;
    boolean win;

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
        if (endTime == null) {
            Duration n = Duration.between(startTime, Instant.now());
            return n;
        }
        Duration d = Duration.between(startTime, endTime);
        return d;
    }

    void fail() {
        if (finished)
            return;
        finished = true;
        win = false;
        score = 0;
        endTime = Instant.now();
    }
    void                    DefaultWin() {
        endTime = Instant.now();
        finished = true;
        win = true;
        CalcScore();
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
        if (mistakes >= 3) {
            score = 0;
            return 0;
        }
        if (Clues != 81) {
            score = Clues - initialClues - mistakes;
            if (score < 0)
                score = 0;
            return score;
        }
        Duration d = Duration.between(startTime, endTime);
        score = level * 1000;
        if (mistakes == 0)
            score += 500;
        if (level == 1 && d.getSeconds() <= 180)
            score += 500;
        if (level == 2 && d.getSeconds() <= 360)
            score += 1000;
        if (level == 3 && d.getSeconds() <= 600)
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
        endTime = null;
        Clues = clues;
        initialClues = clues;
        score = 0;
    }
}
