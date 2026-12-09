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
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpHeaders;
import java.util.List;

@RestController 
@RequestMapping("/internal/auth")
@AllArgsConstructor 
public class UserController {

    private final AuthenticationManager authenticationManager;
    private  final RegisterService authService;
    private final JwtService jwtService;
    private  final UserRepository userRepository;


    @PostMapping("/signup")
    public ResponseEntity<UserResponseDto> userRegister(@RequestBody User user,HttpServletRequest req) {

      try{
       if (user.getUsername() == null || user.getUsername().isBlank()
        || user.getEmail() == null || user.getEmail().isBlank()
        || user.getPassword() == null || user.getPassword().isBlank()
          // || user.getSecretAnswer() == null || user.getSecretAnswer().isBlank()
        ) {
    throw new IllegalArgumentException("All fields are required");
}
          
       var createdUser = authService.userRegister(user.getUsername()
        ,user.getEmail()
        ,user.getPassword()
        );
       var token = jwtService.generateToken(createdUser.getId());

        ResponseCookie cookie = ResponseCookie.from("jwt-token", token)
            .httpOnly(true)
            .secure(false)// returne it to true
            .path("/")
            .sameSite("Strict")
            .maxAge(3600)
            .build();
          var username = jwtService.getUsernameFromToken(token);

      var userDto = new UserResponseDto(createdUser.getId()
                                      ,createdUser.getUsername()
                                      ,createdUser.getCreatedAt()
                                    ,createdUser.getAvatar_url());
      return(ResponseEntity
      .status(HttpStatus.CREATED)
      .header(HttpHeaders.SET_COOKIE, cookie.toString())
      .body(userDto));
      }
    catch(Exception e)
    {
          System.out.println(e.getMessage());
          return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
    }
    }

 @PostMapping("/signin")
  public ResponseEntity<UserResponseDto> login(@RequestBody User user) {

    try
    {
      if (user.getUsername() == null || user.getUsername().isBlank()
        || user.getPassword() == null || user.getPassword().isBlank()) {
    throw new IllegalArgumentException("Username, and password are required");
}
//if email alredy exist throw 
      authenticationManager.authenticate
      (new UsernamePasswordAuthenticationToken(user.getUsername(),user.getPassword()));
     var createdUser = userRepository.findByUsername(user.getUsername())
       .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
     var token = jwtService.generateToken(createdUser.getId());
      ResponseCookie cookie = ResponseCookie.from("jwt-token", token)
              .httpOnly(true)
              .secure(false)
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
    catch(Exception e)
    {
        return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
    }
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
      //excepton handling
  }


    @GetMapping("/{id}")
    public ResponseEntity<UserResponseDto> getUser(@PathVariable Long id)
    {
      var user = userRepository.findById(id).orElse(null);
      if (user == null) {
        return ResponseEntity.notFound().build();
      }
      //use structmaper instade of this
      var userDto = new UserResponseDto(user.getId()
                                      ,user.getUsername()
                                      ,user.getCreatedAt()
                                      ,user.getAvatar_url());
      return ResponseEntity.ok(userDto);
    }
  

    
//throw exception for 401
}

//clean mvn target

// get ("/users/search") for friends































