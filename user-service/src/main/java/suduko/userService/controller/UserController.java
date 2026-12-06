package suduko.userService.controller;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseCookie;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;
import lombok.AllArgsConstructor;
import org.springframework.web.server.ResponseStatusException;
import suduko.userService.dto.JwtResponseDto;
import suduko.userService.dto.UserResponseDto;
import suduko.userService.repository.UserRepository;
import suduko.userService.service.JwtService;
import suduko.userService.service.RegisterService;

import org.springframework.http.ResponseEntity;
import suduko.userService.entity.User;
import org.springframework.http.HttpStatus;
import suduko.userService.dto.UserResponseDto;
import org.springframework.http.HttpHeaders;
import java.util.List;
import org.springframework.http.ResponseCookie;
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
        || user.getPassword() == null || user.getPassword().isBlank()) {
    throw new IllegalArgumentException("Username, email, and password are required");
}
          
        authService.userRegister(user.getUsername()
        ,user.getEmail()
        ,user.getPassword()
        );
        var token = jwtService.generateToken(user.getUsername());
        ResponseCookie cookie = ResponseCookie.from("jwt-token", token)
            .httpOnly(true)
            .secure(false)
            .path("/")
            .sameSite("Strict")
            .maxAge(3600)
            .build();
          var username = jwtService.getUsernameFromToken(token);

      var createdUser = userRepository.findByUsername(username).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));

      var userDto = new UserResponseDto(createdUser.getId()
                                      ,createdUser.getUsername()
                                      ,createdUser.getCreatedAt()
                                    ,createdUser.getAvatar_url());
        // System.out.println("COOKIE: " + cookie.toString());
      return(ResponseEntity.status(HttpStatus.CREATED).header(HttpHeaders.SET_COOKIE, cookie.toString()).body(userDto));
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
      authenticationManager.authenticate
      (new UsernamePasswordAuthenticationToken(user.getUsername(),user.getPassword()));
     var token = jwtService.generateToken(user.getUsername());
      ResponseCookie cookie = ResponseCookie.from("jwt-token", token)
              .httpOnly(true)
              .secure(false)
              .path("/")
              .sameSite("Strict")
              .maxAge(3600)
              .build();
       var username = jwtService.getUsernameFromToken(token);

      var createdUser = userRepository.findByUsername(username).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));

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
  // @PostMapping("/validate")
  // public boolean validate(@RequestHeader ("Authorization") String authHeader)
  // {
  //      var token = authHeader.replace("Bearer ","");

  //     return(jwtService.validateToken(token));
  // }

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
        
        System.out.println("hey    meeeeeeeee");
        return ResponseEntity.ok(userDto);
    }
    
    catch(Exception e)
    {
        System.out.println("hey  11111111111111111111111111eee");

        return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
      
    }
  }


////////search users by username endpoint
  @GetMapping("/users/search")
  public ResponseEntity<List<UserResponseDto>> searchUsers(@RequestParam("q") String query)
  {
    List<User> users = userRepository.findByUsernameStartingWith(query);
      List<UserResponseDto> userDtos = users.stream()
              .map(user -> new UserResponseDto(user.getId(), user.getUsername(), user.getCreatedAt(), user.getAvatar_url()))
              .toList();
      return ResponseEntity.ok(userDtos);
  }


    @GetMapping("/{id}")
    public ResponseEntity<UserResponseDto> getUser(@PathVariable Long id)
    {
      var user = userRepository.findById(id).orElse(null);
      if (user == null) {
        return ResponseEntity.notFound().build();
      }
      //use structmaper instade of this
      var userDto = new UserResponseDto(user.getId(),user.getUsername(),user.getCreatedAt(),user.getAvatar_url());
      return ResponseEntity.ok(userDto);
    }
  

    
//throw exception for 401
}

//clean mvn target

































