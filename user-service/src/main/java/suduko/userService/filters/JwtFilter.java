package suduko.userService.filters;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import suduko.userService.entity.User;
import lombok.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import suduko.userService.repository.UserRepository;
import suduko.userService.service.JwtService;
import lombok.AllArgsConstructor;

@Component
@AllArgsConstructor
public class JwtFilter extends OncePerRequestFilter {
    private final JwtService jwtService;
    private final UserRepository   userRepository;
    @Override 
    protected void doFilterInternal(HttpServletRequest request
            , @NonNull HttpServletResponse response,@NonNull FilterChain filterChain) throws ServletException, IOException
    {
        var header = request.getHeader("Cookie");
        if (header == null)
           {
               filterChain.doFilter(request,response);
               return;
           }
            
        var cookies = request.getCookies();
        if (cookies == null)
            {
                filterChain.doFilter(request, response);
                return;
            }
        String token = null;
        for (Cookie c : cookies)
        {
            if ("jwt-token".equals(c.getName()))
            {
                token = c.getValue();
                break;
            }
        }if (token == null)
        {
            filterChain.doFilter(request, response);
            return ;
        }
        if (token == null || !(jwtService.validateToken(token)))
        {
            filterChain.doFilter(request,response);

            return;
        }
        var authentication = new UsernamePasswordAuthenticationToken(
            jwtService.getUsernameFromToken(request),
            null,
            null
        );
        
       authentication.setDetails(
           new WebAuthenticationDetailsSource().buildDetails(request));
           SecurityContextHolder.getContext().setAuthentication(authentication);
        filterChain.doFilter(request,response);


    }
}
 