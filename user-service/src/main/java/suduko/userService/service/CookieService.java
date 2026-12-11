package suduko.userService.service;

import java.time.Duration;

import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Component;
import jakarta.servlet.http.HttpServletResponse;
import lombok.Data;
@Component
@Data
public class CookieService {

    private final JwtService jwtService;
    public void addJwtCookie(HttpServletResponse res, String jwt) {
        ResponseCookie cookie = ResponseCookie.from("jwt-token", jwt)
            .httpOnly(true)
            .secure(true)          
            .sameSite("Lax")
            .path("/")
            .maxAge(Duration.ofHours(1))
            .build();
        res.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }
    public Long getUserIdFromCookie(String cookie) {
        if (cookie == null || !cookie.startsWith("jwt-token=")) {
            return null;
        }
        String jwt = cookie.substring("jwt-token=".length());
        return jwtService.getIdFromToken(jwt);
    }
    public  String createCookie(Long id)
    {
        return ResponseCookie.from("jwt-token", jwtService.generateToken(id))
                .httpOnly(true)
                .secure(true)
                .path("/")
                .sameSite("Strict")
                .maxAge(3600)
                .build()
                .toString();
    }
}