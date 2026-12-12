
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
    public record ActionFriendRequestBody(Long userId){}
    
    public record FriendRequestDto(Long id, Long senderId, String name, LocalDateTime createdAt){}
    public record FriendDto(Long id, String name, LocalDateTime since){}

    public record FriendInternalReqBody(Long fromId,Long toId){}
   public record ActionFriendDto (Long id, Long senderId){}


    
    
    private static ResponseEntity<Map<String, String>> error(HttpStatus status, String message)
    {
        return ResponseEntity.status(status).body(Map.of("message", message));
    }
    
    private String displayName(Long userId)
    {
        String name = friendsService.getUsername(userId);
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
                    return new FriendDto(friendId, displayName(friendId), f.getCreatedAt());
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
                        displayName(reqId.getSenderId()), reqId.getCreatedAt()))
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
        if (!friendsService.userExists(receiverId)) {
            return error(HttpStatus.NOT_FOUND, "User not found");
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
// /////////////////////////////chechk
//     @GetMapping("/internal/friendships/check")
//     public ResponseEntity<?> checkFriendship (@RequestHeader(value = HttpHeaders.COOKIE, required = false) String cookie,
//                                               Long friendId)
//     {
//         Long id = friendsService.getUserIdFromCookie(cookie);
//         if (id == null) {
//             return error(HttpStatus.UNAUTHORIZED, "Unauthorized");
//         }
//         var areFriends = friendRepository.existsBySenderIdAndReceiverIdAndStatus(id, friendId, FriendStatus.ACCEPTED) ||
//                          friendRepository.existsBySenderIdAndReceiverIdAndStatus(friendId, id, FriendStatus.ACCEPTED) ;
//         return ResponseEntity.ok(areFriends);
//     }


  
    @GetMapping ("/internal/friends/{userId}")
    public ResponseEntity<?> getFriendsInternal(@PathVariable Long userId)
    {
        var friends = friendRepository.findBySenderIdAndStatusOrReceiverIdAndStatus(
                                        userId, FriendStatus.ACCEPTED, userId, FriendStatus.ACCEPTED).stream()
        .map(f -> {
            Long friendId ;
            if (userId.equals(f.getSenderId())) 
                friendId = f.getReceiverId();
            else
                friendId = f.getSenderId();
            return friendId;
        })
        .toList();
        return ResponseEntity.ok(friends);
    }

 
    @GetMapping("/internal/friendships/check")
    public ResponseEntity<?> getFriendShipCheck(@RequestParam Long userId,
                                             @RequestParam  Long friendId)
    {
        var areFriends = friendRepository.existsBySenderIdAndReceiverIdAndStatus(userId, friendId, FriendStatus.ACCEPTED) ||
                         friendRepository.existsBySenderIdAndReceiverIdAndStatus(friendId, userId, FriendStatus.ACCEPTED) ;
        return ResponseEntity.ok(areFriends);
    }
 
    @PostMapping("/internal/friend-requests")
    public ResponseEntity<?> creatRequest(@RequestBody (required = false) FriendInternalReqBody body)
    {

        if (body == null || body.fromId() == null || body.toId() == null)
            return error(HttpStatus.BAD_REQUEST, "fromId and toId are required");
        Long fromId = body.fromId();
        Long toId = body.toId();
        if (fromId.equals(toId) ) {
            return error(HttpStatus.BAD_REQUEST, "You cannot send a friend request to yourself");
        }
        if (!friendsService.userExists(toId)) {
            return error(HttpStatus.NOT_FOUND, "User not found");
        }
         if (friendRepository.existsBySenderIdAndReceiverId(fromId, toId)
                || friendRepository.existsBySenderIdAndReceiverId(toId, fromId)) {
            return error(HttpStatus.CONFLICT, "A friend request or friendship already exists");
        }
        Friends friend = new Friends();
        friend.setSenderId(fromId);
        friend.setReceiverId(toId);
        friend.setStatus(FriendStatus.PENDING);
        friendRepository.save(friend);
        var friendDto = new FriendRequestDto(friend.getId(),fromId,displayName(fromId),friend.getCreatedAt());
        return ResponseEntity.ok(friendDto);
    }
   
    
    @PostMapping("/internal/friend-requests/{requestId}/accept")
    public ResponseEntity<?> acceptFriend(@RequestBody  ActionFriendRequestBody body,@PathVariable Long requestId)
    {
        if (body == null || body.userId() == null)
            return error(HttpStatus.BAD_REQUEST, "userId is required");
        Long userId = body.userId();
         var request = findPendingRequestFor(userId, requestId);
        if (request.isEmpty()) {
            return error(HttpStatus.NOT_FOUND, "Friend request not found");
        }
        Friends friendship = request.get();
        friendship.setStatus(FriendStatus.ACCEPTED);
        friendRepository.save(friendship);
        var respDto = new ActionFriendDto(friendship.getId(), friendship.getSenderId());
        return ResponseEntity.ok(respDto);
    }
    @PostMapping("/internal/friend-requests/{requestId}/decline")
    public ResponseEntity<?> rejectRequest(@RequestBody ActionFriendRequestBody body,@PathVariable Long requestId)
    {
        if (body == null || body.userId() == null)
            return error(HttpStatus.BAD_REQUEST, "userId is required");
        Long reciverId = body.userId();
        var request = findPendingRequestFor(reciverId, requestId);
        if (request.isEmpty()) {
            return error(HttpStatus.NOT_FOUND, "Friend request not found");
        }
        var friendship = request.get();
        var respDto = new ActionFriendDto(friendship.getId(), friendship.getSenderId());

        friendRepository.delete(request.get());
        return ResponseEntity.ok(respDto);
    }

}