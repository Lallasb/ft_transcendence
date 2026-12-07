package sudoku.gameServer.dto.response;

import java.util.List;

public record LeaderboardResponse(List<LeaderboardEntry> entries) {}
