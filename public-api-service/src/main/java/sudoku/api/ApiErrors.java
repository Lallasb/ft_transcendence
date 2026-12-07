package sudoku.api;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.client.HttpStatusCodeException;

@RestControllerAdvice 
public class ApiErrors 
{
	@ExceptionHandler (HttpStatusCodeException.class)
	public ResponseEntity<String> handleError(HttpStatusCodeException e)
	{
		return ResponseEntity.status(e.getStatusCode()).body(e.getResponseBodyAsString());
	}
}
