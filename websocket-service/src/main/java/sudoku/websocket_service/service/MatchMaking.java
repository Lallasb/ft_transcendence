package sudoku.websocket_service.service;

import java.util.ArrayDeque;
import java.util.List;
import java.util.Queue;

import org.springframework.stereotype.Component;

@Component 
public class MatchMaking 
{
	private record QueuedPlayer(String playerId, String level, String mode){};
	private final Queue<QueuedPlayer> waitingPlayers = new ArrayDeque<>();

	public synchronized boolean joinQueue(String playerId, String level, String mode)
	{
		if (waitingPlayers.stream().anyMatch(player->player.playerId().equals(playerId)))
			return false;
		waitingPlayers.offer(new QueuedPlayer(playerId, level, mode));
		return true;
	}

	public synchronized boolean leaveQueue(String playerId)
	{
		return waitingPlayers.removeIf(player->player.playerId().equals(playerId));
	}

	public synchronized List<String> takePlayersForMatch(String level, String mode)
	{
		int requiredPlayers = switch (mode)
							{
								case "solo"->1;
								case "duo"->2;
								case "trio"->3;
								default ->0;
							};
		if (requiredPlayers == 0)
			return List.of();
		List<QueuedPlayer> sameLevelPlayers = waitingPlayers.stream()
												.filter(player->player.level().equals(level) && player.mode().equals(mode))
												.limit(requiredPlayers)
												.toList();
		if (sameLevelPlayers.size() < requiredPlayers)
			return List.of();
		waitingPlayers.removeAll(sameLevelPlayers);
		return sameLevelPlayers.stream().map(player->player.playerId()).toList();
	}
	
}
