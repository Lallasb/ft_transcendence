package sudoku.websocket_service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;

import org.junit.jupiter.api.Test;

class MatchMakingTest {

	@Test
	void soloMatchStartsWithOnePlayer() {
		MatchMaking matchmaking = new MatchMaking();

		MatchMaking.JoinResult result = matchmaking.joinQueue("solo-player", "solo");

		assertTrue(result.accepted());
		assertEquals(List.of("solo-player"), result.players());
	}

	@Test
	void duoAndTrioQueuesWaitForTheirSelectedPlayerCounts() {
		MatchMaking matchmaking = new MatchMaking();

		assertTrue(matchmaking.joinQueue("duo-1", "duo").players().isEmpty());
		assertEquals(List.of("duo-1", "duo-2"),
				matchmaking.joinQueue("duo-2", "duo").players());

		assertTrue(matchmaking.joinQueue("trio-1", "trio").players().isEmpty());
		assertTrue(matchmaking.joinQueue("trio-2", "trio").players().isEmpty());
		assertEquals(List.of("trio-1", "trio-2", "trio-3"),
				matchmaking.joinQueue("trio-3", "trio").players());
	}

	@Test
	void leavingQueueAllowsPlayerToJoinAnotherMode() {
		MatchMaking matchmaking = new MatchMaking();

		assertTrue(matchmaking.joinQueue("player", "duo").accepted());
		assertTrue(matchmaking.leaveQueue("player"));

		MatchMaking.JoinResult result = matchmaking.joinQueue("player", "solo");
		assertTrue(result.accepted());
		assertEquals(List.of("player"), result.players());
	}
}
