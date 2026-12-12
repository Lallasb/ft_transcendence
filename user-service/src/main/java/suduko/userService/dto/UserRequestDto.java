package suduko.userService.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record UserRequestDto(
    @NotBlank(message = "email must not be blank")
    @Email(message = "email mal formed")
    @Size(max = 100, message = "email must be at most 100 characters")
    String email,

    @NotBlank(message = "username must not be blank")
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
    @Size(min = 8, max = 72, message = "Password must be between 8 and 72 characters")
    @Pattern(regexp = ".*[0-9].*",          message = "Password must contain a number")
    @Pattern(regexp = ".*[a-zA-Z].*",       message = "Password must contain a letter")
    @Pattern(regexp = ".*[^a-zA-Z0-9].*",   message = "Password must contain a special character")
    String password
) {}