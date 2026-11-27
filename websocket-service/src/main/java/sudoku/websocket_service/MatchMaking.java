package sudoku.websocket_service;

import java.util.ArrayDeque;
import java.util.List;
import java.util.Queue;

import org.springframework.stereotype.Component;

@Component 
public class MatchMaking 
{
	private final Queue<String> waitingPlayers = new ArrayDeque<>();

	public synchronized boolean joinQueue(String userId)
	{
		if (waitingPlayers.contains(userId))
			return false;
		waitingPlayers.offer(userId);
		return true;
	}

	public synchronized boolean leaveQueue(String userId)
	{
		return waitingPlayers.remove(userId);
	}

	public synchronized List<String> takePlayersForMatch()
	{
		if (waitingPlayers.size() < 3)
			return List.of();
		return List.of(	waitingPlayers.poll(),
						waitingPlayers.poll(),
						waitingPlayers.poll()
						);
	}
	
}
