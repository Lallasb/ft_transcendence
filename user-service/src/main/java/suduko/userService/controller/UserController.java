package suduko.userService.controller;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseCookie;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.web.bind.annotation.*;
import lombok.AllArgsConstructor;
import org.springframework.web.server.ResponseStatusException;
import suduko.userService.dto.UserResponseDto;
import suduko.userService.repository.UserRepository;
import suduko.userService.service.JwtService;
import suduko.userService.service.RegisterService;
import org.springframework.http.ResponseEntity;
import suduko.userService.entity.User;
import suduko.userService.dto.UserRequestDto;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpHeaders;
import java.util.List;
import java.util.Map;

import suduko.userService.dto.UpdateUsernameDto;
import suduko.userService.dto.UserLoginDto;
import  org.springframework.security.core.AuthenticationException;
import jakarta.validation.Valid;
@RestController 
@RequestMapping("/internal/auth")
@AllArgsConstructor 
public class UserController {


    private final AuthenticationManager authenticationManager;
    private  final RegisterService authService;
    private final JwtService jwtService;
    private  final UserRepository userRepository;


    @PostMapping("/signup")
    public ResponseEntity<UserResponseDto> userRegister(@Valid @RequestBody UserRequestDto user,HttpServletRequest req) {
       var createdUser = authService.userRegister(user.username()
        ,user.email()
        ,user.password()
        ,user.question()
        ,user.answer()
        );
       var token = jwtService.generateToken(createdUser.getId());
        ResponseCookie cookie = ResponseCookie.from("jwt-token", token)
            .httpOnly(true)
            .secure(true)
            .path("/")
            .sameSite("Strict")
            .maxAge(3600)
            .build();

      var userDto = new UserResponseDto(createdUser.getId()
                                      ,createdUser.getUsername()
                                      ,createdUser.getCreatedAt()
                                    ,createdUser.getAvatar_url());
      return(ResponseEntity
      .status(HttpStatus.CREATED)
      .header(HttpHeaders.SET_COOKIE, cookie.toString())
      .body(userDto));
    }

 @PostMapping("/signin")
  public ResponseEntity<UserResponseDto> login(@Valid @RequestBody UserLoginDto user) {  
    try{
      authenticationManager.authenticate
      (new UsernamePasswordAuthenticationToken(user.username(),user.password()));
    }
    catch (AuthenticationException e)
    {
      throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid username or password");
    }
     var createdUser = userRepository.findByUsername(user.username())
       .or(() -> userRepository.findByEmail(user.username()))
       .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
     var token = jwtService.generateToken(createdUser.getId());
      ResponseCookie cookie = ResponseCookie.from("jwt-token", token)
              .httpOnly(true)
              .secure(true)
              .path("/")
              .sameSite("Strict")
              .maxAge(3600)
              .build();
       var username = jwtService.getUsernameFromToken(token);
      var userDto = new UserResponseDto(createdUser.getId()
                                      ,createdUser.getUsername()
                                      ,createdUser.getCreatedAt()
                                    ,createdUser.getAvatar_url());
      return(ResponseEntity.ok().header(HttpHeaders.SET_COOKIE, cookie.toString()).body(userDto));
  }

  @GetMapping("/me")
  public ResponseEntity<UserResponseDto> getUser( HttpServletRequest req)
  {
    try 
    {
      var username = jwtService.getUsernameFromToken(req);
      if (username == null)
        {
          throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid token");
        }
        var user = userRepository.findByUsername(username).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        var userDto = new UserResponseDto(user.getId(),user.getUsername(),user.getCreatedAt(),user.getAvatar_url());
        
        return ResponseEntity.ok(userDto);
    }
    catch(Exception e)
    {
        return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
    }
  }



  @GetMapping("/users/search")
  public ResponseEntity<List<UserResponseDto>> searchUsers(@RequestParam("q") String query,
            @RequestParam(value = "limit", defaultValue = "10") int limit,  HttpServletRequest req)
  {
    var username = jwtService.getUsernameFromToken(req);
    if (username == null)
    {
      return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
    }
    if (query == null || query.isBlank())
    {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Query parameter 'q' is required");
    }
     List<UserResponseDto> userDtos = userRepository
        .findByUsernameStartingWithIgnoreCase(query).stream()
        .filter(u -> !u.getUsername().equals(username))
        .limit(limit)
        .map(u -> new UserResponseDto(u.getId(), u.getUsername(), u.getCreatedAt(), u.getAvatar_url()))
        .toList();
      return ResponseEntity.ok(userDtos);
  }


    @GetMapping("/users/{id}")
    public ResponseEntity<?> getUser(@PathVariable Long id)
    {
      var user = userRepository.findById(id).orElse(null);
      if (user == null) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "user not found"));
      }
      var userDto = new UserResponseDto(user.getId()
                                      ,user.getUsername()
                                      ,user.getCreatedAt()
                                      ,user.getAvatar_url());
      return ResponseEntity.ok(userDto);
    }

  @PutMapping("/users/me")
  public ResponseEntity<UserResponseDto> updateUsername(@RequestBody UpdateUsernameDto body, HttpServletRequest req)
  {
      Long id = jwtService.getUserIdFromToken(req);
      if (id == null)
          throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Not logged in");
      User user = userRepository.findById(id)
              .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

      String name = body.name();
      if (name == null || name.isBlank())
          throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Username must not be blank");
      if (name.contains("@"))
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Username must not contain @");
      if (name.length() > 30)
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Username must be at most 30 characters");
      if (!name.equals(user.getUsername()) && userRepository.findByUsername(name).isPresent())
          throw new ResponseStatusException(HttpStatus.CONFLICT, "Username already taken");
      
      user.setUsername(name);
      userRepository.save(user);
      return ResponseEntity.ok(new UserResponseDto(user.getId(), 
                                                  user.getUsername(),
                                                  user.getCreatedAt(), 
                                                  user.getAvatar_url()));
  }
 


}

































