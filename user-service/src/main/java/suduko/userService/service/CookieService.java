package suduko.userService.service;

import java.time.Duration;

import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Component;

import jakarta.servlet.http.HttpServletResponse;

@Component
public class CookieService {

    public void addJwtCookie(HttpServletResponse res, String jwt) {
        ResponseCookie cookie = ResponseCookie.from("jwt-token", jwt)
            .httpOnly(true)
            .secure(false)          
            .sameSite("Lax")
            .path("/")
            .maxAge(Duration.ofHours(1))
            .build();
        res.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }
}