
package com.suduko.friends.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import lombok.AllArgsConstructor;
import com.suduko.friends.repository.FriendRepository;
import com.suduko.friends.entity.Friends;
import com.suduko.friends.enums.FriendStatus;
import com.suduko.friends.service.FriendsService;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;


@RestController
@RequestMapping("/")
@AllArgsConstructor

public class FriendsController {

    private final FriendRepository friendRepository;
    private final FriendsService friendsService;

    public record SendFriendRequestBody(Long toUserId){}
    public record FriendRequestDto(Long id, Long senderId, String name, LocalDateTime ceatedAt){}
    public record FriendDto(Long id, String name, LocalDateTime since){}
    
    
    private static ResponseEntity<Map<String, String>> error(HttpStatus status, String message)
    {
        return ResponseEntity.status(status).body(Map.of("message", message));
    }
    
    private String displayName(Long userId, String cookie)
    {
        String name = friendsService.getUsername(userId, cookie);
        if (name == null) {
            name = "User #" + userId;
            return name;
        }
        return name;
    }
  
    private Optional<Friends> findPendingRequestFor(Long recevireID, Long requestId)
    {
        return friendRepository.findById(requestId)
        .filter(r -> recevireID.equals(r.getReceiverId()))
        .filter(r -> r.getStatus() == FriendStatus.PENDING);
    }
    
    @GetMapping ("/users/friends")
    public ResponseEntity<?> getFriends(
                    @RequestHeader(value = HttpHeaders.COOKIE, required = false) String cookie)
    {
        Long id = friendsService.getUserIdFromCookie(cookie);
        if (id == null) {
            return error(HttpStatus.UNAUTHORIZED, "Unauthorized");
        }
        var friends = friendRepository.findBySenderIdAndStatusOrReceiverIdAndStatus(
                                                id, FriendStatus.ACCEPTED, id, FriendStatus.ACCEPTED).stream()
                .map(f -> {
                    Long friendId ;
                    if (id.equals(f.getSenderId())) 
                        friendId = f.getReceiverId();
                    else
                        friendId = f.getSenderId();
                    return new FriendDto(friendId, displayName(friendId, cookie), f.getCreatedAt());
                })
                .toList();
        return ResponseEntity.ok(friends);
    }
    
     @GetMapping ("/friend-requests/incoming")
    public ResponseEntity<?> getFriendRequest(@RequestHeader(value = HttpHeaders.COOKIE, required = false) String cookie)
    {
        Long id = friendsService.getUserIdFromCookie(cookie);
        if (id == null)
        {
            return error(HttpStatus.UNAUTHORIZED, "Unauthorized");
        }
        var requests = friendRepository.findByReceiverIdAndStatus(id, FriendStatus.PENDING).stream()
                .map(reqId -> new FriendRequestDto(reqId.getId(), reqId.getSenderId(),
                        displayName(reqId.getSenderId(), cookie), reqId.getCreatedAt()))
                .toList();
        return ResponseEntity.ok(requests);
    }

     @PostMapping("/friend-requests")
    public ResponseEntity<?> sendRequest(@RequestHeader(value = HttpHeaders.COOKIE, required = false) String cookie,
                                         @RequestBody(required = false) SendFriendRequestBody body)
    {
        Long id = friendsService.getUserIdFromCookie(cookie);
        if (id == null) {
            return error(HttpStatus.UNAUTHORIZED, "Unauthorized");
        }
        if (body == null || body.toUserId() == null) {
            return error(HttpStatus.BAD_REQUEST, "toUserId is required");
        }
        Long receiverId = body.toUserId();
        if (receiverId.equals(id)) {
            return error(HttpStatus.BAD_REQUEST, "You cannot send a friend request to yourself");
        }
         if (friendRepository.existsBySenderIdAndReceiverId(id, receiverId)
                || friendRepository.existsBySenderIdAndReceiverId(receiverId, id)) {
            return error(HttpStatus.CONFLICT, "A friend request or friendship already exists");
        }
        Friends friend = new Friends();
        friend.setSenderId(id);
        friend.setReceiverId(receiverId);
        friend.setStatus(FriendStatus.PENDING);
        friendRepository.save(friend);
        return ResponseEntity.ok().build();
        
    }
    
    @PostMapping ("/friend-requests/{requestId}/accept")
    public ResponseEntity<?> acceptRequest(@RequestHeader(value = HttpHeaders.COOKIE, required = false) String cookie,
                                           @PathVariable Long requestId)
    {
        Long id = friendsService.getUserIdFromCookie(cookie);
        if (id == null) {
            return error(HttpStatus.UNAUTHORIZED, "Unauthorized");
        }
    
     var request = findPendingRequestFor(id, requestId);
        if (request.isEmpty()) {
            return error(HttpStatus.NOT_FOUND, "Friend request not found");
        }
        Friends friendship = request.get();
        friendship.setStatus(FriendStatus.ACCEPTED);
        friendRepository.save(friendship);
        return ResponseEntity.ok().build();
    }

    @PostMapping ("/friend-requests/{requestId}/decline")
    public ResponseEntity<?> rejectRequest(@RequestHeader(value = HttpHeaders.COOKIE, required = false) String cookie,
                                           @PathVariable Long requestId)
    {
        Long id = friendsService.getUserIdFromCookie(cookie);
        if (id == null) {
            return error(HttpStatus.UNAUTHORIZED, "Unauthorized");
        }
         var request = findPendingRequestFor(id, requestId);
        if (request.isEmpty()) {
            return error(HttpStatus.NOT_FOUND, "Friend request not found");
        }
        friendRepository.delete(request.get());
        return ResponseEntity.ok().build();
    }
     @DeleteMapping ("/users/friends/{friendId}")
    public ResponseEntity<?> removeFRiend (@RequestHeader(value = HttpHeaders.COOKIE, required = false) String cookie,
                                           @PathVariable Long friendId)
    {
        Long id = friendsService.getUserIdFromCookie(cookie);
        if (id == null) {
            return error(HttpStatus.UNAUTHORIZED, "Unauthorized");
        }
        var friend = friendRepository.findByReceiverIdAndSenderIdAndStatus(id, friendId, FriendStatus.ACCEPTED);
        if (friend.isEmpty()) {
            friend = friendRepository.findByReceiverIdAndSenderIdAndStatus(friendId, id, FriendStatus.ACCEPTED);
        }
        if (friend.isEmpty()) {
            return error(HttpStatus.NOT_FOUND, "Friend not found");
        }
        friendRepository.delete(friend.get());
        return ResponseEntity.ok().build();
    }

    @GetMapping("/internal/friendships/check")
    public ResponseEntity<?> checkFriendship (@RequestHeader(value = HttpHeaders.COOKIE, required = false) String cookie,
                                              Long friendId)
    {
        Long id = friendsService.getUserIdFromCookie(cookie);
        if (id == null) {
            return error(HttpStatus.UNAUTHORIZED, "Unauthorized");
        }
        var areFriends = friendRepository.existsBySenderIdAndReceiverIdAndStatus(id, friendId, FriendStatus.ACCEPTED) ||
                         friendRepository.existsBySenderIdAndReceiverIdAndStatus(friendId, id, FriendStatus.ACCEPTED) ;
        return ResponseEntity.ok(areFriends);
    }
}
