package suduko.userService.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record UserRequestDto(
    @NotBlank 
    @Email
    String email,
    
    @NotBlank  
    String username,

    @NotBlank
    String secret_answer,

    @NotBlank(message = "Password is required")
    @Size(min = 8, message = "Password must be at least 8 characters")
    @Pattern(regexp = ".*[0-9].*",          message = "Password must contain a number")
    @Pattern(regexp = ".*[a-zA-Z].*",       message = "Password must contain a letter")
    @Pattern(regexp = ".*[^a-zA-Z0-9].*",   message = "Password must contain a special character")
    String password
) {}