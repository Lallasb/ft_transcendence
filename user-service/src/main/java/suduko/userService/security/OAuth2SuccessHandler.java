package suduko.userService.security;
import java.io.IOException;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import suduko.userService.entity.User;
import suduko.userService.repository.UserRepository;
import suduko.userService.service.JwtService;
import suduko.userService.service.CookieService;



import suduko.userService.entity.User;

@Component
@RequiredArgsConstructor
public class OAuth2SuccessHandler implements AuthenticationSuccessHandler {

    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final CookieService cookieService;

    @Value("${app.frontend-url}")
    private String frontendUrl;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest req,
                                        HttpServletResponse res,
                                        Authentication auth) throws IOException {

        OAuth2User oauthUser = (OAuth2User) auth.getPrincipal();

        // // security: only accept verified Google emails
        // Boolean verified = oauthUser.getAttribute("email_verified");
        // if (verified == null || !verified) {
        //     res.sendRedirect(frontendUrl + "/login?error=email_not_verified");
        //     return;
        // }

        String email = oauthUser.getAttribute("email");
        String name  = oauthUser.getAttribute("name");

        User user = userRepository.findByEmail(email)
            .orElseGet(() -> {
                User u = new User();
                u.setEmail(email);
                u.setUsername(name);
                return userRepository.save(u);
            });

        String jwt = jwtService.generateToken(user.getUsername());
        cookieService.addJwtCookie(res, jwt);

        res.sendRedirect(frontendUrl + "/me");
    }
}