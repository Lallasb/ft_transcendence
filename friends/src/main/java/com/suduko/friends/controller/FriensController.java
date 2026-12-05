package com.suduko.friends.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/")
public class FriensController {

    @GetMapping("/users/search")
    public ResponseEntity<?> matchFriend(@RequestParam ("q") String q, @RequestParam ("limit") int limit)
    {

    }

    @PostMapping("/friend-requests")
    public ResponseEntity<?>  sendRequest()
    {
        
    }

    
}
