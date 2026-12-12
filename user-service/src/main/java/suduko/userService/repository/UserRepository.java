package suduko.userService.repository;


import suduko.userService.entity.User;
import java.util.Optional;
import java.util.List;
import org.springframework.data.jpa.repository.Query;

import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {

Optional<User> findByUsername(String username);
Optional<User> findByEmail(String email);
List<User> findByUsernameStartingWith(String prefix); 
List<User> findByUsernameStartingWithIgnoreCase(String prefix);
Optional<User> findByUsernameIgnoreCase(String username);
Optional<User> findByEmailIgnoreCase(String email);

}