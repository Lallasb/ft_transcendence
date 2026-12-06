package suduko.userService.repository;


import suduko.userService.entity.User;
import java.util.Optional;
import java.util.List;
import org.springframework.data.jpa.repository.Query;

import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {
    // boolean existsByUsername(String username);
Optional<User> findByUsername(String username);//the implementation ??
Optional<User> findByEmail(String email);//the implementation ??
List<User> findByUsernameStartingWith(String prefix); //the implementation ??
}