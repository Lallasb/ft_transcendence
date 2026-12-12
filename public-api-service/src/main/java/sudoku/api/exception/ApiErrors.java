package sudoku.api.exception;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.server.ResponseStatusException;
import java.util.Map;

import jakarta.servlet.http.HttpServletRequest;

@RestControllerAdvice 
public class ApiErrors 
{
	@ExceptionHandler (HttpStatusCodeException.class)
	public ResponseEntity<String> handleError(HttpStatusCodeException e, HttpServletRequest http)
	{
		int status = e.getStatusCode().value();
		boolean site = http.getHeader("X-From-Site") != null;

		if (status == 404 && "GET".equals(http.getMethod()) && site)
			return ResponseEntity.noContent().build();
		if (site && status < 500)
			return ResponseEntity.ok()
								 .header("X-Error-Status", String.valueOf(status))
								 .contentType(MediaType.APPLICATION_JSON)
								 .body(e.getResponseBodyAsString());

		return ResponseEntity.status(e.getStatusCode()).body(e.getResponseBodyAsString());
	}	

	@ExceptionHandler (ResponseStatusException.class)
	public ResponseEntity<Map<String, String>> handleOwnError(ResponseStatusException e, HttpServletRequest http)
	{
		int status = e.getStatusCode().value();
		boolean site = http.getHeader("X-From-Site") != null;
		Map<String, String> body = Map.of("message", String.valueOf(e.getReason()));

		if (site && status < 500)
			return ResponseEntity.ok()
								 .header("X-Error-Status", String.valueOf(status))
								 .contentType(MediaType.APPLICATION_JSON)
								 .body(body);

		return ResponseEntity.status(e.getStatusCode())
							 .contentType(MediaType.APPLICATION_JSON)
							 .body(body);
	}
}
