package suduko.userService.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Pattern;

public record UserRequestDto(
    @NotBlank(message = "email must not be blank")
    @Email(message = "email mal formed")
    @Pattern (regexp = "^\\S+$", message = "username must not contain spaces")
    @Size(max = 100, message = "email must be at most 100 characters")
    String email,

    @Size(min = 4,max = 30 ,message = "Invalid username size")
    @NotBlank(message = "username must not be blank")
    @Pattern (regexp = "^\\S+$", message = "username must not contain spaces")
    @Pattern(regexp = "^[^@]+$", message = "username must not contain @")
    @Size(max = 30, message = "username must be at most 30 characters")
    String username,

    @NotBlank(message = "question must not be blank")
    @Size(max = 100, message = "question must be at most 100 characters")
    String question,
    @NotBlank(message = "secret answer must not be blank")
    @Size(max = 100, message = "secret answer must be at most 100 characters")
    String answer,

    @NotBlank(message = "Password is required")
    @Size(min = 8 ,message = "Password must be at least 8 characters")
    @Size(max = 72 ,message = "Password very long")
    @Pattern(regexp = ".*[0-9].*",          message = "Password must contain a number")
    @Pattern(regexp = ".*[a-zA-Z].*",       message = "Password must contain a letter")
    @Pattern(regexp = ".*[^a-zA-Z0-9].*",   message = "Password must contain a special character")
    String password
) {}