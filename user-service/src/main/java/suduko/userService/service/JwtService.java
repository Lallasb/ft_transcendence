package suduko.userService.service;

import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.util.Date;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import lombok.Data;
import suduko.userService.entity.User;
import suduko.userService.repository.UserRepository;


@Service
@Data 
public class JwtService {
    @Value("${spring.jwt.secret}")
    private String secret;
    private final UserRepository userRepository;
    public String generateToken(Long id)
    {
        return Jwts.builder()
            .subject(String.valueOf(id))
            // .subject(username)
            .issuedAt(new Date())
            .expiration(new Date(System.currentTimeMillis() + 1000 * 60 * 60))
            .signWith(Keys.hmacShaKeyFor(secret.getBytes()))
                .compact();
    }
    //   .expiration(new Date(System.currentTimeMillis() + 3600000)) // 1 hour
            // .signWith(Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8)))
    
//validate

    public boolean validateToken(String token)
    {
        try
        {
            var claims = Jwts.parser()
            .verifyWith(Keys.hmacShaKeyFor(secret.getBytes()))
            .build()
            .parseSignedClaims(token)
            .getPayload();
            return claims.getExpiration().after(new Date());
        }
        catch(JwtException e)
        {
            return false;
        }
    }
// 

public String getUsernameFromToken(HttpServletRequest req)
{
    var header = req.getCookies();
    if (header == null)
    {
        return null;
    }
      String token = null;
        for (Cookie c : req.getCookies())
        {
            if ("jwt-token".equals(c.getName()))
            {
                token = c.getValue();
                break;
            }
        }
        if (token == null)
        {
            return null;
        }
    try
    {
        var claims = Jwts.parser()
            .verifyWith(Keys.hmacShaKeyFor(secret.getBytes()))
            .build()
            .parseSignedClaims(token)
            .getPayload();
        Long id = Long.parseLong(claims.getSubject());
        return userRepository.findById(id)
            .map(User::getUsername)
            .orElse(null);
    }
    catch (JwtException | IllegalArgumentException e)
    {
        return null;
    }

}
public String getUsernameFromToken(String token)
{
  
   var claims = Jwts.parser()
            .verifyWith(Keys.hmacShaKeyFor(secret.getBytes()))
            .build()
            .parseSignedClaims(token)
            .getPayload();
            return claims.getSubject();
}
public Long getIdFromToken(String token)
{
        var claims = Jwts.parser()
                 .verifyWith(Keys.hmacShaKeyFor(secret.getBytes()))
                 .build()
                 .parseSignedClaims(token)
                 .getPayload();
         return Long.parseLong(claims.getSubject());
}
public Long getUserIdFromToken(HttpServletRequest req)
{
     var header = req.getCookies();
    if (header == null)
    {
        return null;
    }
      String token = null;
        for (Cookie c : req.getCookies())
        {
            if ("jwt-token".equals(c.getName()))
            {
                token = c.getValue();
                break;
            }
        }
        if (token == null)
        {
            return null;
        }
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
/// save the token in httponly
/// generate the token when user signup
/// verify email whene user sign up
/// 


}
