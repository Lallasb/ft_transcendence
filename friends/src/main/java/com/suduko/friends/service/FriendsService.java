package com.suduko.friends.service;

import com.suduko.friends.entity.Friends;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
public class FriendsService {
    @Value("${spring.jwt.secret}")
    private String secret;

    @Value("${user-service.url:http://user-service:8080}")
    private String userServiceUrl;

    private final RestClient restClient = RestClient.create();

    @JsonIgnoreProperties(ignoreUnknown = true)
    private record UserInfo(String username) {}

    public String getUsername(Long userId, String cookie) {
        try {
            UserInfo user = restClient.get()
                    .uri(userServiceUrl + "/internal/auth/{id}", userId)
                    .header(HttpHeaders.COOKIE, cookie)
                    .retrieve()
                    .body(UserInfo.class);
            return user.username();
        } 
        catch (Exception e) {
            return null;
        }
    }

    public Long getUserIdFromCookie(String cookie) {
        if (cookie == null) {
            return null;
        }

        String token = cookie;
        for (String part : cookie.split(";")) {
            String item = part.trim();
            if (item.startsWith("jwt-token=")) {
                token = item.substring("jwt-token=".length());
                break;
            }
        }

        try {
            var claims = Jwts.parser()
                    .verifyWith(Keys.hmacShaKeyFor(secret.getBytes()))
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
            return Long.parseLong(claims.getSubject());
        } catch (JwtException | IllegalArgumentException e) {
            return null;
        }
    }
}
