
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

    private static final int MAX_REQUESTS = 60;
    private static final long WINDOW_MS = 60_000L;

    private final ConcurrentHashMap<String, RateLimitEntry> requestCounts =
            new ConcurrentHashMap<>();

    private static class RateLimitEntry {
        private int count;
        private long windowStart;

        RateLimitEntry(long now) {
            this.count = 1;
            this.windowStart = now;
        }

        synchronized boolean allowRequest(long now) {
            if (now - windowStart >= WINDOW_MS) {
                windowStart = now;
                count = 1;
                return true;
            }

            if (count >= MAX_REQUESTS) {
                return false;
            }

            count++;
            return true;
        }
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest req,
            HttpServletResponse res,
            FilterChain chain
    ) throws ServletException, IOException {

        String path = req.getRequestURI();

        if (path.startsWith("/swagger-ui")
                || path.startsWith("/v3/api-docs")) {
            chain.doFilter(req, res);
            return;
        }

        String apiKey = req.getHeader("X-API-KEY");

        if (secretApiKey == null || secretApiKey.isBlank()
                || apiKey == null || !secretApiKey.equals(apiKey)) {
            res.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            res.setContentType("application/json");
            res.getWriter().write(
                    "{\"error\":\"Invalid or missing API key\"}"
            );
            return;
        }

        String clientIp = req.getRemoteAddr();
        long now = System.currentTimeMillis();

        RateLimitEntry entry = requestCounts.computeIfAbsent(
                clientIp, ip -> new RateLimitEntry(now)
        );

        if (!entry.allowRequest(now)) {
            res.setStatus(429);
            res.setContentType("application/json");
            res.getWriter().write(
                    "{\"error\":\"Rate limit exceeded. Max 10 requests per minute.\"}"
            );
            return;
        }

        chain.doFilter(req, res);
    }
}
