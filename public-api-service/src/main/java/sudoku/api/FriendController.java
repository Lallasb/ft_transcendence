package sudoku.api;

import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestTemplate;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.json.JsonMapper;
import com.fasterxml.jackson.core.JsonProcessingException;


import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;


@RestController 
@RequestMapping ("api")
public class FriendController 
{
	private final RestTemplate restTemplate = new RestTemplate();
	private final String authdServiceUrl = "http://auth_service:8080";
	private final String friendServiceUrl = "http://friends_service:8080";
	private final JsonMapper mapper = JsonMapper.builder().build();


	@GetMapping ("/users/search")
	public ResponseEntity<String> searchUsers(@RequestParam ("q") String q, @RequestParam ("limit") int limit)
	{
		String searchUrl = authdServiceUrl + "/api/auth/users/search?q={q}&limit={limit}";
		String searchResultsJson = restTemplate.getForObject(searchUrl, String.class, q, limit);
		return ResponseEntity.ok(searchResultsJson);
	}

	@PostMapping ("/friend-requests")
	public ResponseEntity<String> sendRequestFriend(@RequestBody Map<String, String> requestBody, @RequestHeader("Authorization") String authorization)
	{
		String toId = requestBody.get("toId");
		

		HttpHeaders authHeaders = new HttpHeaders();
		authHeaders.set("Authorization", authorization);
		
		HttpEntity<Void> authRequest = new HttpEntity<>(authHeaders);
		ResponseEntity<String> autResponse = restTemplate.exchange(authdServiceUrl + "/api/auth/me", HttpMethod.GET, authRequest, String.class);
		try {
			JsonNode authUser = mapper.readTree(autResponse.getBody());
			String fromId = authUser.path("id").asText("");
			if (fromId.isBlank())
				return ResponseEntity.status(502).body("auth response is messing a user id");

			return ResponseEntity.ok(fromId);
			
		} catch (JsonProcessingException e) {
			return ResponseEntity.status(502).body("invalid JSON form auth service");
		}
	}
	
}
