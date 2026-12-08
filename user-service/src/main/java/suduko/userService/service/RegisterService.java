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
public class RegisterService {

    private  final UserRepository userRepository;
    private  final PasswordEncoder passwordEncoder;

    public User userRegister(String username,String email,String password)
    {
        User user = new User();

        user.setUsername(username);
        user.setEmail(email);//check email
        user.setPassword(passwordEncoder.encode(password));
       // user.setAvatar_url(avatar_url);
        // user.setSecretAnswer(secretAnswer);
        return userRepository.save(user);
    }

    // public String userLogin(String username,String password)
    // {
    //    User user = userRepository.findByUsername(username)
    //         .orElseThrow(() -> new UsernameNotFoundException("User name or password not correct"));
    //     if(!passwordEncoder.matches(password, user.getPasswordord()))
    //             throw new BadCredentialsException("Invalid password");
    //     return "User logged in successfully";
    // }




}
