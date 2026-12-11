package suduko.userService.dto;

import jakarta.validation.constraints.NotBlank;


public record UserLoginDto (

    @NotBlank(message = "username is required")
    String username,
    @NotBlank(message = "Password is required")
    String password
){}
