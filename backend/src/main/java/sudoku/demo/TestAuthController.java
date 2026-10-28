package suduku.demo;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")   // every endpoint below starts with /api/auth
public class TestAuthController {

   
    private final Map<String, String> users = new ConcurrentHashMap<>();

    private static final String PREFIX = "Bearer test-token-";

    // The JSON the frontend sends becomes this object automatically
    public record AuthRequest(String email, String password) {}

    @PostMapping("/signup")
    public ResponseEntity<?> signup(@RequestBody AuthRequest req) {
        if (users.containsKey(req.email())) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("error", "Email already used"));
        }
        users.put(req.email(), req.password());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of("email", req.email()));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody AuthRequest req) {
        String saved = users.get(req.email());
        if (saved == null || !saved.equals(req.password())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Wrong email or password"));
        }
        return ResponseEntity.ok(Map.of("token", "test-token-" + req.email()));
    }

    @GetMapping("/me")
    public ResponseEntity<?> me(
            @RequestHeader(value = "Authorization", required = false) String header) {
        if (header == null || !header.startsWith(PREFIX)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Not logged in"));
        }
        String email = header.substring(PREFIX.length());
        return ResponseEntity.ok(Map.of("email", email));
    }
}




///heapernet
//entity => class of users in the database