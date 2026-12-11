
package sudoku.api;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class ApiKeyRateLimitFilter extends OncePerRequestFilter {

    @Value("${API_KEY}")
    private String secretApiKey;

    private static final int MAX_REQUESTS = 300;
    private static final long WINDOW_MS = 60_000L;

    private record Window(long start, int count) {}
    private final ConcurrentHashMap<String, Window> windows = new ConcurrentHashMap<>();

    private boolean allow(String client, long now)
    {
        Window w = windows.compute(client, (ip, card) -> 
                                            {
                                                if (card == null || now - card.start() >= WINDOW_MS)
                                                    return new Window(now, 1);
                                                return new Window(card.start(), card.count() + 1);
                                            });
        return w.count() <= MAX_REQUESTS;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain) throws ServletException, IOException 
    {

        String path = req.getRequestURI();

        if (path.startsWith("/api/swagger-ui") || path.startsWith("/api/docs")) {
            chain.doFilter(req, res);
            return;
        }

        String apiKey = req.getHeader("X-API-KEY");

        if (secretApiKey == null || secretApiKey.isBlank()|| apiKey == null || !secretApiKey.equals(apiKey)) 
        {
            res.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            res.setContentType("application/json");
            res.getWriter().write("{\"error\":\"Invalid or missing API key\"}");
            return;
        }

        String clientIp = req.getHeader("X-Real-IP");
        if (clientIp == null || clientIp.isBlank())
            clientIp = req.getRemoteAddr();
        if (req.getHeader("X-From-Site") != null)
            clientIp = "site-" + clientIp;
        if (!allow(clientIp, System.currentTimeMillis()))
        {
            res.setStatus(429);
            res.setContentType("application/json");
            res.getWriter().write("{\"error\":\"Rate limit exceeded. Max " + MAX_REQUESTS + " requests per minute.\"}");
            return ;
        }
        chain.doFilter(req, res);
    }
}
