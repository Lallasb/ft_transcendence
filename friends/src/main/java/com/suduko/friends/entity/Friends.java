package com.suduko.friends.entity;

import java.time.LocalDateTime;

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
    @Column(name = "created_at", insertable = false)
    private LocalDateTime createdAt;

}

// @Enumerated(EnumType.STRING)
// @Column(nullable = false)
// private FriendshipStatus status;

// public enum FriendshipStatus {
//     PENDING,
//     ACCEPTED,
//     REJECTED
// }