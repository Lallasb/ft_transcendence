package sudoku.websocket_service.client;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component 
public class FriendClient 
{
	private final RestClient restClient = RestClient.create();
	private final String friendServiceUrl = "http://friends-service:8080";
	public record FriendRequestActionBody(Long userId) {}
	public record SendFriendRequestBody(Long fromId, Long toId) {}

	public String sendRequest(String fromId, String toId)
	{
		try {
			return restClient.post()
							.uri(friendServiceUrl + "/internal/friend-requests")
							.body(new SendFriendRequestBody(Long.valueOf(fromId), Long.valueOf(toId)))
							.retrieve()
							.body(String.class);
			
		} catch (Exception e) {
			return null;
		}
	}


	public boolean areFriends(String playerId, String friendId)
	{
		try {
			Boolean friend = restClient.get()
							.uri(friendServiceUrl + "/internal/friendships/check?userId={userId}&friendId={friendId}", playerId, friendId)
							.retrieve()
							.body(Boolean.class);
			return  Boolean.TRUE.equals(friend);
		} catch (Exception e) {
			return false;
		}
	}	


	public String acceptRequest(String requestId, String playerId)
	{
		try {
			return restClient.post()
							.uri(friendServiceUrl +  "/internal/friend-requests/{requestId}/accept", requestId)
							.body(new FriendRequestActionBody(Long.valueOf(playerId)))
							.retrieve()
							.body(String.class);
			
		} catch (Exception e) {
			return null;
		}
	}


	public String declineRequest(String requestId, String playerId)
	{
		try {
			return restClient.post()
							.uri(friendServiceUrl +  "/internal/friend-requests/{requestId}/decline", requestId)
							.body(new FriendRequestActionBody(Long.valueOf(playerId)))
							.retrieve()
							.body(String.class);
			
		} catch (Exception e) {
			return null;
		}
	}


	public List<String> getFriendIds(String playerId)
	{
		try {
			Long[] ids = restClient.get()
							.uri(friendServiceUrl + "/internal/friends/{userId}", playerId)
							.retrieve()
							.body(Long[].class);
			if (ids == null)
				return List.of();
			List<String> friendIds = new ArrayList<>();
			for (Long id : ids)
				friendIds.add(String.valueOf(id));
			return friendIds;
			
		} catch (Exception e) {
			return List.of();
		}
	}

}
