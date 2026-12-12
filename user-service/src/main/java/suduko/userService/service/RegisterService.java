package suduko.userService.service;

import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import lombok.RequiredArgsConstructor;
import suduko.userService.entity.User;
import suduko.userService.repository.UserRepository;
import java.util.List;


@Service 
@RequiredArgsConstructor
public class RegisterService {

    private  final UserRepository userRepository;
    private  final PasswordEncoder passwordEncoder;

    public User userRegister(String username,String email,String password,String question, String answer)
    {
        if (userRepository.findByEmail(email).isPresent() || userRepository.findByUsername(username).isPresent())
            throw new ResponseStatusException(HttpStatus.CONFLICT, "User already exists");
        User user = new User();
        user.setUsername(username.trim());
        user.setEmail(email.trim().toLowerCase());
        user.setPassword(passwordEncoder.encode(password));
        user.setQuestion(question);
        user.setSecretAnswer(passwordEncoder.encode(answer.trim().toLowerCase()));
        return(userRepository.save(user));
    }
    public void checkAnswer(User user, String answer)
    {
        if (!passwordEncoder.matches(answer.trim().toLowerCase(), user.getSecretAnswer()))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Wrong answer");
    }
}
