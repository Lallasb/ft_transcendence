package suduko.userService.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record UserRequestDto(
    @NotBlank(message = "email must not be blank")
    @Email(message = "email mal formed")
    String email,

    @NotBlank(message = "username must not be blank")
    String username,

    @NotBlank(message = "question must not be blank")
    String question,
    @NotBlank(message = "secret answer must not be blank")
    String answer,

    @NotBlank(message = "Password is required")
    @Size(min = 8,max = 72 ,message = "Password must be at least 8 characters")
    @Pattern(regexp = ".*[0-9].*",          message = "Password must contain a number")
    @Pattern(regexp = ".*[a-zA-Z].*",       message = "Password must contain a letter")
    @Pattern(regexp = ".*[^a-zA-Z0-9].*",   message = "Password must contain a special character")
    String password
) {}