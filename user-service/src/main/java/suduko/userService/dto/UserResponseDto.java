package suduko.userService.dto;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.Getter;

@Data
@AllArgsConstructor
@Getter
public class UserResponseDto {

    Long id;
    String username;
    LocalDateTime createdAt;
    String avatar_url;
}
