package sudoku.websocket_service;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Queue;
import java.util.Set;

import org.springframework.stereotype.Component;

@Component 
public class MatchMaking 
{
	private static final Map<String, Integer> MODE_SIZES = Map.of(
			"solo", 1,
			"duo", 2,
			"trio", 3);

	private final Map<String, Queue<String>> waitingPlayers = new HashMap<>();
	private final Map<String, String> modeByPlayer = new HashMap<>();

	public record JoinResult(boolean accepted, List<String> players) {}

	public boolean supportsMode(String mode)
	{
		return MODE_SIZES.containsKey(mode);
	}

	public synchronized JoinResult joinQueue(String userId, String mode)
	{
		Integer playersNeeded = MODE_SIZES.get(mode);
		if (userId == null || userId.isBlank() || playersNeeded == null || modeByPlayer.containsKey(userId))
			return new JoinResult(false, List.of());

		Queue<String> queue = waitingPlayers.computeIfAbsent(mode, ignored -> new ArrayDeque<>());
		queue.offer(userId);
		modeByPlayer.put(userId, mode);
		if (queue.size() < playersNeeded)
			return new JoinResult(true, List.of());

		List<String> players = new ArrayList<>(playersNeeded);
		for (int i = 0; i < playersNeeded; i++)
		{
			String player = queue.poll();
			players.add(player);
			modeByPlayer.remove(player);
		}
		if (queue.isEmpty())
			waitingPlayers.remove(mode);
		return new JoinResult(true, List.copyOf(players));
	}

	public synchronized boolean leaveQueue(String userId)
	{
		String mode = modeByPlayer.remove(userId);
		if (mode == null)
			return false;
		Queue<String> queue = waitingPlayers.get(mode);
		if (queue == null)
			return false;
		boolean removed = queue.remove(userId);
		if (queue.isEmpty())
			waitingPlayers.remove(mode);
		return removed;
	}
	
}
