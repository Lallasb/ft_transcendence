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
//import java.net.http.HttpHeaders;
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
    public ResponseEntity<UserResponseDto> userRegister(@RequestBody User user) {
 
      try{

        authService.userRegister(user.getUsername()
        ,user.getEmail()
        ,user.getPassword()
        );
        var token = jwtService.generateToken(user.getUsername());
        ResponseCookie cookie = ResponseCookie.from("jwt-token", token)
            .httpOnly(true)
            .secure(true)
            .path("/")
            .sameSite("Strict")
            .maxAge(3600)
            .build();
      var userDto = new UserResponseDto(user.getId()
                                      ,user.getUsername()
                                      ,user.getCreatedAt()
                                    ,user.getAvatar_url());
       System.out.print("heyyyyy lalla");
          
      return(ResponseEntity.ok().header(HttpHeaders.SET_COOKIE, cookie.toString()).body(userDto));
    // return(ResponseEntity.status(HttpStatus.CREATED).build());
      }
   catch(Exception e)
   {
        System.out.print(e.getMessage());
       System.out.print("heyyyyy lalla");

        return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
   }
    }

 @PostMapping("/login")
  public ResponseEntity<UserResponseDto> login(@RequestBody User user) {

    try
    {

      authenticationManager.authenticate
      (new UsernamePasswordAuthenticationToken(user.getUsername(),user.getPassword()));
  
     var token = jwtService.generateToken(user.getUsername());
      ResponseCookie cookie = ResponseCookie.from("jwt-token", token)
              .httpOnly(true)
              .secure(true)
              .path("/")
              .sameSite("Strict")
              .maxAge(3600)
              .build();
      var userDto = new UserResponseDto(user.getId()
                              ,user.getUsername()
                              ,user.getCreatedAt()
                            ,user.getAvatar_url());
      // return(ResponseEntity.ok(new JwtResponseDto(token)));
      return(ResponseEntity.ok().header(HttpHeaders.SET_COOKIE, cookie.toString()).body(userDto));
    }
    catch(Exception e)
    {
        return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
    }

  }
  @PostMapping("/validate")
  public boolean validate(@RequestHeader ("Authorization") String authHeader)
  {
       var token = authHeader.replace("Bearer ","");

      return(jwtService.validateToken(token));
  }

  @GetMapping("/me")
  public ResponseEntity<UserResponseDto> getUser( HttpServletRequest req)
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

































