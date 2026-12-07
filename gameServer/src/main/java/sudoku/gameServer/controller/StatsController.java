package sudoku.gameServer.controller;

import org.springframework.web.bind.annotation.*;
import sudoku.gameServer.service.StatsService;
import sudoku.gameServer.dto.response.LeaderboardResponse;
import sudoku.gameServer.dto.response.PlayerStatsResponse;

@RestController
public class StatsController {
    private final StatsService statsService;

    public StatsController(StatsService statsService) {
        this.statsService = statsService;
    }

    @GetMapping("/internal/leaderboard")
    public LeaderboardResponse leaderboard(@RequestParam(defaultValue = "10") int limit) {
        return statsService.getLeaderboard(limit);
    }

    @GetMapping("/internal/players/{playerId}/stats")
    public PlayerStatsResponse playerStats(@PathVariable String playerId) {
        return statsService.getPlayerStats(playerId);
    }
}
