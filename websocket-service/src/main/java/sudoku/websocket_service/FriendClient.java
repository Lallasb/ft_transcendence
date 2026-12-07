package sudoku.websocket_service;

import java.util.List;

import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component 
public class FriendClient 
{
	private final RestClient restClient = RestClient.create();
	private final String friendServiceUrl = "http://friends-service:8080";
	public record FriendRequestActionBody(String playerId) {}
	public record SendFriendRequestBody(String fromId, String toId) {}

	public String sendRequest(String fromId, String toId)
	{
		return restClient.post()
						.uri(friendServiceUrl + "/internal/friend-requests")
						.body(new SendFriendRequestBody(fromId, toId))
						.retrieve()
						.body(String.class);
	}

	public boolean areFriends(String playerId, String friendId)
	{
		return restClient.get()
						.uri(friendServiceUrl + "/internal/friendships/check?playerId={playerId}&friendId={friendId}", playerId, friendId)
						.retrieve()
						.body(Boolean.class);
	}	

	public String acceptRequest(String requestId, String playerId)
	{
		return restClient.post()
						.uri(friendServiceUrl +  "/internal/friend-requests/{requestId}/accept", requestId)
						.body(new FriendRequestActionBody(playerId))
						.retrieve()
						.body(String.class);
	}

	public String declineRequest(String requestId, String playerId)
	{
		return restClient.post()
						.uri(friendServiceUrl +  "/internal/friend-requests/{requestId}/decline", requestId)
						.body(new FriendRequestActionBody(playerId))
						.retrieve()
						.body(String.class);
	}

	public List<String> getFriendIds(String playerId)
	{
		return restClient.get()
						.uri(friendServiceUrl + "/internal/friendships/{playerId}/friends", playerId)
						.retrieve()
						.body(new ParameterizedTypeReference<List<String>>() {});
	}

}
