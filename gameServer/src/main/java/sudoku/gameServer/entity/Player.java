package sudoku.gameServer.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
// import jakarta.persistence.GeneratedValue;
// import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Duration;
// import java.time.LocalDateTime;

import lombok.Getter;
import lombok.Setter;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;

@Entity 
@Table(name = "players")
@Getter
@Setter

@AllArgsConstructor
// @NoArgsConstructor //why??

public class Player {

    @Id
    @Column(name = "player_id")
    private String playerId;
    @Column(name = "easy_best_time")
    private Duration easyBestTime;
    @Column(name = "medium_best_time")
    private Duration mediumBestTime;
    @Column(name = "hard_best_time")
    private Duration hardBestTime;
    @Column(name = "wins")
    private long wins;
    @Column(name = "best_score")
    private long bestScore;
    @Column(name = "cumulative_score")
    private long cumulativeScore;
    public Player(String id) {
        playerId = id;
    }
    public void addToCumulativeScore(long newScore) {
        cumulativeScore += newScore;
    }
    public void addToWins() {
        wins += 1;
    }
}
