package suduko.userService.controller;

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
import  suduko.userService.dto.UserResponseDto; 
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
    public ResponseEntity<Void> userRegister(@RequestBody User user) {
 
      authService.userRegister(user.getUsername(),user.getEmail(),user.getPasswordHash());
   
      return(ResponseEntity.status(HttpStatus.CREATED).build());
    }

 @PostMapping("/login")
  public ResponseEntity<JwtResponseDto> login(@RequestBody User user) {

    authenticationManager.authenticate
    (new UsernamePasswordAuthenticationToken(user.getUsername(),user.getPasswordHash()));

   var token = jwtService.generateToken(user.getUsername());
    return(ResponseEntity.ok(new JwtResponseDto(token)));
  }
  @PostMapping("/validate")
  public boolean validate(@RequestHeader ("Authorization") String authHeader)
  {
       var token = authHeader.replace("Bearer ","");

      return(jwtService.validateToken(token));
  }

  @GetMapping("/me")
  public ResponseEntity<UserResponseDto> getUser(@RequestHeader ("Authorization") String authHeader)
  {
    var token = authHeader.replace("Bearer ","");
    if (!jwtService.validateToken(token)) {
      throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid token");
    }
    var username = jwtService.getUsernameFromToken(token);
    if (username == null)
      {
        throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid token");
      }
      var user = userRepository.findByUsername(username).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
      var userDto = new UserResponseDto(user.getId(),user.getUsername(),user.getCreatedAt(),user.getAvatar_url());
      
      return ResponseEntity.ok(userDto);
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
    // @PutMapping("/update")
    // public ResponseEntity<Void> updateUserInfo(@RequestHeader ("Authorization") String authHeader,@RequestBody User user)
    // {
    //   var token = authHeader.replace("Bearer ","");
    //     if (!jwtService.validateToken(token)) {
    //         return (ResponseEntity.status(HttpStatus.UNAUTHORIZED).build());
      //         }
  
    // }

    
//throw exception for 401
}

//clean mvn target

































