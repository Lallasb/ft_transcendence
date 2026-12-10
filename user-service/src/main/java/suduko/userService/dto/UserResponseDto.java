package suduko.userService.dto;

import java.time.LocalDateTime;

public record UserResponseDto (

    Long id,
    String username,
    LocalDateTime createdAt,
    String avatarUrl
){}
