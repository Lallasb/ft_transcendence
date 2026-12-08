package com.suduko.friends.entity;

import java.time.LocalDateTime;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import org.hibernate.annotations.CreationTimestamp;
import com.suduko.friends.enums.FriendStatus;
import lombok.Data;

@Entity
@Data
public class Friends {
    @Id
    @Column(name = "id")
    private Long id;  
    @Column(name = "sender_id")
    private Long senderId;  
    @Column(name = "receiver_id")
    private Long receiverId;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private FrienStatus status;
    @CreationTimestamp
    @Column(name = "created_at",nullable = false, updatable = false)
    private LocalDateTime createdAt;

}
