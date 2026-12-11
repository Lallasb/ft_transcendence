package suduko.userService.service;

import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.util.Date;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.util.WebUtils;
import lombok.RequiredArgsConstructor;
import suduko.userService.entity.User;
import suduko.userService.repository.UserRepository;

@Service
@RequiredArgsConstructor
public class JwtService {

    @Value("${spring.jwt.secret}")
    private String secret;
    private final UserRepository userRepository;


    public String generateToken(Long id)
    {
        return Jwts.builder()
                .subject(String.valueOf(id))
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + 1000 * 60 * 60))
                .signWith(Keys.hmacShaKeyFor(secret.getBytes()))
                .compact();
    }

    public Long getIdFromToken(String token)
    {
        try {
            var claims = Jwts.parser()
                    .verifyWith(Keys.hmacShaKeyFor(secret.getBytes()))
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
            return Long.parseLong(claims.getSubject());
        }
        catch (JwtException | IllegalArgumentException e) 
        {
            return null;
        }
    }

    public boolean validateToken(String token)
    {
        return getIdFromToken(token) != null;
    }

    public Long getUserIdFromToken(HttpServletRequest req)
    {
        Cookie cookie = WebUtils.getCookie(req, "jwt-token");
        if (cookie == null)
            return null;
        return getIdFromToken(cookie.getValue());
    }

    public String getUsernameFromToken(HttpServletRequest req)
    {
        Long id = getUserIdFromToken(req);
        if (id == null)
            return null;
        return userRepository.findById(id).map(User::getUsername).orElse(null);
    }
}