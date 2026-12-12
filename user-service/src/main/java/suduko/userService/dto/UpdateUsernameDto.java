package suduko.userService.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateUsernameDto(
    @Size(min = 4,max = 30 ,message = "Invalid username size")
    @NotBlank(message = "username must not be blank")

    String username
){}