package suduko.userService.service;

import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import lombok.RequiredArgsConstructor;
import suduko.userService.entity.User;
import suduko.userService.repository.UserRepository;
import java.util.List;


@Service 
@RequiredArgsConstructor
public class AuthService {

    private  final UserRepository userRepository;
    private  final PasswordEncoder passwordEncoder;

    public String userRegister(String username,String email,String passwordHash)
    {
        User user = new User();

        user.setUsername(username);
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(passwordHash));
        user.setAvatar_url("/assets/default-avatar.png"); 
        userRepository.save(user);
        return("user registered successfully");
    }

    public String userLogin(String username,String passwordHash)
    {
       User user = userRepository.findByUsername(username)
            .orElseThrow(() -> new UsernameNotFoundException("User name or password not correct"));
        if(!passwordEncoder.matches(passwordHash, user.getPasswordHash()))
                throw new BadCredentialsException("Invalid password");
        return "User logged in successfully";
    }

    public List<User> allUsers()
    {
      return(userRepository.findAll());
    }
    public List<Long> allUserIds() {
      return userRepository.findAllIds();
    }

    // public String userProfile()
    // {

    // }
}
