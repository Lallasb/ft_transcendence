package sudoku.api;

import io.swagger.v3.oas.annotations.Operation;

import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.client.RestTemplate;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClient;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class UserApiController {

	private final RestClient restClient = RestClient.create();
    private final RestTemplate restTemplate = new RestTemplate();
    private final String USER_SERVICE_URL = "http://user-service:8080/internal/auth";

    
    @GetMapping("/me")
    public ResponseEntity<String> getUserByToken(
        @CookieValue(value = "jwt-token", required = false) String jwtCookie) 
    {

        if (jwtCookie == null || jwtCookie.isBlank()) {
            return ResponseEntity.noContent().build();
        }

        HttpHeaders headers = new HttpHeaders();
        headers.add(HttpHeaders.COOKIE, "jwt-token=" + jwtCookie);

        ResponseEntity<String> response;
        try {
            response = restTemplate.exchange(
                    USER_SERVICE_URL + "/me",
                    HttpMethod.GET,
                    new HttpEntity<>(headers),
                    String.class);
            
        } catch (HttpStatusCodeException e) {
            if(e.getStatusCode().value() != 401)
                throw e;
            return ResponseEntity.noContent().build();
        }

        HttpHeaders responseHeaders = new HttpHeaders();
        responseHeaders.setContentType(MediaType.APPLICATION_JSON);

        return ResponseEntity.status(response.getStatusCode())
                .headers(responseHeaders)
                .body(response.getBody());
    }

    @PostMapping("/signup")
    public ResponseEntity<String> signup(@RequestBody Map<String, Object> body) {
        ResponseEntity<String> r;
        try {
            r = restTemplate.postForEntity(USER_SERVICE_URL + "/signup", body, String.class);
        } catch (HttpStatusCodeException e) {
            if (!e.getStatusCode().is4xxClientError())
                throw e;
            return ResponseEntity.ok()
                                 .contentType(MediaType.APPLICATION_JSON)
                                 .body(e.getResponseBodyAsString());
        }
         HttpHeaders headers = new HttpHeaders();
        headers.put(HttpHeaders.SET_COOKIE,
        r.getHeaders().get(HttpHeaders.SET_COOKIE));
        return ResponseEntity.status(r.getStatusCode()).headers(headers).body(r.getBody());
    }
    
    @PostMapping("/signin")
    public ResponseEntity<String> login(@RequestBody String body)
    {
        try {
            ResponseEntity<String> resp = restClient.post()
                                                .uri(USER_SERVICE_URL + "/signin")
                                                .contentType(MediaType.APPLICATION_JSON)
                                                 .body(body)
                                                 .retrieve()
                                                 .toEntity(String.class);
            String cookie = resp.getHeaders().getFirst("Set-Cookie");
            return ResponseEntity.ok()
                                .header("Set-Cookie", cookie)
                                .body(resp.getBody());
            
        } catch (HttpStatusCodeException e) {
            if (e.getStatusCode().value() == 400)
                return ResponseEntity.ok()
                                     .contentType(MediaType.APPLICATION_JSON)
                                     .body(e.getResponseBodyAsString());
            if(e.getStatusCode().value() != 401)
                throw e;
            return ResponseEntity.ok()
                                 .contentType(MediaType.APPLICATION_JSON)
                                 .body("{\"success\": false,\"message\":\"Invalid username or password\"}");
        }
    }
        //singout
    @PostMapping("/signout")
    public ResponseEntity<Void> signOut() {
        ResponseCookie cookie = ResponseCookie.from("jwt-token", "")
        .httpOnly(true)
        .secure(true)
        .path("/")
        .sameSite("Strict")
        .maxAge(0)
        .build();
        
        return ResponseEntity.noContent()
        .header(HttpHeaders.SET_COOKIE, cookie.toString())
        .build();
    }
    @GetMapping("/users/{id}")
    public ResponseEntity<String> getUser(@PathVariable long id, @RequestHeader(value = "Cookie", required = false) String cookie) 
    {
        LoginGuard.requireLogin(cookie);
        ResponseEntity<String> resp = restTemplate.getForEntity(USER_SERVICE_URL + "/users/" + id, String.class);
        return ResponseEntity.status(resp.getStatusCode())
                                .contentType(MediaType.APPLICATION_JSON)
                                .body(resp.getBody());
    }
    
    @PutMapping("/users/me")
    public ResponseEntity<String> updateUsername(@RequestBody String body, @RequestHeader(value = "Cookie", required = false) String cookie)
    {
       LoginGuard.requireLogin(cookie);
        String answer = restClient.put()
                .uri(USER_SERVICE_URL + "/users/me")
                .contentType(MediaType.APPLICATION_JSON)
                .header("Cookie", cookie)
                .body(body)
                .retrieve()
                .body(String.class);

        return ResponseEntity.ok().contentType(MediaType.APPLICATION_JSON).body(answer);
    }
    
    @PutMapping("/users/me/avatar")
    public ResponseEntity<String> uploadAvatar(@RequestParam("avatar") MultipartFile file,
                            @RequestHeader(value = "Cookie", required = false) String cookie)
    {
        LoginGuard.requireLogin(cookie);
        var box = MultiValueMap.fromSingleValue(Map.of("avatar",file.getResource()));
        String response = restClient.put()
                                    .uri(USER_SERVICE_URL + "/users/me/avatar")
                                    .contentType(MediaType.MULTIPART_FORM_DATA)
                                    .header("Cookie",cookie)
                                    .body(box)
                                    .retrieve()
                                    .body(String.class);
        return ResponseEntity.ok()
                             .contentType(MediaType.APPLICATION_JSON)
                             .body(response);
        
    }
    
    @GetMapping("/avatars/{filename}")
    public ResponseEntity<?> getAvata(@PathVariable String filename)
    {
        ResponseEntity<byte[]> response = restClient.get()
                                                    .uri(USER_SERVICE_URL + "/avatars/{filename}", filename)
                                                    .retrieve()
                                                    .toEntity(byte[].class);

        return ResponseEntity.ok()
                             .contentType(response.getHeaders().getContentType())
                             .body(response.getBody());
    }
   
}








