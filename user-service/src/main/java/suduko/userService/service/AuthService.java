package suduko.userService.service;

import java.util.Collections;

import org.jspecify.annotations.NonNull;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import lombok.AllArgsConstructor;
import suduko.userService.repository.UserRepository;


@Service 
@AllArgsConstructor 
public class AuthService  implements UserDetailsService{

    private final UserRepository userRepository;
    @Override 
    public UserDetails loadUserByUsername( String username) throws UsernameNotFoundException
    {
        var user = userRepository.findByUsername(username)
            .or(() -> userRepository.findByEmail(username))
            .orElseThrow(() -> new UsernameNotFoundException(username));
        return (new User(user.getUsername(),user.getPassword(),Collections.emptyList()));
    }
}
