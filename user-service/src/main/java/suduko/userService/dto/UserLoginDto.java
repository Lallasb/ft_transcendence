package suduko.userService.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class UserLoginDto {

    @NotBlank
    String username;
   @NotBlank(message = "Password is required")
   String password
}
