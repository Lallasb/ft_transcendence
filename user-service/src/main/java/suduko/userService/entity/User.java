package suduko.userService.entity; 

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.CreationTimestamp;
import java.time.LocalDateTime;

import lombok.Getter;
import lombok.Setter;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;




@Entity
@Table(name = "users")
@Getter
@Setter

@AllArgsConstructor
@NoArgsConstructor

public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;  
    @Column(name = "username", nullable = false, unique = true)
    private String username;  
    @Column(name = "email", nullable = false, unique = true)
    private String email;
    @Column(name = "password_hash", nullable = false)
    private String password;
    @Column(name = "secret_answer", nullable = false)
    private String secretAnswer;
    @Column(name = "question", nullable = false)
    private  String question;
    @CreationTimestamp                                                   
    @Column(name = "created_at", nullable = false, updatable = false) 
    private LocalDateTime createdAt;
    @Column(name = "avatar_url")
    private String avatar_url;

}