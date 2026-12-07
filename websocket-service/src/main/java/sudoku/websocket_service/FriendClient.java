package sudoku.websocket_service;

import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component 
public class FriendClient 
{
	private final RestClient restClient = RestClient.create();
	private final String friendServiceUrl = "http://friends-service:8080";

	public boolean areFriends(String playerId, String friendId)
	{
		return restClient.get()
						.uri(friendServiceUrl + "/internal/friendships/check?playerId={playerId}&friendId={friendId}", playerId, friendId)
						.retrieve()
						.body(Boolean.class);
	}	
}
