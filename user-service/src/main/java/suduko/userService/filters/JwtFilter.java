package suduko.userService.filters;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;

import lombok.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import suduko.userService.service.JwtService;
import lombok.AllArgsConstructor;

@Component
@AllArgsConstructor
public class JwtFilter extends OncePerRequestFilter {
    private final JwtService jwtService;
    @Override 
    protected void doFilterInternal(HttpServletRequest request
            , @NonNull HttpServletResponse response,@NonNull FilterChain filterChain) throws ServletException, IOException
    {
        var authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer "))
           {
               filterChain.doFilter(request,response);
               return;
           }
            
        var token = authHeader.replace("Bearer ","");
        if (!(jwtService.validateToken(token)))
        {
            filterChain.doFilter(request,response);

            return;
        }
        var authentication = new UsernamePasswordAuthenticationToken(
            jwtService.getEmailFromToken(token),
            null,
            null
        );
        authentication.setDetails(
            new WebAuthenticationDetailsSource().buildDetails(request));
            SecurityContextHolder.getContext().setAuthentication(authentication);
        filterChain.doFilter(request,response);


    }
}
 