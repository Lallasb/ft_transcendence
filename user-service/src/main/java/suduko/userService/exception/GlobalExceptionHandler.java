package suduko.userService.exception;

import org.springframework.web.bind.annotation.RestControllerAdvice;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.converter.HttpMessageNotReadableException;

@RestControllerAdvice
public class GlobalExceptionHandler
{
    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String,String>> handleStatus(ResponseStatusException e)
    {
        return ResponseEntity.status(e.getStatusCode()).body(Map.of("message", e.getReason()));
    }
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public   ResponseEntity<Map<String,String>> notValidArgument(MethodArgumentNotValidException e)
    {
        String message = e.getFieldError().getDefaultMessage();
        return ResponseEntity.status(e.getStatusCode()).body(Map.of("message", message));

    }
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String,String>> badJson(HttpMessageNotReadableException e)
    {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", "Invalid JSON"));
    }
    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String,String>> hanldeUndifinException(Exception e)
    {
        //  e.printStackTrace();
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("message","Somthing went wrong")); 
    }

}