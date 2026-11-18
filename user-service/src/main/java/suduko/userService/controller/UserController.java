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
// import suduko.userService.security.SecurityConfig;

import java.util.List;

/**
 * UserController
 */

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

@GetMapping("/users")
public  ResponseEntity<List<User>>  users()
{
    return (ResponseEntity.status(HttpStatus.OK).body(authService.allUsers()));
}
@GetMapping("/users/getIds")
public  ResponseEntity<List<Long>>  usersIds()
{
    return (ResponseEntity.status(HttpStatus.OK).body(authService.allUserIds()));
}       

}

       

// return the info needed to the the profile user => login

// jwt

//





//clean mvn target





































// import suduko.userService.entity.User;
// import suduko.userService.repository.UserRepository;
// import org.springframework.http.HttpStatus;
// import org.springframework.http.ResponseEntity;
// import org.springframework.web.bind.annotation.*;

// import java.util.List;

// @RestController
// @RequestMapping("/api/users")
// public class UserController {

//     private final UserRepository userRepository;

//     public UserController(UserRepository userRepository) {
//         this.userRepository = userRepository;
//     }

//     @GetMapping
//     public List<User> getAll() {
//         return userRepository.findAll();
//     }

//     @GetMapping("/{id}")
//     public ResponseEntity<User> getOne(@PathVariable Long id) {
//         return userRepository.findById(id)
//                 .map(ResponseEntity::ok)
//                 .orElse(ResponseEntity.notFound().build());
//     }

//     @PostMapping
//     public ResponseEntity<User> create(@RequestBody User user) {
//         if (userRepository.existsByUsername(user.getUsername())) {
//             return ResponseEntity.status(HttpStatus.CONFLICT).build();
//         }
//         return ResponseEntity.status(HttpStatus.CREATED).body(userRepository.save(user));
//     }
// }