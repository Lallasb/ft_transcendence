package suduko.userService.service;

import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import lombok.AllArgsConstructor;

@Service
public class JwtService {
    @Value("${spring.jwt.secret}")
    private String secret;
    public String generateToken(String username)
    {
        return Jwts.builder()
            .subject(username)
            .issuedAt(new Date())
            .expiration(new Date(System.currentTimeMillis() + 1000 * 60 * 60))
            .signWith(Keys.hmacShaKeyFor(secret.getBytes()))
                .compact();
    }
    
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

//extract user  info
    public boolean extractUserFromToken(String authHeader)
    {
        // var token = authHeader.replace("Bearer ","");
        // var validToken =validateToken(token);
        // extract user info to return it 
        return(true);
    }
// 
public String getEmailFromToken(String token)
{
   var claims = Jwts.parser()
            .verifyWith(Keys.hmacShaKeyFor(secret.getBytes()))
            .build()
            .parseSignedClaims(token)
            .getPayload();
            return claims.getSubject();
        
}




}
