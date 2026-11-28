package suduko.userService.controller;



import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;
import lombok.AllArgsConstructor;
import suduko.userService.dto.JwtResponseDto;
import suduko.userService.repository.UserRepository;
import suduko.userService.service.JwtService;
import suduko.userService.service.RegisterService;

import org.springframework.http.ResponseEntity;
import suduko.userService.entity.User;
import org.springframework.http.HttpStatus;


import java.util.List;



// Mapping Entities to DTOs

@RestController 
@RequestMapping("/api/auth")
@AllArgsConstructor 
public class UserController {

    private final AuthenticationManager authenticationManager;
    private  final RegisterService authService;
    private final JwtService jwtService;

    @PostMapping("/signup")
    public ResponseEntity<Void> userRegister(@RequestBody User user) {
 
      authService.userRegister(user.getUsername(),user.getEmail(),user.getPasswordHash());
   
      return(ResponseEntity.status(HttpStatus.CREATED).build());
    }

 @PostMapping("/login")
  public ResponseEntity<JwtResponseDto> login(@RequestBody User user) {
   
    // authService.userLogin(user.getUsername(),user.getPasswordHash());
    authenticationManager.authenticate
    (new UsernamePasswordAuthenticationToken(user.getUsername(),user.getPasswordHash()));
    //return token genarated in the respons
   var token = jwtService.generateToken(user.getUsername());
    return(ResponseEntity.ok(new JwtResponseDto(token)));
  }
  @PostMapping("/validate")
  public boolean validate(@RequestHeader ("Authorization") String toauthHeader)
  {
       var token = authHeader.replace("Bearer ","");

      return(jwtService.validateToken(token));
  }
//throw exception
}

//clean mvn target

































