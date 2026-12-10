package suduko.userService.dto;

import jakarta.validation.constraints.NotBlank;

// import lombok.AllArgsConstructor;

// @AllArgsConstructor
public record UserLoginDto (

    @NotBlank(message = "username is required")
    String username,
   @NotBlank(message = "Password is required")
   String password
){}
