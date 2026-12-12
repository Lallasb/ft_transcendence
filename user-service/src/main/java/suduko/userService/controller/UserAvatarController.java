package suduko.userService.controller;

import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.core.io.FileSystemResource;
import org.springframework.http.MediaType;

import jakarta.servlet.http.HttpServletRequest;
import lombok.AllArgsConstructor;

import suduko.userService.dto.UserResponseDto;
import suduko.userService.entity.User;
import suduko.userService.repository.UserRepository;
import suduko.userService.service.JwtService;


@RestController                   
@RequestMapping("/internal/auth")
@AllArgsConstructor


public class UserAvatarController{

    private final UserRepository userRepository;
    private final JwtService jwtService;
    public static final String AVATAR_DIR = "/app/uploads/avatars/";
    private static final long MAX_AVATAR_SIZE = 4 * 1024 * 1024;
    @PutMapping("/users/me/avatar")
    public ResponseEntity<?> uplodAvatar(@RequestParam ("avatar") MultipartFile file, HttpServletRequest req) throws IOException
    {
        Long id = jwtService.getUserIdFromToken(req);
        if (id == null)
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Not logged in");
        User user = userRepository.findById(id)
                                    .orElseThrow(() -> 
                                    new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        if (file.isEmpty())
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "The avatar file is empty");
        if (file.getSize() > MAX_AVATAR_SIZE)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "The avatar image must be 4 MB or smaller");
        byte[] head;
        try (InputStream in = file.getInputStream()) {
            head = in.readNBytes(4);
        }
        String extension;
        if (head.length == 4 && (head[0] & 0xFF) == 0x89 && head[1] == 'P' && head[2] == 'N' && head[3] == 'G')
            extension = ".png";
        else if (head.length >= 3 && (head[0] & 0xFF) == 0xFF && (head[1] & 0xFF) == 0xD8 && (head[2] & 0xFF) == 0xFF)
            extension = ".jpg";
        else
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only PNG or JPG images are allowed");
        String fileName = UUID.randomUUID() + extension;
        new File(AVATAR_DIR).mkdirs();
        file.transferTo(new File(AVATAR_DIR + fileName));
        String oldAvatar = user.getAvatar_url();
        user.setAvatar_url("/api/auth/avatars/" + fileName);
        userRepository.save(user);
        deleteOldAvatar(oldAvatar);
        
        var userDto = new UserResponseDto(user.getId(),
                                        user.getUsername(),
                                        user.getCreatedAt(),
                                        user.getAvatar_url());
        return ResponseEntity.ok(userDto);
    }
    
    private void deleteOldAvatar(String oldUrl) {
        String prefix = "/api/auth/avatars/";
        if (oldUrl == null || !oldUrl.startsWith(prefix))
            return;
        String oldName = oldUrl.substring(prefix.length());
        if (oldName.contains("..") || oldName.contains("/") || oldName.contains("\\"))
            return;
        new File(AVATAR_DIR + oldName).delete();
    }

    @GetMapping("/avatars/{filename}")
    public ResponseEntity<?> getAvatar(@PathVariable String filename )
    {
        if (filename.contains("..") || filename.contains("/")
                    ||filename.contains("\\"))
                throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Avatar not found");
    
        File file = new File(AVATAR_DIR + filename);
        if (!file.exists())
                throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Avatar not found");
        MediaType type;
        if (filename.endsWith(".png"))
            type = MediaType.IMAGE_PNG;
        else if (filename.endsWith(".jpg"))
            type = MediaType.IMAGE_JPEG;
        else
            throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Avatar not found");

        return ResponseEntity.ok()
                            .contentType(type)
                            .body(new FileSystemResource(file));

    }
   
}

