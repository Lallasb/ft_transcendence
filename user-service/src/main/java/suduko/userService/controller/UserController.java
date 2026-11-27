package suduko.userService.controller;



import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.stereotype.Controller;

import org.springframework.web.bind.annotation.RestController;

import lombok.AllArgsConstructor;
import suduko.userService.repository.UserRepository;
import suduko.userService.service.RegisterService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.GetMapping;

import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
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

    @PostMapping("/signup")
    public ResponseEntity<Void> userRegister(@RequestBody User user) {
 
      authService.userRegister(user.getUsername(),user.getEmail(),user.getPasswordHash());
   
      return(ResponseEntity.status(HttpStatus.CREATED).build());
    }

 @PostMapping("/login")
  public ResponseEntity<Void> login(@RequestBody User user) {
   
    // authService.userLogin(user.getUsername(),user.getPasswordHash());
    authenticationManager.authenticate
    (new UsernamePasswordAuthenticationToken(user.getUsername(),user.getPasswordHash()));
    //return token genarated in the respons
    return(ResponseEntity.ok().build());
  }


}

//clean mvn target

































