package sudoku.api;

import org.springframework.http.HttpHeaders;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.HttpStatusCodeException;



import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;


@RestController 
@RequestMapping ("/api")
public class FriendController 
{

	private final String userServiceUrl = "http://user-service:8080";
	private final String friendServiceUrl = "http://friends-service:8080";
	private final RestClient restClient = RestClient.create();


	@GetMapping ("/users/search")
	public ResponseEntity<String> searchUsers(@RequestParam ("q") String q,
												@RequestParam (value = "limit", defaultValue = "10") int limit,
												@RequestHeader(value = HttpHeaders.COOKIE, required = false) String cookie)
	{	return relay (restClient.get()
						.uri(userServiceUrl + "/internal/auth/users/search?q={q}&limit={limit}", q, limit)
						.headers(h -> { if (cookie != null) h.set(HttpHeaders.COOKIE, cookie); })
						.retrieve()
						.toEntity(String.class));
	}

	@PostMapping ("/friend-requests")
	public ResponseEntity<String> sendRequestFriend(@RequestBody Map<String, Object> requestBody,
												 @RequestHeader
												 (value = HttpHeaders.COOKIE, required = false) String cookie)
	{
		return relay ( restClient.post()
						.uri(friendServiceUrl + "/friend-requests")
						.headers(h -> { if (cookie != null) h.set(HttpHeaders.COOKIE, cookie); })
						.body(requestBody)
						.retrieve()
						.toEntity(String.class));
	}

	@GetMapping ("/users/friends")
	public ResponseEntity<String> getFriends(@RequestHeader
												(value = HttpHeaders.COOKIE, required = false) String cookie)
	{
		return relay (restClient.get()
						.uri(friendServiceUrl + "/users/friends")
						.headers(h -> { if (cookie != null) h.set(HttpHeaders.COOKIE, cookie); })
						.retrieve()
						.toEntity(String.class));
	}

	@DeleteMapping ("/users/friends/{friendId}")
	public ResponseEntity<Void> removeFriend(@PathVariable String friendId, 
											@RequestHeader(value = HttpHeaders.COOKIE, required = false) String cookie)
	{
		var r = restClient.delete()
						.uri(friendServiceUrl + "/users/friends/{friendId}", friendId)
						.headers(h -> { if (cookie != null) h.set(HttpHeaders.COOKIE, cookie); })
						.retrieve()
						.toBodilessEntity();
		return ResponseEntity.status(r.getStatusCode()).build();
	}

	@GetMapping ("/friend-requests/incoming")
	public ResponseEntity<String> getIncomingFriendRequests(@RequestHeader
															(value = HttpHeaders.COOKIE, required = false) String cookie)
	{
		return relay (restClient.get()
						.uri(friendServiceUrl + "/friend-requests/incoming")
						.headers(h -> { if (cookie != null) h.set(HttpHeaders.COOKIE, cookie);})
						.retrieve()
						.toEntity(String.class));
	}

	@PostMapping ("/friend-requests/{requestId}/accept")
	public ResponseEntity<String> acceptFriendRequest(@PathVariable String requestId ,
													 @RequestHeader(value = HttpHeaders.COOKIE, required = false) String cookie)
	{
		return relay (restClient.post()
						.uri(friendServiceUrl + "/friend-requests/{requestId}/accept", requestId)
						.headers(h -> { if (cookie != null) h.set(HttpHeaders.COOKIE, cookie);})
						.retrieve()
						.toEntity(String.class));
	}


	@PostMapping ("/friend-requests/{requestId}/decline")
	public ResponseEntity<String> declineFriendRequest(@PathVariable String requestId , 
														@RequestHeader(value = HttpHeaders.COOKIE, required = false) String cookie)
	{
		return relay( restClient.post()
						.uri(friendServiceUrl + "/friend-requests/{requestId}/decline", requestId)
						.headers(h -> {if (cookie != null) h.set(HttpHeaders.COOKIE, cookie);})
						.retrieve()
						.toEntity(String.class));
	}

	private static ResponseEntity<String> relay(ResponseEntity<String> r)
	{
		var response = ResponseEntity.status(r.getStatusCode());
		if (r.getHeaders().getContentType() != null)
			response.contentType(r.getHeaders().getContentType());
		return response.body(r.getBody());
	}
	
}
