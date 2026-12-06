package sudoku.gameServer.dto.response;

import java.util.List;

public record ProgressResponse(List<PlayerProgress> players) {}
