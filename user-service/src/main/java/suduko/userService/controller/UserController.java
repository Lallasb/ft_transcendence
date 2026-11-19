package suduko.userService.controller;



import org.springframework.stereotype.Controller;

import org.springframework.web.bind.annotation.RestController;

import suduko.userService.repository.UserRepository;
import suduko.userService.service.AuthService;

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

public class UserController {

    private  final AuthService authService;
    public UserController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/signup")
    public ResponseEntity<User> userRegister(@RequestBody User user) {
 
      authService.userRegister(user.getUsername(),user.getEmail(),user.getPasswordHash());
   
      return(ResponseEntity.status(HttpStatus.CREATED).body(user));
    }

 @PostMapping("/login")
  public String login(@RequestBody User user) {
   
    authService.userLogin(user.getUsername(),user.getPasswordHash());
    return("user profile");//TODO
  }

@GetMapping("/users/")// objet 
public  ResponseEntity<List<User>>  users()
{
    return (ResponseEntity.status(HttpStatus.OK).body(authService.allUsers()));
}

}

//clean mvn target

































