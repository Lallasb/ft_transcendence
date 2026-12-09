package sudoku.api;

import io.swagger.v3.oas.annotations.Operation;
// import jakarta.servlet.http.HttpServletRequest;
import java.util.Map;
import org.springframework.http.*;
// import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.client.RestTemplate;

// import java.io.IOException;
// import java.net.HttpURLConnection;
// import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class UserApiController {

    
    private final RestTemplate restTemplate = new RestTemplate();
    private final String USER_SERVICE_URL = "http://user-service:8080/internal/auth";

    
    @Operation(summary = "Get all users")
    @GetMapping("/users")
    public ResponseEntity<String> getAllUsers() {
        return restTemplate.getForEntity(USER_SERVICE_URL + "/users", String.class);
    }
    @Operation(summary = "Google OAuth2")
    @GetMapping("/oauth2/authorization/google")
    public ResponseEntity<String> googleAskOAuth() {
        return restTemplate.getForEntity("http://user-service:8080" + "/oauth2/authorization/google" , String.class);
    }
    @GetMapping("/login/oauth2/code/google/**")
    public ResponseEntity<String> googleOAuth() {
        return restTemplate.getForEntity("http://user-service:8080" + "/login/oauth2/code/google/**" , String.class);
    }
    @Operation(summary = "Github OAuth2")
    @GetMapping("/login/oauth2/authorization/github")
    public ResponseEntity<String> githubOAuth() {
        return restTemplate.getForEntity(USER_SERVICE_URL + "login/oauth2/authorization/github" , String.class);
    }
    // @Operation(summary = "Get the user of a JWT token")
    // @GetMapping("/me")
    // public ResponseEntity<String> getUserByToken(
    //         @RequestHeader("COOKIE") String auth) {

    //     HttpHeaders headers = new HttpHeaders();
    //     headers.set("COOKIE", auth);
    // //    System.out.println("heyyyyy lalla from me public api");

    //     return restTemplate.exchange(
    //             USER_SERVICE_URL + "/me",
    //             HttpMethod.GET,
    //             new HttpEntity<>(headers),
    //             String.class);
    // }
    @GetMapping("/me")

    public ResponseEntity<String> getUserByToken(
        @CookieValue(value = "jwt-token", required = false) String jwtCookie) 
{

    if (jwtCookie == null || jwtCookie.isBlank()) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Missing jwt cookie");
    }

    HttpHeaders headers = new HttpHeaders();
    headers.add(HttpHeaders.COOKIE, "jwt-token=" + jwtCookie);

    ResponseEntity<String> response = restTemplate.exchange(
            USER_SERVICE_URL + "/me",
            HttpMethod.GET,
            new HttpEntity<>(headers),
            String.class);

    HttpHeaders responseHeaders = new HttpHeaders();
    responseHeaders.setContentType(MediaType.APPLICATION_JSON);

    return ResponseEntity.status(response.getStatusCode())
            .headers(responseHeaders)
            .body(response.getBody());
}

    @Operation(summary = "Get a user by ID")
    @GetMapping("/users/{id}")
    public ResponseEntity<String> getUser(@PathVariable long id) {
        ResponseEntity<String> resp = restTemplate.getForEntity(USER_SERVICE_URL + "/users/" + id, String.class);
        return ResponseEntity.status(resp.getStatusCode())
                             .contentType(MediaType.APPLICATION_JSON)
                             .body(resp.getBody());
    }

    @Operation(summary = "Sign up")
    @PostMapping("/signup")
    public ResponseEntity<String> signup(@RequestBody Map<String, Object> body) {
        ResponseEntity<String> r =
                restTemplate.postForEntity(USER_SERVICE_URL + "/signup", body, String.class);
        HttpHeaders headers = new HttpHeaders();
         headers.put(HttpHeaders.SET_COOKIE,
        r.getHeaders().get(HttpHeaders.SET_COOKIE));
                return ResponseEntity.status(r.getStatusCode()).headers(headers).body(r.getBody());
    }

    @Operation(summary = "Login")
    @PostMapping("/signin")
    public ResponseEntity<String> login(@RequestBody Map<String, Object> body) {
        ResponseEntity<String> r =
                restTemplate.postForEntity(USER_SERVICE_URL + "/signin", body, String.class);
        HttpHeaders headers = new HttpHeaders();
        headers.put(HttpHeaders.SET_COOKIE,
            r.getHeaders().get(HttpHeaders.SET_COOKIE));
        
        return ResponseEntity.status(r.getStatusCode()).headers(headers).body(r.getBody());
    }
    //singout
      @PostMapping("/signout")
    public ResponseEntity<Void> signOut() {
        ResponseCookie cookie = ResponseCookie.from("jwt-token", "")
            .httpOnly(true)
            .secure(false)
            .path("/")
            .sameSite("Strict")
            .maxAge(0)
            .build();

        return ResponseEntity.noContent()
            .header(HttpHeaders.SET_COOKIE, cookie.toString())
            .build();
    }
    // @Operation(summary = "Update a user by ID")
    // @PutMapping("/users/{id}")
    // public ResponseEntity<String> updateUser(@PathVariable long id,
    //                                          @RequestBody Map<String, Object> body) {
    //     ResponseEntity<String> r = restTemplate.exchange(
    //             USER_SERVICE_URL + "/users/" + id, HttpMethod.PUT,
    //             new HttpEntity<>(body), String.class);
    //     return ResponseEntity.status(r.getStatusCode()).body(r.getBody());
    // }

    // @Operation(summary = "Delete a user by ID")
    // @DeleteMapping("/users/{id}")
    // public ResponseEntity<String> deleteUser(@PathVariable long id) {
    //     ResponseEntity<String> r = restTemplate.exchange(
    //             USER_SERVICE_URL + "/users/" + id, HttpMethod.DELETE,
    //             HttpEntity.EMPTY, String.class);
    //     return ResponseEntity.status(r.getStatusCode()).body(r.getBody());
    // }

    // @ExceptionHandler(HttpStatusCodeException.class)
    // public ResponseEntity<String> handleError(HttpStatusCodeException ex) {
    //     return ResponseEntity.status(ex.getStatusCode()).body(ex.getResponseBodyAsString());
    // }
}








