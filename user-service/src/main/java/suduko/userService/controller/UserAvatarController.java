package suduko.userService.controller;

import java.io.File;
import java.io.IOException;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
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

    @PutMapping("/users/me/avatar")
    public ResponseEntity<?> uplodAvatar(@RequestParam ("avatar") MultipartFile file, HttpServletRequest req) throws IOException
    {
        Long id = jwtService.getUserIdFromToken(req);
        if (id == null)
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Not logged in");
        User user = userRepository.findById(id)
                                    .orElseThrow(() -> 
                                    new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        String type = file.getContentType();
        String extension;
        if ("image/png".equals(type))
            extension = ".png";
        else if ("image/jpeg".equals(type))
            extension = ".jpg";
        else
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Only PNG or JPG images are allowed");
        String fileName = UUID.randomUUID() + extension;
        new File(AVATAR_DIR).mkdirs();
        file.transferTo(new File (AVATAR_DIR + fileName));
        user.setAvatar_url("/api/auth/avatars/" + fileName);
        userRepository.save(user);
        var userDto = new UserResponseDto(user.getId(),
                                        user.getUsername(),
                                        user.getCreatedAt(),
                                        user.getAvatar_url());
        return ResponseEntity.ok(userDto);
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
    @DeleteMapping("/users/me/avatar")
    public  ResponseEntity<?> deleteAvatar(HttpServletRequest req)
    {
        Long id = jwtService.getUserIdFromToken(req);
        if (id == null)
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Not logged in");
        User user = userRepository.findById(id)
                                  .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        String url = user.getAvatar_url();
        if (url != null && url.startsWith("/api/auth/avatars/"))
        {
            String filename = url.replace("/api/auth/avatars/","");
            new File (AVATAR_DIR + filename).delete();

        }
        
        user.setAvatar_url(null);
        userRepository.save(user);
        var userDto = new UserResponseDto(user.getId(),
                                      user.getUsername(),
                                      user.getCreatedAt(),
                                      user.getAvatar_url());
        return ResponseEntity.ok(userDto);
    }
}

