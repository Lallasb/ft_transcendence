package suduko.userService.entity; 

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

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
@NoArgsConstructor //why??

public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;  
    @Column(name = "username")
    private String username;  
    @Column(name = "email")
    private String email;
    @Column(name = "password_hash")
    private String password;
    @Column(name = "secret_answer")
    private String secretAnswer;

    @Column(name = "created_at", insertable = false)//it was sended null 
    private LocalDateTime createdAt;

    // @PrePersist
    // void onCreate() {
    // createdAt = LocalDateTime.now();
    // }

    @Column(name = "avatar_url")
    private String avatar_url;

}