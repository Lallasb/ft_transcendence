package com.suduko.friends.repository;

import com.suduko.friends.entity.Friends;
import com.suduko.friends.enums.FriendStatus;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;


import java.util.List;
import java.util.Optional;

@Repository
public interface FriendRepository extends JpaRepository<Friends, Long>{
   List<Friends> findBySenderIdAndStatusOrReceiverIdAndStatus(
        Long senderId,
        FriendStatus senderStatus,
        Long receiverId,
        FriendStatus receiverStatus
    );
     List<Friends> findByReceiverIdAndStatus(
        Long receiverId,
        FriendStatus status
    );
    Optional<Friends> findByReceiverIdAndSenderIdAndStatus(
        Long receiverId,
        Long senderId,
        FriendStatus status
    );
    Optional<Friends> findBySenderIdAndReceiverIdAndStatus(
        Long senderId,
        Long receiverId,
        FriendStatus status
    );
    boolean existsBySenderIdAndReceiverIdAndStatus(
        Long senderId,
        Long receiverId,
        FriendStatus status
    );
    boolean existsBySenderIdAndReceiverId(
        Long senderId,
        Long receiverId
    );
}
