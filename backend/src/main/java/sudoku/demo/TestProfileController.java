package suduku.demo;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;


@RestController
@RequestMapping("/api/users")
public class TestProfileController {

    private static final String PREFIX = "Bearer test-token-";
    private static final String DEFAULT_AVATAR = "/avatars/default.png";

    // What the owner sees (with email) and what everyone sees (without email)
    public record Profile(String username, String email, String avatarUrl, boolean online) {}
    public record PublicProfile(String username, String avatarUrl, boolean online) {}
    public record UpdateRequest(String username, String avatarUrl) {}

    private final Map<String, Profile> profiles = new ConcurrentHashMap<>();

  
    private String emailFrom(String header) {
        if (header == null || !header.startsWith(PREFIX)) return null;
        return header.substring(PREFIX.length());
    }

    // First time we see a user, give them a default profile
    private Profile getOrCreate(String email) {
        return profiles.computeIfAbsent(email,
                e -> new Profile(e.split("@")[0], e, DEFAULT_AVATAR, true));
    }

    @GetMapping("/me")
    public ResponseEntity<?> me(
            @RequestHeader(value = "Authorization", required = false) String header) {
        String email = emailFrom(header);
        if (email == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Not logged in"));
        }
        return ResponseEntity.ok(getOrCreate(email));
    }

    @PutMapping("/me")
    public ResponseEntity<?> update(
            @RequestHeader(value = "Authorization", required = false) String header,
            @RequestBody UpdateRequest req) {
        String email = emailFrom(header);
        if (email == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Not logged in"));
        }
        Profile old = getOrCreate(email);

        String newName = (req.username() == null || req.username().isBlank())
                ? old.username() : req.username().trim();
        String newAvatar = (req.avatarUrl() == null || req.avatarUrl().isBlank())
                ? old.avatarUrl() : req.avatarUrl();

        boolean taken = profiles.values().stream().anyMatch(
                p -> !p.email().equals(email) && p.username().equalsIgnoreCase(newName));
        if (taken) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("error", "Username already taken"));
        }

        Profile updated = new Profile(newName, email, newAvatar, true);
        profiles.put(email, updated);
        return ResponseEntity.ok(updated);
    }

    @GetMapping("/{username}")
    public ResponseEntity<?> byUsername(@PathVariable String username){
        return profiles.values().stream()
                .filter(p -> p.username().equalsIgnoreCase(username))
                .findFirst()
                .<ResponseEntity<?>>map(p -> ResponseEntity.ok(
                        new PublicProfile(p.username(), p.avatarUrl(), p.online())))
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "User not found")));
    }
}