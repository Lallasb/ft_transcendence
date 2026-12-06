package com.suduko.friends.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import lombok.Data;



//send request to user-service to get the user by username or email
//return the user to the front-end
//friend request will be added to table in the friends-service
//  database in the row with the user id of the sender in user id in frend table




// todo lalla 
	// @PostMapping ("/friend-requests")
	// @GetMapping ("/users/friends")
	// @DeleteMapping ("/users/friends/{friendId}")
	// @GetMapping ("/friend-requests/incoming")
	// @PostMapping ("/friend-requests/{requestId}/accept")
	// @PostMapping ("/friend-requests/{requestId}/decline")

@RestController
@RequestMapping("/")
@Data 
public class FriendsController {

    private final FriendRepository friendRepository;
    @GetMapping("/friends/search")
    public ResponseEntity<?> findFriend()
    {
        
    }

    @PostMapping("/friend-requests")
    public ResponseEntity<?>  sendRequest(httpServletRequest request)
    {
        
    }

    
}
